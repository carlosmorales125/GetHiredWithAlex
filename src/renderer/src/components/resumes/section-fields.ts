import type { SectionName } from '@shared/resume';

/**
 * What the form shows for each section: the value's key and the key of its label. `lines` are typed
 * into one field, one per line. `points` each have a field of their own and can be put in order.
 */
export const SECTION_FIELDS = {
  work: {
    fields: [
      ['position', 'position'],
      ['company', 'company'],
      ['location', 'place'],
      ['start', 'start'],
      ['end', 'end'],
    ],
    points: 'highlights',
  },
  education: {
    fields: [
      ['institution', 'institution'],
      ['degree', 'degree'],
      ['field', 'field'],
      ['start', 'start'],
      ['end', 'end'],
    ],
    points: 'details',
  },
  skills: { fields: [['name', 'group']], lines: 'keywords' },
  projects: {
    fields: [
      ['name', 'name'],
      ['url', 'url'],
      ['start', 'start'],
      ['end', 'end'],
    ],
    points: 'highlights',
  },
  certifications: {
    fields: [
      ['name', 'name'],
      ['issuer', 'issuer'],
      ['date', 'date'],
    ],
  },
  awards: {
    fields: [
      ['title', 'award'],
      ['issuer', 'issuer'],
      ['date', 'date'],
    ],
  },
  languages: {
    fields: [
      ['language', 'language'],
      ['level', 'level'],
    ],
  },
  other: { fields: [['title', 'heading']], points: 'items' },
} as const satisfies Record<
  SectionName,
  { fields: readonly (readonly [string, string])[]; lines?: string; points?: string }
>;

export type PointsKey = 'highlights' | 'details' | 'items';

export const BASICS = [
  ['name', 'fullName'],
  ['label', 'label'],
  ['email', 'email'],
  ['phone', 'phone'],
  ['location', 'place'],
] as const;
