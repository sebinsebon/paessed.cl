export function splitPublicMath(text: string): { math: boolean; text: string }[] {
  const parts: { math: boolean; text: string }[] = [];
  const pattern = /\\\(([\s\S]*?)\\\)/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > cursor) parts.push({ math: false, text: text.slice(cursor, match.index) });
    parts.push({ math: true, text: match[1] });
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) parts.push({ math: false, text: text.slice(cursor) });
  return parts;
}
