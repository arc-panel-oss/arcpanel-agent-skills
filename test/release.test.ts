import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { releaseProblems } from '../scripts/lib/release.js';

const lock = (resolved: string) => ({
  packages: {
    'node_modules/@arcpanel/cli': { version: '0.2.0', resolved },
    'node_modules/@arcpanel/sdk': {
      version: '0.2.0',
      resolved: 'https://registry.npmjs.org/@arcpanel/sdk/-/sdk-0.2.0.tgz',
    },
  },
});

it('refuses a release while arc resolves to a local tarball (spec §5)', () => {
  expect(
    releaseProblems(lock('file:vendor/arcpanel-cli-0.2.0-e3a2076.tgz')),
  ).toEqual([
    '@arcpanel/cli resolves to file:vendor/arcpanel-cli-0.2.0-e3a2076.tgz, not the npm registry',
  ]);
  expect(
    releaseProblems(
      lock('https://registry.npmjs.org/@arcpanel/cli/-/cli-0.2.0.tgz'),
    ),
  ).toEqual([]);
});

it('refuses the lockfile of this checkout until arc is on npm', () => {
  expect(
    releaseProblems(JSON.parse(readFileSync('package-lock.json', 'utf8'))),
  ).toHaveLength(2);
});
