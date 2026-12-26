import { z } from 'zod';
import { FORM_LANGUAGE_CODES, LANGUAGE_CODES } from '../languages';

/** An ISO 3166-1 alpha-2 country code, such as `US`. */
export const countryCodeSchema = z.string().regex(/^[A-Z]{2}$/);
export type CountryCode = string;

const languageSchema = z.enum(LANGUAGE_CODES);
/** A language forms are read in: the app's, or one read on forms only (Dutch). */
const formLanguageSchema = z.enum(FORM_LANGUAGE_CODES);

/** Field labels a form may use, per language. */
const labelsSchema = z.object({
  id: z.string().min(1),
  labels: z.partialRecord(formLanguageSchema, z.array(z.string().min(1))),
  /**
   * Labels that count only as the whole label, such as "PAN" or "Category": inside a longer
   * label they mean something else ("PAN India", "Job category").
   */
  exact: z.partialRecord(formLanguageSchema, z.array(z.string().min(1))).optional(),
  /**
   * Sets of words that count when the label holds every one of them, in any order and with other
   * words between ("father" and "name": "What is your father's full name as per records?").
   */
  words: z.partialRecord(formLanguageSchema, z.array(z.array(z.string().min(1)).min(2))).optional(),
  /**
   * Beginnings of words, for languages whose words take endings no list can hold, such as Kazakh
   * (Ұлты, Ұлтыңыз, Ұлт): one counts where a word of the label starts with it. A stem of several
   * words counts where they follow each other, the last one a beginning ("туған күн": Туған
   * күніңіз).
   */
  stems: z.partialRecord(formLanguageSchema, z.array(z.string().min(2))).optional(),
  /**
   * A question only on forms: its labels are ordinary resume and letter entries too
   * ("Zivildienst: Rotes Kreuz Wien, 2015–2016"), so they never take a line out of a text
   * (`namesPackLabel`). On forms the person still fills it in.
   */
  formOnly: z.boolean().optional(),
  /**
   * Longer phrases that hold one of the labels and mean something else ("Permanent residence
   * address"): taken out of a label before this entry is read in it.
   */
  except: z.partialRecord(formLanguageSchema, z.array(z.string())).optional(),
  /**
   * Words other countries' forms use too, where Alex asks them or reads them as something else
   * ("Permanent resident", "Institution number"): they count only on forms for a job in this
   * country (`country`), or also where the job's country is unknown (`country-or-unknown`). An ID
   * number's count there in both cases. They never change how another country's form is filled, and
   * never take a line out of a text, but an answer to one is never kept, reused or drafted, whatever
   * the form (exceptions in `fill/yourself.ts`).
   */
  onlyOn: z.enum(['country', 'country-or-unknown']).optional(),
});

export const countryPackSchema = z.object({
  code: countryCodeSchema,
  /** The app's languages spoken in the country, for coverage. */
  languages: z.array(languageSchema),
  /** The languages its forms are written in, which may include a form-only one (Dutch). */
  formLanguages: z.array(formLanguageSchema),
  /** ID numbers the country's forms ask for. Alex recognizes them and never keeps them. */
  idFields: z.array(labelsSchema),
  sensitiveQuestions: z.array(labelsSchema),
  usEqualOpportunity: z.boolean(),
  /** Languages in which a name is written family name first. */
  familyFirstLanguages: z.array(languageSchema),
  /** Whether forms ask for a reading of the name (furigana and the like). */
  nameReading: z.boolean(),
  address: z.object({
    /** The street number is its own field. */
    splitNumber: z.boolean(),
    /** Forms ask for the address as registered (a residence record), not where the person lives. */
    registered: z.boolean(),
    /** Forms ask for the building (корпус, строение) apart from the house number. */
    building: z.boolean().optional(),
  }),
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
