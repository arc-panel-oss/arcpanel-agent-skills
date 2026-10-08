import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { releaseProblems } from './lib/release.js';

// npm run release:verify: run before tagging a release on main.
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const problems = releaseProblems(lock);
try {
  execFileSync('git', ['rev-parse', '--verify', `refs/tags/v${pkg.version}`], {
    stdio: 'ignore',
  });
} catch {
  problems.push(`tag v${pkg.version} does not exist`);
}
for (const problem of problems) console.error(problem);
if (problems.length) process.exitCode = 1;
else console.log(`Release v${pkg.version} can be published`);
