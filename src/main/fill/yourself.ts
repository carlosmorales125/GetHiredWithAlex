import { COUNTRY_PACKS, type CountryCode, type CountryPack } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { holds, labelKey, normalizeLabel, YES_NO } from './field-labels';
import type { FormField } from './resolve';

/** Why Alex leaves a field to the person: an ID number, or a sensitive question. */
export type YourselfReason = 'id' | 'sensitive';

type Packs = Readonly<Record<CountryCode, CountryPack>>;
type Labelled = CountryPack['idFields'];

/** The US equal-opportunity questions, answered from the US answers on US forms only. */
const US_EQUAL_OPPORTUNITY = new Set(['gender', 'ethnicity', 'disability', 'veteran']);

/** Whether a label holds one of these labels, in any of their languages: whole words, or anywhere in scripts without spaces. */
function names(label: string, fields: Labelled): boolean {
  const text = normalizeLabel(label);
  if (!text) return false;
  return fields.some(({ labels }) =>
    Object.values(labels).some((list) =>
      (list ?? []).some((one) => {
        const synonym = normalizeLabel(one);
        return synonym !== '' && holds(text, synonym);
      }),
    ),
  );
}

/** Whether a label asks for an ID number of any country Alex has a pack for. */
export function isIdLabel(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return Object.values(packs).some((pack) => names(label, pack.idFields));
}

/** A list or radio buttons whose only choices are yes and no, in the form's language or English. */
function onlyYesNo(field: Pick<FormField, 'type' | 'options'>, language: LanguageCode): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const options = field.options ?? [];
  const words = new Set(
    [YES_NO[language], YES_NO.en].flatMap(({ yes, no }) => [...yes, ...no]).map(normalizeLabel),
  );
  return options.length > 0 && options.every((option) => words.has(normalizeLabel(option)));
}

/**
 * Whether the person fills this field in themselves, and why. Alex never fills, plans or asks
 * for it: ID numbers of every country (unless the field's only choices are yes and no), the job country's sensitive questions, and the US
 * equal-opportunity questions on any form that is not for a US job. An unknown country
 * (`null`) is not the US.
 */
export function yourselfReason(
  label: string,
  language: LanguageCode,
  jobCountry: CountryCode | null,
  more: {
    /** The field's kind and choices: a yes or no choice asks no ID number. */
    field?: Pick<FormField, 'type' | 'options'>;
    packs?: Packs;
  } = {},
): YourselfReason | null {
  const packs = more.packs ?? COUNTRY_PACKS;
  const yesNo = more.field ? onlyYesNo(more.field, language) : false;
  if (!yesNo && isIdLabel(label, packs)) return 'id';
  const pack = jobCountry !== null && Object.hasOwn(packs, jobCountry) ? packs[jobCountry] : null;
  if (pack && names(label, pack.sensitiveQuestions)) return 'sensitive';
  if (jobCountry !== 'US') {
    const key = labelKey(label, language);
    if (key && US_EQUAL_OPPORTUNITY.has(key)) return 'sensitive';
  }
  return null;
}
