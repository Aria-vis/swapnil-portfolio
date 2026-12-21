import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';

interface ContactRequest extends IncomingMessage {
  body?: unknown;
}

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  honeypot?: unknown;
  elapsedMs?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: ContactRequest): Promise<ContactPayload> {
  if (req.body && typeof req.body === 'object') {
    return req.body as ContactPayload;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as ContactPayload) : {};
}

export default async function handler(
  req: ContactRequest,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  // Same-origin header validation when Origin is supplied by browser requests
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        sendJson(res, 403, {
          ok: false,
          error: 'Cross-origin request rejected.',
        });
        return;
      }
    } catch {
      sendJson(res, 403, { ok: false, error: 'Invalid Origin header.' });
      return;
    }
  }

  let body: ContactPayload;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, error: 'Invalid JSON request payload.' });
    return;
  }

  const honeypot =
    typeof body.honeypot === 'string' ? body.honeypot.trim() : '';
  if (honeypot.length > 0) {
    sendJson(res, 400, { ok: false, error: 'Submission rejected.' });
    return;
  }

  const elapsedMs = typeof body.elapsedMs === 'number' ? body.elapsedMs : 0;
  if (elapsedMs < 3000) {
    sendJson(res, 429, {
      ok: false,
      error: 'Please wait a moment before submitting the form.',
    });
    return;
  }

  const name =
    typeof body.name === 'string' ? sanitizeHeaderValue(body.name) : '';
  const email =
    typeof body.email === 'string' ? sanitizeHeaderValue(body.email) : '';
  const subject =
    typeof body.subject === 'string' ? sanitizeHeaderValue(body.subject) : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    sendJson(res, 400, {
      ok: false,
      error: 'Name must be between 2 and 120 characters.',
    });
    return;
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    sendJson(res, 400, { ok: false, error: 'A valid email is required.' });
    return;
  }
  if (message.length < 10 || message.length > 4000) {
    sendJson(res, 400, {
      ok: false,
      error: 'Message must be between 10 and 4000 characters.',
    });
    return;
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT ?? '465');
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const recipient = process.env.CONTACT_TO_EMAIL;

  if (!smtpHost || !smtpUser || !smtpPass || !recipient) {
    sendJson(res, 503, {
      ok: false,
      configured: false,
      error:
        'Mail relay environment variables are not configured on this deployment yet.',
    });
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpUser,
      to: recipient,
      replyTo: email,
      subject: subject
        ? `[Portfolio Raven] ${subject}`
        : `[Portfolio Raven] Message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    });

    sendJson(res, 200, { ok: true });
  } catch {
    sendJson(res, 502, {
      ok: false,
      error: 'Unable to relay message right now. Please try direct email.',
    });
  }
}
