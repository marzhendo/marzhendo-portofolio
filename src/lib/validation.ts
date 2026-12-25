export function safeUrl(value: string, local = false): string {
  if (!value || /[\s\\\u0000-\u001f]/.test(value)) return '';
  if (local && /^\/(?!\/)/.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? value : '';
  } catch {
    return '';
  }
}

export function extensionFor(bytes: Uint8Array, mime: string): string | undefined {
  const starts = (...prefix: number[]) => prefix.every((n, i) => bytes[i] === n);
  const header = String.fromCharCode(...bytes.subarray(0, 12));
  if (mime === 'image/png' && starts(137,80,78,71,13,10,26,10)) return 'png';
  if (mime === 'image/jpeg' && starts(255,216,255)) return 'jpg';
  if (mime === 'image/webp' && header.startsWith('RIFF') && header.endsWith('WEBP')) return 'webp';
  if (mime === 'image/gif' && /^GIF8[79]a/.test(header)) return 'gif';
  if (mime === 'application/pdf' && header.startsWith('%PDF-')) return 'pdf';
}
