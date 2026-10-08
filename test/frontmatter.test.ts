import { describe, expect, it } from 'vitest';
import {
  checkFrontmatter,
  checkBody,
  parseSkill,
} from '../scripts/lib/skill.js';

const valid = {
  name: 'arcpanel-sites',
  description: 'Manage web domains of an ArcPanel server with arc.',
  license: 'MIT',
  compatibility:
    'Requires arc (@arcpanel/cli) 0.2.0 or later and an ArcPanel server with REST API v2.',
  metadata: { version: '0.1.0' },
};

describe('parseSkill', () => {
  it('splits the frontmatter from the body and counts the body lines', () => {
    const skill = parseSkill(
      '---\nname: a\ndescription: b\n---\n\n# Title\n\nText\n',
    );
    expect(skill.frontmatter).toEqual({ name: 'a', description: 'b' });
    expect(skill.body).toBe('\n# Title\n\nText\n');
    expect(skill.bodyLines).toBe(4);
  });

  it('refuses a file without frontmatter', () => {
    expect(() => parseSkill('# Title\n')).toThrow(/frontmatter/);
  });
});

describe('checkFrontmatter', () => {
  it('accepts the allowed keys with a name equal to the folder', () => {
    expect(checkFrontmatter('arcpanel-sites', valid, '0.1.0')).toEqual([]);
  });

  it('refuses keys outside the allowed set', () => {
    expect(
      checkFrontmatter(
        'arcpanel-sites',
        { ...valid, 'allowed-tools': 'Bash' },
        '0.1.0',
      ),
    ).toEqual(['unknown frontmatter key allowed-tools']);
  });

  it('requires the name to equal the folder and follow the format', () => {
    expect(checkFrontmatter('arcpanel-mail', valid, '0.1.0')).toContain(
      'name arcpanel-sites differs from the folder arcpanel-mail',
    );
    for (const name of [
      'Arcpanel',
      'arc--panel',
      '-arc',
      'arc-',
      'a'.repeat(65),
    ])
      expect(checkFrontmatter(name, { ...valid, name }, '0.1.0')).toContain(
        `name ${name} is not a valid skill name`,
      );
  });

  it('limits the description to 1024 characters', () => {
    expect(
      checkFrontmatter(
        'arcpanel-sites',
        { ...valid, description: 'x'.repeat(1025) },
        '0.1.0',
      ),
    ).toEqual(['description is longer than 1024 characters']);
    expect(
      checkFrontmatter(
        'arcpanel-sites',
        { ...valid, description: '' },
        '0.1.0',
      ),
    ).toEqual(['description is missing']);
  });

  it('requires compatibility and the shared version', () => {
    const withoutCompatibility: Record<string, unknown> = { ...valid };
    delete withoutCompatibility.compatibility;
    expect(
      checkFrontmatter('arcpanel-sites', withoutCompatibility, '0.1.0'),
    ).toEqual(['compatibility is missing']);
    expect(
      checkFrontmatter(
        'arcpanel-sites',
        { ...valid, metadata: { version: '0.2.0' } },
        '0.1.0',
      ),
    ).toEqual(['metadata.version 0.2.0 differs from the plugin version 0.1.0']);
    expect(
      checkFrontmatter(
        'arcpanel-sites',
        { ...valid, metadata: { version: '0.1.0', owner: 'x' } },
        '0.1.0',
      ),
    ).toEqual(['unknown metadata key owner']);
  });
});

describe('checkBody', () => {
  it('allows at most 500 body lines', () => {
    expect(checkBody({ frontmatter: {}, body: '', bodyLines: 500 })).toEqual(
      [],
    );
    expect(checkBody({ frontmatter: {}, body: '', bodyLines: 501 })).toEqual([
      'body has 501 lines (at most 500)',
    ]);
  });
});
