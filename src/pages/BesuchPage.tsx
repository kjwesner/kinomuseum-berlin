import { useEffect, useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CMS_API_BASE, useSiteContent } from '../context/SiteContentContext';
import { EditableText } from '../components/EditableText';
import './SubPages.css';

export function BesuchPage() {
  const { content } = useSiteContent();
  const VEREIN_INFO = content.vereinInfo;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = 'Besuch & Kontakt | Kinomuseum Berlin e. V.';
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);
    setSending(true);
    try {
      const res = await fetch(`${CMS_API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut.');
        return;
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Netzwerkfehler beim Senden. Bitte versuchen Sie es erneut oder schreiben Sie direkt an info@kinomuseumberlin.de.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <h1 className="page-masthead__title">BESUCH &amp; KONTAKT</h1>
          <p className="page-masthead__lead">
            Alle wichtigen Informationen zu Standort, Öffnungszeiten, Eintritt, Anfahrt und
            direktem Kontakt zum Kinomuseum Berlin e. V.
          </p>
        </div>
      </section>

      <section className="surface-ivory editorial-section">
        <div className="container two-col-editorial">
          <div>
            <div className="ticket-box" style={{ marginBottom: '2.5rem' }}>
              <h2
                className="display-title"
                style={{ fontSize: 'var(--text-2xl)', margin: '0 0 1.25rem' }}
              >
                <EditableText
                  path="vereinInfo.exhibitionLocation.venue"
                  value={VEREIN_INFO.exhibitionLocation.venue}
                />
              </h2>

              <dl style={{ margin: 0, display: 'grid', gap: '1.15rem' }}>
                <div>
                  <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                    Adresse
                  </dt>
                  <dd style={{ margin: '0.2rem 0 0' }}>
                    <EditableText
                      path="vereinInfo.exhibitionLocation.venue"
                      value={VEREIN_INFO.exhibitionLocation.venue}
                    />
                    ,{' '}
                    <EditableText
                      path="vereinInfo.exhibitionLocation.floor"
                      value={VEREIN_INFO.exhibitionLocation.floor}
                    />
                    <br />
                    <EditableText
                      path="vereinInfo.exhibitionLocation.street"
                      value={VEREIN_INFO.exhibitionLocation.street}
                    />
                    ,{' '}
                    <EditableText
                      path="vereinInfo.exhibitionLocation.zipCity"
                      value={VEREIN_INFO.exhibitionLocation.zipCity}
                    />
                  </dd>
                </div>

                <div>
                  <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                    Öffnungszeiten
                  </dt>
                  <dd style={{ margin: '0.2rem 0 0' }}>
                    <strong>
                      <EditableText
                        path="vereinInfo.exhibitionLocation.hoursNote"
                        value={VEREIN_INFO.exhibitionLocation.hoursNote}
                      />
                    </strong>
                    <EditableText
                      as="p"
                      multiline
                      path="vereinInfo.exhibitionLocation.hoursDetail"
                      value={VEREIN_INFO.exhibitionLocation.hoursDetail}
                      style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: 'var(--kmb-muted-on-light)' }}
                    />
                  </dd>
                </div>

                <div>
                  <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                    Eintritt
                  </dt>
                  <dd style={{ margin: '0.2rem 0 0' }}>
                    <strong>
                      <EditableText
                        path="vereinInfo.exhibitionLocation.admission"
                        value={VEREIN_INFO.exhibitionLocation.admission}
                      />
                    </strong>
                    <EditableText
                      as="p"
                      multiline
                      path="vereinInfo.exhibitionLocation.admissionDetail"
                      value={VEREIN_INFO.exhibitionLocation.admissionDetail}
                      style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: 'var(--kmb-muted-on-light)' }}
                    />
                  </dd>
                </div>

                <div>
                  <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                    Anfahrt (ÖPNV)
                  </dt>
                  <dd style={{ margin: '0.2rem 0 0', fontSize: '0.94rem' }}>
                    S+U Alexanderplatz (S3, S5, S7, S9, U2, U5, U8, Tram M2, M4, M5, M6, Regionalbahn).
                    Fußweg über die Alexanderstraße / Grunerstraße direkt ins ALEXA Shopping Center
                    (2. Obergeschoss).
                  </dd>
                </div>

                <div>
                  <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                    Barrierefreiheit
                  </dt>
                  <dd style={{ margin: '0.2rem 0 0', fontSize: '0.92rem', color: 'var(--kmb-muted-on-light)' }}>
                    Das 2. Obergeschoss des ALEXA Shopping Centers ist per Aufzug erreichbar.
                    Spezifische Angaben zur Barrierefreiheit innerhalb des Ausstellungsraums sind
                    derzeit noch nicht separat dokumentiert – bitte kontaktieren Sie uns bei Bedarf
                    vorab telefonisch oder per E-Mail.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="notice-box">
              <strong className="cond-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
                Direktkontakt &amp; Postanschrift
              </strong>
              <p style={{ margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Mail size={16} aria-hidden="true" />
                <a href={`mailto:${VEREIN_INFO.contact.email}`} style={{ textDecoration: 'underline' }}>
                  {VEREIN_INFO.contact.email}
                </a>
              </p>
              <p style={{ margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Phone size={16} aria-hidden="true" />
                <a href={VEREIN_INFO.contact.phoneHref} style={{ textDecoration: 'underline' }}>
                  {VEREIN_INFO.contact.phone}
                </a>
              </p>
              <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                <MapPin size={16} style={{ marginTop: '0.25rem', flexShrink: 0 }} aria-hidden="true" />
                <span>
                  Postadresse: {VEREIN_INFO.postalAddress.line1}, {VEREIN_INFO.postalAddress.street},{' '}
                  {VEREIN_INFO.postalAddress.zipCity}
                </span>
              </p>
            </div>
          </div>

          <div>
            <h2
              className="display-title"
              style={{ fontSize: 'var(--text-2xl)', margin: '0 0 1rem' }}
            >
              KONTAKTFORMULAR
            </h2>
            <p style={{ color: 'var(--kmb-muted-on-light)', marginBottom: '1.75rem' }}>
              Für Fragen zu Öffnungszeiten, zur Anmeldung für das Samstagstreffen (19:45 Uhr), zu
              Archivanfragen oder zur Mitgliedschaft. Ihre Nachricht wird direkt an unser Postfach{' '}
              <strong>info@kinomuseumberlin.de</strong> übermittelt.
            </p>

            <form className="kmb-form" onSubmit={handleSubmit}>
              <div style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }} aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <div className="kmb-field">
                <label htmlFor="contact-name">Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>

              <div className="kmb-field">
                <label htmlFor="contact-email">E-Mail-Adresse *</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className="kmb-field">
                <label htmlFor="contact-subject">Betreff</label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="kmb-field">
                <label htmlFor="contact-message">Nachricht *</label>
                <textarea
                  id="contact-message"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div>
                <button type="submit" className="kmb-btn kmb-btn--dark" disabled={sending}>
                  {sending ? 'Wird gesendet…' : 'Nachricht absenden'}
                </button>
              </div>

              {error && (
                <p
                  className="notice-box"
                  role="alert"
                  style={{ borderLeftColor: 'var(--kmb-red)', color: 'var(--kmb-red)' }}
                >
                  {error}
                </p>
              )}

              {submitted && (
                <p className="notice-box" role="status">
                  Vielen Dank! Ihre Nachricht wurde erfolgreich an{' '}
                  <strong>info@kinomuseumberlin.de</strong> übermittelt. Wir melden uns schnellstmöglich
                  bei Ihnen.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
