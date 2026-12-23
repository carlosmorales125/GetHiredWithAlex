import { ESLint } from 'eslint';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..', '..');
// The rule reads only the syntax tree, so the snippets are linted without type information. With
// it, typescript-eslint's program read a file that exists from disk the first time it was linted
// on Linux, not the snippet given for it, and found no cast there.
const eslint = new ESLint({ cwd: root, overrideConfig: [tseslint.configs.disableTypeChecked] });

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

/** Every TypeScript file under `src/`, as a path from the repo's root. */
function sources(dir = 'src'): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

describe('the code as it is: only guards/browse.ts makes a GuardedCall (V-1)', () => {
  const MAKER = 'src/main/harness/guards/browse.ts';
  /** `as GuardedCall`, `<GuardedCall>x`, `as browse.GuardedCall`, `as import('…').GuardedCall`. */
  const CAST =
    /\bas\s+(?:[\w$.]+\.|import\([^)]*\)\.)?GuardedCall\b|<\s*(?:[\w$.]+\.)?GuardedCall\s*>/;
  const BLANKET = /\bas\s+(?:unknown|any|never)\b/;

  /** The places in a file that assert a GuardedCall: directly, or blanket within two lines of one. */
  function casts(text: string): number[] {
    const lines = text.split('\n');
    return lines.flatMap((line, at) => {
      const near = lines.slice(Math.max(0, at - 2), at + 3).join('\n');
      return CAST.test(line) || (BLANKET.test(line) && near.includes('GuardedCall'))
        ? [at + 1]
        : [];
    });
  }

  it('catches every way of asserting one', () => {
    for (const code of [
      'const a = x as GuardedCall;',
      'const a = <GuardedCall>x;',
      'const a = x as browse.GuardedCall;',
      "const a = x as import('./browse').GuardedCall;",
      'const a = x as unknown as GuardedCall;',
      'const a: GuardedCall =\n  x as unknown as never;',
    ]) {
      expect(casts(code), code).not.toEqual([]);
    }
    expect(casts('const calls: GuardedCall[] = check.calls;')).toEqual([]);
  });

  it('finds none outside the browse guard', () => {
    const files = sources();
    expect(files).toContain(MAKER);
    const found = files
      .filter((file) => file !== MAKER)
      .flatMap((file) =>
        casts(readFileSync(join(root, file), 'utf8')).map((line) => `${file}:${line}`),
      );
    expect(found).toEqual([]);
  });
});
