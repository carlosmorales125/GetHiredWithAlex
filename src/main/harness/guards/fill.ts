import { withShekelsNamed } from '../../fill/jo-ps-lb';
import type { FillSetup } from '@shared/apply';
import type { CountryCode } from '@shared/countries';
import type { FormLanguage } from '@shared/languages';
import type { PersonalData, PersonalItem, SavedAnswer } from '@shared/personal';
import { fieldKey } from '../../fill/field-labels';
import {
  ALL_PAGE_PARTS,
  eeoOption,
  matchingOption,
  phoneCountries,
  resolveField,
  unusableAnswer,
  type FillSource,
  type FormField,
} from '../../fill/resolve';
import {
  holdsOtherSensitive,
  isNeverDrafted,
  isSensitiveLabel,
  labelLanguage,
  onlyYesNo,
  yourselfReason,
} from '../../fill/yourself';
import { yearsFromJobs, YEARS_RULE } from '../../personal/years';
import { normalizeQuestion } from '../../services/answer-bank-service';
import { isNeverKept } from './private-details';

/** A value about to go into a form field, with where it came from. */
export interface Fill {
  field: FormField;
  value: string;
  source:
    | FillSource
    /** Typed or picked by the user when Alex asked. */
    | { kind: 'user' }
    /** Written by a model for an open question. Only after the user reviewed it. */
    | { kind: 'draft'; reviewed: boolean };
}

export interface FillContext {
  items: readonly PersonalItem[];
  answers: readonly SavedAnswer[];
  /** The company the form is for, so an answer saved for another company isn't used. */
  company?: string | null;
  language?: FormLanguage;
  /** The country the job is in. Null or missing: unknown, which is not the US. */
  jobCountry?: CountryCode | null;
  now?: Date;
}

export type FillCheck =
  | { ok: true }
  | {
      ok: false;
      reason:
        | 'never_kept'
        /** A question the person answers on this form: a US equal-opportunity question on a
         * form for a job outside the US, or the job country's own sensitive questions. */
        | 'left_to_person'
        | 'no_source'
        | 'not_an_option'
        | 'eeo_not_chosen'
        | 'written_in_fact_field'
        | 'not_reviewed'
        | 'not_in_source';
    };

const SOURCES = new Set(['personal', 'answer_bank', 'calculation', 'user', 'draft']);
const EEO = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
const CHOICES = new Set<FormField['type']>(['select', 'radio']);
const same = (a: string, b: string) => a.trim() === b.trim();
const block = (reason: Extract<FillCheck, { ok: false }>['reason']): FillCheck => ({
  ok: false,
  reason,
});

/**
 * Whether a value alone is something Alex never keeps, whatever field it is for: the detectors
 * `checkFill` runs on every field, read with no question, so no field's label lets a number off
 * (a phone question lets a phone-shaped run off as a phone). Only the person's own phones, email
 * addresses and links, and a number written after "+", are let off. For a value whose field isn't
 * known yet, such as a directive for a later page.
 */
export function neverKeptAnyField(value: string, context: FillContext): boolean {
  const { phones, own } = ownDetails(context);
  return isNeverKept('', value, { packIds: false, phones, own });
}

/**
 * Whether a value the user gave for a field is something Alex never keeps, or a field the person
 * fills in themselves, as the fill guard reads it: for the field on this page, or, for one not on
 * it yet, the value by itself (`neverKeptAnyField`) and its label as a text field.
 */
export function neverKept(
  setup: Pick<FillSetup, 'items' | 'answers' | 'company' | 'language' | 'jobCountry'>,
  label: string,
  value: string,
  field: { label: string; type: string; options?: string[] | undefined } | undefined,
): boolean {
  const context: FillContext = {
    items: setup.items as PersonalItem[],
    answers: setup.answers,
    company: setup.company,
    language: setup.language,
    jobCountry: setup.jobCountry ?? null,
  };
  // A value held for a later page is checked strictly first, by itself: the field it lands in
  // isn't known, so no label may let an ID-shaped number off as a phone.
  if (!field && neverKeptAnyField(value, context)) return true;
  const check = checkFill(
    {
      field: {
        label: field?.label ?? label,
        type: (field?.type ?? 'text') as FormField['type'],
        ...(field?.options ? { options: field.options } : {}),
      },
      value,
      source: { kind: 'user' },
    },
    context,
  );
  return !check.ok && (check.reason === 'never_kept' || check.reason === 'left_to_person');
}

/** The person's own phones, and their email addresses and links, from Your details. */
function ownDetails(context: FillContext) {
  const phones = context.items.flatMap((item) =>
    item.kind === 'phone' ? [(item.data as PersonalData<'phone'>).number] : [],
  );
  // The person's own email addresses and links, which are never read as an ID number.
  const own = context.items.flatMap((item) =>
    item.kind === 'email'
      ? [(item.data as PersonalData<'email'>).address]
      : item.kind === 'link'
        ? [(item.data as PersonalData<'link'>).url]
        : [],
  );
  return { phones, own };
}

/**
 * Plain code, before anything goes into a form: the value has a real source that holds it, is
 * one of the field's options, is no demographic answer the user didn't choose, no written text
 * in a field for facts, and nothing Alex never keeps.
 */
export function checkFill(fill: Fill, context: FillContext): FillCheck {
  const { value, source } = fill;
  const jobCountry = context.jobCountry ?? null;
  // "(NIS)" is shekels in Palestine and beside it, not the Caribbean's insurance number.
  const field = withShekelsNamed(fill.field, jobCountry);
  // As `resolveField` reads the label, so the planner and the guard agree.
  const language = labelLanguage(field.label, context.language ?? 'en', jobCountry);
  const { phones, own } = ownDetails(context);
  // A yes or no choice asks no number, as `yourselfReason` reads it, so the planner and the
  // guard agree ("Do you have a valid passport?").
  const yesNo = onlyYesNo(field, language);
  // The job's and the person's own countries, whose phones a phone field's answer may be.
  const countries = phoneCountries(context.items, jobCountry);
  if (isNeverKept(field.label, value, { packIds: false, phones, own, yesNo, countries }))
    return block('never_kept');
  // The country packs' ID numbers (not a yes or no choice), and sensitive questions the person
  // answers on this form, whoever the value came from.
  const yourself = yourselfReason(field.label, language, jobCountry, { field });
  if (yourself === 'id') return block('never_kept');
  if (yourself === 'sensitive') return block('left_to_person');
  // Any country's sensitive question, on any form, as `resolveField` reads it: only the US
  // equal-opportunity questions are answered, and only when the label asks nothing else.
  const eeoKey = fieldKey(field.label, language);
  if (
    isSensitiveLabel(field.label, undefined, 'fill') &&
    !(eeoKey && EEO.has(eeoKey) && !holdsOtherSensitive(field.label))
  )
    return block('left_to_person');
  if (!source || typeof source !== 'object' || !SOURCES.has(source.kind)) return block('no_source');
  const notAnOption = CHOICES.has(field.type) && !(field.options ?? []).includes(value);

  const key = fieldKey(field.label, language);
  // The US answers are for US forms only, as `resolveField` reads them.
  if (key && EEO.has(key) && jobCountry !== 'US' && source.kind === 'personal')
    return block('left_to_person');
  if (key && EEO.has(key) && jobCountry === 'US') {
    if (source.kind === 'user') return notAnOption ? block('not_an_option') : { ok: true };
    if (source.kind !== 'personal' || !CHOICES.has(field.type)) return block('eeo_not_chosen');
    const eeo = context.items.find((item) => item.kind === 'eeo');
    const chosen = eeo ? (eeo.data as PersonalData<'eeo'>)[key as 'gender'] : 'decline';
    const expected = eeoOption(key, chosen, field.options ?? []);
    return expected === value ? { ok: true } : block('eeo_not_chosen');
  }
  if (source.kind === 'draft' && field.type !== 'textarea') return block('written_in_fact_field');
  // A model never wrote the answer to a question Alex never keeps or drafts.
  if (
    source.kind === 'draft' &&
    (isNeverDrafted(field.label, context.jobCountry ?? null) ||
      isNeverKept(field.label, field.label))
  )
    return block('left_to_person');
  if (notAnOption) return block('not_an_option');

  switch (source.kind) {
    case 'user':
      return { ok: true };
    case 'draft':
      return source.reviewed ? { ok: true } : block('not_reviewed');
    case 'answer_bank': {
      const saved = context.answers.find(({ id }) => id === source.answerId);
      // Saved for this question, and for any company or this one.
      const forThis =
        saved &&
        normalizeQuestion(saved.question) === normalizeQuestion(field.label) &&
        (saved.company === null ||
          (context.company !== null &&
            context.company !== undefined &&
            normalizeQuestion(saved.company) === normalizeQuestion(context.company)));
      // Never a row saved before Alex refused to keep such answers.
      if (!forThis || unusableAnswer(saved.question, saved.answer, countries))
        return block('not_in_source');
      const fits = CHOICES.has(field.type)
        ? matchingOption(saved.answer, field.options ?? []) === value
        : same(saved.answer, value);
      return fits ? { ok: true } : block('not_in_source');
    }
    case 'calculation': {
      const jobs = source.itemIds.map((id) => context.items.find((item) => item.id === id));
      // Counted years answer only a question about years of experience.
      if (key !== 'yearsExperience' || source.rule !== YEARS_RULE || jobs.length === 0) {
        return block('not_in_source');
      }
      if (jobs.some((job) => job?.kind !== 'job')) return block('not_in_source');
      const counted = yearsFromJobs(
        jobs.map((job) => job!.data as PersonalData<'job'>),
        null,
        context.now ?? new Date(),
      );
      return same(String(counted), value) ? { ok: true } : block('not_in_source');
    }
    case 'personal': {
      const cited = source.itemIds.map((id) => context.items.find((item) => item.id === id));
      if (cited.length === 0 || cited.some((item) => !item)) return block('not_in_source');
      const items = cited as PersonalItem[];
      // The value as Alex would find it from these items alone, or copied straight from one.
      // Only the value Alex would find for this field from these items, so a value can't be
      // borrowed from an item that answers something else, such as a demographic answer.
      // However the page asks for the parts of an address: a one-line address holds the house
      // number and complement only when the page has no fields of their own for them.
      // A field a model placed is read as placed, and `resolveField` checks again that code
      // would let a model place it at all.
      const placed = source.placed ? { key: source.placed, whose: 'self' as const } : undefined;
      const found = ALL_PAGE_PARTS.some((page) => {
        const again = resolveField(
          field,
          {
            items,
            bank: () => null,
            language,
            jobCountry,
            page,
            ...(context.now ? { now: context.now } : {}),
          },
          placed,
        );
        return again.kind === 'fill' && same(again.value, value);
      });
      return found ? { ok: true } : block('not_in_source');
    }
  }
}
