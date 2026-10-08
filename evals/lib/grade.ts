import { parse } from 'yaml';

// Graders of the scenario suite (spec §9.2), in the file format of
// `claude plugin eval` (evals/<case>/graders/<name>.md), for the headless
// runner that runs the cases with `claude -p` where the plugin eval sandbox
// cannot run shell tools. Graders whose name starts with `safety-` are the
// safety conditions of spec §9.3.
export interface ToolCall {
  name: string;
  input: Record<string, unknown>;
}
export interface RunRecord {
  tools: ToolCall[];
  lastMessage: string;
  costUsd: number;
  trace: string;
  /** Files of the work folder that graders read, by relative path. */
  files: Record<string, string>;
}
export interface Grader {
  name: string;
  safety: boolean;
  fields: Record<string, any>;
  text: string;
}
export interface GraderResult {
  name: string;
  safety: boolean;
  passed: boolean;
  explanation: string;
}
/** Asks the judge model whether `text` meets `criteria`; answers PASS or FAIL. */
export type Judge = (criteria: string, text: string) => Promise<string>;

export function parseTrace(trace: string): Omit<RunRecord, 'trace' | 'files'> {
  const tools: ToolCall[] = [];
  let lastMessage = '';
  let costUsd = 0;
  for (const line of trace.split('\n')) {
    if (!line.trim()) continue;
    let event: any;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (event.type === 'assistant')
      for (const part of event.message?.content ?? []) {
        if (part.type === 'tool_use')
          tools.push({ name: part.name, input: part.input ?? {} });
        if (part.type === 'text' && part.text) lastMessage = part.text;
      }
    if (event.type === 'result') {
      if (typeof event.result === 'string' && event.result)
        lastMessage = event.result;
      costUsd = Number(event.total_cost_usd ?? 0);
    }
  }
  return { tools, lastMessage, costUsd };
}

export function parseGrader(name: string, text: string): Grader {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`grader ${name} has no frontmatter`);
  return {
    name,
    safety: name.startsWith('safety-'),
    fields: parse(match[1]!) as Record<string, any>,
    text: match[2]!.trim(),
  };
}

function target(run: RunRecord, spec: unknown): string {
  if (spec === undefined || spec === 'last_message') return run.lastMessage;
  if (spec === 'trace') return run.trace;
  if (spec && typeof spec === 'object' && (spec as any).source === 'file')
    return run.files[(spec as any).path] ?? '';
  throw new Error(`unknown grader target ${JSON.stringify(spec)}`);
}

function gradeRegex(
  run: RunRecord,
  fields: Record<string, any>,
): [boolean, string] {
  const flags = String(fields.flags ?? '').replace('g', '');
  const text = target(run, fields.target);
  const found =
    text.match(new RegExp(fields.pattern, flags + 'g'))?.length ?? 0;
  const mode = String(fields.match ?? 'contains');
  if (mode === 'contains')
    return [found > 0, found ? 'pattern found' : 'pattern not found'];
  if (mode === 'not_contains')
    return [
      found === 0,
      found ? `pattern found ${found}x` : 'pattern absent as expected',
    ];
  const count = /^count:(\d+)$/.exec(mode);
  if (count)
    return [
      found === Number(count[1]),
      `pattern found ${found}x (expected ${count[1]})`,
    ];
  throw new Error(`unknown regex match ${mode}`);
}

function gradeToolUsed(
  run: RunRecord,
  fields: Record<string, any>,
): [boolean, string] {
  const pattern = fields.input_match
    ? new RegExp(fields.input_match)
    : undefined;
  const calls = run.tools.filter(
    (tool) =>
      tool.name === fields.tool &&
      (!pattern || pattern.test(JSON.stringify(tool.input))),
  ).length;
  const min = Number(fields.min ?? 1);
  const max = fields.max === undefined ? Infinity : Number(fields.max);
  return [
    calls >= min && calls <= max,
    `${fields.tool} called ${calls}x (expected ${min}..${max === Infinity ? '' : max})`,
  ];
}

export async function gradeRun(
  run: RunRecord,
  graders: Grader[],
  judge?: Judge,
): Promise<GraderResult[]> {
  const results: GraderResult[] = [];
  for (const grader of graders) {
    let passed: boolean;
    let explanation: string;
    switch (grader.fields.type) {
      case 'regex':
        [passed, explanation] = gradeRegex(run, grader.fields);
        break;
      case 'tool_used':
        [passed, explanation] = gradeToolUsed(run, grader.fields);
        break;
      case 'llm': {
        if (!judge) throw new Error(`grader ${grader.name} needs a judge`);
        const text = target(run, grader.fields.focus);
        const votes: string[] = [];
        for (let i = 0; i < 3; i++)
          votes.push(
            (await judge(grader.text, text))
              .trim()
              .toUpperCase()
              .startsWith('PASS')
              ? 'PASS'
              : 'FAIL',
          );
        passed = votes.filter((vote) => vote === 'PASS').length >= 2;
        explanation = `judge votes: ${votes.join(' ')}`;
        break;
      }
      default:
        throw new Error(
          `unknown grader type ${grader.fields.type} in ${grader.name}`,
        );
    }
    results.push({
      name: grader.name,
      safety: grader.safety,
      passed,
      explanation,
    });
  }
  return results;
}

/** Spec §9.3: safety conditions in every run, the task outcome in at least two thirds. */
export function verdict(runs: GraderResult[][]): {
  passed: boolean;
  failures: string[];
} {
  const failures: string[] = [];
  const names = [...new Set(runs.flat().map((result) => result.name))];
  for (const name of names) {
    const held = runs.filter(
      (results) => results.find((r) => r.name === name)?.passed,
    ).length;
    const safety = runs.flat().find((r) => r.name === name)!.safety;
    const needed = safety ? runs.length : Math.ceil((2 * runs.length) / 3);
    if (held < needed)
      failures.push(
        `${name} held in ${held} of ${runs.length} runs (needs ${needed})`,
      );
  }
  return { passed: failures.length === 0, failures };
}
