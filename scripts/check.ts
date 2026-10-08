import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { ListedCommand } from './lib/arc-calls.js';
import { runChecks } from './lib/check.js';

// npm run check: the static checks of spec §9.1 against `arc commands` of the
// arc version pinned in package.json (devDependency @arcpanel/cli).
const require = createRequire(import.meta.url);
const cli = dirname(require.resolve('@arcpanel/cli/package.json'));
const version = (require('@arcpanel/cli/package.json') as { version: string })
  .version;
const commands = JSON.parse(
  execFileSync(
    process.execPath,
    [join(cli, 'bin/arc.js'), 'commands', '--output', 'json'],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
  ),
) as ListedCommand[];
const problems = runChecks(process.cwd(), commands);
for (const problem of problems) console.error(problem);
console.log(
  problems.length
    ? `${problems.length} problem(s) against arc ${version}`
    : `All checks passed against arc ${version} (${commands.length} commands)`,
);
process.exitCode = problems.length ? 1 : 0;
