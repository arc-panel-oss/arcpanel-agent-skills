import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
  readFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { runChecks } from '../scripts/lib/check.js';
import type { ListedCommand } from '../scripts/lib/arc-calls.js';

// The checks of spec §9.1 run on a copy of this repository with the command
// list of the pinned arc saved in test/fixtures/commands.json.
const commands: ListedCommand[] = JSON.parse(
  readFileSync('test/fixtures/commands.json', 'utf8'),
);
let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'skills-check-'));
  for (const folder of ['skills', 'shared', 'evals', '.claude-plugin'])
    cpSync(folder, join(root, folder), { recursive: true });
  cpSync('package.json', join(root, 'package.json'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('runChecks', () => {
  it('passes on the repository as committed', () => {
    expect(runChecks(root, commands)).toEqual([]);
  });

  it('reports a stale shared copy', () => {
    writeFileSync(
      join(root, 'skills/arcpanel/references/errors.md'),
      '# Edited\n',
    );
    expect(runChecks(root, commands)).toContain(
      'skills/arcpanel/references/errors.md: differs from shared/ (run npm run sync)',
    );
  });

  it('reports a broken relative link', () => {
    const file = join(root, 'skills/arcpanel-sites/SKILL.md');
    writeFileSync(
      file,
      readFileSync(file, 'utf8') + '\nSee [gone](references/gone.md).\n',
    );
    expect(runChecks(root, commands)).toContainEqual(
      expect.stringMatching(
        /^skills\/arcpanel-sites\/SKILL\.md:\d+: missing link target references\/gone\.md$/,
      ),
    );
  });

  it('reports a command that arc does not have, in skills and in evals', () => {
    const file = join(root, 'skills/arcpanel-sites/SKILL.md');
    writeFileSync(
      file,
      readFileSync(file, 'utf8') + '\nRun `arc websites list`.\n',
    );
    writeFileSync(
      join(root, 'evals/s1-connect/notes.md'),
      'Run `arc web-domains remove alice example.com`.\n',
    );
    const problems = runChecks(root, commands);
    expect(problems).toContainEqual(
      expect.stringMatching(
        /^skills\/arcpanel-sites\/SKILL\.md: line \d+: arc websites: unknown command$/,
      ),
    );
    expect(problems).toContain(
      'evals/s1-connect/notes.md: line 1: arc web-domains remove: unknown command',
    );
  });

  it('reports versions that differ between the plugin, the marketplace and the package', () => {
    const file = join(root, '.claude-plugin/plugin.json');
    const plugin = JSON.parse(readFileSync(file, 'utf8'));
    writeFileSync(file, JSON.stringify({ ...plugin, version: '9.9.9' }));
    expect(runChecks(root, commands)).toContain(
      '.claude-plugin/plugin.json: version 9.9.9 differs from package.json 0.1.0',
    );
  });

  it('reports a skill folder without SKILL.md', () => {
    cpSync(join(root, 'shared'), join(root, 'skills/arcpanel-empty'), {
      recursive: true,
    });
    expect(runChecks(root, commands)).toContain(
      'skills/arcpanel-empty: SKILL.md is missing',
    );
  });
});

it('keeps the command fixture equal to arc commands of the pinned arc', () => {
  const pinned = execFileSync(
    process.execPath,
    ['node_modules/@arcpanel/cli/bin/arc.js', 'commands', '--output', 'json'],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
  );
  expect(JSON.parse(pinned)).toEqual(commands);
});
