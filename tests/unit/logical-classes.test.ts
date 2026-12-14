import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';
import rule from '../../eslint-rules/logical-classes.js';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});
const bad = (code: string, ...names: string[]) => ({
  code,
  errors: names.map((name) => ({ messageId: 'physical', data: { name } })),
});

tester.run('logical-classes', rule, {
  valid: [
    '<p className="ms-2 pe-4 start-0 text-start border-s rounded-e" />',
    '<p className="mx-auto leading-6 plain left" />',
    'const note = "left-handed and ml-model";',
    'cn("ps-2", active && "end-0")',
  ],
  invalid: [
    bad('<p className="ml-2 flex" />', 'ml-2'),
    bad('<p className="text-left -mr-1" />', 'text-left', '-mr-1'),
    bad('<p className="sm:hover:pl-4 !right-0" />', 'sm:hover:pl-4', '!right-0'),
    bad('<p className={`left-0 ${x}`} />', 'left-0'),
    bad('<p className={open ? "pr-1" : "pe-1"} />', 'pr-1'),
    bad('cn("border-l", { "rounded-tr-md": on })', 'border-l', 'rounded-tr-md'),
    bad('cva("pl-1", { variants: { size: { sm: "text-right" } } })', 'pl-1', 'text-right'),
  ],
});
