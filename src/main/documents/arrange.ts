/** A piece of text on a page. `y` grows upwards, as in PDF files. */
export interface TextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  /** Font size. */
  size: number;
  dir: string;
}

interface Segment {
  text: string;
  start: number;
  end: number;
}
type Row = TextItem[];

/** A wider gap than this, in font sizes, is layout and not a space. */
const COLUMN_GAP = 1.5;
/** Fewer lines than this side by side are a detail of the layout, not columns. */
const MIN_COLUMN_LINES = 8;

const isRightToLeft = (items: TextItem[]) =>
  items.filter(({ dir }) => dir === 'rtl').length > items.length / 2;

function toRows(items: TextItem[]): Row[] {
  const rows: Row[] = [];
  for (const item of [...items].sort((a, b) => b.y - a.y)) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0]!.y - item.y) < item.size / 2) row.push(item);
    else rows.push([item]);
  }
  return rows;
}

/** Puts the pieces of one line together, split where there is a wide gap. */
function toSegments(row: Row): Segment[] {
  const backwards = isRightToLeft(row);
  const segments: Segment[] = [];
  let before: TextItem | undefined;
  for (const item of [...row].sort((a, b) => (backwards ? b.x - a.x : a.x - b.x))) {
    const [left, right] = backwards ? [item, before] : [before, item];
    const gap = left && right ? (right.x - (left.x + left.width)) / item.size : Infinity;
    const last = segments.at(-1);
    if (!last || gap > COLUMN_GAP) {
      segments.push({ text: item.text.trim(), start: item.x, end: item.x + item.width });
    } else {
      last.text = `${last.text}${gap > 0.15 ? ' ' : ''}${item.text.trim()}`;
      last.start = Math.min(last.start, item.x);
      last.end = Math.max(last.end, item.x + item.width);
    }
    before = item;
  }
  return segments;
}

/** Finds where the second column begins, if the page has two columns of running text. */
function findGutter(rows: Segment[][]): number | null {
  const segments = rows.flat();
  const leftEdge = Math.min(...segments.map(({ start }) => start));
  const starts = new Map<number, number>();
  for (const { start } of segments) {
    if (start < leftEdge + 50) continue;
    const place = Math.round(start / 3);
    starts.set(place, (starts.get(place) ?? 0) + 1);
  }
  const [place, count] = [...starts].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
  if (count < MIN_COLUMN_LINES) return null;
  const gutter = place * 3 - 2;
  const left = segments.filter(({ end }) => end <= gutter);
  const right = segments.filter(({ start }) => start >= gutter);
  const across = segments.length - left.length - right.length;
  if (left.length < MIN_COLUMN_LINES || across > segments.length * 0.2) return null;
  // A column of dates belongs to the lines next to it.
  const isDates = (side: Segment[]) =>
    side.filter(({ text }) => text.length <= 30 && /\p{Nd}{4}/u.test(text)).length >
    side.length / 2;
  return isDates(left) || isDates(right) ? null : gutter;
}

/** Puts the text of one page into lines, in the order a person would read them. */
export function arrangeLines(items: TextItem[]): string[] {
  const pieces = items.filter(({ text }) => text.trim());
  const rows = toRows(pieces).map(toSegments);
  const lineOf = (row: Segment[]) => row.map(({ text }) => text).join('\t');
  const gutter = rows.length > 0 ? findGutter(rows) : null;
  if (gutter === null) return rows.map(lineOf);

  const lines: string[] = [];
  let [first, second]: [string[], string[]] = [[], []];
  const finishColumns = () => {
    lines.push(...first, ...second);
    [first, second] = [[], []];
  };
  const backwards = isRightToLeft(pieces);
  for (const row of rows) {
    if (row.some(({ start, end }) => start < gutter && end > gutter)) {
      finishColumns();
      lines.push(lineOf(row));
      continue;
    }
    const left = row.filter(({ start }) => start < gutter);
    const right = row.filter(({ start }) => start >= gutter);
    const [near, far] = backwards ? [right, left] : [left, right];
    if (near.length > 0) first.push(lineOf(near));
    if (far.length > 0) second.push(lineOf(far));
  }
  finishColumns();
  return lines;
}
