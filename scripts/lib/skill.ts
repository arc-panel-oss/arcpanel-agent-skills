import { parse } from 'yaml';

// SKILL.md rules of spec §5 and §9.1: the frontmatter keys that also upload to
// claude.ai, a name in the Agent Skills format equal to the folder, and a body
// short enough to load in every session.
export interface Skill {
  frontmatter: Record<string, unknown>;
  body: string;
  bodyLines: number;
}

const KEYS = ['name', 'description', 'license', 'compatibility', 'metadata'];
const METADATA_KEYS = ['version'];
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const MAX_BODY_LINES = 500;

export function parseSkill(text: string): Skill {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!match) throw new Error('SKILL.md has no frontmatter');
  const frontmatter = (parse(match[1]!) ?? {}) as Record<string, unknown>;
  const body = text.slice(match[0].length);
  const bodyLines =
    body === '' ? 0 : body.replace(/\n$/, '').split('\n').length;
  return { frontmatter, body, bodyLines };
}

export function checkFrontmatter(
  folder: string,
  frontmatter: Record<string, unknown>,
  version: string,
): string[] {
  const problems: string[] = [];
  for (const key of Object.keys(frontmatter))
    if (!KEYS.includes(key)) problems.push(`unknown frontmatter key ${key}`);
  const name = String(frontmatter.name ?? '');
  if (!NAME.test(name) || name.length > 64)
    problems.push(`name ${name} is not a valid skill name`);
  else if (name !== folder)
    problems.push(`name ${name} differs from the folder ${folder}`);
  const description = String(frontmatter.description ?? '').trim();
  if (!description) problems.push('description is missing');
  else if (description.length > 1024)
    problems.push('description is longer than 1024 characters');
  const compatibility = String(frontmatter.compatibility ?? '').trim();
  if (!compatibility) problems.push('compatibility is missing');
  else if (compatibility.length > 500)
    problems.push('compatibility is longer than 500 characters');
  const metadata = (frontmatter.metadata ?? {}) as Record<string, unknown>;
  for (const key of Object.keys(metadata))
    if (!METADATA_KEYS.includes(key))
      problems.push(`unknown metadata key ${key}`);
  if (String(metadata.version ?? '') !== version)
    problems.push(
      `metadata.version ${metadata.version ?? '(none)'} differs from the plugin version ${version}`,
    );
  return problems;
}

export function checkBody(skill: Skill): string[] {
  return skill.bodyLines > MAX_BODY_LINES
    ? [`body has ${skill.bodyLines} lines (at most ${MAX_BODY_LINES})`]
    : [];
}
