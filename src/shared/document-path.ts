import { z } from 'zod';
import { SECTIONS, type SectionName } from './resume';

/** The parts of a resume that edits can name: its sections and the summary. */
export type ResumeSection = SectionName | 'summary';

/**
 * Where an edit or a change is. For a resume: a section, the entry in it and, for entries with a
 * list (highlights, details, keywords, items), the line in that list. For a letter, `section` is
 * 'letter' and `item` is the paragraph, -1 for the greeting and -2 for the closing.
 */
export type DocumentPath = {
  section: ResumeSection | 'letter';
  item?: number | undefined;
  line?: number | undefined;
};

const SECTION_NAMES = ['summary', ...SECTIONS, 'letter'] as const;
export const LETTER_GREETING = -1;
export const LETTER_CLOSING = -2;

export const documentPathSchema = z.strictObject({
  section: z.enum(SECTION_NAMES),
  item: z.number().int().min(LETTER_CLOSING).max(1_000).optional(),
  line: z.number().int().min(0).max(1_000).optional(),
});

export const samePath = (one: DocumentPath, other: DocumentPath): boolean =>
  one.section === other.section && one.item === other.item && one.line === other.line;
