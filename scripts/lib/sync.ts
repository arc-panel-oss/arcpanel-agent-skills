import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';

// The shared rules are written once in shared/ (spec K4): safety.md fills the
// marked block of every SKILL.md, the other files are copied to references/.
// Each skill stays self-contained, so it also works as a plain folder.
export const START = '<!-- shared:safety:start -->';
export const END = '<!-- shared:safety:end -->';
const SAFETY = 'safety.md';

export interface Change {
  /** Path relative to the repository root, with forward slashes. */
  path: string;
  /** New content, or null to remove a copy that shared/ no longer has. */
  content: string | null;
}

export function fillSharedBlock(text: string, rules: string): string {
  const start = text.split(START).length - 1;
  const end = text.split(END).length - 1;
  const from = text.indexOf(START);
  const to = text.indexOf(END);
  if (start !== 1 || end !== 1 || to < from)
    throw new Error(`expected one pair of ${START} … ${END} markers`);
  // A blank line after the start marker, as Prettier writes it
  return text.slice(0, from + START.length) + '\n\n' + rules + text.slice(to);
}

export function skillFolders(root: string): string[] {
  const skills = join(root, 'skills');
  if (!existsSync(skills)) return [];
  return readdirSync(skills, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function read(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}

export function planSync(root: string): Change[] {
  const shared = join(root, 'shared');
  const rules = readFileSync(join(shared, SAFETY), 'utf8');
  const references = readdirSync(shared)
    .filter((file) => file.endsWith('.md') && file !== SAFETY)
    .sort();
  const changes: Change[] = [];
  for (const skill of skillFolders(root)) {
    const file = `skills/${skill}/SKILL.md`;
    const text = read(join(root, file));
    if (text !== undefined) {
      const filled = fillSharedBlock(text, rules);
      if (filled !== text) changes.push({ path: file, content: filled });
    }
    for (const reference of references) {
      const path = `skills/${skill}/references/${reference}`;
      const content = readFileSync(join(shared, reference), 'utf8');
      if (read(join(root, path)) !== content) changes.push({ path, content });
    }
    const folder = join(root, 'skills', skill, 'references');
    if (existsSync(folder))
      for (const file of readdirSync(folder).sort())
        if (!references.includes(file))
          changes.push({
            path: `skills/${skill}/references/${file}`,
            content: null,
          });
  }
  return changes;
}

export function applySync(root: string, changes: Change[]): void {
  for (const change of changes) {
    const path = join(root, change.path);
    if (change.content === null) {
      rmSync(path);
      continue;
    }
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, change.content);
  }
}
