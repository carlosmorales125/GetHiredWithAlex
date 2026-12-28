import type { CountryCode } from '@shared/countries/schema';

type Own = 'AG' | 'DM' | 'KN' | 'LC';
export const ANTIGUA_TO_LUCIA: ReadonlySet<CountryCode> = new Set<Own>(['AG', 'DM', 'KN', 'LC']);

/**
 * Names that count for Antigua and Barbuda, Dominica, Saint Kitts and Nevis, or Saint Lucia alone and inside a
 * longer location. Basseterre (Guadeloupe's Basse-Terre is written apart) and Castries (a village in the
 * Hérault too, which comes with France or its department) are capitals.
 *
 * Left out, since another place is as likely: St. John's (Newfoundland), Falmouth, Parham, Codrington;
 * Roseau (Minnesota), Portsmouth, Marigot (Saint Martin), Soufrière (Dominica, Saint Lucia, Saint Vincent and
 * Guadeloupe); Charlestown, Newcastle; Vieux Fort (Guadeloupe) and Canaries. They count with the country
 * beside them, or on its site (`ANTIGUA_TO_LUCIA_SHARED_NAMES`).
 */
export const ANTIGUAN_TO_LUCIAN_CITIES: Readonly<Record<Own, string[]>> = {
  AG: ['Jolly Harbour'],
  DM: ['Berekua', 'Calibishie'],
  KN: ['Basseterre', 'Frigate Bay', 'Gingerland'],
  LC: ['Castries', 'Gros Islet', 'Rodney Bay', 'Anse La Raye', 'Micoud'],
};

const saints = (names: string) =>
  names.split(' ').flatMap((name) => [`Saint ${name}`, `St. ${name}`, `St ${name}`]);

/** Places before the country's name or code only ("Roseau, DM", "St. John's, AG"). */
export const ANTIGUAN_TO_LUCIAN_TOWNS: Readonly<Record<Own, string[]>> = {
  AG: [
    ...["St. John's", "St John's", "Saint John's", 'St. John’s', 'St John’s', 'Saint John’s'],
    ...['St Johns', 'St. Johns', 'All Saints', 'English Harbour', 'Falmouth', 'Falmouth Harbour'],
    ...['Parham', 'Old Road', 'Codrington', 'Bolans', 'Liberta', 'Coolidge', 'Piggotts'],
    ...['Antigua', 'Barbuda'],
    ...saints('George John Mary Paul Peter Philip'),
  ],
  DM: [
    ...['Roseau', 'Portsmouth', 'Marigot', 'Soufriere', 'Soufrière', 'Canefield', 'Grand Bay'],
    ...['Castle Bruce', 'Mahaut', 'St. Joseph', 'Saint Joseph', 'Salisbury', 'Wesley'],
    ...['La Plaine', 'Pointe Michel', 'Colihaut'],
    ...saints('Andrew David George John Luke Mark Patrick Paul Peter'),
  ],
  KN: [
    ...['Charlestown', 'Sandy Point', 'Sandy Point Town', 'Cayon', 'Dieppe Bay', 'Newcastle'],
    ...['Old Road', 'Old Road Town', 'Cotton Ground'],
  ],
  LC: [
    ...['Vieux Fort', 'Vieux-Fort', 'Soufriere', 'Soufrière', 'Dennery', 'Laborie', 'Choiseul'],
    ...['Canaries', 'Cap Estate', 'Marigot Bay', 'Babonneau'],
  ],
};

/** Whole locations other places share, by the country of the job's site (`SHARED_NAMES`). */
export const ANTIGUA_TO_LUCIA_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  "st john's": ['AG'],
  'st john’s': ['AG'],
  'st johns': ['AG'],
  "saint john's": ['AG'],
  // Guatemala's and Fuerteventura's, on a site there.
  antigua: ['AG', 'GT', 'ES'],
  codrington: ['AG'],
  roseau: ['DM'],
  marigot: ['DM'],
  charlestown: ['KN'],
  'vieux fort': ['LC'],
  soufriere: ['DM', 'LC'],
  soufrière: ['DM', 'LC'],
};

/** Streets and houses named after the four. */
export const NAMED_AFTER_ANTIGUA_TO_LUCIA =
  /(?<![\p{L}\p{N}])(?:antigua|dominica|nevis|st\.? kitts|saint kitts|st\.? lucia|saint lucia|castries) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent|terrace|court|way|place|gardens)(?![\p{L}\p{N}])/giu;

/** Names that count for no country alone, but do in a list of several places ("Roseau or London"). */
export const IN_A_CARIBBEAN_LIST: Readonly<Record<string, CountryCode>> = {
  antigua: 'AG',
  barbuda: 'AG',
  roseau: 'DM',
  charlestown: 'KN',
};
/** Names two countries share: no list of two, with one of these beside them. Praslin is Seychelles' too. */
export const NAMESAKES_OF_THE_FOUR: Readonly<Record<string, readonly CountryCode[]>> = {
  praslin: ['LC'],
  antigua: ['GT', 'ES'],
};
/** Cities that make a list of places one of several countries beside the four's. */
export const CITIES_BESIDE_THE_FOUR: Readonly<Record<string, CountryCode>> = {
  bridgetown: 'BB',
  "st. george's": 'GD',
  "st george's": 'GD',
  kingstown: 'VC',
  'port of spain': 'TT',
  trinidad: 'TT',
  tobago: 'TT',
  'st. vincent': 'VC',
  'saint vincent': 'VC',
  'fort-de-france': 'MQ',
  'fort de france': 'MQ',
  'the valley': 'AI',
  'road town': 'VG',
  miami: 'US',
};

const words = (list: string, flags = 'iu') =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, flags);

const LUCIA = words('(?:st\\.?|saint) lucia', 'giu');
/** What stands beside the St Lucias of Brisbane and of KwaZulu-Natal. */
const ELSEWHERE_LUCIA = words(
  'brisbane|queensland|qld|4067|australia|kwa-?zulu|kzn|mtubatuba|richards bay|isimangaliso|south africa',
);
/** "Santo Domingo, Dominica": the Dominican Republic, its name cut short. */
const DOMINICAN_CITY = words(
  'santo domingo|santiago(?: de los caballeros)?|punta cana|la romana|puerto plata|b[áa]varo|hig[üu]ey|san pedro de macor[íi]s',
);
const DOMINICA = words('(?:the )?dominica', 'giu');
/** Antigua in Guatemala, on Fuerteventura, and as a word for "old". */
const OTHER_ANTIGUA = words(
  'guatemala|gt|sacatep[ée]quez|fuerteventura|las palmas|canarias|espa[ñn]a|spain|es|(?:la|ciudad|zona) antigua',
);
/** The village of Castries near Montpellier. */
const CASTRIES = words('castries', 'giu');
const HERAULT = words('h[ée]rault|occitanie|montpellier|34160|france');
/** St. John's beside another capital of the Eastern Caribbean, never Newfoundland's. */
const ST_JOHNS = words("(?:st\\.?|saint) john['’]?s", 'giu');
const CAPITALS_BESIDE = words('basseterre|castries|roseau|kingstown|bridgetown|oecs');
const ANTIGUA = words('antigua');
/** What tells that "Antigua" is the island: a town or parish of it, the West Indies, or a remote job. */
const BESIDE_ANTIGUA = words(
  "(?:st\\.?|saint) john['’]?s?|english harbour|falmouth|parham|all saints|jolly harbour|coolidge|codrington|old road|" +
    "(?:st\\.?|saint) (?:paul|george|mary|peter|philip)(?:['’]?s)?|w\\.? ?i|west indies|caribbean|remote|hybrid|on-?site",
);

/**
 * A location in the names the shared lists know. "Antigua and Barbuda" loses its "and", which would read as
 * a list of two places; "Antigua" beside a town, or alone in an English posting, is the
 * country; and a namesake is taken out, so that what stands beside it decides.
 */
export function inCaribbeanNames(location: string, english: boolean): string {
  if (location.length > 400) return location;
  let text = location
    .replace(words('antigua ?(?:and|&|\\/|-) ?barbuda', 'giu'), 'Antigua Barbuda')
    .replace(
      words('(?:st\\.?|saint) (?:kitts|christopher) ?(?:and|&|\\/|-|,) ?nevis', 'giu'),
      'St. Kitts Nevis',
    )
    .replace(words('barbuda', 'giu'), (name, at: number, all: string) =>
      /antigua $/iu.test(all.slice(0, at)) ? name : 'Antigua Barbuda',
    )
    // A mountain in Scotland.
    .replace(words('ben nevis', 'giu'), ' ');
  if (ELSEWHERE_LUCIA.test(text)) text = text.replace(LUCIA, ' ');
  if (DOMINICAN_CITY.test(text)) text = text.replace(DOMINICA, ' ');
  if (HERAULT.test(text)) text = text.replace(CASTRIES, ' ');
  if (CAPITALS_BESIDE.test(text) && !ANTIGUA.test(text))
    text = text.replace(ST_JOHNS, 'Antigua Barbuda');
  const alone = english && /^\s*antigua\s*$/iu.test(text);
  if (
    !/antigua barbuda/iu.test(text) &&
    !OTHER_ANTIGUA.test(text) &&
    !NAMED_AFTER_ANTIGUA_TO_LUCIA_ONCE.test(text) &&
    (alone || BESIDE_ANTIGUA.test(text))
  )
    text = text.replace(ANTIGUA, 'Antigua Barbuda');
  return text;
}
/** The same pattern without its "g", which keeps a place between two tests. */
const NAMED_AFTER_ANTIGUA_TO_LUCIA_ONCE = new RegExp(NAMED_AFTER_ANTIGUA_TO_LUCIA.source, 'iu');
