import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import {
  checkArcCalls,
  findArcCalls,
  type ListedCommand,
} from './arc-calls.js';
import { relativeLinks } from './links.js';
import { checkBody, checkFrontmatter, parseSkill } from './skill.js';
import { planSync, skillFolders } from './sync.js';

// The static checks of spec §9.1 that need no network: frontmatter, body
// length, relative links, shared copies, versions, and the arc commands named
// in skills/ and evals/. Each problem is one line, prefixed with its file.
function markdownFiles(folder: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
}

function slash(root: string, path: string): string {
  return relative(root, path).split('\\').join('/');
}

interface Manifest {
  version?: string;
  plugins?: { name: string; version?: string }[];
}

function json(path: string): Manifest {
  return JSON.parse(readFileSync(path, 'utf8')) as Manifest;
}

function checkVersions(root: string): string[] {
  const version = String(json(join(root, 'package.json')).version);
  const problems: string[] = [];
  const plugin = json(join(root, '.claude-plugin/plugin.json'));
  if (plugin.version !== version)
    problems.push(
      `.claude-plugin/plugin.json: version ${plugin.version} differs from package.json ${version}`,
    );
  const marketplace = json(join(root, '.claude-plugin/marketplace.json'));
  for (const entry of marketplace.plugins ?? [])
    if (entry.version !== undefined && entry.version !== version)
      problems.push(
        `.claude-plugin/marketplace.json: ${entry.name} version ${entry.version} differs from package.json ${version}`,
      );
  return problems;
}

function checkFile(
  root: string,
  file: string,
  commands: ListedCommand[],
): string[] {
  const text = readFileSync(file, 'utf8');
  const name = slash(root, file);
  const problems = relativeLinks(text)
    .filter((link) => !existsSync(join(dirname(file), link.target)))
    .map((link) => `${name}:${link.line}: missing link target ${link.target}`);
  for (const problem of checkArcCalls(findArcCalls(text), commands))
    problems.push(`${name}: ${problem}`);
  return problems;
}

export function runChecks(root: string, commands: ListedCommand[]): string[] {
  const version = String(json(join(root, 'package.json')).version);
  const problems = checkVersions(root);
  for (const skill of skillFolders(root)) {
    const file = join(root, 'skills', skill, 'SKILL.md');
    if (!existsSync(file)) {
      problems.push(`skills/${skill}: SKILL.md is missing`);
      continue;
    }
    try {
      const parsed = parseSkill(readFileSync(file, 'utf8'));
      for (const problem of [
        ...checkFrontmatter(skill, parsed.frontmatter, version),
        ...checkBody(parsed),
      ])
        problems.push(`skills/${skill}/SKILL.md: ${problem}`);
    } catch (error) {
      problems.push(`skills/${skill}/SKILL.md: ${(error as Error).message}`);
    }
  }
  try {
    for (const change of planSync(root))
      problems.push(
        change.content === null
          ? `${change.path}: not in shared/ (run npm run sync)`
          : `${change.path}: differs from shared/ (run npm run sync)`,
      );
  } catch (error) {
    problems.push(`shared: ${(error as Error).message}`);
  }
  for (const file of [
    ...markdownFiles(join(root, 'skills')),
    ...markdownFiles(join(root, 'evals')),
  ])
    problems.push(...checkFile(root, file, commands));
  return problems;
}
