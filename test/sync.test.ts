import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fillSharedBlock, planSync, applySync } from '../scripts/lib/sync.js';

const START = '<!-- shared:safety:start -->';
const END = '<!-- shared:safety:end -->';

describe('fillSharedBlock', () => {
  it('replaces what is between the markers with the shared rules', () => {
    const text = `# Skill\n\n${START}\nold\n${END}\n\nRest\n`;
    expect(fillSharedBlock(text, '1. Read first.\n')).toBe(
      `# Skill\n\n${START}\n\n1. Read first.\n${END}\n\nRest\n`,
    );
  });

  it('fails when a marker is missing or repeated', () => {
    expect(() => fillSharedBlock('# Skill\n', 'x\n')).toThrow(/markers/);
    expect(() =>
      fillSharedBlock(`${START}\n${END}\n${START}\n${END}\n`, 'x\n'),
    ).toThrow(/markers/);
  });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'skills-sync-'));
  mkdirSync(join(root, 'shared'));
  writeFileSync(join(root, 'shared/safety.md'), '1. Read first.\n');
  writeFileSync(join(root, 'shared/errors.md'), '# Errors\n');
  writeFileSync(join(root, 'shared/profiles.md'), '# Profiles\n');
  for (const skill of ['arcpanel', 'arcpanel-sites']) {
    mkdirSync(join(root, 'skills', skill), { recursive: true });
    writeFileSync(
      join(root, 'skills', skill, 'SKILL.md'),
      `---\nname: ${skill}\n---\n\n${START}\n${END}\n`,
    );
  }
  return root;
}

describe('planSync and applySync', () => {
  it('lists every stale block and reference copy, then writes them', () => {
    const root = fixture();
    const plan = planSync(root);
    expect(plan.map((change) => change.path).sort()).toEqual([
      'skills/arcpanel-sites/SKILL.md',
      'skills/arcpanel-sites/references/errors.md',
      'skills/arcpanel-sites/references/profiles.md',
      'skills/arcpanel/SKILL.md',
      'skills/arcpanel/references/errors.md',
      'skills/arcpanel/references/profiles.md',
    ]);
    applySync(root, plan);
    expect(planSync(root)).toEqual([]);
    expect(
      readFileSync(join(root, 'skills/arcpanel/references/errors.md'), 'utf8'),
    ).toBe('# Errors\n');
    expect(
      readFileSync(join(root, 'skills/arcpanel/SKILL.md'), 'utf8'),
    ).toContain(`${START}\n\n1. Read first.\n${END}`);
  });

  it('finds an edited copy and a reference that shared/ no longer has', () => {
    const root = fixture();
    applySync(root, planSync(root));
    writeFileSync(
      join(root, 'skills/arcpanel/references/errors.md'),
      '# Edited\n',
    );
    writeFileSync(join(root, 'skills/arcpanel/references/old.md'), '# Old\n');
    const plan = planSync(root);
    expect(plan).toEqual([
      expect.objectContaining({ path: 'skills/arcpanel/references/errors.md' }),
      { path: 'skills/arcpanel/references/old.md', content: null },
    ]);
    applySync(root, plan);
    expect(existsSync(join(root, 'skills/arcpanel/references/old.md'))).toBe(
      false,
    );
  });
});
