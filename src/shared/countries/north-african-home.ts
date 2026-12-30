import { LIBYAN_DISTRICTS } from './ly-mr-so-places';
import { ALGERIAN_WILAYAS, TUNISIAN_GOVERNORATES } from './ma-dz-tn-places';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

/** Where somebody lives, by the parts of the six countries: "ولاية الإقامة" is no question about a residence permit. */
const HOME = [
  'ولاية',
  'بلدية',
  'جهة',
  'شعبية',
  'إقليم',
  'جماعة',
  'دائرة',
  'مقاطعة',
  'معتمدية',
  'منطقة',
]
  .flatMap((part) => [`${part} الإقامة`, `${part} إقامتك`, `${part} الإقامة الحالية`])
  .sort((one, other) => other.length - one.length);
/** A nickname or a tribe's name in the Emirates and Qatar, and the family name in Algeria, Tunisia and Libya. */
const FAMILY_NAME = 'اللقب العائلي';

const holds = (entry: Questions[number], word: string): boolean =>
  [entry.labels.ar, entry.exact?.ar].some((list) => list?.includes(word));
const without = (lists: Questions[number]['labels']): Questions[number]['labels'] => ({
  ...lists,
  ...(lists.ar && { ar: lists.ar.filter((label) => label !== FAMILY_NAME) }),
});

/** The questions of a pack from Morocco to Somalia, with the home's place and the family name read as what they are there. */
export const withNorthAfricanHome = (questions: Questions): Questions =>
  questions.map((entry) => ({
    ...entry,
    ...(holds(entry, FAMILY_NAME) && {
      labels: without(entry.labels),
      ...(entry.exact && { exact: without(entry.exact) }),
    }),
    ...(holds(entry, 'الإقامة') && {
      except: { ...entry.except, ar: [...HOME, ...(entry.except?.ar ?? [])] },
    }),
  }));

/** Cities that no table of regions holds, in French or English and in Arabic. */
const CITIES: Readonly<Record<string, readonly (readonly string[])[]>> = {
  MA: [
    ['Casablanca', 'الدار البيضاء'],
    ['Rabat', 'الرباط'],
    ['Marrakech', 'مراكش', 'Marrakesh'],
    ['Fès', 'فاس', 'Fez', 'Fes'],
    ['Tanger', 'طنجة', 'Tangier'],
    ['Agadir', 'أكادير'],
    ['Meknès', 'مكناس', 'Meknes'],
    ['Oujda', 'وجدة'],
  ],
  MR: [
    ['Nouakchott', 'نواكشوط'],
    ['Nouadhibou', 'نواذيبو'],
  ],
  SO: [
    ['Mogadishu', 'مقديشو', 'Muqdisho'],
    ['Hargeisa', 'هرجيسا', 'Hargeysa'],
  ],
  // Named like the district, wilaya or gouvernorat around them.
  LY: LIBYAN_DISTRICTS,
  DZ: ALGERIAN_WILAYAS,
  TN: TUNISIAN_GOVERNORATES,
};
/** The other names of a saved city of the six, for a form's list in the other script; none when it isn't one of them. */
export const northAfricanCityNames = (country: string, city: string): readonly string[] => {
  const saved = city.trim().toLowerCase();
  const table = Object.hasOwn(CITIES, country) ? CITIES[country]! : [];
  return table.find((names) => names.some((name) => name.toLowerCase() === saved)) ?? [];
};
