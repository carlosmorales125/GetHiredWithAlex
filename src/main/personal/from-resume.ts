import { ZodError } from 'zod';
import {
  personalKinds,
  type PersonalData,
  type PersonalInput,
  type PersonalItem,
  type PersonalKind,
} from '@shared/personal';
import type { Resume } from '@shared/resume';

/** Month names in the languages resumes are most often written in. */
const MONTHS: readonly (readonly string[])[] = [
  ['jan', 'ene', 'janv', 'jän', 'gen', 'янв'],
  ['feb', 'fév', 'fev', 'февр'],
  ['mar', 'mär', 'мар'],
  ['apr', 'abr', 'avr', 'апр'],
  ['may', 'mai', 'mag', 'mayo', 'май', 'мая'],
  ['jun', 'juin', 'giu', 'июн'],
  ['jul', 'juil', 'lug', 'июл'],
  ['aug', 'ago', 'août', 'aoû', 'авг'],
  ['sep', 'set', 'сент'],
  ['oct', 'okt', 'out', 'ott', 'окт'],
  ['nov', 'ноя'],
  ['dec', 'dic', 'déc', 'dez', 'дек'],
];

const two = (month: number) => String(month).padStart(2, '0');

/**
 * A resume date as "2020-06", or "2016" when only the year is known. "Present" and anything
 * unclear give "".
 */
export function toMonth(text: string): string {
  const value = text.trim().toLowerCase();
  let found = /^(\d{4})-(\d{1,2})$/.exec(value);
  if (found) return `${found[1]}-${two(Number(found[2]))}`;
  found = /^(\d{1,2})[/.](\d{4})$/.exec(value);
  if (found && Number(found[1]) >= 1 && Number(found[1]) <= 12) {
    return `${found[2]}-${two(Number(found[1]))}`;
  }
  const year = /\b(\d{4})\b/.exec(value)?.[1];
  if (!year) return '';
  const words = value.match(/\p{L}+/gu) ?? [];
  const month = MONTHS.findIndex((names) =>
    words.some((word) => names.some((name) => word.startsWith(name))),
  );
  return month === -1 ? year : `${year}-${two(month + 1)}`;
}

/** "Present", "current" and the like in a resume's end date. */
const NOW =
  /^(?:present|current|now|today|ongoing|actual(?:idad)?|presente|hoy|aujourd'hui|heute|atual|attuale|настоящее|至今|现在|現在|在学中|在籍中)/iu;

/** Whether a resume's end date says the person is still there. */
export const isPresent = (text: string) => NOW.test(text.trim());

const POSTAL = /^(.*?)\s*\b(\d{4,6}(?:-\d{4})?|[A-Z]\d[A-Z] ?\d[A-Z]\d)$/;

/** "1420 Juniper Street, Apt 3B, Decatur, GA 30030" in its parts. */
function addressOf(location: string): PersonalData<'address'> {
  const parts = location
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  let postalCode = '';
  const last = parts.at(-1);
  if (last) {
    const found = POSTAL.exec(last);
    if (found) {
      postalCode = found[2]!;
      if (found[1]) parts[parts.length - 1] = found[1];
      else parts.pop();
    }
  }
  const region = parts.length >= 2 ? parts.pop()! : '';
  const city = parts.pop() ?? '';
  return personalKinds.address.parse({ street: parts.join(', '), city, region, postalCode });
}

function linkOf(url: string): PersonalData<'link'> {
  const full = /^[a-z]+:\/\//i.test(url) ? url : `https://${url}`;
  const host = (() => {
    try {
      return new URL(full).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  })();
  const type = host.endsWith('linkedin.com')
    ? 'linkedin'
    : host === 'github.com'
      ? 'github'
      : 'website';
  return personalKinds.link.parse({ type, url: full });
}

const fold = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
const digits = (text: string) => text.replace(/\D/g, '');

/** What makes two items of a kind the same thing. */
const sameness: Partial<Record<PersonalKind, (data: never) => string>> = {
  email: (data: PersonalData<'email'>) => fold(data.address),
  phone: (data: PersonalData<'phone'>) => digits(data.number),
  link: (data: PersonalData<'link'>) => fold(data.url.replace(/^[a-z]+:\/\/(www\.)?/i, '')),
  job: (data: PersonalData<'job'>) => `${fold(data.company)}|${fold(data.title)}|${data.start}`,
  school: (data: PersonalData<'school'>) => `${fold(data.school)}|${fold(data.degree)}`,
  certification: (data: PersonalData<'certification'>) => fold(data.name),
  skill: (data: PersonalData<'skill'>) => fold(data.name),
};

/**
 * What a resume says that Your details doesn't have yet, for the user to confirm item by item.
 * Plain code: nothing is guessed, and nothing is saved here.
 */
export function fromResume(resume: Resume, existing: readonly PersonalItem[]): PersonalInput[] {
  const found: PersonalInput[] = [];
  // An entry too long to keep is left out, not the whole resume.
  const add = (make: () => PersonalInput) => {
    try {
      found.push(make());
    } catch (error) {
      if (!(error instanceof ZodError)) throw error;
    }
  };
  const { basics } = resume;

  const [firstName = '', ...rest] = basics.name.trim().split(/\s+/).filter(Boolean);
  const hasPerson = existing.some(
    (item) => item.kind === 'person' && (item as PersonalItem<'person'>).data.firstName,
  );
  if (firstName && !hasPerson) {
    add(() => ({
      kind: 'person',
      data: personalKinds.person.parse({ firstName, lastName: rest.join(' ') }),
    }));
  }
  if (basics.email.trim()) {
    add(() => ({ kind: 'email', data: personalKinds.email.parse({ address: basics.email }) }));
  }
  if (basics.phone.trim()) {
    add(() => ({ kind: 'phone', data: personalKinds.phone.parse({ number: basics.phone }) }));
  }
  const hasAddress = existing.some((item) => item.kind === 'address');
  if (basics.location.trim() && !hasAddress) {
    add(() => ({ kind: 'address', data: addressOf(basics.location) }));
  }
  for (const url of basics.links) if (url.trim()) add(() => ({ kind: 'link', data: linkOf(url) }));

  for (const work of resume.work) {
    if (!work.company.trim() && !work.position.trim()) continue;
    const place = addressOf(work.location);
    const current = NOW.test(work.end.trim());
    add(() => ({
      kind: 'job',
      data: personalKinds.job.parse({
        company: work.company,
        title: work.position,
        start: toMonth(work.start),
        end: current ? '' : toMonth(work.end),
        current,
        city: place.city,
        region: place.region,
        accomplishments: work.highlights.join('\n'),
      }),
    }));
  }
  for (const school of resume.education) {
    if (!school.institution.trim()) continue;
    add(() => ({
      kind: 'school',
      data: personalKinds.school.parse({
        school: school.institution,
        degree: school.degree,
        field: school.field,
        graduation: toMonth(school.end),
        expected: NOW.test(school.end.trim()),
      }),
    }));
  }
  for (const certification of resume.certifications) {
    if (!certification.name.trim()) continue;
    add(() => ({
      kind: 'certification',
      data: personalKinds.certification.parse({
        name: certification.name,
        issuer: certification.issuer,
        issued: toMonth(certification.date),
      }),
    }));
  }
  for (const group of resume.skills) {
    const names = group.keywords.length > 0 ? group.keywords : [group.name];
    for (const name of names) {
      if (name.trim()) add(() => ({ kind: 'skill', data: personalKinds.skill.parse({ name }) }));
    }
  }

  // Only what isn't there yet, each thing once.
  const seen = new Set(
    existing.flatMap((item) => {
      const key = sameness[item.kind];
      return key ? [`${item.kind}:${key(item.data as never)}`] : [];
    }),
  );
  return found.filter((item) => {
    const key = sameness[item.kind];
    if (!key) return true;
    const id = `${item.kind}:${key(item.data as never)}`;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
