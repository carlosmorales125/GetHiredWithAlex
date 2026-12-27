import type { CountryCode } from '@shared/countries';
import { normalizeLabel } from './field-labels';
import { asksOtherIslandMoney } from './islands';
import { namedPlaces } from './named-countries';

/**
 * The post-nom, the second family name people have in the Democratic Republic of the Congo ("Nom,
 * post-nom et prénom"). Your details keep the family name whole and no post-nom.
 */
const POST_NOM =
  /(?<![\p{L}\p{N}])(?:post(?:-| - | )?noms?|post(?:-| - )?names?|post(?:-| - | )?surnames?)(?![\p{L}\p{N}])/u;

/**
 * Whether a label asks for the post-nom, alone or with the other names: asked on every form, never
 * filled with the family name nor placed by a model.
 */
export const namesPostNom = (label: string): boolean => POST_NOM.test(normalizeLabel(label));

/** The two countries called Congo. */
export const CONGOS: ReadonlySet<CountryCode> = new Set(['CD', 'CG']);

/** "Congo" with nothing that says which of the two. */
const EITHER = 'either';

/** Which Congo an option of a list of countries names: the code of one, `EITHER`, or null for none. */
function congoOf(option: string): string | null {
  const code = option.trim().toUpperCase();
  if (CONGOS.has(code)) return code;
  const { countries, eitherCongo } = namedPlaces(option);
  const [only = null] = countries;
  if (countries.size === 1 && CONGOS.has(only!)) return only;
  return countries.size === 0 && eitherCongo ? EITHER : null;
}

/**
 * The option for the Democratic Republic (`CD`) or the Republic (`CG`) in a list of countries, or null.
 * "Congo" alone is the one the list doesn't name otherwise ("Congo" beside "République démocratique du
 * Congo"); with neither named, nobody can tell. Never found by a shared word, which would take one
 * country for the other.
 */
export function congoOption(country: CountryCode, options: readonly string[]): string | null {
  const read = options.map((option) => [option, congoOf(option)] as const);
  const own = read.filter(([, code]) => code === country);
  if (own.length > 0) return own.length === 1 ? own[0]![0] : null;
  const bare = read.filter(([, code]) => code === EITHER);
  const other = read.some(([, code]) => code !== null && code !== EITHER && code !== country);
  return other && bare.length === 1 ? bare[0]![0] : null;
}

const FRANCS =
  /(?<![\p{L}\p{N}])(?<!(?:guinean|burundian|burundi|rwandan|rwanda) )francs?(?! ?(?:cfa|congolais|guin[ée]en|burundais|rwandais|djiboutien|de djibouti|comorien))(?![\p{L}\p{N}])/u;

/**
 * The money of a country, which a pay label there means when it names none or says only "francs".
 * Guinea's, Burundi's and Rwanda's francs aren't the CFA franc: a CFA one is worth about fifteen of
 * Guinea's. Not the Democratic Republic of the Congo, where pay is in dollars as often as in francs.
 */
const OWN_MONEY: Readonly<Record<CountryCode, readonly string[]>> = {
  BI: ['BIF'],
  GN: ['GNF'],
  DJ: ['DJF'],
  KM: ['KMF'],
  RW: ['RWF'],
  ...Object.fromEntries(
    ['BF', 'BJ', 'CF', 'CG', 'CI', 'CM', 'GA', 'ML', 'NE', 'SN', 'TD', 'TG'].map((code) => [
      code,
      ['XAF', 'XOF'],
    ]),
  ),
};

/** Money as forms there write it: prices and pay are in dollars or in the country's own francs. */
const CURRENCIES: readonly (readonly [words: RegExp, codes: readonly string[]])[] = [
  [
    /(?<![\p{L}\p{N}])(?:gnf|f\.? ?g\.?|francs? guin[ée]ens?|guinean francs?)(?![\p{L}\p{N}])/u,
    ['GNF'],
  ],
  [
    /(?<![\p{L}\p{N}])(?:bif|f\.? ?bu|francs? burundais|burundi(?:an)? francs?)(?![\p{L}\p{N}])/u,
    ['BIF'],
  ],
  [/(?<![\p{L}\p{N}])(?:rwf|frw|rf|francs? rwandais|rwandan? francs?)(?![\p{L}\p{N}])/u, ['RWF']],
  [
    /(?<![\p{L}\p{N}])(?:djf|fdj|francs? (?:djiboutiens?|de djibouti)|djiboutian francs?)(?![\p{L}\p{N}])/u,
    ['DJF'],
  ],
  [/(?<![\p{L}\p{N}])(?:kmf|francs? comoriens?|comorian francs?)(?![\p{L}\p{N}])/u, ['KMF']],
  [
    /(?<![\p{L}\p{N}])(?:f\.? ?c\.?|cdf|francs? congolais|congolese francs?)(?![\p{L}\p{N}])/u,
    ['CDF'],
  ],
  [/(?<![\p{L}\p{N}])(?:f\.? ?c\.? ?f\.? ?a\.?|xaf|xof|cfa)(?![\p{L}\p{N}])/u, ['XAF', 'XOF']],
  // Francs of one country or the other.
  [FRANCS, ['CDF', 'XAF', 'XOF']],
  [/\$|(?<![\p{L}\p{N}])(?:usd|dollars?)(?![\p{L}\p{N}])/u, ['USD']],
  [/€|(?<![\p{L}\p{N}])(?:eur|euros?)(?![\p{L}\p{N}])/u, ['EUR']],
];

/**
 * Letters that are one country's money there and another's elsewhere: "FC" is the Comorian franc in the
 * Comoros (the identity card law writes "5000 FC"), and "FD" the Djiboutian one.
 */
const LOCAL_LETTERS: Readonly<Record<CountryCode, readonly [letters: RegExp, code: string]>> = {
  DJ: [/(?<![\p{L}\p{N}])f\.? ?d\.?(?: ?j\.?)?(?![\p{L}\p{N}])/gu, 'djf'],
  // Not the start of "F.C.F.A.".
  KM: [/(?<![\p{L}\p{N}])f\.? ?c\.?(?![\p{L}\p{N}])(?![. ]*f)/gu, 'kmf'],
};

/**
 * Whether a pay label names a currency and not the saved one ("Prétentions salariales en FC" with pay
 * saved in dollars), or several: the saved number would be thousands of times off. In a country of
 * `OWN_MONEY` a label that names none asks for the country's own. Madagascar, Seychelles and Vanuatu have
 * their own list (`islands.ts`).
 */
export function asksOtherCurrency(
  label: string,
  saved: string,
  jobCountry: CountryCode | null = null,
): boolean {
  const onIsland = asksOtherIslandMoney(label, saved, jobCountry);
  if (onIsland !== null) return onIsland;
  let text = label.normalize('NFKC').toLowerCase();
  if (jobCountry !== null && Object.hasOwn(LOCAL_LETTERS, jobCountry)) {
    const [letters, code] = LOCAL_LETTERS[jobCountry]!;
    text = text.replace(letters, code);
  }
  const named = CURRENCIES.filter(([words]) => words.test(text));
  const own = jobCountry !== null && Object.hasOwn(OWN_MONEY, jobCountry) && OWN_MONEY[jobCountry]!;
  if (own && saved.trim() && (named.length === 0 || (named.length === 1 && FRANCS.test(text))))
    return !own.includes(saved.trim().toUpperCase());
  return named.length > 0 && !(named.length === 1 && named[0]![1].includes(saved.toUpperCase()));
}
