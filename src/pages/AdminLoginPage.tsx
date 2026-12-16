import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import {
  CMS_API_BASE,
  getStoredAdminToken,
  setStoredAdminToken,
} from '../context/SiteContentContext';
import './AdminLoginPage.css';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: { theme?: string; size?: string; width?: number; text?: string; shape?: string },
          ) => void;
        };
      };
    };
  }
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [googleClientId, setGoogleClientId] = useState('');
  const [emailConfigured, setEmailConfigured] = useState(false);

  const [step, setStep] = useState<'email' | 'pin'>('email');
  const [email, setEmail] = useState('');
  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [showFallback, setShowFallback] = useState(false);
  const [fallbackPassword, setFallbackPassword] = useState('');

  const googleBtnRef = useRef<HTMLDivElement>(null);
  const pinInputsRef = useRef<Array<HTMLInputElement | null>>([]);

  // Already logged in -> go straight to /admin/dashboard
  useEffect(() => {
    document.title = 'Admin-Login | Kinomuseum Berlin e. V.';
    if (getStoredAdminToken()) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  // Fetch public auth configuration (Google Client ID & Email status)
  useEffect(() => {
    let cancelled = false;
    async function loadConfig() {
      try {
        const res = await fetch(`${CMS_API_BASE}/api/auth/config`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          googleClientId?: string;
          emailConfigured?: boolean;
        };
        if (!cancelled) {
          setGoogleClientId(data.googleClientId || '');
          setEmailConfigured(Boolean(data.emailConfigured));
        }
      } catch {
        // ignore
      }
    }
    loadConfig();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load Google Identity Services button when googleClientId is configured
  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current) return;

    const handleGoogleCredential = async (resp: { credential?: string }) => {
      if (!resp.credential) return;
      setError(null);
      setInfo(null);
      setBusy(true);
      try {
        const res = await fetch(`${CMS_API_BASE}/api/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: resp.credential }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          token?: string;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.token) {
          setError(data.error || 'Google-Anmeldung fehlgeschlagen.');
          return;
        }
        setStoredAdminToken(data.token);
        navigate('/admin/dashboard', { replace: true });
      } catch {
        setError('Verbindung zum Auth-Server fehlgeschlagen.');
      } finally {
        setBusy(false);
      }
    };

    const initGsi = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleGoogleCredential,
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 380,
        text: 'continue_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      initGsi();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGsi;
    document.head.appendChild(script);
  }, [googleClientId, navigate]);

  const handleRequestPin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const res = await fetch(`${CMS_API_BASE}/api/auth/email/request-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        from?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || 'PIN konnte nicht gesendet werden.');
        return;
      }
      setStep('pin');
      setPinDigits(['', '', '', '', '', '']);
      setInfo(
        `Wir haben einen 6-stelligen PIN von ${data.from || 'noreply@kinomuseumberlin.de'} an ${email.trim()} gesendet.`,
      );
      window.setTimeout(() => pinInputsRef.current[0]?.focus(), 60);
    } catch {
      setError('Netzwerkfehler beim Anfordern des PINs.');
    } finally {
      setBusy(false);
    }
  };

  const submitPin = async (code: string) => {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`${CMS_API_BASE}/api/auth/email/verify-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), pin: code }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setError(data.error || 'PIN ungültig.');
        return;
      }
      setStoredAdminToken(data.token);
      navigate('/admin/dashboard', { replace: true });
    } catch {
      setError('Netzwerkfehler bei der PIN-Prüfung.');
    } finally {
      setBusy(false);
    }
  };

  const handlePinChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...pinDigits];
    next[index] = digit;
    setPinDigits(next);

    if (digit && index < 5) {
      pinInputsRef.current[index + 1]?.focus();
    }
    const joined = next.join('');
    if (joined.length === 6 && !next.includes('')) {
      void submitPin(joined);
    }
  };

  const handlePinKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      pinInputsRef.current[index - 1]?.focus();
    }
  };

  const handlePinPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setPinDigits(next);
    if (pasted.length === 6) {
      void submitPin(pasted);
    } else {
      pinInputsRef.current[Math.min(pasted.length, 5)]?.focus();
    }
  };

  const handleVerifyForm = (e: FormEvent) => {
    e.preventDefault();
    const code = pinDigits.join('');
    if (code.length !== 6) {
      setError('Bitte alle 6 Ziffern des PINs eingeben.');
      return;
    }
    void submitPin(code);
  };

  const handleFallbackLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`${CMS_API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: fallbackPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setError(data.error || 'Falsches Passwort.');
        return;
      }
      setStoredAdminToken(data.token);
      navigate('/admin/dashboard', { replace: true });
    } catch {
      setError('Verbindung zum Server fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-auth-page film-grain">
      <div className="admin-auth-card">
        <div className="admin-auth-card__top">
          <img
            src="/images/logo-original.jpg"
            alt="Kinomuseum Berlin e. V."
            className="admin-auth-card__logo"
          />
          <Link to="/" className="admin-auth-card__back">
            ← Zur Website
          </Link>
        </div>

        <p className="admin-auth-card__eyebrow">ADMIN-ZUGANG · STUDIO</p>
        <h1 className="admin-auth-card__title">ANMELDEN</h1>
        <p className="admin-auth-card__desc">
          Melde dich mit Google an oder fordere einen 6-stelligen Einmal-PIN an deine
          freigeschaltete E-Mail-Adresse an.
        </p>

        {error && (
          <div className="admin-auth-alert" role="alert">
            {error}
          </div>
        )}
        {info && (
          <div className="admin-auth-alert admin-auth-alert--ok" role="status">
            {info}
          </div>
        )}

        {/* Option 1: Weiter mit Google */}
        <div className="admin-google-wrap">
          {googleClientId ? (
            <div ref={googleBtnRef} style={{ display: 'flex', justifyContent: 'center' }} />
          ) : (
            <button
              type="button"
              className="admin-google-btn"
              onClick={() =>
                setError(
                  'Google Login ist vorbereitet – hinterlege deine Google OAuth Client ID im Studio unter „System → Login & Zugang“ (Erst-Login unten per Notfall-Passwort möglich).',
                )
              }
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.09A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.09Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09C6.23 6.87 8.88 4.76 12 4.76Z"
                />
              </svg>
              <span>Weiter mit Google</span>
            </button>
          )}
        </div>

        <div className="admin-divider">oder mit E-Mail &amp; PIN</div>

        {/* Option 2: E-Mail -> 6-stelliger PIN */}
        {step === 'email' ? (
          <form className="admin-auth-form" onSubmit={handleRequestPin}>
            <div>
              <label htmlFor="admin-email" className="admin-auth-label">
                E-Mail-Adresse
              </label>
              <input
                id="admin-email"
                type="email"
                className="admin-auth-input"
                placeholder="name@beispiel.de"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <button type="submit" className="admin-auth-submit" disabled={busy}>
              <Mail size={16} aria-hidden="true" />
              <span>{busy ? 'Sende PIN…' : '6-stelligen PIN senden'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>

            <p className="admin-auth-hint">
              Absender: <strong>noreply@kinomuseumberlin.de</strong>
              {!emailConfigured && ' (API-Key kann im Studio unter System hinterlegt werden)'}
            </p>
          </form>
        ) : (
          <form className="admin-auth-form" onSubmit={handleVerifyForm}>
            <div>
              <label className="admin-auth-label" htmlFor="pin-0">
                6-stelliger PIN-Code
              </label>
              <div className="pin-grid">
                {pinDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`pin-${idx}`}
                    ref={(el) => {
                      pinInputsRef.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    className="pin-box"
                    value={digit}
                    onChange={(e) => handlePinChange(idx, e.target.value)}
                    onKeyDown={(e) => handlePinKeyDown(idx, e)}
                    onPaste={handlePinPaste}
                    aria-label={`Ziffer ${idx + 1} von 6`}
                  />
                ))}
              </div>
            </div>

            <button type="submit" className="admin-auth-submit" disabled={busy}>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>{busy ? 'Prüfe PIN…' : 'PIN bestätigen & anmelden'}</span>
            </button>

            <div className="admin-auth-links">
              <button
                type="button"
                className="admin-text-btn"
                onClick={() => {
                  setStep('email');
                  setError(null);
                  setInfo(null);
                }}
              >
                Andere E-Mail-Adresse
              </button>
              <button
                type="button"
                className="admin-text-btn"
                disabled={busy}
                onClick={(e) => void handleRequestPin(e as unknown as FormEvent)}
              >
                Neuen PIN anfordern
              </button>
            </div>
          </form>
        )}

        {/* Notfall-Passwort-Zugang (damit Erst-Einrichtung von Google ID & Resend Key sofort klappt) */}
        <div className="admin-fallback-section">
          <button
            type="button"
            className="admin-text-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => setShowFallback((v) => !v)}
          >
            <KeyRound size={13} aria-hidden="true" />
            <span>{showFallback ? 'Passwort-Anmeldung ausblenden' : 'Mit Notfall-Passwort anmelden'}</span>
          </button>

          {showFallback && (
            <form
              className="admin-auth-form"
              style={{ marginTop: '0.85rem' }}
              onSubmit={handleFallbackLogin}
            >
              <input
                type="password"
                className="admin-auth-input"
                placeholder="Notfall-Passwort…"
                value={fallbackPassword}
                onChange={(e) => setFallbackPassword(e.target.value)}
                required
              />
              <button type="submit" className="admin-auth-submit" disabled={busy}>
                <span>{busy ? 'Prüfe…' : 'Ins Studio einloggen'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
