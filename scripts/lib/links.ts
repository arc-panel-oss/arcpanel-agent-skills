// Relative links of a Markdown file (spec §9.1: relative links exist). Code
// spans and fenced blocks are skipped; web links and anchors are not files.
export interface Link {
  line: number;
  target: string;
}

const LINK = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

export function relativeLinks(text: string): Link[] {
  const links: Link[] = [];
  let fenced = false;
  const lines = text.split('\n');
  // The frontmatter is YAML, not Markdown
  const body = lines[0] === '---' ? lines.indexOf('---', 1) + 1 : 0;
  lines.forEach((raw, index) => {
    if (index < body) return;
    if (/^\s*(```|~~~)/.test(raw)) {
      fenced = !fenced;
      return;
    }
    if (fenced) return;
    const line = raw.replace(/`[^`]*`/g, '');
    for (const match of line.matchAll(LINK)) {
      const target = match[1]!.split('#')[0]!;
      if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
      links.push({ line: index + 1, target });
    }
  });
  return links;
}
