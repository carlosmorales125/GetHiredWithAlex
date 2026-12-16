/** Where each English text is used, as context for translators. */
export interface KeyContext {
  /** The namespace, which is mostly one screen. */
  screen: string;
  /** Source lines that use the key, shortened, with their files. */
  uses: string[];
  /** A note written by hand, for texts that could be read two ways or have little room. */
  note?: string;
}

const MAX_USES = 3;
const MAX_LINE = 160;

/** Finds the lines that use each key: by its full name, or by a template that builds it. */
export function keyContexts(
  keys: string[],
  sources: { file: string; text: string }[],
  notes: Record<string, string> = {},
): Record<string, KeyContext> {
  const lines = sources.flatMap(({ file, text }) =>
    text.split('\n').map((line) => ({ file, line: line.trim() })),
  );
  const out: Record<string, KeyContext> = {};
  for (const key of keys) {
    const [screen = '', path = ''] = key.split(':');
    const quoted = (name: string) => [`'${name}'`, `"${name}"`, `\`${name}\``, `'${name}:`];
    const exact = [...quoted(path), `${screen}:${path}'`, `${screen}:${path}\``];
    // `kind.${kind}` builds "kind.link": look for the part before the first variable.
    const parts = path.split('.');
    const prefixes = parts.slice(0, -1).map((_, i) => `\`${parts.slice(0, i + 1).join('.')}.\${`);
    let found = lines.filter(({ line }) => exact.some((needle) => line.includes(needle)));
    if (found.length === 0) {
      found = lines.filter(({ line }) => prefixes.some((needle) => line.includes(needle)));
    }
    out[key] = {
      screen,
      uses: found.slice(0, MAX_USES).map(({ file, line }) => `${file}: ${line.slice(0, MAX_LINE)}`),
      ...(notes[key] ? { note: notes[key] } : {}),
    };
  }
  return out;
}
