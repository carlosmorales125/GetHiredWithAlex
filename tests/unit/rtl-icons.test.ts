import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Icons that point left or right, or imply a reading direction. */
const DIRECTIONAL =
  /^(?:Arrow(?:Left|Right|BigLeft|BigRight)\w*|Chevron(?:Left|Right|sLeft|sRight)\w*|(?:Move|Corner\w*)(?:Left|Right)\w*|Undo\w*|Redo\w*|Reply\w*|Forward\w*|LogIn|LogOut|Send\w*|Indent\w*|Outdent\w*|ListEnd|ListStart|PanelLeft\w*|PanelRight\w*)$/;
const MIRRORED = /rtl:(?:rotate-180|-scale-x-100)/;

/** Uses of directional icons, in a component's source, that don't turn round in right to left. */
function unmirrored(source: string): string[] {
  const icons = new Set(
    [...source.matchAll(/import \{([^}]*)\} from 'lucide-react'/g)]
      .flatMap(([, names]) => names!.split(','))
      .map((name) =>
        name
          .trim()
          .split(/\s+as\s+/)
          .at(-1)!,
      )
      .filter((name) => DIRECTIONAL.test(name)),
  );
  const found: string[] = [];
  for (const icon of icons) {
    for (const [use] of source.matchAll(new RegExp(`<${icon}\\b[^>]*>`, 'g'))) {
      if (!MIRRORED.test(use)) found.push(use);
    }
  }
  return found;
}

describe('icons in right to left', () => {
  it('finds an arrow that keeps pointing the same way', () => {
    const source = `import { ArrowRight, ChevronLeft, ArrowUp } from 'lucide-react';
      <ArrowRight className="size-4" /> <ChevronLeft className="rtl:rotate-180" /> <ArrowUp />`;
    expect(unmirrored(source)).toEqual(['<ArrowRight className="size-4" />']);
  });

  it('turns every icon that points left or right round in the interface', () => {
    const root = join(import.meta.dirname, '../../src/renderer/src');
    const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.tsx'),
    );
    const found = files.flatMap((file) =>
      unmirrored(readFileSync(join(root, file), 'utf8')).map((use) => `${file}: ${use}`),
    );
    expect(found).toEqual([]);
  });
});
