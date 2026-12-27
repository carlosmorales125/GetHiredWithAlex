import type { CountryCode } from '@shared/countries';

/**
 * What forms for a job in Madagascar, Seychelles and Vanuatu ask in words of their own. The rest is as in
 * French-speaking Africa (`country-keys.ts`, `congo.ts`). Every function here takes the job's
 * country, so no other country's form changes.
 */

/** Whole words of a normalized label. */
const words = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

/**
 * A name in English that isn't the person's own now ("Name of Chief", "Other name you are known as"),
 * asked in all three.
 */
const OTHER_NAME = words(
  'names? of(?! (?:(?:the )?(?:applicant|candidate)|(?:your )?(?:school|college|university|institution)))|other names?|known as|alias(?:es)?',
);

/**
 * Every given name in English ("First Names", "Forenames", "Given names (First & Middle)", "First Names
 * (tick name normally used)"), which `FIELD_LABELS` knows only in the singular.
 */
const GIVEN_NAMES =
  /^(?:(?:your|all|full) )?(?:first|given|fore)[ -]?name(?:s| s|\/s)(?: (?:first (?:and )?middle|tick (?:the )?name normally used|in full|as (?:in|on) (?:your )?passport))?$/u;
/** Whether a normalized label on a form for a job in one of the three asks for them. */
export const asksGivenNames = (text: string, jobCountry: CountryCode | null): boolean =>
  hasIslandMoney(jobCountry) && GIVEN_NAMES.test(text);
/** "First names of your children": holds the words and asks for something else. */
export const holdsGivenNames = words('(?:first|given|fore)[ -]?names');

/**
 * "Do you have the legal right to work in Seychelles?", "Are you entitled to work in this country?", read
 * without its place (`namedPlaces`): only the plain question, never one about a permit or a condition.
 */
export const PLAIN_RIGHT_TO_WORK =
  /^(?:do you (?:currently )?have (?:the |a )?(?:legal )?right to (?:live and )?work|are you (?:(?:currently|legally|lawfully) )*(?:entitled|authori[sz]ed|allowed|permitted|eligible) to work)(?: legally)?$/u;

/**
 * Parts of a Malagasy address Your details don't keep: the fokontany (below the commune), the six old
 * provinces, and the lot and the plot, which are kept with the street ("Lot IVL 41 Ter B").
 */
export const MALAGASY_ASKED: readonly RegExp[] = [
  OTHER_NAME,
  // Two parts in one field: "Ville / Code postal".
  /^(?=.*(?<!\p{L})(?:ville|city|town)(?!\p{L}))(?=.*(?<!\p{L})(?:code postal|post(?:al)? ?code)(?!\p{L}))/u,
  words(
    'fokontany|fokotany|firaisana|provinces?|cantons?|secteurs?|sectors?|lots?|parcelles?|plots?|porte|logement|cit[ée]',
  ),
  words('adresse (?:au|en|à)|address in'),
];

/**
 * Parts of an address in Seychelles and Vanuatu that Your details don't keep. A village or an area is
 * often where the family is from. "District" in Seychelles and "Province" in Vanuatu are kept.
 */
const ISLAND_VILLAGE = words(
  'villages?|settlements?|sub-districts?|estates?|areas?|locations?|localit(?:y|[ée])|cantons?|adresse (?:au|aux)|address in|previous address|last address',
);
export const SEYCHELLOIS_ASKED: readonly RegExp[] = [
  OTHER_NAME,
  ISLAND_VILLAGE,
  words('provinces?|states?|regions?|r[ée]gions?'),
];
export const VANUATU_ASKED: readonly RegExp[] = [
  OTHER_NAME,
  ISLAND_VILLAGE,
  words('islands?|[îi]les?|states?|regions?|r[ée]gions?|constituency'),
];

const SEYCHELLOIS_DISTRICT = words('districts?');
/** The home's district and island, as the whole label: "Preferred district" is the job's. */
const HOME_DISTRICT =
  /^(?:(?:your|votre|current|residential) )?district(?: (?:of residence|where you live|de (?:votre )?(?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez)))?$/u;
const SEYCHELLOIS_ISLAND = words('islands?|[îi]les?');
const HOME_ISLAND =
  /^(?:(?:your|votre|current) )?(?:island|[îi]le)(?: (?:of residence|where you live|de (?:votre )?(?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez)))?$/u;

/**
 * The part of a Seychellois address a normalized label asks for: the district, the area Your details
 * keep there, or the island, the region; `asked` for another district or island, and null for neither.
 */
export function seychelloisPart(
  text: string,
  jobCountry: CountryCode | null,
): 'area' | 'region' | 'asked' | null {
  if (jobCountry !== 'SC') return null;
  const district = SEYCHELLOIS_DISTRICT.test(text);
  const island = SEYCHELLOIS_ISLAND.test(text);
  if (!district && !island) return null;
  if (HOME_DISTRICT.test(text)) return 'area';
  return HOME_ISLAND.test(text) ? 'region' : 'asked';
}

/** The money of each. Their labels may also say "francs", which none of them uses. */
export const ISLAND_MONEY: Readonly<Record<CountryCode, readonly string[]>> = {
  MG: ['MGA'],
  SC: ['SCR'],
  VU: ['VUV'],
};
const hasIslandMoney = (jobCountry: CountryCode | null): jobCountry is CountryCode =>
  jobCountry !== null && Object.hasOwn(ISLAND_MONEY, jobCountry);

const money = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');
/**
 * Money as forms there write it. The franc malgache, a fifth of an ariary, went in 2005, but people still
 * count in it: no saved pay is in it. Vanuatu's neighbours pay in Australian and New Zealand dollars.
 */
const CURRENCIES: readonly (readonly [words: RegExp, codes: readonly string[]])[] = [
  [money('mga|ariary|ar'), ['MGA']],
  [money('fmg|mgf|francs?(?: malgaches?)?'), []],
  [money('scr|s\\.?r\\.?|rs\\.?|(?:seychell(?:es|ois) )?rupees?|roupies?'), ['SCR']],
  [money('vuv|vt|vatus?'), ['VUV']],
  [/(?:\bau?|australian )\$|(?<!\p{L})(?:aud|australian dollars?)(?!\p{L})/u, ['AUD']],
  [/\bnz ?\$|(?<!\p{L})(?:nzd|new zealand dollars?)(?!\p{L})/u, ['NZD']],
  [/£|(?<!\p{L})(?:gbp|pounds?|sterling)(?!\p{L})/u, ['GBP']],
  [/(?<!\p{L})(?:mur|inr|zar|kes|aed|chf|cny|jpy|cad|xpf|cfp|fjd|pgk|sbd|sgd|hkd)(?!\p{L})/u, []],
  [
    /(?<!\p{L})\$|(?<!\p{L})us ?\$|(?<!\p{L})(?:usd|us dollars?|(?<!australian |zealand )dollars?)(?!\p{L})/u,
    ['USD'],
  ],
  // "C$", "FJ$", "S$".
  [/(?<!\p{L})(?!(?:us|au?|nz) ?\$)\p{L}{1,3}\$/u, []],
  [/€|(?<!\p{L})(?:eur|euros?)(?!\p{L})/u, ['EUR']],
  [/(?<!\p{L})(?:xaf|xof|f?cfa|foreign currency|devises?)(?!\p{L})/u, []],
];

/**
 * Whether a pay label on a form for a job in one of the three asks for another money than the saved one:
 * it names another, or several, or none, which is the country's own. Null for every other country.
 */
export function asksOtherIslandMoney(
  label: string,
  saved: string,
  jobCountry: CountryCode | null,
): boolean | null {
  if (!hasIslandMoney(jobCountry)) return null;
  const text = label.normalize('NFKC').toLowerCase();
  const code = saved.trim().toUpperCase();
  const named = CURRENCIES.filter(([pattern]) => pattern.test(text));
  if (named.length === 0) return !ISLAND_MONEY[jobCountry]!.includes(code);
  return !(named.length === 1 && named[0]![1].includes(code));
}

/** "K Ar", "M Ar", "milliers d'ariary", "millions of vatu", "VT'000", "(000 VUV)". */
const IN_THOUSANDS =
  /(?<![\p{L}\p{N}])[km] ?(?:ar|ariary|mga|scr|sr|rs|vuv|vt|vatu)(?!\p{L})|(?<![\p{L}\p{N}])(?:ar|ariary|mga|scr|sr|rs|vuv|vt|vatu) ?k(?!\p{L})|(?<!\p{L})(?:millions?|milliers?|thousands?)(?!\p{L})|(?<!\d)['’‘` ]?000(?!\d)/iu;
/** Pay by the week, which is common there and Your details don't keep. */
const BY_WEEK =
  /(?<!\p{L})(?:fortnight(?:ly)?|bi-?weekly|week(?:ly)?|quinzaine|hebdomadaire|semaine)(?!\p{L})/iu;

/** Whether a pay label there asks for thousands or millions, or for pay by the week or fortnight. */
export const asksIslandPayOtherwise = (label: string, jobCountry: CountryCode | null): boolean =>
  hasIslandMoney(jobCountry) &&
  (IN_THOUSANDS.test(label.normalize('NFKC')) || BY_WEEK.test(label.normalize('NFKC')));
