import type { CountryCode } from '@shared/countries/schema';
import { normalizeLabel, type FieldKey } from './field-labels';

/**
 * Labels only the forms of Nigeria, Ghana and the Philippines have, for their rows in `ENGLISH_FORMS`
 * (`english.ts`). Each function reads a normalized label: the field it asks for, null when it must be
 * asked and no model may place it, and undefined when it is read as in the other countries.
 */
export type Own = (text: string) => FieldKey | null | undefined;

const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/** People who vouch for the applicant, and what is near a home: never the person's own details. */
export const OTHERS = words(
  "guarantors?|guarantor's|suret(?:y|ies)|next-of-kin|nok|nearest (?:bus ?stop|landmark|relative|police station)|bus ?stop|landmark|alternat(?:e|ive) (?:contact )?(?:numbers?|nos?)|(?:whats ?app|viber|telegram)(?: (?:numbers?|nos?|contact))?",
);
/** A post box or the address for letters, which few people's homes have there. */
export const LETTERS = words('(?:postal|mailing|postbox) address|p ?o ?box|private mail bag|pmb');
/** The home town's address as often as the home's, where no address is registered. */
export const PERMANENT =
  /(?<!\p{L})(?:permanent|family|ancestral)(?!\p{L}).*(?<!\p{L})address(?!\p{L})/u;

/** National service: exempted, completed, serving. Only the person knows. */
const SERVICE = words(
  'nysc|youth service|youth corps?|national service|service corps|(?:year|date|certificate) of discharge|discharge certificate|exemption certificate|state code|call[- ]up number',
);
const LOCAL_GOVERNMENT = words(
  'lga|l g a|local gov(?:ernment|t)?|council area|lcda|ward|state and lga',
);
const GSM = /^(?:(?:your|personal|active|current) )*gsm(?: phone)?(?: (?:numbers?|nos?))?$/u;

export const nigerianKey: Own = (text) => {
  if (GSM.test(text)) return 'phone';
  return [OTHERS, LETTERS, PERMANENT, SERVICE, LOCAL_GOVERNMENT].some((one) => one.test(text))
    ? null
    : undefined;
};

/** "Digital address", "GhanaPost GPS address", "GPS code", "Residential digital address". */
const DIGITAL_ADDRESS =
  /^(?:(?:your|home|residential|current|house|the) )*(?:ghana ?post(?:al)? )?(?:(?:gps|digital)(?: (?:gps|digital))?(?: (?:address|code|location))?(?: (?:ghana ?post(?:al)? ?)?gps)?|(?:gps )?address code|ghana ?post ?(?:gps|address)(?: address)?)(?: (?:number|no))?$/u;
/** Any other label that holds it: "Residential address / Digital address", "House no. and GPS". */
const DIGITAL = words('digital|gps|ghana ?post(?:al)?|ghanapostgps');

export const ghanaianKey: Own = (text) => {
  if (DIGITAL_ADDRESS.test(text) || /^ghana ?post ?gps$/u.test(text)) return 'postalCode';
  if (DIGITAL.test(text)) return /address|code|gps/u.test(text) ? null : undefined;
  return [OTHERS, LETTERS, PERMANENT, SERVICE].some((one) => one.test(text)) ? null : undefined;
};

/** Whether a label on a Ghanaian form asks for the digital address, which a postcode alone isn't. */
export const asksDigitalAddress = (label: string, jobCountry: CountryCode | null): boolean =>
  jobCountry === 'GH' && ghanaianKey(normalizeLabel(label)) === 'postalCode';
/** "GA-183-8164": the postcode's letters and digits, and four more. */
export const isDigitalAddress = (code: string): boolean =>
  /^[A-Z][A-Z\d][- ]?\d{3,4}[- ]?\d{4}$/iu.test(code.trim());

const CELLPHONE = /^(?:(?:your|personal|active|current) )*cell ?phone(?: (?:numbers?|nos?))?$/u;
/** Parts of an address Your details don't keep, a name's "Jr.", and numbers of a profession or an office. */
const PHILIPPINE_ASKED = words(
  'name ext(?:ension)?|extension name|ext name|suffix|subdivision|subd|block|blk|lot|phase|purok|sitio|street/subdivision|floor|provincial|city address|prc|civil service eligibility|eligibility|agency employee',
);

export const philippineKey: Own = (text) => {
  if (CELLPHONE.test(text)) return 'phone';
  return OTHERS.test(text) || PHILIPPINE_ASKED.test(text) ? null : undefined;
};
/** "Barangay" and its short forms: the area of a Philippine address, and of no other. */
export const namesBarangay = (label: string): boolean =>
  words('barangay|brgy|bgy').test(normalizeLabel(label));

/**
 * What makes a figure another one than the pay saved there, besides the words every country has: jobs
 * are paid by the month, before or after tax, and in packages.
 */
export const PAY_THERE = words(
  'gross|net|basic|base|ctc|cost to company|consolidated|all-in|all in|all-inclusive|take-home|millions?|current|present|last|previous|starting|entry',
);
