import { describe, expect, it } from 'vitest';
import {
  findArcCalls,
  checkArcCalls,
  type ListedCommand,
} from '../scripts/lib/arc-calls.js';

function entry(
  resource: string | null,
  action: string | null,
  flags: string[] = [],
  extra: Partial<ListedCommand> = {},
): ListedCommand {
  return {
    resource,
    action,
    flags: flags.map((name) => ({
      name,
      type: name === 'dns' ? 'boolean' : 'string',
      required: false,
    })),
    positionals: [],
    kind: resource === null ? 'global' : 'json',
    ...extra,
  };
}
const commands: ListedCommand[] = [
  entry(null, null, [
    'profile',
    'output',
    'query',
    'dry-run',
    'yes',
    'wait',
    'input-json',
  ]),
  entry('web-domains', 'create', ['domain', 'dns']),
  entry('web-domains', 'get-logs', ['type', 'lines']),
  entry('whoami', null, [], { kind: 'json' }),
  entry('configure', null, [], { kind: 'local' }),
  entry('configure', 'list', [], { kind: 'local' }),
  entry('tasks', 'wait', [], { positionals: ['id'] }),
  entry('commands', null, ['resource'], { kind: 'local' }),
];

describe('findArcCalls', () => {
  it('finds calls in inline code and fenced blocks with their line numbers', () => {
    const text = [
      'Run `arc whoami --profile prod-read --output json` first.',
      '',
      '```bash',
      'arc web-domains create alice example.com --dns --dry-run --output json',
      'arc tasks wait 17 | jq .',
      '```',
      'The arc command is not a call; neither is `arcpanel` or @arcpanel/cli.',
    ].join('\n');
    expect(findArcCalls(text)).toEqual([
      { line: 1, words: ['whoami'], flags: ['profile', 'output'] },
      {
        line: 4,
        words: ['web-domains', 'create', 'alice', 'example.com'],
        flags: ['dns', 'dry-run', 'output'],
      },
      { line: 5, words: ['tasks', 'wait', '17'], flags: [] },
    ]);
  });

  it('skips placeholders and stops at shell separators', () => {
    expect(
      findArcCalls(
        '`arc <resource> <action> --help`; `arc whoami && ls --all`',
      ),
    ).toEqual([
      { line: 1, words: ['<resource>', '<action>'], flags: ['help'] },
      { line: 1, words: ['whoami'], flags: [] },
    ]);
  });

  it('reads the flag name before an equals sign, and arguments before the first flag only', () => {
    expect(
      findArcCalls('`arc web-domains get-logs u d --type=access --lines 50`'),
    ).toEqual([
      {
        line: 1,
        words: ['web-domains', 'get-logs', 'u', 'd'],
        flags: ['type', 'lines'],
      },
    ]);
  });
});

describe('checkArcCalls', () => {
  const at = (words: string[], flags: string[] = []) => ({
    line: 3,
    words,
    flags,
  });

  it('accepts known commands, their flags and the global flags', () => {
    expect(
      checkArcCalls(
        [
          at(['web-domains', 'create', 'u', 'd'], ['dns', 'no-dns', 'dry-run']),
          at(
            ['web-domains', 'get-logs', 'u', 'd'],
            ['type', 'output', 'query'],
          ),
          at(['whoami'], ['profile']),
          at(['configure'], ['profile']),
          at(['configure', 'list']),
          at(['tasks', 'wait', '17']),
          at(['commands'], ['resource', 'output']),
          at([], ['version']),
          at(['web-domains', 'create'], ['help']),
          at(['<resource>', '<action>'], ['help']),
        ],
        commands,
      ),
    ).toEqual([]);
  });

  it('reports unknown resources, actions and flags', () => {
    expect(
      checkArcCalls(
        [
          at(['websites', 'list']),
          at(['web-domains', 'remove', 'u', 'd']),
          at(['web-domains', 'get-logs', 'u', 'd'], ['tail']),
          at(['whoami'], ['no-profile']),
          at(['web-domains', 'get-logs'], ['no-type']),
        ],
        commands,
      ),
    ).toEqual([
      'line 3: arc websites: unknown command',
      'line 3: arc web-domains remove: unknown command',
      'line 3: arc web-domains get-logs: unknown flag --tail',
      'line 3: arc whoami: unknown flag --no-profile',
      'line 3: arc web-domains get-logs: unknown flag --no-type',
    ]);
  });

  it('takes the word after a single-word command as an argument only when no action matches', () => {
    expect(checkArcCalls([at(['configure', 'remove'])], commands)).toEqual([]);
    expect(checkArcCalls([at(['web-domains'])], commands)).toEqual([
      'line 3: arc web-domains: missing action',
    ]);
  });
});
