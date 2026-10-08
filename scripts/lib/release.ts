// Release guard (spec §5): until @arcpanel/cli is on npm, the lockfile resolves
// arc and its SDK to the tarballs in vendor/; a release needs both from npm.
const PACKAGES = ['@arcpanel/cli', '@arcpanel/sdk'];

export function releaseProblems(lock: {
  packages: Record<string, { resolved?: string }>;
}): string[] {
  const problems: string[] = [];
  for (const name of PACKAGES) {
    const resolved = lock.packages[`node_modules/${name}`]?.resolved ?? '';
    if (!resolved.startsWith('https://registry.npmjs.org/'))
      problems.push(
        `${name} resolves to ${resolved || 'nothing'}, not the npm registry`,
      );
  }
  return problems;
}
