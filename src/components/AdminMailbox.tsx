import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Inbox,
  Mail,
  MailOpen,
  PenSquare,
  RefreshCw,
  Reply,
  RotateCcw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { CMS_API_BASE } from '../context/SiteContentContext';
import './AdminMailbox.css';

export interface MailSummary {
  id: string;
  folder: 'inbox' | 'sent' | 'trash';
  from_address: string;
  from_name: string;
  to_address: string;
  subject: string;
  snippet: string;
  message_id: string;
  in_reply_to: string;
  is_read: number;
  created_at: string;
}

export interface MailFull extends MailSummary {
  text_body: string;
  html_body: string;
}

interface AdminMailboxProps {
  token: string;
  onToast: (msg: string) => void;
  onUnreadChange?: (count: number) => void;
}

function formatMailDate(iso: string, full = false): string {
  try {
    const d = new Date(iso);
    if (full) {
      return d.toLocaleString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    return sameDay
      ? d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });
  } catch {
    return iso;
  }
}

export function AdminMailbox({ token, onToast, onUnreadChange }: AdminMailboxProps) {
  const [folder, setFolder] = useState<'inbox' | 'sent' | 'trash'>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [emails, setEmails] = useState<MailSummary[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<MailFull | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [viewMode, setViewMode] = useState<'text' | 'html'>('text');

  const [composing, setComposing] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeInReplyTo, setComposeInReplyTo] = useState('');
  const [sending, setSending] = useState(false);

  const loadFolder = useCallback(
    async (targetFolder = folder, q = searchQuery) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ folder: targetFolder });
        if (q.trim()) params.set('q', q.trim());
        const res = await fetch(`${CMS_API_BASE}/api/admin/mail?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          emails?: MailSummary[];
          unreadCount?: number;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          onToast(data.error || 'Postfach konnte nicht geladen werden.');
          return;
        }
        setEmails(data.emails || []);
        const nextUnread = Number(data.unreadCount || 0);
        setUnreadCount(nextUnread);
        onUnreadChange?.(nextUnread);
      } catch {
        onToast('Netzwerkfehler beim Laden des Postfachs.');
      } finally {
        setLoading(false);
      }
    },
    [folder, searchQuery, token, onToast, onUnreadChange],
  );

  useEffect(() => {
    loadFolder(folder, searchQuery);
  }, [folder, loadFolder]);

  const openEmail = async (id: string) => {
    setComposing(false);
    setSelectedId(id);
    setLoadingDetail(true);
    setViewMode('text');
    try {
      const res = await fetch(`${CMS_API_BASE}/api/admin/mail/${encodeURIComponent(id)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        email?: MailFull;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.email) {
        onToast(data.error || 'E-Mail konnte nicht geöffnet werden.');
        return;
      }
      setSelectedEmail(data.email);
      setEmails((prev) => {
        const wasUnread = prev.some((m) => m.id === id && m.is_read === 0);
        if (wasUnread && folder === 'inbox') {
          setUnreadCount((c) => {
            const next = Math.max(0, c - 1);
            onUnreadChange?.(next);
            return next;
          });
        }
        return prev.map((m) => (m.id === id ? { ...m, is_read: 1 } : m));
      });
    } catch {
      onToast('Fehler beim Laden der E-Mail.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const startNewCompose = () => {
    setSelectedId(null);
    setSelectedEmail(null);
    setComposeTo('');
    setComposeSubject('');
    setComposeBody('');
    setComposeInReplyTo('');
    setComposing(true);
  };

  const startReply = (mail: MailFull) => {
    const replyTarget = mail.folder === 'sent' ? mail.to_address : mail.from_address;
    const subj = /^re:/i.test(mail.subject) ? mail.subject : `Re: ${mail.subject}`;
    const quoted = (mail.text_body || '')
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');
    setComposeTo(replyTarget);
    setComposeSubject(subj);
    setComposeBody(
      `\n\n--- Am ${formatMailDate(mail.created_at, true)} schrieb ${
        mail.from_name || mail.from_address
      } ---\n${quoted}`,
    );
    setComposeInReplyTo(mail.message_id || '');
    setComposing(true);
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim() || !composeBody.trim()) {
      onToast('Bitte Empfänger, Betreff und Nachricht ausfüllen.');
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`${CMS_API_BASE}/api/admin/mail/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to: composeTo.trim(),
          subject: composeSubject.trim(),
          text: composeBody.trim(),
          inReplyTo: composeInReplyTo || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onToast(data.error || 'E-Mail konnte nicht gesendet werden.');
        return;
      }
      onToast(`E-Mail an ${composeTo.trim()} wurde von info@kinomuseumberlin.de gesendet.`);
      setComposing(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setComposeInReplyTo('');
      if (folder === 'sent') {
        loadFolder('sent', searchQuery);
      }
    } catch {
      onToast('Netzwerkfehler beim Senden der E-Mail.');
    } finally {
      setSending(false);
    }
  };

  const handleMoveFolder = async (mailId: string, targetFolder: 'inbox' | 'trash') => {
    try {
      const res = await fetch(`${CMS_API_BASE}/api/admin/mail/${encodeURIComponent(mailId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ folder: targetFolder }),
      });
      if (!res.ok) {
        onToast('Aktion fehlgeschlagen.');
        return;
      }
      onToast(targetFolder === 'trash' ? 'In den Papierkorb verschoben.' : 'In den Posteingang verschoben.');
      setSelectedId(null);
      setSelectedEmail(null);
      loadFolder(folder, searchQuery);
    } catch {
      onToast('Netzwerkfehler.');
    }
  };

  const handleMarkUnread = async (mailId: string) => {
    try {
      const res = await fetch(`${CMS_API_BASE}/api/admin/mail/${encodeURIComponent(mailId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_read: false }),
      });
      if (!res.ok) return;
      setEmails((prev) => prev.map((m) => (m.id === mailId ? { ...m, is_read: 0 } : m)));
      if (folder === 'inbox') {
        setUnreadCount((c) => {
          const next = c + 1;
          onUnreadChange?.(next);
          return next;
        });
      }
      onToast('Als ungelesen markiert.');
    } catch {
      // ignore
    }
  };

  const handlePermanentDelete = async (mailId: string) => {
    if (!window.confirm('Diese E-Mail endgültig löschen?')) return;
    try {
      const res = await fetch(`${CMS_API_BASE}/api/admin/mail/${encodeURIComponent(mailId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        onToast('E-Mail konnte nicht gelöscht werden.');
        return;
      }
      onToast('E-Mail endgültig gelöscht.');
      setSelectedId(null);
      setSelectedEmail(null);
      loadFolder(folder, searchQuery);
    } catch {
      onToast('Netzwerkfehler beim Löschen.');
    }
  };

  return (
    <div className="kmb-mailbox">
      {/* Left Folder Column */}
      <aside className="kmb-mailbox__folders">
        <div className="kmb-mailbox__identity">
          <span className="kmb-mailbox__identity-label">POSTFACH</span>
          <strong className="kmb-mailbox__identity-addr">info@kinomuseumberlin.de</strong>
        </div>

        <button type="button" className="kmb-mailbox__compose-btn" onClick={startNewCompose}>
          <PenSquare size={15} />
          <span>Neue E-Mail</span>
        </button>

        <nav className="kmb-mailbox__nav" aria-label="Postfach-Ordner">
          <button
            type="button"
            className={`kmb-mailbox__folder-btn ${folder === 'inbox' ? 'kmb-mailbox__folder-btn--active' : ''}`}
            onClick={() => {
              setFolder('inbox');
              setSelectedId(null);
              setSelectedEmail(null);
              setComposing(false);
            }}
          >
            <Inbox size={16} />
            <span>Posteingang</span>
            {unreadCount > 0 && <span className="kmb-mailbox__badge">{unreadCount}</span>}
          </button>

          <button
            type="button"
            className={`kmb-mailbox__folder-btn ${folder === 'sent' ? 'kmb-mailbox__folder-btn--active' : ''}`}
            onClick={() => {
              setFolder('sent');
              setSelectedId(null);
              setSelectedEmail(null);
              setComposing(false);
            }}
          >
            <Send size={16} />
            <span>Gesendet</span>
          </button>

          <button
            type="button"
            className={`kmb-mailbox__folder-btn ${folder === 'trash' ? 'kmb-mailbox__folder-btn--active' : ''}`}
            onClick={() => {
              setFolder('trash');
              setSelectedId(null);
              setSelectedEmail(null);
              setComposing(false);
            }}
          >
            <Trash2 size={16} />
            <span>Papierkorb</span>
          </button>
        </nav>

        <div className="kmb-mailbox__footer-actions">
          <button
            type="button"
            className="studio-icon-btn"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => loadFolder(folder, searchQuery)}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'kmb-spin' : ''} />
            <span>{loading ? 'Lade…' : 'Aktualisieren'}</span>
          </button>
        </div>
      </aside>

      {/* Middle Message List */}
      <section className="kmb-mailbox__list-col" aria-label="Nachrichtenliste">
        <form
          className="kmb-mailbox__search"
          onSubmit={(e) => {
            e.preventDefault();
            loadFolder(folder, searchQuery);
          }}
        >
          <Search size={14} className="kmb-mailbox__search-icon" />
          <input
            type="search"
            placeholder="Postfach durchsuchen…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="kmb-mailbox__list">
          {loading && emails.length === 0 ? (
            <div className="kmb-mailbox__empty">Lade Nachrichten…</div>
          ) : emails.length === 0 ? (
            <div className="kmb-mailbox__empty">
              <Mail size={26} style={{ opacity: 0.4, marginBottom: '0.5rem' }} />
              <p style={{ margin: 0 }}>
                {folder === 'inbox' && 'Noch keine E-Mails im Posteingang.'}
                {folder === 'sent' && 'Noch keine gesendeten E-Mails.'}
                {folder === 'trash' && 'Der Papierkorb ist leer.'}
              </p>
            </div>
          ) : (
            emails.map((ev) => {
              const isSelected = selectedId === ev.id && !composing;
              const isUnread = ev.is_read === 0 && ev.folder === 'inbox';
              const party =
                ev.folder === 'sent'
                  ? `An: ${ev.to_address}`
                  : ev.from_name
                    ? `${ev.from_name}`
                    : ev.from_address;

              return (
                <button
                  key={ev.id}
                  type="button"
                  className={`kmb-mailbox__item ${isSelected ? 'kmb-mailbox__item--active' : ''} ${
                    isUnread ? 'kmb-mailbox__item--unread' : ''
                  }`}
                  onClick={() => openEmail(ev.id)}
                >
                  <div className="kmb-mailbox__item-top">
                    <span className="kmb-mailbox__item-party">
                      {isUnread && <span className="kmb-mailbox__dot" aria-label="Ungelesen" />}
                      {party}
                    </span>
                    <span className="kmb-mailbox__item-date">{formatMailDate(ev.created_at)}</span>
                  </div>
                  <div className="kmb-mailbox__item-subject">{ev.subject || '(Kein Betreff)'}</div>
                  <div className="kmb-mailbox__item-snippet">{ev.snippet || '—'}</div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Right Reading / Compose Pane */}
      <section className="kmb-mailbox__detail-col" aria-label="Nachrichtenansicht">
        {composing ? (
          <form className="kmb-mailbox__composer" onSubmit={handleSend}>
            <div className="kmb-mailbox__composer-head">
              <h3>{composeInReplyTo ? 'Antwort verfassen' : 'Neue E-Mail schreiben'}</h3>
              <button
                type="button"
                className="studio-mini-btn"
                onClick={() => setComposing(false)}
                title="Schließen"
              >
                <X size={15} />
              </button>
            </div>

            <div className="kmb-mailbox__composer-meta">
              <span>Von:</span>
              <strong>Kinomuseum Berlin e. V. &lt;info@kinomuseumberlin.de&gt;</strong>
            </div>

            <div className="studio-field">
              <label>An (E-Mail-Adresse, mehrere mit Komma trennen)</label>
              <input
                type="text"
                required
                placeholder="empfaenger@beispiel.de"
                value={composeTo}
                onChange={(e) => setComposeTo(e.target.value)}
              />
            </div>

            <div className="studio-field">
              <label>Betreff</label>
              <input
                type="text"
                required
                placeholder="Betreff der Nachricht"
                value={composeSubject}
                onChange={(e) => setComposeSubject(e.target.value)}
              />
            </div>

            <div className="studio-field" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <label>Nachricht</label>
              <textarea
                required
                placeholder="Nachricht schreiben…"
                value={composeBody}
                onChange={(e) => setComposeBody(e.target.value)}
                style={{ flex: 1, minHeight: '260px', fontFamily: 'var(--font-serif)', fontSize: '0.92rem' }}
              />
            </div>

            <div className="kmb-mailbox__composer-actions">
              <button type="submit" className="studio-publish-btn" disabled={sending}>
                <Send size={15} />
                <span>{sending ? 'Sende…' : 'E-Mail senden'}</span>
              </button>
              <button
                type="button"
                className="studio-icon-btn"
                onClick={() => setComposing(false)}
                disabled={sending}
              >
                Abbrechen
              </button>
            </div>
          </form>
        ) : loadingDetail ? (
          <div className="kmb-mailbox__placeholder">Lade Nachricht…</div>
        ) : selectedEmail ? (
          <div className="kmb-mailbox__reader">
            <div className="kmb-mailbox__reader-toolbar">
              <button
                type="button"
                className="studio-publish-btn"
                onClick={() => startReply(selectedEmail)}
              >
                <Reply size={15} />
                <span>Antworten</span>
              </button>

              {selectedEmail.folder === 'inbox' && (
                <button
                  type="button"
                  className="studio-icon-btn"
                  onClick={() => handleMarkUnread(selectedEmail.id)}
                >
                  <MailOpen size={14} />
                  <span>Ungelesen</span>
                </button>
              )}

              {selectedEmail.folder !== 'trash' ? (
                <button
                  type="button"
                  className="studio-icon-btn"
                  onClick={() => handleMoveFolder(selectedEmail.id, 'trash')}
                >
                  <Trash2 size={14} />
                  <span>Papierkorb</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="studio-icon-btn"
                    onClick={() => handleMoveFolder(selectedEmail.id, 'inbox')}
                  >
                    <RotateCcw size={14} />
                    <span>Wiederherstellen</span>
                  </button>
                  <button
                    type="button"
                    className="studio-icon-btn"
                    style={{ borderColor: '#a32328', color: '#ff8a8a' }}
                    onClick={() => handlePermanentDelete(selectedEmail.id)}
                  >
                    <Trash2 size={14} />
                    <span>Endgültig löschen</span>
                  </button>
                </>
              )}

              {selectedEmail.html_body && (
                <button
                  type="button"
                  className="studio-icon-btn"
                  style={{ marginLeft: 'auto' }}
                  onClick={() => setViewMode((v) => (v === 'text' ? 'html' : 'text'))}
                >
                  {viewMode === 'text' ? 'HTML-Ansicht' : 'Klartext-Ansicht'}
                </button>
              )}
            </div>

            <div className="kmb-mailbox__reader-header">
              <h2 className="kmb-mailbox__reader-subject">
                {selectedEmail.subject || '(Kein Betreff)'}
              </h2>
              <div className="kmb-mailbox__reader-meta">
                <div>
                  <strong>Von:</strong>{' '}
                  {selectedEmail.from_name
                    ? `${selectedEmail.from_name} <${selectedEmail.from_address}>`
                    : selectedEmail.from_address}
                </div>
                <div>
                  <strong>An:</strong> {selectedEmail.to_address}
                </div>
                <div>
                  <strong>Datum:</strong> {formatMailDate(selectedEmail.created_at, true)}
                </div>
              </div>
            </div>

            <div className="kmb-mailbox__reader-body">
              {viewMode === 'html' && selectedEmail.html_body ? (
                <iframe
                  title="E-Mail HTML-Vorschau"
                  sandbox=""
                  srcDoc={selectedEmail.html_body}
                  className="kmb-mailbox__html-frame"
                />
              ) : (
                <pre className="kmb-mailbox__plain-body">
                  {selectedEmail.text_body || '(Kein Textinhalt)'}
                </pre>
              )}
            </div>
          </div>
        ) : (
          <div className="kmb-mailbox__placeholder">
            <Mail size={34} style={{ opacity: 0.25, marginBottom: '0.75rem' }} />
            <p style={{ margin: '0 0 0.35rem', color: '#f0ede4', fontFamily: 'var(--font-cond)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Postfach info@kinomuseumberlin.de
            </p>
            <p style={{ margin: 0, fontSize: '0.84rem', maxWidth: '38ch', lineHeight: 1.55 }}>
              Wähle links eine E-Mail zum Lesen aus oder klicke auf „Neue E-Mail“, um direkt von{' '}
              <strong>info@kinomuseumberlin.de</strong> zu schreiben.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
