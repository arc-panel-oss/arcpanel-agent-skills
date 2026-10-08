import { applySync, planSync } from './lib/sync.js';

// npm run sync: copy shared/ into every skill (spec K4). Edits go to shared/.
const changes = planSync(process.cwd());
applySync(process.cwd(), changes);
for (const change of changes)
  console.log(
    `${change.content === null ? 'removed' : 'wrote'} ${change.path}`,
  );
console.log(`${changes.length} file(s) synced`);
