import { intlLocale, LANGUAGES } from '../languages';
import { ADDRESS_COUNTRIES } from './address';
import type { CountryCode } from './schema';

/** Short forms people write that no language's own name for the country holds. */
const SHORT_FORMS: Record<string, CountryCode | null> = {
  usa: 'US',
  'u s a': 'US',
  'u s': 'US',
  america: 'US',
  'united states of america': 'US',
  uk: 'GB',
  'u k': 'GB',
  'great britain': 'GB',
  britain: 'GB',
  england: 'GB',
  uae: 'AE',
  'u a e': 'AE',
  'the uae': 'AE',
  'the united arab emirates': 'AE',
  'united arab emirates (the)': 'AE',
  'united arab emirates (uae)': 'AE',
  'state of qatar': 'QA',
  'دولة قطر': 'QA',
  الإمارات: 'AE',
  // Typed without its hamza.
  الاردن: 'JO',
  'دولة الإمارات': 'AE',
  'دولة الإمارات العربية المتحدة': 'AE',
  'south korea': 'KR',
  'republic of korea': 'KR',
  russia: 'RU',
  'russian federation': 'RU',
  россия: 'RU',
  'российская федерация': 'RU',
  belarus: 'BY',
  беларусь: 'BY',
  белоруссия: 'BY',
  kazakhstan: 'KZ',
  казахстан: 'KZ',
  kyrgyzstan: 'KG',
  'kyrgyz republic': 'KG',
  turkey: 'TR',
  кыргызстан: 'KG',
  киргизия: 'KG',
  // Dutch (Alex has no Dutch interface, so the display names don't hold these) and a few local ones.
  nederland: 'NL',
  'the netherlands': 'NL',
  'pays-bas': 'NL',
  duitsland: 'DE',
  oostenrijk: 'AT',
  zwitserland: 'CH',
  svizzera: 'CH',
  belgië: 'BE',
  belgie: 'BE',
  lëtzebuerg: 'LU',
  letzebuerg: 'LU',
  luxembourg: 'LU',
  oesterreich: 'AT',
  osterreich: 'AT',
  vietnam: 'VN',
  'viet nam': 'VN',
  'fiji islands': 'FJ',
  'the fiji islands': 'FJ',
  'republic of fiji': 'FJ',
  'the republic of fiji': 'FJ',
  'fiji republic of': 'FJ',
  'republic of the fiji islands': 'FJ',
  png: 'PG',
  'p n g': 'PG',
  'independent state of papua new guinea': 'PG',
  'papua new guinea (png)': 'PG',
  'the solomon islands': 'SB',
  'solomon islands the': 'SB',
  'solomon islands (the)': 'SB',
  'solomon is': 'SB',
  'east timor': 'TL',
  'timor leste': 'TL',
  'rep dominicana': 'DO',
  'rep dom': 'DO',
  swaziland: 'SZ',
  'kingdom of eswatini': 'SZ',
  'kingdom of swaziland': 'SZ',
  'eswatini (swaziland)': 'SZ',
  'kingdom of lesotho': 'LS',
  'republic of south sudan': 'SS',
  'republic of the sudan': 'SD',
  'republic of sudan': 'SD',
  'the sudan': 'SD',
  'جمهورية السودان': 'SD',
  'جمهورية جنوب السودان': 'SS',
  // Kuwait, Bahrain and Oman. "عمان" with no vowel marks is Amman, in Jordan, as often as Oman, so it names
  // neither here: "سلطنة عمان" does, and "عُمان" is what the display names write.
  'state of kuwait': 'KW',
  'the state of kuwait': 'KW',
  'kuwait state of': 'KW',
  'kuwait (state of)': 'KW',
  koweit: 'KW',
  'دولة الكويت': 'KW',
  'kingdom of bahrain': 'BH',
  'the kingdom of bahrain': 'BH',
  'bahrain kingdom of': 'BH',
  'bahrain (kingdom of)': 'BH',
  bahrein: 'BH',
  'مملكة البحرين': 'BH',
  'sultanate of oman': 'OM',
  'the sultanate of oman': 'OM',
  'oman sultanate of': 'OM',
  'oman (sultanate of)': 'OM',
  'سلطنة عمان': 'OM',
  'سلطنة عُمان': 'OM',
  // Morocco, Algeria and Tunisia. "تونس" and "الجزائر" are also their capitals, which name the same country.
  'kingdom of morocco': 'MA',
  'the kingdom of morocco': 'MA',
  'morocco kingdom of': 'MA',
  'morocco (kingdom of)': 'MA',
  'royaume du maroc': 'MA',
  'le maroc': 'MA',
  'المملكة المغربية': 'MA',
  "people's democratic republic of algeria": 'DZ',
  'algeria (peoples democratic republic of)': 'DZ',
  algerie: 'DZ',
  'république algérienne': 'DZ',
  'republique algerienne': 'DZ',
  'république algérienne démocratique et populaire': 'DZ',
  'republique algerienne democratique et populaire': 'DZ',
  "l'algérie": 'DZ',
  'الجمهورية الجزائرية': 'DZ',
  'الجمهورية الجزائرية الديمقراطية الشعبية': 'DZ',
  'republic of tunisia': 'TN',
  'the republic of tunisia': 'TN',
  'tunisian republic': 'TN',
  'république tunisienne': 'TN',
  'republique tunisienne': 'TN',
  'la tunisie': 'TN',
  'الجمهورية التونسية': 'TN',
  // Libya, Mauritania and Somalia. "Mauritanie" is never "Maurice" (Mauritius).
  'state of libya': 'LY',
  'the state of libya': 'LY',
  'libyan arab jamahiriya': 'LY',
  'the libyan arab jamahiriya': 'LY',
  lybia: 'LY',
  'état de libye': 'LY',
  'دولة ليبيا': 'LY',
  ليبية: 'LY',
  'الجماهيرية الليبية': 'LY',
  'islamic republic of mauritania': 'MR',
  'the islamic republic of mauritania': 'MR',
  'république islamique de mauritanie': 'MR',
  'republique islamique de mauritanie': 'MR',
  'la mauritanie': 'MR',
  'الجمهورية الإسلامية الموريتانية': 'MR',
  'الجمهورية الاسلامية الموريتانية': 'MR',
  'federal republic of somalia': 'SO',
  'the federal republic of somalia': 'SO',
  'republic of somalia': 'SO',
  soomaaliya: 'SO',
  'جمهورية الصومال': 'SO',
  'جمهورية الصومال الفيدرالية': 'SO',
  'جمهورية الصومال الاتحادية': 'SO',
  // Jordan, Palestine and Lebanon, as English, Arabic and French lists write them.
  'hashemite kingdom of jordan': 'JO',
  'the hashemite kingdom of jordan': 'JO',
  'jordan hashemite kingdom of': 'JO',
  'المملكة الأردنية الهاشمية': 'JO',
  'المملكة الاردنية الهاشمية': 'JO',
  palestine: 'PS',
  'state of palestine': 'PS',
  'palestine state of': 'PS',
  'palestine (state of)': 'PS',
  'palestinian territory': 'PS',
  'palestinian territory occupied': 'PS',
  'occupied palestinian territory': 'PS',
  'occupied palestinian territories': 'PS',
  'west bank and gaza': 'PS',
  'état de palestine': 'PS',
  'etat de palestine': 'PS',
  فلسطين: 'PS',
  'دولة فلسطين': 'PS',
  'الأراضي الفلسطينية': 'PS',
  'الأراضي الفلسطينية المحتلة': 'PS',
  'republic of lebanon': 'LB',
  'lebanese republic': 'LB',
  'the lebanese republic': 'LB',
  'république libanaise': 'LB',
  'republique libanaise': 'LB',
  'الجمهورية اللبنانية': 'LB',
  // Saudi Arabia and Yemen, as English and Arabic lists write them.
  ksa: 'SA',
  'k s a': 'SA',
  'saudi arabia (ksa)': 'SA',
  'ksa (saudi arabia)': 'SA',
  'kingdom of saudi arabia': 'SA',
  'the kingdom of saudi arabia': 'SA',
  'kingdom of saudi arabia (ksa)': 'SA',
  'saudi arabia kingdom of': 'SA',
  'saudi arabia (kingdom of)': 'SA',
  'saudi-arabia': 'SA',
  saudiarabia: 'SA',
  السعودية: 'SA',
  'العربية السعودية': 'SA',
  'المملكة العربية السعودية': 'SA',
  'republic of yemen': 'YE',
  'the republic of yemen': 'YE',
  'yemen republic of': 'YE',
  'yemen (republic of)': 'YE',
  'yemen arab republic': 'YE',
  'الجمهورية اليمنية': 'YE',
  // Iraq and Syria.
  'republic of iraq': 'IQ',
  'the republic of iraq': 'IQ',
  'iraq republic of': 'IQ',
  'iraq (republic of)': 'IQ',
  عراق: 'IQ',
  'جمهورية العراق': 'IQ',
  'syrian arab republic': 'SY',
  'the syrian arab republic': 'SY',
  'syrian arab republic (the)': 'SY',
  'syria arab republic': 'SY',
  'syria (syrian arab republic)': 'SY',
  سورية: 'SY',
  'الجمهورية العربية السورية': 'SY',
  // "Côte d’Ivoire" in every name list has the curly apostrophe, and none has the English name.
  'ivory coast': 'CI',
  "côte d'ivoire": 'CI',
  "cote d'ivoire": 'CI',
  'cote d’ivoire': 'CI',
  burkina: 'BF',
  'république du bénin': 'BJ',
  'republique du benin': 'BJ',
  'rép du bénin': 'BJ',
  'republic of benin': 'BJ',
  'république togolaise': 'TG',
  'republique togolaise': 'TG',
  'togolese republic': 'TG',
  // Not "RCA" alone, also a brand and an insurance: only a question about leave to work reads it.
  centrafrique: 'CF',
  'république centrafricaine': 'CF',
  'republique centrafricaine': 'CF',
  'république centre-africaine': 'CF',
  'republique centre-africaine': 'CF',
  'rép centrafricaine': 'CF',
  'rep centrafricaine': 'CF',
  'centrafricaine république': 'CF',
  'centrafricaine republique': 'CF',
  'central african rep': 'CF',
  'the central african republic': 'CF',
  // As a list sorts them: "Centrafricaine (République)".
  'centrafricaine (république)': 'CF',
  'centrafricaine (republique)': 'CF',
  'central african (republic)': 'CF',
  // French and Arabic long names of Niger and Chad.
  'république du niger': 'NE',
  'republique du niger': 'NE',
  'republic of niger': 'NE',
  'republic of the niger': 'NE',
  'جمهورية النيجر': 'NE',
  'république du tchad': 'TD',
  'republique du tchad': 'TD',
  'republic of chad': 'TD',
  'جمهورية تشاد': 'TD',
  'république de madagascar': 'MG',
  'republique de madagascar': 'MG',
  'republic of madagascar': 'MG',
  madagasikara: 'MG',
  'republic of seychelles': 'SC',
  'république des seychelles': 'SC',
  'republique des seychelles': 'SC',
  'the seychelles': 'SC',
  'les seychelles': 'SC',
  sesel: 'SC',
  'republic of vanuatu': 'VU',
  'république de vanuatu': 'VU',
  'republique de vanuatu': 'VU',
  'république du vanuatu': 'VU',
  'republique du vanuatu': 'VU',
  'république du burundi': 'BI',
  'republique du burundi': 'BI',
  'republic of burundi': 'BI',
  // In Kirundi and Kinyarwanda, as the countries write their own names.
  'republika y’uburundi': 'BI',
  "republika y'uburundi": 'BI',
  uburundi: 'BI',
  'république du rwanda': 'RW',
  'republique du rwanda': 'RW',
  'république rwandaise': 'RW',
  'republique rwandaise': 'RW',
  'republic of rwanda': 'RW',
  "repubulika y'u rwanda": 'RW',
  'repubulika y’u rwanda': 'RW',
  // Djibouti and the Comoros, in French, English and Arabic.
  'république de djibouti': 'DJ',
  'republique de djibouti': 'DJ',
  'rép de djibouti': 'DJ',
  'republic of djibouti': 'DJ',
  'جمهورية جيبوتي': 'DJ',
  'union des comores': 'KM',
  "l'union des comores": 'KM',
  'les comores': 'KM',
  'îles comores': 'KM',
  'iles comores': 'KM',
  'union of the comoros': 'KM',
  'union of comoros': 'KM',
  'the comoros': 'KM',
  'comoro islands': 'KM',
  'comoros islands': 'KM',
  'اتحاد جزر القمر': 'KM',
  'الاتحاد القمري': 'KM',
  // Liberia, Sierra Leone, The Gambia (its own name has the article) and Malta.
  'republic of liberia': 'LR',
  'republic of sierra leone': 'SL',
  'sierra-leone': 'SL',
  'the gambia': 'GM',
  'republic of the gambia': 'GM',
  'republic of gambia': 'GM',
  'islamic republic of the gambia': 'GM',
  'gambia the': 'GM',
  'gambia (the)': 'GM',
  'republic of malta': 'MT',
  'malta (gozo)': 'MT',
  // Jamaica, the Bahamas (its own name has the article), Belize and Guyana.
  'jamaica w i': 'JM',
  'jamaica wi': 'JM',
  'jamaica west indies': 'JM',
  'the bahamas': 'BS',
  'the commonwealth of the bahamas': 'BS',
  'commonwealth of the bahamas': 'BS',
  'commonwealth of bahamas': 'BS',
  'bahamas the': 'BS',
  'bahamas (the)': 'BS',
  'bahama islands': 'BS',
  'belize c a': 'BZ',
  'belize ca': 'BZ',
  'belize central america': 'BZ',
  'co-operative republic of guyana': 'GY',
  'cooperative republic of guyana': 'GY',
  'the co-operative republic of guyana': 'GY',
  'republic of guyana': 'GY',
  // Trinidad and Tobago, and Saint Vincent and the Grenadines, as English forms write them. Not "St. Vincent" alone,
  // which is a hospital everywhere (`fill/named-option.ts` reads it in a list of countries).
  'trinidad and tobago': 'TT',
  'trinidad & tobago': 'TT',
  'trinidad/tobago': 'TT',
  'republic of trinidad and tobago': 'TT',
  trinidad: 'TT',
  tobago: 'TT',
  'saint vincent and the grenadines': 'VC',
  'saint vincent & the grenadines': 'VC',
  'saint vincent and grenadines': 'VC',
  'saint vincent & grenadines': 'VC',
  'st vincent and the grenadines': 'VC',
  'st vincent & the grenadines': 'VC',
  'st vincent and grenadines': 'VC',
  grenadines: 'VC',
  'the grenadines': 'VC',
  // Antigua and Barbuda, Dominica, Saint Kitts and Nevis, and Saint Lucia.
  'antigua and barbuda': 'AG',
  'antigua & barbuda': 'AG',
  'antigua/barbuda': 'AG',
  'antigua barbuda': 'AG',
  barbuda: 'AG',
  'commonwealth of dominica': 'DM',
  'the commonwealth of dominica': 'DM',
  'dominica commonwealth of': 'DM',
  'dominica (commonwealth of)': 'DM',
  ...Object.fromEntries<CountryCode>(
    ['saint', 'st'].flatMap((saint): [string, CountryCode][] => [
      ...['kitts', 'christopher'].flatMap((one) =>
        [' and ', ' & ', '-', '/', ' '].map((link): [string, CountryCode] => [
          `${saint} ${one}${link}nevis`,
          'KN',
        ]),
      ),
      [`${saint} kitts`, 'KN'],
      [`${saint} lucia`, 'LC'],
    ]),
  ),
  'federation of saint kitts and nevis': 'KN',
  'federation of st kitts and nevis': 'KN',
  nevis: 'KN',
  // Samoa under its older name, never American Samoa; Tonga, Tuvalu and Kiribati by their long names.
  'western samoa': 'WS',
  'samoa (western)': 'WS',
  'samoa western': 'WS',
  'independent state of samoa': 'WS',
  'the independent state of samoa': 'WS',
  'independent state of western samoa': 'WS',
  'american samoa': 'AS',
  'samoa (american)': 'AS',
  'samoa american': 'AS',
  'eastern samoa': 'AS',
  'kingdom of tonga': 'TO',
  'the kingdom of tonga': 'TO',
  'tonga islands': 'TO',
  'republic of kiribati': 'KI',
  'the republic of kiribati': 'KI',
  'kiribati islands': 'KI',
  'tuvalu islands': 'TV',
  // Nauru, Naoero in English too since July 2026; the Marshall Islands, Micronesia and Palau. Not "RMI", "FSM" and "ROP",
  // which are an institute, a machine and a register elsewhere: their own forms and lists of countries read them
  // (`fill/nauru-marshall-micronesia-palau.ts`).
  naoero: 'NR',
  'republic of nauru': 'NR',
  'republic of naoero': 'NR',
  'naoero (nauru)': 'NR',
  'nauru (naoero)': 'NR',
  'marshall is': 'MH',
  'the marshall islands': 'MH',
  'republic of marshall islands': 'MH',
  'republic of the marshall islands': 'MH',
  'marshall islands republic of the': 'MH',
  micronesia: 'FM',
  'federated states of micronesia': 'FM',
  'the federated states of micronesia': 'FM',
  'fed states of micronesia': 'FM',
  'micronesia (federated states of)': 'FM',
  'micronesia (the federated states of)': 'FM',
  'micronesia federated states of': 'FM',
  'micronesia federated states': 'FM',
  'republic of palau': 'PW',
  'palau republic of': 'PW',
  'palau islands': 'PW',
  belau: 'PW',
  'republic of belau': 'PW',
  // Haitian Creole.
  ayiti: 'HT',
  // "Congo" alone is either of two countries, though Spanish display names give it to one of them.
  congo: null,
  kongo: null,
  конго: null,
  rdc: 'CD',
  'r d c': 'CD',
  drc: 'CD',
  'd r c': 'CD',
  'dr congo': 'CD',
  'd r congo': 'CD',
  'dr kongo': 'CD',
  'rd congo': 'CD',
  'r d congo': 'CD',
  'rd del congo': 'CD',
  'congo rdc': 'CD',
  'congo drc': 'CD',
  'drc congo': 'CD',
  'rdc congo': 'CD',
  'congo dr': 'CD',
  'congo rd': 'CD',
  'congo kinshasa': 'CD',
  'congo-kinshasa': 'CD',
  'république démocratique du congo': 'CD',
  'republique democratique du congo': 'CD',
  'rép dém du congo': 'CD',
  'rep dem du congo': 'CD',
  'congo république démocratique du': 'CD',
  'congo republique democratique du': 'CD',
  'congo rép dém du': 'CD',
  'democratic republic of the congo': 'CD',
  'democratic republic of congo': 'CD',
  'congo democratic republic': 'CD',
  'congo democratic republic of the': 'CD',
  'congo the democratic republic of the': 'CD',
  'república democrática do congo': 'CD',
  'demokratische republik kongo': 'CD',
  'democratische republiek congo': 'CD',
  'congo brazzaville': 'CG',
  'congo-brazzaville': 'CG',
  'congo brazza': 'CG',
  'congo-brazza': 'CG',
  'république du congo': 'CG',
  'republique du congo': 'CG',
  'rép du congo': 'CG',
  'congo république du': 'CG',
  'republic of the congo': 'CG',
  'republic of congo': 'CG',
  'congo republic': 'CG',
  'congo republic of the': 'CG',
  'república del congo': 'CG',
  'republik kongo': 'CG',
};

const simplify = (text: string) =>
  text.normalize('NFKC').toLowerCase().replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();

/** What `guineasApart` writes for a Guinea that is no country: a gulf, or the island. */
const NO_COUNTRY = 'elsewhere';

/** The countries whose names hold "Guinea" too. */
const OTHER_GUINEAS = { PG: 'Papua New Guinea', GQ: 'Equatorial Guinea', GW: 'Guinea-Bissau' };

let guineas: RegExp | null = null;

/**
 * "Guinea" in Latin letters, in every language read there, alone or in another name: longest first,
 * each kind a group. Names in other scripts come from the languages' own country names.
 */
function guineaNames(): RegExp {
  if (guineas) return guineas;
  const guinea = 'guin(?:ea|[ée]e?)';
  const dash = '[\\s\\-\\u2010-\\u2015\\u2212]';
  // "Guinée (équatoriale)", "Guinea, Equatorial", as lists sort them.
  const gap = '[\\s,(\\-\\u2010-\\u2015\\u2212]{1,4}';
  const shown = (code: string) =>
    LANGUAGES.flatMap(({ code: language }) => {
      let name: string | undefined;
      try {
        name = new Intl.DisplayNames(intlLocale(language), { type: 'region' }).of(code);
      } catch {
        return [];
      }
      if (!name || name === code) return [];
      const words = name.normalize('NFC').split(/[\s\-\u2010-\u2015\u2212]+/u);
      return [
        words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(`${dash}{0,3}`),
      ];
    }).join('|');
  const island = `(?:new|nouvelle|nueva|nova|nuova|nieuw|neu)${dash}{0,3}${guinea}`;
  const equatorial = '(?:[äaeé]quatorial(?:e)?|ecuatorial|ekuatorial|equatoriaal|eq\\.?)';
  guineas = new RegExp(
    '(?<![\\p{L}\\p{M}\\p{N}])' +
      '(?:(?:the )?r[ée]p(?:ublique|ublic|[úu]blica|ubblica|ublik|ubliek)?\\.? (?:de|of|da|di|van)(?: la| the)? )?(?:' +
      `(?<PG>pap(?:ou|oe|u|ú)a(?:sie)?${gap}(?:la )?${island}|${shown('PG')})|` +
      `(?<GQ>${equatorial}${dash}{0,3}${guinea}|${guinea}${gap}${equatorial}\\)?|${shown('GQ')})|` +
      `(?<GW>${guinea}${gap}biss[aá]u\\)?|${shown('GW')})|` +
      `(?<none>(?:gulf|golfe|golfo|golf) (?:of|de|da|di|von|van)(?: la| the)? ${guinea}|${island})|` +
      `(?<GN>${guinea}(?:${dash}{0,3}\\(?conakry\\)?)?)` +
      ')(?![\\p{L}\\p{M}\\p{N}])',
    'giu',
  );
  return guineas;
}

/**
 * A text with each country called Guinea by one name of its own, so that Guinea is never read inside
 * Guinea-Bissau, Equatorial Guinea or Papua New Guinea, however they are written ("Guinée Bissau",
 * "Guinea Ecuatorial", "Guinée (équatoriale)", "Papouasie Nouvelle Guinée"). The Gulf of Guinea and New
 * Guinea are no country.
 */
export function guineasApart(text: string): string {
  if (!/g[iu]+n|[\u0370-\uffff]/iu.test(text)) return text;
  return text.normalize('NFC').replace(guineaNames(), (...all) => {
    const found = all.at(-1) as Record<string, string | undefined>;
    for (const [code, name] of Object.entries(OTHER_GUINEAS)) if (found[code]) return name;
    return found.none ? NO_COUNTRY : 'Guinea';
  });
}

let names: Map<string, CountryCode> | null = null;

function allNames(): Map<string, CountryCode> {
  if (names) return names;
  const map = new Map<string, CountryCode>();
  for (const { code } of LANGUAGES) {
    let display: Intl.DisplayNames;
    try {
      display = new Intl.DisplayNames(intlLocale(code), { type: 'region' });
    } catch {
      continue;
    }
    for (const country of ADDRESS_COUNTRIES) {
      const name = display.of(country);
      if (!name || name === country) continue;
      const key = simplify(name);
      if (!map.has(key)) map.set(key, country);
    }
  }
  names = map;
  return map;
}

/**
 * The country a text names: an ISO code, a country's name in any of Alex's languages, or a common
 * short form such as "USA". Null when the text isn't a country Alex knows, or may be two ("Congo").
 */
export function countryCodeOf(text: string): CountryCode | null {
  const key = simplify(text);
  if (key === '') return null;
  // Written alike for Oman and for Amman: only "عُمان", with its vowel mark, says which.
  if (key === 'عمان' && !/ع[ّ]?ُ/u.test(text.normalize('NFKC'))) return null;
  const upper = key.toUpperCase();
  if (/^[A-Z]{2}$/.test(upper) && ADDRESS_COUNTRIES.includes(upper)) return upper;
  // Page text can be "constructor" or "__proto__": only the table's own keys count.
  if (Object.hasOwn(SHORT_FORMS, key)) return SHORT_FORMS[key] ?? null;
  return allNames().get(key) ?? allNames().get(guineasApart(key).toLowerCase()) ?? null;
}

/**
 * The French-speaking African countries with a pack: `frenchAfricaKey` reads their forms. Vanuatu is
 * here too, though it lies in the Pacific: its forms, in English and French, ask the same things apart (the
 * PO box, the landline, the island), and its leave to work and its money are its own. Rwanda's are mostly
 * in English, but its French ones and its questions about leave to work follow the same rules. Morocco, Algeria and
 * Tunisia ask in French and Arabic what the others do; their money and their own words are in `fill/ma-dz-tn.ts`.
 * Mauritania, with the same words on its French forms, reads its Arabic ones with `fill/arabic.ts`, as Chad does.
 */
export const FRENCH_SPEAKING_AFRICA: ReadonlySet<CountryCode> = new Set([
  'BF',
  'BI',
  'BJ',
  'CD',
  'CF',
  'CG',
  'CI',
  'CM',
  'DJ',
  'DZ',
  'GA',
  'GN',
  'KM',
  'MA',
  'MG',
  'ML',
  'MR',
  'NE',
  'RW',
  'SC',
  'SN',
  'TG',
  'TD',
  'TN',
  'VU',
]);
