/**
 * Jednoduché formátování textů pořadatele (popis eventu, texty do e-mailů):
 *   **tučně**   *kurzíva*   __podtržení__   řádek začínající „# “ = větší nadpis
 * Odstavce oddělí prázdný řádek. Nic jiného (HTML, odkazy) se nevykládá –
 * uživatelský text se vždy escapuje.
 */

export type RichSegment = { text: string; bold?: boolean; italic?: boolean; underline?: boolean };
export type RichLine = { heading: boolean; segments: RichSegment[] };
/** Odstavec = řádky (zalomení uvnitř odstavce se zachová) */
export type RichParagraph = RichLine[];

type Style = Pick<RichSegment, "bold" | "italic" | "underline">;

const TOKEN = /\*\*(?=\S)([^\n]*?\S)\*\*|__(?=\S)([^\n]*?\S)__|\*(?=[^\s*])([^*\n]*?[^\s*])\*/;

function parseInline(text: string, style: Style = {}): RichSegment[] {
  const out: RichSegment[] = [];
  let rest = text;
  while (rest) {
    const m = TOKEN.exec(rest);
    if (!m) {
      out.push({ text: rest, ...style });
      break;
    }
    if (m.index > 0) out.push({ text: rest.slice(0, m.index), ...style });
    if (m[1] !== undefined) out.push(...parseInline(m[1], { ...style, bold: true }));
    else if (m[2] !== undefined) out.push(...parseInline(m[2], { ...style, underline: true }));
    else out.push(...parseInline(m[3], { ...style, italic: true }));
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

export function parseRich(text: string): RichParagraph[] {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n+/)
    .map((p) => p.replace(/^\n+|\n+$/g, ""))
    .filter((p) => p.trim() !== "")
    .map((p) =>
      p.split("\n").map((line) => {
        const heading = /^#\s+/.test(line);
        return { heading, segments: parseInline(heading ? line.replace(/^#\s+/, "") : line) };
      }),
    );
}

/** Text bez značek (náhledy odkazů, kalendář, textová verze e-mailu). */
export function stripRich(text: string): string {
  return parseRich(text)
    .map((p) => p.map((l) => l.segments.map((s) => s.text).join("")).join("\n"))
    .join("\n\n");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function segmentHtml(s: RichSegment): string {
  let html = escapeHtml(s.text);
  if (s.underline) html = `<u>${html}</u>`;
  if (s.italic) html = `<em>${html}</em>`;
  if (s.bold) html = `<strong>${html}</strong>`;
  return html;
}

/** HTML pro e-mail (inline styly – e-mailové programy neumí CSS třídy). */
export function richToEmailHtml(text: string): string {
  return parseRich(text)
    .map((p) => {
      const lines = p
        .map((l) => {
          const inner = l.segments.map(segmentHtml).join("");
          return l.heading
            ? `<span style="display:block;font-size:20px;line-height:1.3;font-weight:700;color:#0a0a0a">${inner}</span>`
            : inner;
        })
        .join("<br>");
      return `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#3a3a3c">${lines}</p>`;
    })
    .join("");
}
