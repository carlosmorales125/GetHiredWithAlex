import { ESLint } from 'eslint';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..', '..');
const eslint = new ESLint({ cwd: root });

/** Rules reported for `code` as if it lived in `file`, the repo's own config applied. */
async function flagged(code: string, file: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: join(root, file) });
  return result!.messages
    .filter((message) => message.ruleId === 'no-restricted-syntax')
    .map((message) => message.message);
}

const ELSEWHERE = 'src/main/services/command-service.ts';
const BROWSER = 'src/main/mcp/agent-browser.ts';

describe('only the browse guard makes a GuardedCall', () => {
  it.each([
    ['as GuardedCall', 'const a = x as GuardedCall;'],
    ['<GuardedCall>', 'const a = <GuardedCall>x;'],
    ['a qualified name', 'const a = x as browse.GuardedCall;'],
    ['an import type', "const a = x as import('./browse').GuardedCall;"],
    ['inside an array type', 'const a = x as GuardedCall[];'],
  ])('flags %s', async (_name, code) => {
    expect(await flagged(code, ELSEWHERE)).toHaveLength(1);
    expect(await flagged(code, BROWSER)).toHaveLength(1);
  });

  it('lets the browse guard itself assert one', async () => {
    expect(
      await flagged('const a = x as GuardedCall;', 'src/main/harness/guards/browse.ts'),
    ).toEqual([]);
  });

  it('flags blanket assertions only where the browser is driven', async () => {
    for (const code of [
      'const a = x as any;',
      'const a = x as never;',
      'const a = x as unknown as T;',
    ]) {
      expect(await flagged(code, BROWSER), code).toHaveLength(1);
      expect(await flagged(code, ELSEWHERE), code).toEqual([]);
    }
  });

  it('leaves ordinary code alone', async () => {
    expect(await flagged('const a = x as string; const b = x as unknown;', BROWSER)).toEqual([]);
  });
});
