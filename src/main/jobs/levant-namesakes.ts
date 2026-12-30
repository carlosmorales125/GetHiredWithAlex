import type { CountryCode } from '@shared/countries/schema';
import { IRAQI_AND_SYRIAN_CITIES, IRAQI_AND_SYRIAN_TOWNS } from './iq-sy';
import { JORDAN_PALESTINE_LEBANON_CITIES, JORDAN_PALESTINE_LEBANON_TOWNS } from './jo-ps-lb';

/** Words and places that hold a town's name of the five and are none: "حماة الوطن" are defenders of the homeland. */
export const NO_LEVANT_PLACE =
  /(?<!\p{L})حما[ةه] (?:الوطن|البيئة|الديار|المستهلك|الدين|الحدود)(?!\p{L})|(?<!\p{L})مزرعة البيرة(?!\p{L})|(?<!\p{L})lebanon valley(?: college)?(?!\p{L})|(?<!\p{L})(?:(?:az|al)[- ])?zarqa(?= ?[,-] ?(?:new )?damietta)|(?<!\p{L})الزرقاء(?= ?[,،-] ?دمياط)/giu;

const FIVE: ReadonlySet<CountryCode> = new Set(['IQ', 'SY', 'JO', 'PS', 'LB']);
const GULF: ReadonlySet<CountryCode> = new Set(['SA', 'YE', 'AE', 'QA', 'KW', 'BH', 'OM']);
const plain = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ً-ْـ]/gu, '')
    .replace(/[-‐]/gu, ' ')
    .replace(/[’‘]/gu, "'")
    .replace(/\s+/gu, ' ')
    .trim();
const OURS: ReadonlySet<string> = new Set(
  [
    IRAQI_AND_SYRIAN_CITIES,
    IRAQI_AND_SYRIAN_TOWNS,
    JORDAN_PALESTINE_LEBANON_CITIES,
    JORDAN_PALESTINE_LEBANON_TOWNS,
  ]
    .flatMap((lists) => Object.values(lists).flat())
    .map(plain),
);
/** Also towns elsewhere. "Iraq, Germany" is two countries. */
const TOWNS_TOO: ReadonlySet<string> = new Set(['jordan', 'lebanon', 'palestine']);
/** Cities so well known that beside another big city they make a list: "Beirut, Cairo", "Amman, Dubai". */
const BIG: ReadonlySet<string> = new Set(
  [
    ...[
      'Amman',
      'عمان',
      'Aqaba',
      'Baghdad',
      'بغداد',
      'Basra',
      'Basrah',
      'البصرة',
      'Mosul',
      'الموصل',
    ],
    ...[
      'Erbil',
      'أربيل',
      'اربيل',
      'Damascus',
      'دمشق',
      'Aleppo',
      'حلب',
      'Beirut',
      'Beyrouth',
      'بيروت',
    ],
    ...['Ramallah', 'رام الله', 'Gaza', 'غزة', 'Jerusalem', 'القدس', 'Tripoli', 'طرابلس'],
  ].map(plain),
);
/** Cities `placeOf` leaves to no country alone, since they are also names of others. */
const CITIES: Readonly<Record<string, CountryCode>> = { مكة: 'SA', 'مكة المكرمة': 'SA' };

/** "Lebanon or Nashville, TN": the state is the first town's too. */
const TOWNS_IN_ONE_STATE =
  /^(?:lebanon|jordan|palestine|bethlehem|hebron|tripoli) ?(?: or | and |&) ?\p{L}[\p{L} .'-]*, ?(\p{L}[\p{L} ]*)$/iu;
/** "Mount Lebanon, Pittsburgh": a town beside a city that names no state. */
const MOUNT_LEBANON = /^(?:mount|mt\.?) lebanon ?[,-] ?pittsburgh$/iu;

/**
 * The country of a location that starts with a town's name of one of the five and goes on with another country, or a
 * city or region of it: "Quneitra, Morocco", "Al-Zarqa, Egypt", "المفرق، أبوظبي". Undefined for any other, a list
 * of places among them ("Amman, Dubai", "Homs or Libya", "Baghdad, Kuwait"), which the rules for lists read.
 *
 * `countryOf` reads one place, `named` a country's name, and `isState` a state of the US.
 */
export function namesakeOfLevant(
  location: string,
  countryOf: (place: string) => CountryCode | null,
  named: (text: string) => CountryCode | null,
  isState: (text: string) => boolean,
): CountryCode | undefined {
  if (location.length > 100) return undefined;
  const written = location.normalize('NFKC').trim();
  if (MOUNT_LEBANON.test(written)) return 'US';
  const state = TOWNS_IN_ONE_STATE.exec(written)?.[1];
  if (state && isState(state.trim())) return 'US';
  if (/^عمان ?[,،-] ?سلطنة عمان$/u.test(written)) return 'OM';
  if (/[;|/\n+&]|(?<!\p{L})(?:or|and|أو|او)(?!\p{L})/iu.test(written)) return undefined;
  const [first = '', ...rest] = written.split(/[,،]| [-–—] /u).map((part) => part.trim());
  const town = plain(first);
  const country = TOWNS_TOO.has(town);
  if (rest.length === 0 || (!country && !OURS.has(town))) return undefined;
  // "Jordan, MN", "Lebanon, PA": the code is a state's, whatever country has it too.
  const region = rest.find(isState);
  if (region)
    // "Homs - Texas" as "Homs, Texas" is read.
    return written.includes(',') ? undefined : (countryOf(`${first}, ${region}`) ?? undefined);
  const found = rest
    .filter((part) => part !== '')
    .map((part) => {
      const name = named(part);
      return { code: name ?? CITIES[plain(part)] ?? countryOf(part), country: name !== null };
    });
  const codes = new Set(found.flatMap(({ code }) => (code === null ? [] : [code])));
  const [code] = codes;
  if (codes.size !== 1 || !code || FIVE.has(code) || code === 'US') return undefined;
  // A well-known city beside another, or beside a country of the Gulf, is a list.
  if ((country || BIG.has(town)) && (GULF.has(code) || !found.some((one) => one.country)))
    return undefined;
  return code;
}
