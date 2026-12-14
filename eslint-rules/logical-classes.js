// Bans Tailwind classes tied to a physical side (ml-2, text-left…). They don't mirror in
// right-to-left languages; use the logical versions (ms-2, text-start…) instead.

const PHYSICAL =
  /^(?:[^\s]*:)?!?-?(?:(?:scroll-)?[mp][lr]|left|right|border-[lr]|rounded-(?:[lr]|[tb][lr]))(?:-\S+)?!?$|^(?:[^\s]*:)?!?(?:text|float|clear)-(?:left|right)!?$/;
// `left` and `right` alone are not Tailwind classes.
const PLAIN_WORD = /^(?:left|right|[mp][lr])$/;
const CLASS_HELPERS = new Set(['cn', 'cva', 'clsx', 'twMerge']);

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      physical: '"{{name}}" does not mirror in right-to-left layouts. Use the logical class.',
    },
  },
  create(context) {
    const isClassContext = (node) =>
      context.sourceCode.getAncestors(node).some((parent) => {
        if (parent.type === 'JSXAttribute') return /^class(?:Name)?$/.test(parent.name.name);
        return parent.type === 'CallExpression' && CLASS_HELPERS.has(parent.callee.name);
      });

    const check = (node, text) => {
      if (typeof text !== 'string' || !isClassContext(node)) return;
      for (const name of text.split(/\s+/)) {
        if (PHYSICAL.test(name) && !PLAIN_WORD.test(name)) {
          context.report({ node, messageId: 'physical', data: { name } });
        }
      }
    };

    return {
      Literal: (node) => check(node, node.value),
      TemplateElement: (node) => check(node, node.value.cooked),
    };
  },
};
