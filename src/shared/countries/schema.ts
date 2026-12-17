import { z } from 'zod';
import { LANGUAGE_CODES } from '../languages';

/** An ISO 3166-1 alpha-2 country code, such as `US`. */
export const countryCodeSchema = z.string().regex(/^[A-Z]{2}$/);
export type CountryCode = string;

const languageSchema = z.enum(LANGUAGE_CODES);

/** Field labels a form may use, per language. */
const labelsSchema = z.object({
  id: z.string().min(1),
  labels: z.partialRecord(languageSchema, z.array(z.string().min(1))),
  /**
   * Labels that count only as the whole label, such as "PAN" or "Category": inside a longer
   * label they mean something else ("PAN India", "Job category").
   */
  exact: z.partialRecord(languageSchema, z.array(z.string().min(1))).optional(),
  /**
   * Sets of words that count when the label holds every one of them, in any order and with other
   * words between ("father" and "name": "What is your father's full name as per records?").
   */
  words: z.partialRecord(languageSchema, z.array(z.array(z.string().min(1)).min(2))).optional(),
});

export const countryPackSchema = z.object({
  code: countryCodeSchema,
  languages: z.array(languageSchema),
  formLanguages: z.array(languageSchema),
  /** ID numbers the country's forms ask for. Alex recognizes them and never keeps them. */
  idFields: z.array(labelsSchema),
  sensitiveQuestions: z.array(labelsSchema),
  usEqualOpportunity: z.boolean(),
  resume: z.object({
    photo: z.enum(['expected', 'common', 'avoid']),
    dateOfBirth: z.enum(['expected', 'common', 'avoid']),
    pageSize: z.enum(['A4', 'Letter']),
  }),
  sources: z
    .array(
      z.object({
        url: z.url(),
        read: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        covers: z.string().min(1),
      }),
    )
    .min(1),
  verified: z.boolean(),
});

export type CountryPack = z.infer<typeof countryPackSchema>;
