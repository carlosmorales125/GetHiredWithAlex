import {
  AlignmentType,
  Document,
  HeightRule,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlignTable,
  WidthType,
  type IParagraphOptions,
} from 'docx';
import type { Letter, TailoredResume } from '@shared/application';
import { isPresent, toMonth } from '../personal/from-resume';
import { documentFamilies } from './fonts';

/*
 * The Japanese resume form (履歴書), laid out after the Ministry of Health, Labour and Welfare's
 * example form of 2021 (厚生労働省履歴書様式例), which replaced the JIS example:
 * https://www.mhlw.go.jp/content/11600000/04.pdf (MHLW's leaflet on the new form) and
 * https://jsite.mhlw.go.jp/tokyo-roudoukyoku/content/contents/002307499.pdf (Tokyo Labour Bureau's
 * copy for job seekers, read 2026-12-17: its labels, the photo box with its size, gender as an
 * optional free box, and no boxes for commuting time, dependants or a spouse).
 *
 * The form is Japanese by nature, so its labels are Japanese whatever the documents' language.
 * Alex fills only what it keeps: the name and its reading, the address, phone and email, the
 * history and licences from the approved resume, and the reason for applying from the approved
 * letter. The photo, date of birth and gender stay empty for the person, as Alex never keeps them.
 * Years are Western, as the form allows ("数字はアラビア数字で").
 */

/** The form's own words. */
export const RIREKISHO_LABELS = {
  document: '履歴書',
  /** In file names: the Japanese documents call the tailored resume 履歴書 too. */
  fileName: '履歴書_定型',
  title: '履 歴 書',
  asOf: (year: number, month: number, day: number) => `${year}年${month}月${day}日現在`,
  reading: 'ふりがな',
  name: '氏名',
  dateOfBirth: '生年月日',
  birthBlank: '年　月　日生　（満　歳）',
  gender: '※性別',
  genderNote: '※「性別」欄：記載は任意です。未記載とすることも可能です。',
  photo: '写真をはる位置',
  photoNotes: [
    '写真をはる必要がある場合',
    '1. 縦36〜40mm 横24〜30mm',
    '2. 本人単身胸から上',
    '3. 裏面のりづけ',
  ],
  address: '現住所',
  postal: '〒',
  phone: '電話',
  email: 'E-mail',
  contact: '連絡先',
  contactNote: '（現住所以外に連絡を希望する場合のみ記入）',
  year: '年',
  month: '月',
  history: '学歴・職歴（各別にまとめて書く）',
  education: '学歴',
  work: '職歴',
  entered: '入学',
  graduated: '卒業',
  graduating: '卒業見込み',
  enrolled: '在学中',
  joined: '入社',
  left: '退社',
  current: '現在に至る',
  end: '以上',
  licences: '免許・資格',
  motivation: '志望の動機、特技、好きな学科、アピールポイントなど',
  wishes:
    '本人希望記入欄（特に給料・職種・勤務時間・勤務地・その他についての希望などがあれば記入）',
  notesTitle: '記入上の注意',
  notes: [
    '1. 鉛筆以外の黒又は青の筆記具で記入。',
    '2. 数字はアラビア数字で、文字はくずさず正確に書く。',
    '3. ※印のところは、該当するものを○で囲む。',
  ],
} as const;
const L = RIREKISHO_LABELS;

/** The person's own details, from Your details or the base resume. No model has seen them. */
export interface RirekishoPerson {
  /** Family name first. */
  name: string;
  /** In hiragana, only as the person typed it. */
  nameReading: string;
  postalCode: string;
  address: string;
  addressReading: string;
  phone: string;
  email: string;
}

/** A line of the history or licences: year and month (empty when unknown), and what happened. */
export interface RirekishoRow {
  year: string;
  month: string;
  text: string;
  align: 'start' | 'center' | 'end';
}

export interface Rirekisho {
  asOf: { year: number; month: number; day: number };
  person: RirekishoPerson;
  history: RirekishoRow[];
  licences: RirekishoRow[];
  /** Paragraphs of the approved letter, word for word. */
  motivation: string[];
  /** 本人希望記入欄: left for the person. */
  wishes: string;
}

interface YearMonth {
  year: number;
  month: number | null;
}

/** A resume date as a year and month; null when it can't be read. Never guessed. */
export function yearMonthOf(text: string): YearMonth | null {
  const value = text.normalize('NFKC').trim();
  if (!value) return null;
  const valid = (year: number, month: number | null): YearMonth | null =>
    month === null || (month >= 1 && month <= 12) ? { year, month } : null;
  const japanese = /(\d{4})\s*年\s*(?:(\d{1,2})\s*月)?/.exec(value);
  if (japanese) {
    return valid(Number(japanese[1]), japanese[2] ? Number(japanese[2]) : null);
  }
  const slash = /^(\d{4})[/.](\d{1,2})$/.exec(value);
  if (slash) return valid(Number(slash[1]), Number(slash[2]));
  const month = toMonth(value);
  if (!month) return null;
  const [year, part] = month.split('-');
  return valid(Number(year), part ? Number(part) : null);
}

const join = (...parts: string[]) =>
  parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' ');

/** An event in time: its rows stay together, in date order with the others. */
interface Event {
  when: YearMonth | null;
  rows: RirekishoRow[];
}
const row = (when: YearMonth | null, text: string): RirekishoRow => ({
  year: when ? String(when.year) : '',
  month: when?.month ? String(when.month) : '',
  text,
  align: 'start',
});
const keyOf = (when: YearMonth | null) =>
  when ? when.year * 100 + (when.month ?? 0) : Number.POSITIVE_INFINITY;
/** Dated first, in order; those without a date after them, as the resume lists them. */
const inOrder = (events: Event[]) =>
  events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => keyOf(a.event.when) - keyOf(b.event.when) || a.index - b.index)
    .flatMap(({ event }) => event.rows);

/** Whether a date is after today's month: a year alone counts only when it is a later year. */
const laterThan = (when: YearMonth, today: YearMonth) =>
  when.year > today.year || (when.year === today.year && (when.month ?? 0) > (today.month ?? 0));

/** An end date that is only planned: "expected 2027", 卒業予定, 卒業見込み. */
const EXPECTED = /expected|anticipated|予定|見込/iu;

function educationRows(resume: TailoredResume, today: YearMonth): RirekishoRow[] {
  const later = (when: YearMonth) => laterThan(when, today);
  return inOrder(
    resume.education.flatMap((school): Event[] => {
      const place = join(school.institution, school.field);
      if (!place && !school.degree.trim()) return [];
      const start = school.start.trim();
      const end = school.end.trim();
      if (!start && !end) return [{ when: null, rows: [row(null, join(place, school.degree))] }];
      const events: Event[] = [];
      if (start) {
        const when = yearMonthOf(start);
        events.push({ when, rows: [row(when, join(place, L.entered))] });
      }
      // 卒業 only for a readable end date that is past and not just planned: never a degree the
      // resume doesn't show as finished.
      const when = yearMonthOf(end);
      if (isPresent(end)) {
        events.push({ when: null, rows: [row(null, join(place, school.degree, L.enrolled))] });
      } else if (when && later(when)) {
        events.push({ when, rows: [row(when, join(place, school.degree, L.graduating))] });
      } else if (when && !EXPECTED.test(end)) {
        events.push({ when, rows: [row(when, join(place, school.degree, L.graduated))] });
      }
      // An end that can't be read: the school alone, with no claim about finishing.
      return events.length > 0
        ? events
        : [{ when: null, rows: [row(null, join(place, school.degree))] }];
    }),
  );
}

function workRows(
  resume: TailoredResume,
  today: YearMonth,
): { rows: RirekishoRow[]; current: boolean } {
  let current = false;
  const rows = inOrder(
    resume.work.flatMap((job): Event[] => {
      const company = job.company.trim();
      if (!company) return [];
      const start = yearMonthOf(job.start);
      const events: Event[] = [
        {
          when: start,
          rows: [
            row(start, join(company, L.joined)),
            ...(job.position.trim() ? [row(null, job.position.trim())] : []),
          ],
        },
      ];
      const end = job.end.trim();
      const when = yearMonthOf(end);
      // An end after today is a job the person still holds: no 退社 yet.
      if (isPresent(end) || (when && laterThan(when, today))) current = true;
      // 退社 only for a readable end date: an end that can't be read is left out, never guessed.
      else if (when) events.push({ when, rows: [row(when, join(company, L.left))] });
      return events;
    }),
  );
  return { rows, current };
}

/** Roughly how wide text is, in full-width characters. */
const graphemes = new Intl.Segmenter('ja', { granularity: 'grapheme' });
const WIDE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef]/u;
const widthOf = (text: string) =>
  [...graphemes.segment(text)].reduce(
    (sum, { segment }) => sum + (WIDE.test(segment) ? 1 : 0.5),
    0,
  );
/** What the reason-for-applying box holds, in full-width characters. */
export const MOTIVATION_WIDTH = 300;

/**
 * The letter's body, word for word, as much as fits the box: whole paragraphs, then whole
 * sentences of the next. Nothing is added, and no sentence is cut.
 */
function motivationOf(letter: Letter): string[] {
  const kept: string[] = [];
  let used = 0;
  for (const paragraph of letter.paragraphs.map((text) => text.trim()).filter(Boolean)) {
    const width = widthOf(paragraph);
    if (used + width <= MOTIVATION_WIDTH) {
      kept.push(paragraph);
      used += width;
      continue;
    }
    const sentences = paragraph.match(/[^。．！？.!?]+(?:[。．！？.!?]+[」』）)"']*\s*|$)/gu) ?? [
      paragraph,
    ];
    let part = '';
    for (const sentence of sentences) {
      if (used + widthOf(part + sentence) > MOTIVATION_WIDTH) break;
      part += sentence;
    }
    // Not even one sentence fits: the box stays empty rather than hold half a sentence.
    if (part.trim()) kept.push(part.trim());
    break;
  }
  return kept;
}

/** The form's rows, from the approved resume and letter and the person's own details. */
export function rirekishoOf(input: {
  resume: TailoredResume;
  letter: Letter;
  person: RirekishoPerson;
  today: Date;
}): Rirekisho {
  const { resume, letter, person, today } = input;
  const now = { year: today.getFullYear(), month: today.getMonth() + 1 };
  const heading = (text: string): RirekishoRow => ({ year: '', month: '', text, align: 'center' });
  const education = educationRows(resume, now);
  const work = workRows(resume, now);
  const history = [
    ...(education.length > 0 ? [heading(L.education), ...education] : []),
    ...(work.rows.length > 0 ? [heading(L.work), ...work.rows] : []),
    ...(work.current ? [row(null, L.current)] : []),
  ];
  const licences = inOrder(
    resume.certifications
      .filter(({ name }) => name.trim())
      .map((item) => {
        const when = yearMonthOf(item.date);
        return { when, rows: [row(when, item.name.trim())] };
      }),
  );
  const end: RirekishoRow = { year: '', month: '', text: L.end, align: 'end' };
  return {
    asOf: { ...now, day: today.getDate() },
    person,
    history: history.length > 0 ? [...history, end] : [],
    licences: licences.length > 0 ? [...licences, end] : [],
    motivation: motivationOf(letter),
    wishes: '',
  };
}

/** Every piece of text on the form, labels included, for the fonts and for checks. */
export function rirekishoText(form: Rirekisho): string {
  const { person } = form;
  return [
    ...Object.values(L).flatMap((value) => (typeof value === 'string' ? [value] : [])),
    ...L.photoNotes,
    ...L.notes,
    L.asOf(form.asOf.year, form.asOf.month, form.asOf.day),
    '0123456789',
    person.name,
    person.nameReading,
    person.postalCode,
    person.address,
    person.addressReading,
    person.phone,
    person.email,
    ...[...form.history, ...form.licences].flatMap(({ year, month, text }) => [year, month, text]),
    ...form.motivation,
    form.wishes,
  ].join('\n');
}

/** Rows the history and licence tables show at least, so the form looks like the printed one. */
const HISTORY_ROWS = 16;
const LICENCE_ROWS = 6;
const padded = (rows: readonly RirekishoRow[], least: number): RirekishoRow[] => [
  ...rows,
  ...Array.from({ length: Math.max(0, least - rows.length) }, () => row(null, '')),
];

const escape = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const STYLE = `
* { box-sizing: border-box; }
html { color: #000; background: #fff; }
body { margin: 0; font-family: var(--fonts); font-size: 10pt; line-height: 1.45; }
h1 { margin: 0; font-size: 18pt; font-weight: 700; letter-spacing: 0.3em; }
p { margin: 0; }
.page.second { break-before: page; }
.title-row { display: flex; align-items: flex-end; justify-content: space-between; margin-block-end: 2mm; }
.top { display: flex; gap: 4mm; align-items: flex-start; }
.top > table { flex: 1; }
table { width: 100%; border-collapse: collapse; margin-block-end: 3mm; }
th, td { border: 0.75pt solid #000; padding: 1mm 2mm; text-align: start; vertical-align: top; font-weight: 400; }
th { width: 22mm; font-size: 8.5pt; }
td.name { font-size: 16pt; height: 16mm; vertical-align: middle; }
td.reading, th.reading { font-size: 8.5pt; }
td.birth, td.gender { height: 9mm; vertical-align: middle; }
.photo { width: 30mm; height: 40mm; flex: none; border: 0.75pt dashed #000; padding: 2mm; font-size: 7pt; display: flex; flex-direction: column; justify-content: center; text-align: center; }
.photo p:first-child { font-size: 8pt; margin-block-end: 1mm; }
table.rows th.year, table.rows td.year { width: 14mm; text-align: center; }
table.rows th.month, table.rows td.month { width: 9mm; text-align: center; }
table.rows th:last-child { width: auto; text-align: center; }
table.rows td { height: 7.5mm; vertical-align: middle; }
td.center { text-align: center; }
td.end { text-align: end; }
td.box { height: 45mm; }
td.box.wishes { height: 35mm; }
td.box p + p { margin-block-start: 1mm; }
.note { font-size: 8pt; }
`;

/** The page the PDF is printed from: two A4 pages, the halves of MHLW's A3 form. */
export function rirekishoHtml(
  form: Rirekisho,
  options: { fontCss: string; title: string },
): string {
  const { person } = form;
  const fonts = documentFamilies('ja')
    .map((family) => `'${family}'`)
    .join(', ');
  const rowsTable = (label: string, rows: RirekishoRow[], least: number) =>
    [
      '<table class="rows">',
      `<thead><tr><th scope="col" class="year">${L.year}</th><th scope="col" class="month">${L.month}</th><th scope="col">${escape(label)}</th></tr></thead>`,
      '<tbody>',
      ...padded(rows, least).map(
        ({ year, month, text, align }) =>
          `<tr><td class="year">${escape(year)}</td><td class="month">${escape(month)}</td><td class="${align}">${escape(text)}</td></tr>`,
      ),
      '</tbody></table>',
    ].join('');
  const box = (label: string, paragraphs: string[], kind: string) =>
    [
      `<table class="box"><thead><tr><th scope="col" style="width:auto">${escape(label)}</th></tr></thead>`,
      `<tbody><tr><td class="box ${kind}">${paragraphs.map((text) => `<p>${escape(text)}</p>`).join('')}</td></tr></tbody></table>`,
    ].join('');
  const line = (label: string, value: string, extra = '') =>
    `<tr><th scope="row"${extra}>${escape(label)}</th><td${extra}>${escape(value)}</td></tr>`;
  const reading = (value: string) =>
    `<tr><th scope="row" class="reading">${L.reading}</th><td class="reading">${escape(value)}</td></tr>`;
  const address = [L.postal + person.postalCode.trim(), person.address.trim()]
    .filter((part) => part !== L.postal)
    .join(' ');
  return [
    '<!DOCTYPE html>',
    '<html lang="ja" dir="ltr">',
    '<head>',
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:">`,
    `<title>${escape(options.title)}</title>`,
    '<style>',
    options.fontCss,
    '@page { size: A4; margin: 12mm 14mm; }',
    `:root { --fonts: ${fonts}, sans-serif; }`,
    STYLE,
    '</style>',
    '</head>',
    '<body>',
    '<div class="page first">',
    `<div class="title-row"><h1>${L.title}</h1><p>${escape(L.asOf(form.asOf.year, form.asOf.month, form.asOf.day))}</p></div>`,
    '<div class="top">',
    '<table class="person"><tbody>',
    reading(person.nameReading),
    `<tr><th scope="row">${L.name}</th><td class="name">${escape(person.name)}</td></tr>`,
    // Left for the person: Alex never keeps a date of birth or gender.
    `<tr><th scope="row">${L.dateOfBirth}</th><td class="birth">${L.birthBlank}</td></tr>`,
    `<tr><th scope="row">${L.gender}</th><td class="gender"></td></tr>`,
    '</tbody></table>',
    `<div class="photo">${[L.photo, ...L.photoNotes].map((text) => `<p>${text}</p>`).join('')}</div>`,
    '</div>',
    '<table class="address"><tbody>',
    reading(person.addressReading),
    line(L.address, address),
    line(L.phone, person.phone),
    line(L.email, person.email),
    reading(''),
    `<tr><th scope="row">${L.contact}</th><td>${L.postal}<span class="note">${L.contactNote}</span></td></tr>`,
    line(L.phone, ''),
    line(L.email, ''),
    '</tbody></table>',
    rowsTable(L.history, form.history, HISTORY_ROWS),
    '</div>',
    '<div class="page second">',
    rowsTable(L.licences, form.licences, LICENCE_ROWS),
    box(L.motivation, form.motivation, 'motivation'),
    box(L.wishes, form.wishes ? [form.wishes] : [], 'wishes'),
    `<p class="note">${L.notesTitle}</p>`,
    ...[...L.notes, L.genderNote].map((text) => `<p class="note">${text}</p>`),
    '</div>',
    '</body>',
    '</html>',
  ].join('\n');
}

/** Twentieths of a point. */
const MM = 1440 / 25.4;
const twips = (mm: number) => Math.round(mm * MM);
const A4 = { width: 11906, height: 16838 };
const MARGIN = { top: twips(12), bottom: twips(12), left: twips(14), right: twips(14) };
const FULL = A4.width - MARGIN.left - MARGIN.right;

/** The same form as a Word file, with Word's own tables, for the person to finish. */
export async function rirekishoDocx(form: Rirekisho, options: { title: string }): Promise<Buffer> {
  const { person } = form;
  const font = { ascii: 'Arial', hAnsi: 'Arial', cs: 'Arial', eastAsia: 'Yu Gothic' };
  const paragraph = (text: string, extra: IParagraphOptions = {}, size?: number) =>
    new Paragraph({ ...extra, children: [new TextRun({ text, ...(size ? { size } : {}) })] });
  const cell = (
    paragraphs: Paragraph[],
    width: number,
    extra: Partial<ConstructorParameters<typeof TableCell>[0]> = {},
  ) =>
    new TableCell({
      children: paragraphs.length > 0 ? paragraphs : [new Paragraph({})],
      width: { size: width, type: WidthType.DXA },
      verticalAlign: VerticalAlignTable.CENTER,
      margins: { top: 40, bottom: 40, left: 100, right: 100 },
      ...extra,
    });
  const table = (widths: number[], rows: TableRow[]) =>
    new Table({
      width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
      columnWidths: widths,
      rows,
    });
  const gap = () => new Paragraph({ spacing: { after: 80 } });
  const small = 17;

  const label = twips(22);
  const photo = twips(32);
  const personWidth = FULL - photo;
  const personTable = new Table({
    width: { size: FULL, type: WidthType.DXA },
    columnWidths: [label, personWidth - label, photo],
    rows: [
      new TableRow({
        children: [
          cell([paragraph(L.reading, {}, small)], label),
          cell([paragraph(person.nameReading, {}, small)], personWidth - label),
          cell(
            [L.photo, ...L.photoNotes].map((text) =>
              paragraph(text, { alignment: AlignmentType.CENTER }, 14),
            ),
            photo,
            { rowSpan: 4 },
          ),
        ],
      }),
      new TableRow({
        height: { value: twips(16), rule: HeightRule.ATLEAST },
        children: [
          cell([paragraph(L.name, {}, small)], label),
          cell([paragraph(person.name, {}, 32)], personWidth - label),
        ],
      }),
      new TableRow({
        height: { value: twips(9), rule: HeightRule.ATLEAST },
        children: [
          cell([paragraph(L.dateOfBirth, {}, small)], label),
          cell([paragraph(L.birthBlank)], personWidth - label),
        ],
      }),
      new TableRow({
        height: { value: twips(9), rule: HeightRule.ATLEAST },
        children: [cell([paragraph(L.gender, {}, small)], label), cell([], personWidth - label)],
      }),
    ],
  });
  const address = [L.postal + person.postalCode.trim(), person.address.trim()]
    .filter((part) => part !== L.postal)
    .join(' ');
  const addressRow = (name: string, value: string, size?: number) =>
    new TableRow({
      children: [
        cell([paragraph(name, {}, small)], label),
        cell([paragraph(value, {}, size)], FULL - label),
      ],
    });
  const addressTable = table(
    [label, FULL - label],
    [
      addressRow(L.reading, person.addressReading, small),
      addressRow(L.address, address),
      addressRow(L.phone, person.phone),
      addressRow(L.email, person.email),
      addressRow(L.reading, '', small),
      addressRow(L.contact, `${L.postal}${L.contactNote}`),
      addressRow(L.phone, ''),
      addressRow(L.email, ''),
    ],
  );
  const year = twips(14);
  const month = twips(9);
  const alignment = {
    start: AlignmentType.START,
    center: AlignmentType.CENTER,
    end: AlignmentType.END,
  } as const;
  const rowsTable = (title: string, rows: RirekishoRow[], least: number) =>
    table(
      [year, month, FULL - year - month],
      [
        new TableRow({
          tableHeader: true,
          children: [
            cell([paragraph(L.year, { alignment: AlignmentType.CENTER }, small)], year),
            cell([paragraph(L.month, { alignment: AlignmentType.CENTER }, small)], month),
            cell(
              [paragraph(title, { alignment: AlignmentType.CENTER }, small)],
              FULL - year - month,
            ),
          ],
        }),
        ...padded(rows, least).map(
          (item) =>
            new TableRow({
              height: { value: twips(7.5), rule: HeightRule.ATLEAST },
              cantSplit: true,
              children: [
                cell([paragraph(item.year, { alignment: AlignmentType.CENTER })], year),
                cell([paragraph(item.month, { alignment: AlignmentType.CENTER })], month),
                cell(
                  [paragraph(item.text, { alignment: alignment[item.align] })],
                  FULL - year - month,
                ),
              ],
            }),
        ),
      ],
    );
  const box = (title: string, paragraphs: string[], height: number) =>
    table(
      [FULL],
      [
        new TableRow({ children: [cell([paragraph(title, {}, small)], FULL)] }),
        new TableRow({
          height: { value: twips(height), rule: HeightRule.ATLEAST },
          children: [
            cell(
              paragraphs.map((text) => paragraph(text, { spacing: { after: 60 } })),
              FULL,
              { verticalAlign: VerticalAlignTable.TOP },
            ),
          ],
        }),
      ],
    );

  const document = new Document({
    title: options.title,
    creator: 'Alex',
    styles: {
      default: {
        document: {
          run: { font, size: 20, language: { value: 'ja-JP', eastAsia: 'ja-JP' } },
        },
      },
    },
    sections: [
      {
        properties: { page: { size: A4, margin: MARGIN } },
        children: [
          new Paragraph({
            children: [new TextRun({ text: L.title, bold: true, size: 36 })],
          }),
          paragraph(L.asOf(form.asOf.year, form.asOf.month, form.asOf.day), {
            alignment: AlignmentType.END,
            spacing: { after: 80 },
          }),
          personTable,
          gap(),
          addressTable,
          gap(),
          rowsTable(L.history, form.history, HISTORY_ROWS),
          new Paragraph({ pageBreakBefore: true }),
          rowsTable(L.licences, form.licences, LICENCE_ROWS),
          gap(),
          box(L.motivation, form.motivation, 45),
          gap(),
          box(L.wishes, form.wishes ? [form.wishes] : [], 35),
          gap(),
          ...[L.notesTitle, ...L.notes, L.genderNote].map((text) => paragraph(text, {}, 16)),
        ],
      },
    ],
  });
  return Packer.toBuffer(document);
}
