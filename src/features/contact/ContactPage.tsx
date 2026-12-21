import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { getPortfolioData } from '@/content/portfolioData';
import {
  buildMailtoUrl,
  decodeEmailAddress,
  formatObfuscatedText,
} from '@/core/emailObfuscation';
import { Button, ButtonLink, Chip, Divider, Panel } from '@/ui';
import styles from './ContactPage.module.css';

export const CONTACT_MIN_DWELL_MS = 3000;

export interface ContactPageProps {
  readonly compact?: boolean;
  readonly minDwellMs?: number;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'sent' }
  | { kind: 'error'; message: string; fallbackMailto?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage({
  compact = false,
  minDwellMs = CONTACT_MIN_DWELL_MS,
}: ContactPageProps) {
  const data = getPortfolioData();
  const mountedAtRef = useRef<number>(0);

  const revealedEmail = useMemo(
    () =>
      typeof window !== 'undefined' && data.contact.emailParts
        ? decodeEmailAddress(data.contact.emailParts)
        : null,
    [data.contact.emailParts],
  );
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ kind: 'idle' });

  const nameId = useId();
  const emailId = useId();
  const subjectId = useId();
  const messageId = useId();
  const nameErrId = useId();
  const emailErrId = useId();
  const messageErrId = useId();

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  const obfuscatedNoscript = formatObfuscatedText(data.contact.emailParts);
  const mailtoUrl = buildMailtoUrl(data.contact.emailParts, subject);

  const handleCopyEmail = async () => {
    if (!revealedEmail || !navigator.clipboard?.writeText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(revealedEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  const validateFields = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please include a message (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const fieldErrors = validateFields();
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    const elapsedMs =
      mountedAtRef.current > 0 ? Date.now() - mountedAtRef.current : 0;
    if (minDwellMs > 0 && elapsedMs < minDwellMs) {
      setSubmitState({
        kind: 'error',
        message: 'Please take a brief moment before sending the letter.',
      });
      return;
    }

    setSubmitState({ kind: 'submitting' });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          honeypot,
          elapsedMs,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        configured?: boolean;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        const isUnconfigured = payload.configured === false;
        const fallbackMailto =
          isUnconfigured && revealedEmail
            ? `mailto:${revealedEmail}?subject=${encodeURIComponent(
                subject.trim() || `Portfolio inquiry from ${name.trim()}`,
              )}&body=${encodeURIComponent(
                `${message.trim()}\n\n— ${name.trim()} (${email.trim()})`,
              )}`
            : undefined;
        setSubmitState({
          kind: 'error',
          message: isUnconfigured
            ? 'Direct server mail relay is not configured yet — send via your email app below or use Direct Channels.'
            : (payload.error ??
              'The letter could not be dispatched through the relay right now.'),
          fallbackMailto,
        });
        return;
      }

      setSubmitState({ kind: 'sent' });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setSubmitState({
        kind: 'error',
        message:
          'Network error reaching /api/contact. Please use a direct channel beside the form.',
      });
    }
  };

  return (
    <div className={compact ? styles.compactWrap : styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Send a Raven</h1>
          <p className={styles.subtitle}>
            Contact {data.ownerName} — Direct channels &amp; correspondence
          </p>
        </div>
        {data.hero.availability && <Chip active>{data.hero.availability}</Chip>}
      </div>

      <Divider />

      <div className={compact ? styles.compactGrid : styles.grid}>
        <section
          aria-labelledby="direct-channels-heading"
          className={styles.col}
        >
          <Panel surface="basalt" className={styles.card}>
            <h2 id="direct-channels-heading">Direct Channels</h2>

            {data.contact.emailParts ? (
              <div className={styles.channelBox}>
                <p className={styles.channelLabel}>Direct Email</p>
                {revealedEmail && (
                  <p className={styles.emailDisplay}>{revealedEmail}</p>
                )}
                {obfuscatedNoscript && (
                  <noscript>
                    <p className={styles.emailDisplay}>{obfuscatedNoscript}</p>
                  </noscript>
                )}
                <div className={styles.actions}>
                  {mailtoUrl && (
                    <ButtonLink external href={mailtoUrl} variant="primary">
                      Compose Email
                    </ButtonLink>
                  )}
                  <Button
                    variant="secondary"
                    iconLeft="copy"
                    onClick={() => void handleCopyEmail()}
                  >
                    {copiedEmail ? 'Copied!' : 'Copy Email'}
                  </Button>
                </div>
              </div>
            ) : (
              <p className={styles.note}>
                Direct email address will be enabled once final contact details
                are approved.
              </p>
            )}

            <div className={styles.actions}>
              {data.links.github && (
                <ButtonLink
                  external
                  href={data.links.github}
                  variant="secondary"
                  iconLeft="github"
                >
                  GitHub
                </ButtonLink>
              )}
              {data.links.linkedin && (
                <ButtonLink
                  external
                  href={data.links.linkedin}
                  variant="secondary"
                  iconLeft="linkedin"
                >
                  LinkedIn
                </ButtonLink>
              )}
              {data.links.other.map((profile) => (
                <ButtonLink
                  key={profile.url}
                  external
                  href={profile.url}
                  variant="secondary"
                  iconLeft="external-link"
                >
                  {profile.label}
                </ButtonLink>
              ))}
              {data.about.resume && (
                <ButtonLink
                  to="/about/resume"
                  variant="tertiary"
                  iconLeft="resume"
                >
                  Resume
                </ButtonLink>
              )}
            </div>
          </Panel>
        </section>

        <section aria-labelledby="write-letter-heading" className={styles.col}>
          <Panel surface="basalt" className={styles.card}>
            <h2 id="write-letter-heading">Write a Letter</h2>

            <form
              className={styles.form}
              noValidate
              onSubmit={(e) => void handleSubmit(e)}
            >
              {/* Hidden honeypot trap for automated spam bots */}
              <div className={styles.honeypot} aria-hidden="true">
                <label htmlFor="contact-company-website">Leave empty</label>
                <input
                  id="contact-company-website"
                  type="text"
                  name="_gotcha"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor={nameId} className={styles.label}>
                  Your Name *
                </label>
                <input
                  id={nameId}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={errors.name ? 'true' : undefined}
                  aria-describedby={errors.name ? nameErrId : undefined}
                  className={styles.input}
                />
                {errors.name && (
                  <p id={nameErrId} className={styles.errorText}>
                    {errors.name}
                  </p>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor={emailId} className={styles.label}>
                  Email Address *
                </label>
                <input
                  id={emailId}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={errors.email ? 'true' : undefined}
                  aria-describedby={errors.email ? emailErrId : undefined}
                  className={styles.input}
                />
                {errors.email && (
                  <p id={emailErrId} className={styles.errorText}>
                    {errors.email}
                  </p>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor={subjectId} className={styles.label}>
                  Subject (optional)
                </label>
                <input
                  id={subjectId}
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor={messageId} className={styles.label}>
                  Message *
                </label>
                <textarea
                  id={messageId}
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={errors.message ? 'true' : undefined}
                  aria-describedby={errors.message ? messageErrId : undefined}
                  className={styles.textarea}
                />
                {errors.message && (
                  <p id={messageErrId} className={styles.errorText}>
                    {errors.message}
                  </p>
                )}
              </div>

              <div className={styles.submitRow}>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitState.kind === 'submitting'}
                >
                  {submitState.kind === 'submitting'
                    ? 'Sending Raven…'
                    : 'Send Raven'}
                </Button>
              </div>

              <div aria-live="polite" className={styles.statusRegion}>
                {submitState.kind === 'sent' && (
                  <div className={styles.sentBanner}>
                    <svg
                      viewBox="0 0 48 24"
                      width="36"
                      height="18"
                      aria-hidden="true"
                      className={styles.ravenGlyph}
                    >
                      <path
                        d="M2 16 Q14 4 24 12 Q34 4 46 10 L28 15 L24 20 L20 15 Z"
                        fill="currentColor"
                      />
                    </svg>
                    <span>
                      Raven dispatched cleanly. Thank you for writing!
                    </span>
                  </div>
                )}

                {submitState.kind === 'error' && (
                  <div className={styles.errorBanner}>
                    <p style={{ margin: 0 }}>{submitState.message}</p>
                    {submitState.fallbackMailto && (
                      <div style={{ marginTop: 'var(--space-2)' }}>
                        <ButtonLink
                          external
                          href={submitState.fallbackMailto}
                          variant="secondary"
                        >
                          Send via Email App Instead
                        </ButtonLink>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </form>
          </Panel>
        </section>
      </div>
    </div>
  );
}

export default ContactPage;
