export interface EmailParts {
  readonly user: string;
  readonly domain: string;
  readonly tld: string;
}

/**
 * Assembles the owner's email address exclusively at runtime inside the browser
 * so static HTML and JS chunks never expose a plaintext `user@domain.tld` string (Section 15.2).
 */
export function decodeEmailAddress(parts?: EmailParts): string | null {
  if (!parts || !parts.user || !parts.domain || !parts.tld) {
    return null;
  }
  return [
    parts.user.trim(),
    String.fromCharCode(64),
    parts.domain.trim(),
    '.',
    parts.tld.trim(),
  ].join('');
}

export function formatObfuscatedText(parts?: EmailParts): string | null {
  if (!parts || !parts.user || !parts.domain || !parts.tld) {
    return null;
  }
  return `${parts.user.trim()} [at] ${parts.domain.trim()} [dot] ${parts.tld.trim()}`;
}

export function buildMailtoUrl(
  parts?: EmailParts,
  subject?: string,
  body?: string,
): string | null {
  const address = decodeEmailAddress(parts);
  if (!address) {
    return null;
  }
  const params = new URLSearchParams();
  if (subject?.trim()) {
    params.set('subject', subject.trim());
  }
  if (body?.trim()) {
    params.set('body', body.trim());
  }
  const query = params.toString();
  return query ? `mailto:${address}?${query}` : `mailto:${address}`;
}
