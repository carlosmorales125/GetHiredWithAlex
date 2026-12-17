import type { Letter, TailoredResume } from '@shared/application';
import type { ResumeSpot } from '@shared/countries/resume';
import type { SectionName } from '@shared/resume';

/**
 * What a document says, in order, before it becomes a PDF or a Word file. Both are made from the
 * same blocks, so they always hold the same text.
 */
export type Block =
  /** The person's name, at the top. */
  | { kind: 'title'; text: string }
  /** The headline under the name. */
  | { kind: 'subtitle'; text: string }
  | { kind: 'contact'; items: string[] }
  | { kind: 'heading'; text: string }
  /** A job, school or project: what and where, then when. */
  | { kind: 'entry'; title: string; meta: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'date'; text: string }
  | { kind: 'closing'; text: string }
  | { kind: 'signature'; text: string }
  /** A labelled empty spot the person fills in: Alex never keeps a photo or date of birth. */
  | { kind: 'spot'; name: ResumeSpot; text: string };

/** The user's own details. They stay on this computer and are only put in here. */
export interface Contact {
  name: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

/** The words a document needs, in the document's language. */
export interface DocumentWords {
  /** For file names. */
  resume: string;
  coverLetter: string;
  section: (name: SectionName | 'summary') => string;
  dates: (start: string, end: string) => string;
  degree: (degree: string, field: string) => string;
  titleAt: (title: string, place: string) => string;
  skillGroup: (name: string, skills: string) => string;
  languageLevel: (language: string, level: string) => string;
  list: (items: string[]) => string;
  /** Today, written out. */
  date: () => string;
  /** The label of an empty spot for a photo or date of birth. */
  spot: (name: ResumeSpot) => string;
}

const filled = (items: readonly string[]) => items.map((item) => item.trim()).filter(Boolean);

function header(contact: Contact): Block[] {
  const items = filled([contact.location, contact.email, contact.phone, ...contact.links]);
  return [
    ...(contact.name.trim() ? [{ kind: 'title', text: contact.name.trim() } as const] : []),
    ...(items.length > 0 ? [{ kind: 'contact', items } as const] : []),
  ];
}

function both(join: (a: string, b: string) => string, a: string, b: string) {
  const [first = '', second = ''] = [a.trim(), b.trim()];
  if (first && second) return join(first, second);
  return first || second;
}

const when = (words: DocumentWords, start: string, end: string) => both(words.dates, start, end);

/**
 * A tailored resume, signed with the user's details. `spots` are what the job's country expects on
 * a resume and Alex never keeps, left empty for the person.
 */
export function resumeBlocks(
  resume: TailoredResume,
  contact: Contact,
  words: DocumentWords,
  spots: readonly ResumeSpot[] = [],
): Block[] {
  const [title, ...rest] = header(contact);
  const blocks: Block[] = [
    ...(title ? [title] : []),
    ...(resume.label.trim() ? [{ kind: 'subtitle', text: resume.label.trim() } as const] : []),
    ...rest,
    ...spots.map((name) => ({ kind: 'spot', name, text: words.spot(name) }) as const),
  ];
  const section = (name: SectionName | 'summary', content: Block[]) => {
    if (content.length > 0) blocks.push({ kind: 'heading', text: words.section(name) }, ...content);
  };
  const entry = (what: string, meta: string, points: string[]): Block[] => {
    const items = filled(points);
    return [
      ...(what || meta ? [{ kind: 'entry', title: what, meta } as const] : []),
      ...(items.length > 0 ? [{ kind: 'bullets', items } as const] : []),
    ];
  };
  const meta = (place: string, start: string, end: string) =>
    filled([place, when(words, start, end)]).join(', ');

  section(
    'summary',
    resume.summary.trim() ? [{ kind: 'paragraph', text: resume.summary.trim() }] : [],
  );
  section(
    'work',
    resume.work.flatMap((job) =>
      entry(
        both(words.titleAt, job.position, job.company),
        meta(job.location, job.start, job.end),
        job.highlights,
      ),
    ),
  );
  section(
    'projects',
    resume.projects.flatMap((project) =>
      entry(project.name.trim(), meta(project.url, project.start, project.end), project.highlights),
    ),
  );
  section(
    'education',
    resume.education.flatMap((school) =>
      entry(
        both(words.titleAt, both(words.degree, school.degree, school.field), school.institution),
        when(words, school.start, school.end),
        school.details,
      ),
    ),
  );
  const skills = filled(
    resume.skills.map((group) => {
      const list = filled(group.keywords);
      if (list.length === 0) return '';
      return group.name.trim()
        ? words.skillGroup(group.name.trim(), words.list(list))
        : words.list(list);
    }),
  );
  section('skills', skills.length > 0 ? [{ kind: 'bullets', items: skills }] : []);
  section(
    'certifications',
    resume.certifications.flatMap((item) =>
      entry(both(words.titleAt, item.name, item.issuer), item.date.trim(), []),
    ),
  );
  section(
    'awards',
    resume.awards.flatMap((item) =>
      entry(both(words.titleAt, item.title, item.issuer), item.date.trim(), []),
    ),
  );
  const languages = filled(
    resume.languages.map((item) => both(words.languageLevel, item.language, item.level)),
  );
  section('languages', languages.length > 0 ? [{ kind: 'bullets', items: languages }] : []);
  for (const other of resume.other) {
    const items = filled(other.items);
    if (items.length === 0) continue;
    blocks.push(
      { kind: 'heading', text: other.title.trim() || words.section('other') },
      { kind: 'bullets', items },
    );
  }
  return blocks;
}

/** A cover letter, dated and signed with the user's details. */
export function letterBlocks(letter: Letter, contact: Contact, words: DocumentWords): Block[] {
  const paragraphs = filled([letter.greeting, ...letter.paragraphs]);
  return [
    ...header(contact),
    { kind: 'date', text: words.date() },
    ...paragraphs.map((text) => ({ kind: 'paragraph', text }) as const),
    ...(letter.closing.trim() ? [{ kind: 'closing', text: letter.closing.trim() } as const] : []),
    ...(contact.name.trim() ? [{ kind: 'signature', text: contact.name.trim() } as const] : []),
  ];
}

/** Every piece of text, in reading order. */
export function textOf(blocks: readonly Block[]): string[] {
  return blocks.flatMap((block) => {
    switch (block.kind) {
      case 'contact':
      case 'bullets':
        return block.items;
      case 'entry':
        return filled([block.title, block.meta]);
      case 'title':
      case 'subtitle':
      case 'heading':
      case 'paragraph':
      case 'date':
      case 'closing':
      case 'signature':
      case 'spot':
        return [block.text];
    }
  });
}
