// Spec K5 and §9.1: every `arc <resource> <action>` and every flag written in
// skills/ and evals/ must exist in `arc commands --output json` of the pinned
// arc, so a renamed or removed command fails before it reaches users.
export interface ListedFlag {
  name: string;
  type: string;
  required: boolean;
  enum?: (string | number | boolean)[];
}
export interface ListedCommand {
  resource: string | null;
  action: string | null;
  positionals: string[];
  flags: ListedFlag[];
  kind: string;
  [field: string]: unknown;
}
export interface ArcCall {
  line: number;
  /** Resource, action and arguments before the first flag. */
  words: string[];
  /** Flag names without dashes and values. */
  flags: string[];
}

/** Flags every command has through commander. */
const ALWAYS = ['help', 'version'];

/** The code of a Markdown file: fenced blocks whole, inline spans elsewhere. */
function codeSegments(text: string): { line: number; code: string }[] {
  const segments: { line: number; code: string }[] = [];
  let fenced = false;
  text.split('\n').forEach((raw, index) => {
    if (/^\s*(```|~~~)/.test(raw)) {
      fenced = !fenced;
      return;
    }
    if (fenced) segments.push({ line: index + 1, code: raw });
    else
      for (const match of raw.matchAll(/`([^`]+)`/g))
        segments.push({ line: index + 1, code: match[1]! });
  });
  return segments;
}

function parseCall(line: number, piece: string): ArcCall | undefined {
  const tokens = piece.trim().split(/\s+/).filter(Boolean);
  const start = tokens.indexOf('arc');
  if (start < 0) return undefined;
  const words: string[] = [];
  const flags: string[] = [];
  for (const token of tokens.slice(start + 1)) {
    if (token.startsWith('--')) flags.push(token.slice(2).split('=')[0]!);
    else if (!flags.length) words.push(token.replace(/^["']|["']$/g, ''));
  }
  return words.length || flags.length ? { line, words, flags } : undefined;
}

export function findArcCalls(text: string): ArcCall[] {
  const calls: ArcCall[] = [];
  for (const { line, code } of codeSegments(text))
    for (const piece of code.split(/\|\||&&|[|;]|\$\(|\)/)) {
      const call = parseCall(line, piece);
      if (call) calls.push(call);
    }
  return calls;
}

function flagNames(command: ListedCommand): Set<string> {
  const names = new Set<string>();
  for (const flag of command.flags) {
    names.add(flag.name);
    if (flag.type === 'boolean' && !flag.name.startsWith('no-'))
      names.add(`no-${flag.name}`);
  }
  return names;
}

export function checkArcCalls(
  calls: ArcCall[],
  commands: ListedCommand[],
): string[] {
  const global = new Set(ALWAYS);
  for (const command of commands.filter((c) => c.kind === 'global'))
    for (const name of flagNames(command)) global.add(name);
  const problems: string[] = [];
  for (const call of calls) {
    const [resource, action] = call.words;
    const at = `line ${call.line}: arc`;
    let command: ListedCommand | undefined;
    let label = '';
    if (resource !== undefined) {
      if (resource.startsWith('<')) continue;
      const entries = commands.filter((c) => c.resource === resource);
      if (!entries.length) {
        problems.push(`${at} ${resource}: unknown command`);
        continue;
      }
      command =
        (action !== undefined && entries.find((c) => c.action === action)) ||
        entries.find((c) => c.action === null);
      if (!command) {
        if (action?.startsWith('<')) continue;
        problems.push(
          action === undefined
            ? `${at} ${resource}: missing action`
            : `${at} ${resource} ${action}: unknown command`,
        );
        continue;
      }
      label =
        ' ' + [command.resource, command.action].filter(Boolean).join(' ');
    }
    const allowed = command ? flagNames(command) : new Set<string>();
    for (const flag of call.flags)
      if (!allowed.has(flag) && !global.has(flag))
        problems.push(`${at}${label}: unknown flag --${flag}`);
  }
  return problems;
}
