import { expect, it } from 'vitest';
import { relativeLinks } from '../scripts/lib/links.js';

it('lists relative link targets without anchors, skipping web links, anchors and code', () => {
  const text = [
    'See [errors](references/errors.md#exit-codes) and [site](https://arcpanel.example).',
    '[top](#safety) [mail](mailto:a@example.test)',
    '`[not](a-link.md)`',
    '```',
    '[inside](code.md)',
    '```',
    '![diagram](images/flow.svg)',
  ].join('\n');
  expect(relativeLinks(text)).toEqual([
    { line: 1, target: 'references/errors.md' },
    { line: 7, target: 'images/flow.svg' },
  ]);
});

it('skips the YAML frontmatter', () => {
  const text = [
    '---',
    'pattern: "--profile[ =](test|test-admin)( |$)"',
    '---',
    '',
    '[real](missing.md)',
  ].join('\n');
  expect(relativeLinks(text)).toEqual([{ line: 5, target: 'missing.md' }]);
});
