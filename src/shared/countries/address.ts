import type { CountryCode } from './schema';
import snapshot from './address-data.json';
import { EMIRATES, EMIRATES_IN_LISTS } from './emirates';
import {
  BAHAMIAN_ISLANDS,
  BAHAMIAN_ISLANDS_IN_LISTS,
  BELIZEAN_DISTRICTS,
  GUYANESE_REGIONS,
  GUYANESE_REGIONS_IN_LISTS,
  JAMAICAN_PARISHES,
} from './jamaica-bahamas-belize-guyana-places';
import {
  BAHRAINI_GOVERNORATES,
  KUWAITI_GOVERNORATES,
  OMANI_GOVERNORATES,
} from './kuwait-bahrain-oman-places';
import {
  ESWATINI_REGIONS,
  LESOTHO_DISTRICTS,
  SOUTH_SUDANESE_STATES,
  SUDANESE_STATES,
} from './lesotho-eswatini-sudans-places';
import { IRAQI_GOVERNORATES, SYRIAN_GOVERNORATES } from './iq-sy-places';
import {
  JORDANIAN_GOVERNORATES,
  LEBANESE_GOVERNORATES,
  lebaneseGovernorateInFrench,
  PALESTINIAN_GOVERNORATES,
} from './jo-ps-lb-places';
import { ALGERIAN_WILAYAS, MOROCCAN_REGIONS, TUNISIAN_GOVERNORATES } from './ma-dz-tn-places';
import { LIBYAN_DISTRICTS, MAURITANIAN_WILAYAS, SOMALI_REGIONS } from './ly-mr-so-places';
import { SAUDI_REGIONS, YEMENI_GOVERNORATES } from './sa-ye-places';

export type AddressField = 'street' | 'area' | 'city' | 'region' | 'postalCode';

export interface RegionOption {
  /** The value the country's own data uses, such as `KA` or `Karnataka`. */
  key: string;
  /** Every name of the region in the scripts the data gives, key included. */
  names: string[];
}

export interface AddressLayout {
  /** Rows of fields, in the order the country writes an address (largest last or first, as it does). */
  rows: AddressField[][];
  required: AddressField[];
  labels: {
    region:
      | 'state'
      | 'province'
      | 'prefecture'
      | 'county'
      | 'emirate'
      | 'district'
      | 'island'
      | 'parish'
      | 'region';
    area: 'neighborhood' | 'district' | 'suburb' | 'village_township' | 'commune' | 'locality';
    postalCode: 'zip' | 'postal' | 'pin' | 'eircode';
  };
  postalPattern: RegExp | null;
  regions: RegionOption[];
}

/**
 * Address layouts of the countries Alex covers, from Google's address metadata (libaddressinput,
 * data licensed CC-BY 4.0), copied into `address-data.json` by `scripts/address-data.ts`.
 * Alex never fetches it at run time.
 */
interface Entry {
  f?: string;
  l?: string;
  r?: string;
  z?: string;
  s?: string;
  a?: string;
  p?: string;
  k?: string[][];
}
const DATA = snapshot as Record<string, Entry>;

/** South Africa's provinces: the name, then the other ways lists and job postings write it, its code last. */
export const SOUTH_AFRICAN_PROVINCES = [
  ['Eastern Cape', 'EC'],
  ['Free State', 'FS'],
  ['Gauteng', 'GP', 'GT'],
  ['KwaZulu-Natal', 'KwaZulu Natal', 'Kwa-Zulu Natal', 'KZN', 'ZN'],
  ['Limpopo', 'LP', 'L'],
  ['Mpumalanga', 'MP'],
  ['North West', 'North-West', 'North West Province', 'NW'],
  ['Northern Cape', 'NC'],
  ['Western Cape', 'WC'],
] as const;
/** Namibia's regions (ISO 3166-2). ǁKaras is written with the click's letter, or without. */
export const NAMIBIAN_REGIONS = [
  ['Erongo'],
  ['Hardap'],
  ['Karas', 'ǁKaras', '//Karas', '||Karas', '!Karas'],
  ['Kavango East'],
  ['Kavango West'],
  ['Khomas'],
  ['Kunene'],
  ['Ohangwena'],
  ['Omaheke'],
  ['Omusati'],
  ['Oshana'],
  ['Oshikoto'],
  ['Otjozondjupa'],
  ['Zambezi', 'Caprivi'],
] as const;

/** Canada's provinces and territories: the code, the English name and the French one. */
export const CANADIAN_PROVINCES = [
  ['AB', 'Alberta'],
  ['BC', 'British Columbia', 'Colombie-Britannique'],
  ['MB', 'Manitoba'],
  ['NB', 'New Brunswick', 'Nouveau-Brunswick'],
  ['NL', 'Newfoundland and Labrador', 'Terre-Neuve-et-Labrador'],
  ['NT', 'Northwest Territories', 'Territoires du Nord-Ouest'],
  ['NS', 'Nova Scotia', 'Nouvelle-Écosse'],
  ['NU', 'Nunavut'],
  ['ON', 'Ontario'],
  ['PE', 'Prince Edward Island', 'Île-du-Prince-Édouard'],
  ['QC', 'Quebec', 'Québec'],
  ['SK', 'Saskatchewan'],
  ['YT', 'Yukon'],
] as const satisfies readonly (readonly string[])[];

/**
 * Cameroon's ten régions: the French name, the English one, then other ways to write it. Both
 * languages are official, and forms list either (fr.wikipedia "Régions du Cameroun" and the civic
 * service's form, read 2026-12-26).
 */
const CAMEROONIAN_REGIONS: readonly (readonly [string, string, ...string[]])[] = [
  ['Adamaoua', 'Adamawa'],
  ['Centre', 'Centre', 'Center'],
  ['Est', 'East'],
  ['Extrême-Nord', 'Far North', 'Extreme North'],
  ['Littoral', 'Littoral'],
  ['Nord', 'North'],
  ['Nord-Ouest', 'North West', 'Northwest'],
  ['Ouest', 'West'],
  ['Sud', 'South'],
  ['Sud-Ouest', 'South West', 'Southwest'],
];
/** Gabon's nine provinces (fr.wikipedia "Provinces du Gabon", read 2026-12-26). */
const GABONESE_PROVINCES: readonly (readonly string[])[] = [
  ['Estuaire'],
  ['Haut-Ogooué'],
  ['Moyen-Ogooué'],
  ['Ngounié'],
  ['Nyanga'],
  ['Ogooué-Ivindo'],
  ['Ogooué-Lolo'],
  ['Ogooué-Maritime'],
  ['Woleu-Ntem'],
];
/**
 * Guinea's ten régions since the decree of 20 August 2026, Conakry's special zone among them
 * (en.wikipedia "Regions of Guinea", read 2026-12-27). Siguiri and Beyla are new: they were in Kankan and
 * N'Zérékoré.
 */
const GUINEAN_REGIONS: readonly (readonly string[])[] = [
  ['Beyla'],
  ['Boké'],
  ['Conakry', 'Zone spéciale de Conakry', 'Gouvernorat de Conakry', 'Ville de Conakry'],
  ['Faranah'],
  ['Kankan'],
  ['Kindia'],
  ['Labé'],
  ['Mamou'],
  ["N'Zérékoré", 'N’Zérékoré', 'Nzérékoré', 'N Zérékoré'],
  ['Siguiri'],
];
/**
 * The Central African Republic's twenty préfectures since December 2020, Bangui among them
 * (en.wikipedia "Prefectures of the Central African Republic", read 2026-12-27).
 */
const CENTRAL_AFRICAN_PREFECTURES: readonly (readonly string[])[] = [
  ['Bamingui-Bangoran'],
  ['Bangui', 'Ville de Bangui'],
  ['Basse-Kotto'],
  ['Haut-Mbomou'],
  ['Haute-Kotto'],
  ['Kémo'],
  ['Lim-Pendé'],
  ['Lobaye'],
  ['Mambéré'],
  ['Mambéré-Kadéï'],
  ['Mbomou'],
  ['Nana-Grébizi'],
  ['Nana-Mambéré'],
  ["Ombella-M'Poko", 'Ombella-M’Poko', 'Ombella-Mpoko', 'Ombella M Poko'],
  ['Ouaka'],
  ['Ouham'],
  ['Ouham-Fafa'],
  ['Ouham-Pendé'],
  ['Sangha-Mbaéré'],
  ['Vakaga'],
];
/**
 * Chad's twenty-three provinces: the French name, the Arabic one, then other ways to write it. The
 * Arabic names are the British government's factfile's (PCGN), which writes لوغون and لوقون both;
 * the forms ending in ية are Arabic Wikipedia's (both read 2026-12-27).
 */
const CHADIAN_PROVINCES: readonly (readonly [string, string, ...string[]])[] = [
  ['Barh El-Gazel', 'بحر الغزال', 'Barh el Gazal', 'Bahr el-Gazel', 'Bahr el-Ghazal'],
  ['Batha', 'البطحاء'],
  ['Borkou', 'بوركو'],
  ['Chari-Baguirmi', 'شاري باقرمي'],
  ['Ennedi-Est', 'إنيدي الشرقي', 'إنيدي الشرقية'],
  ['Ennedi-Ouest', 'إنيدي الغربي', 'إنيدي الغربية'],
  ['Guéra', 'قيرا'],
  ['Hadjer-Lamis', 'حجر لميس'],
  ['Kanem', 'كانم'],
  ['Lac', 'البحيرة'],
  ['Logone Occidental', 'لوغون الغربي', 'لوقون الغربي', 'لوغون الغربية'],
  ['Logone Oriental', 'لوغون الشرقي', 'لوقون الشرقي', 'لوغون الشرقية'],
  ['Mandoul', 'ماندول'],
  ['Mayo-Kebbi Est', 'مايو كيبي الشرقي', 'مايو كيبي الشرقية'],
  ['Mayo-Kebbi Ouest', 'مايو كيبي الغربي', 'مايو كيبي الغربية'],
  ['Moyen-Chari', 'شاري الأوسط'],
  ["N'Djamena", 'أنجمينا', 'N’Djamena', 'Ndjamena', "N'Djaména", 'انجمينا'],
  ['Ouaddaï', 'ودّاي', 'Ouaddai', 'وداي'],
  ['Salamat', 'سلامات'],
  ['Sila', 'سيلا', 'Dar Sila'],
  ['Tandjilé', 'تانجيلي'],
  ['Tibesti', 'تبستي'],
  ['Wadi Fira', 'وادي فيراء', 'وادي فيرا'],
];
/**
 * Madagascar's 24 régions (fr.wikipedia "Régions de Madagascar", read 2026-12-27; Ambatosoa was a part
 * of Analanjirofo until 2023, and Vatovavy and Fitovinany one région until 2021). "Atsimo-Atsinanana" is
 * never "Atsinanana".
 */
const MALAGASY_REGIONS: readonly (readonly string[])[] = [
  ['Alaotra-Mangoro'],
  ['Ambatosoa'],
  ["Amoron'i Mania", 'Amoron i Mania'],
  ['Analamanga'],
  ['Analanjirofo'],
  ['Androy'],
  ['Anosy', 'Anôsy'],
  ['Atsimo-Andrefana'],
  ['Atsimo-Atsinanana'],
  ['Atsinanana'],
  ['Betsiboka'],
  ['Boeny'],
  ['Bongolava'],
  ['Diana'],
  ['Fitovinany'],
  ['Haute Matsiatra', 'Matsiatra Ambony'],
  ['Ihorombe'],
  ['Itasy'],
  ['Melaky'],
  ['Menabe'],
  ['Sava'],
  ['Sofia'],
  ['Vakinankaratra'],
  ['Vatovavy'],
];
/** Vanuatu's six provinces (en.wikipedia "Provinces of Vanuatu", read 2026-12-27). */
const VANUATU_PROVINCES: readonly (readonly string[])[] = [
  ['Malampa'],
  ['Penama'],
  ['Sanma'],
  ['Shefa'],
  ['Tafea'],
  ['Torba'],
];
/** The islands of Seychelles where nearly everyone lives, as lists write them. */
const SEYCHELLOIS_ISLANDS: readonly (readonly string[])[] = [
  ['Mahé', 'Mahé Island', 'Île de Mahé'],
  ['Praslin', 'Praslin Island', 'Île de Praslin'],
  ['La Digue', 'La Digue Island', 'Île de La Digue'],
];
/**
 * Burundi's five provinces since 2025 (the UN's names group, read 2026-12-27). There were eighteen, two of
 * which have the name of a new one, for a smaller place: Gitega and, in two parts, Bujumbura.
 */
const BURUNDIAN_PROVINCES: readonly (readonly string[])[] = [
  ['Buhumuza'],
  ['Bujumbura'],
  ['Burunga'],
  ['Butanyerera'],
  ['Gitega'],
];
/** The provinces of before 2025 that are none now: a list that names one is an old list. */
const OLD_BURUNDIAN_PROVINCES: ReadonlySet<string> = new Set([
  ...['bubanza', 'bujumbura mairie', 'bujumbura rural', 'mairie de bujumbura', 'bururi'],
  ...['cankuzo', 'cibitoke', 'karusi', 'karuzi', 'kayanza', 'kirundo', 'makamba', 'muramvya'],
  ...['muyinga', 'mwaro', 'ngozi', 'rumonge', 'rutana', 'ruyigi'],
]);
/**
 * Rwanda's four provinces and the City of Kigali: the English name, the French one, then other ways to
 * write it, the Kinyarwanda name last (Wikipedia in English and French, read 2026-12-27).
 */
const RWANDAN_PROVINCES: readonly (readonly [string, string, ...string[]])[] = [
  ['Eastern Province', "Province de l'Est", 'East', 'Iburasirazuba'],
  [
    'Kigali City',
    'Ville de Kigali',
    'City of Kigali',
    'Kigali',
    'Mairie de la Ville de Kigali',
    'Umujyi wa Kigali',
  ],
  ['Northern Province', 'Province du Nord', 'North', 'Amajyaruguru'],
  ['Southern Province', 'Province du Sud', 'South', 'Amajyepfo'],
  ['Western Province', "Province de l'Ouest", 'West', 'Iburengerazuba'],
];
/**
 * Djibouti's five régions and the city of Djibouti: the French name, the Arabic one, then other ways to
 * write it (PCGN's factfile, French and Arabic Wikipedia, all read 2026-12-27).
 */
const DJIBOUTIAN_REGIONS: readonly (readonly [string, string, ...string[]])[] = [
  ['Ali Sabieh', 'علي صبيح', 'Ali-Sabieh', 'على صبيح'],
  ['Arta', 'عرتا'],
  ['Dikhil', 'دخيل'],
  ['Djibouti', 'جيبوتي', 'Djibouti-ville', 'Djibouti Ville', 'Ville de Djibouti'],
  ['Obock', 'أوبوك', 'أوبوخ', 'أبخ'],
  ['Tadjourah', 'تاجورة', 'Tadjoura', 'تجرة', 'تجوراء'],
];
/**
 * The three islands of the Comoros: the French name, the Arabic one (Arabic Wikipedia), then the
 * constitution's Comorian one and other spellings of it.
 */
const COMORIAN_ISLANDS: readonly (readonly [string, string, ...string[]])[] = [
  ['Grande Comore', 'القمر الكبرى', 'Ngazidja', 'Grande-Comore', "N'Gazidja"],
  ['Anjouan', 'أنجوان', 'Ndzuwani', 'Nzwani', 'Ndzwani', 'Ndzouani'],
  ['Mohéli', 'موهيلي', 'Mwali', 'Moheli'],
];
/**
 * Ghana's sixteen regions since 2019 (en.wikipedia "Regions of Ghana", read 2026-12-27). "Western" is never
 * "Western North", nor "Bono" "Bono East" or the old "Brong-Ahafo".
 */
const GHANAIAN_REGIONS: readonly (readonly string[])[] = [
  ['Ahafo'],
  ['Ashanti'],
  ['Bono'],
  ['Bono East'],
  ['Central'],
  ['Eastern'],
  ['Greater Accra'],
  ['North East'],
  ['Northern'],
  ['Oti'],
  ['Savannah'],
  ['Upper East'],
  ['Upper West'],
  ['Volta'],
  ['Western'],
  ['Western North'],
];
/**
 * The Philippines' provinces and Metro Manila: the bundled ones, with Davao de Oro (Compostela Valley until
 * 2019) and Maguindanao's two halves (en.wikipedia "Provinces of the Philippines", read 2026-12-27).
 */
const PHILIPPINE_PROVINCES: readonly (readonly string[])[] = [
  ['Abra'],
  ['Agusan del Norte'],
  ['Agusan del Sur'],
  ['Aklan'],
  ['Albay'],
  ['Antique'],
  ['Apayao'],
  ['Aurora'],
  ['Basilan'],
  ['Bataan'],
  ['Batanes'],
  ['Batangas'],
  ['Benguet'],
  ['Biliran'],
  ['Bohol'],
  ['Bukidnon'],
  ['Bulacan'],
  ['Cagayan'],
  ['Camarines Norte'],
  ['Camarines Sur'],
  ['Camiguin'],
  ['Capiz'],
  ['Catanduanes'],
  ['Cavite'],
  ['Cebu'],
  ['Cotabato', 'North Cotabato'],
  ['Davao Occidental'],
  ['Davao Oriental'],
  ['Davao de Oro', 'Compostela Valley'],
  ['Davao del Norte'],
  ['Davao del Sur'],
  ['Dinagat Islands'],
  ['Eastern Samar'],
  ['Guimaras'],
  ['Ifugao'],
  ['Ilocos Norte'],
  ['Ilocos Sur'],
  ['Iloilo'],
  ['Isabela'],
  ['Kalinga'],
  ['La Union'],
  ['Laguna'],
  ['Lanao del Norte'],
  ['Lanao del Sur'],
  ['Leyte'],
  ['Maguindanao del Norte'],
  ['Maguindanao del Sur'],
  ['Marinduque'],
  ['Masbate'],
  ['Metro Manila'],
  ['Misamis Occidental'],
  ['Misamis Oriental'],
  ['Mountain Province'],
  ['Negros Occidental'],
  ['Negros Oriental'],
  ['Northern Samar'],
  ['Nueva Ecija'],
  ['Nueva Vizcaya'],
  ['Occidental Mindoro', 'Mindoro Occidental'],
  ['Oriental Mindoro', 'Mindoro Oriental'],
  ['Palawan'],
  ['Pampanga'],
  ['Pangasinan'],
  ['Quezon Province', 'Quezon'],
  ['Quirino'],
  ['Rizal'],
  ['Romblon'],
  ['Samar'],
  ['Sarangani'],
  ['Siquijor'],
  ['Sorsogon'],
  ['South Cotabato'],
  ['Southern Leyte'],
  ['Sultan Kudarat'],
  ['Sulu'],
  ['Surigao del Norte'],
  ['Surigao del Sur'],
  ['Tarlac'],
  ['Tawi-Tawi'],
  ['Zambales'],
  ['Zamboanga Sibuguey'],
  ['Zamboanga del Norte'],
  ['Zamboanga del Sur'],
];
/**
 * Nigeria's states by the bundled names, each with and without "State", and the capital's territory by the
 * names lists give it. "Niger" is the state there, never the country.
 */
const NIGERIAN_STATES: readonly (readonly string[])[] = [
  ...(DATA.NG?.k ?? [])
    .map(([name = '']) => name.replace(/ State$/u, ''))
    .filter((name) => name !== 'Federal Capital Territory')
    .map((name) => [name, `${name} State`]),
  [
    ...['Federal Capital Territory', 'FCT', 'Abuja', 'FCT Abuja', 'Abuja FCT'],
    ...['Federal Capital Territory Abuja', 'Abuja Federal Capital Territory'],
  ],
];
/**
 * Kenya's 47 counties, each with the other ways lists write it. "Taita/Taveta" is read as its two halves
 * (`regionOption`), so they are listed too.
 */
const KENYAN_COUNTIES: readonly (readonly string[])[] = [
  ['Baringo'],
  ['Bomet'],
  ['Bungoma'],
  ['Busia'],
  ['Elgeyo-Marakwet', 'Elgeyo', 'Marakwet', 'Keiyo-Marakwet', 'Keiyo'],
  ['Embu'],
  ['Garissa'],
  ['Homa Bay', 'Homabay'],
  ['Isiolo'],
  ['Kajiado'],
  ['Kakamega'],
  ['Kericho'],
  ['Kiambu'],
  ['Kilifi'],
  ['Kirinyaga'],
  ['Kisii'],
  ['Kisumu'],
  ['Kitui'],
  ['Kwale'],
  ['Laikipia'],
  ['Lamu'],
  ['Machakos'],
  ['Makueni'],
  ['Mandera'],
  ['Marsabit'],
  ['Meru'],
  ['Migori'],
  ['Mombasa'],
  ["Murang'a", 'Murang’a', 'Muranga'],
  ['Nairobi', 'Nairobi City'],
  ['Nakuru'],
  ['Nandi'],
  ['Narok'],
  ['Nyamira'],
  ['Nyandarua'],
  ['Nyeri'],
  ['Samburu'],
  ['Siaya'],
  ['Taita-Taveta', 'Taita', 'Taveta'],
  ['Tana River'],
  ['Tharaka-Nithi', 'Tharaka', 'Nithi'],
  ['Trans Nzoia', 'Trans', 'Nzoia', 'Transnzoia'],
  ['Turkana'],
  ['Uasin Gishu'],
  ['Vihiga'],
  ['Wajir'],
  ['West Pokot'],
];
/** Tanzania's 31 regions, Zanzibar's five in Swahili and English. */
const TANZANIAN_REGIONS: readonly (readonly string[])[] = [
  ['Arusha'],
  ['Dar es Salaam', 'Dar es Salam'],
  ['Dodoma'],
  ['Geita'],
  ['Iringa'],
  ['Kagera'],
  ['Katavi'],
  ['Kigoma'],
  ['Kilimanjaro'],
  ['Lindi'],
  ['Manyara'],
  ['Mara'],
  ['Mbeya'],
  ['Morogoro'],
  ['Mtwara'],
  ['Mwanza'],
  ['Njombe'],
  ['Pwani', 'Coast'],
  ['Rukwa'],
  ['Ruvuma'],
  ['Shinyanga'],
  ['Simiyu'],
  ['Singida'],
  ['Songwe'],
  ['Tabora'],
  ['Tanga'],
  ['Mjini Magharibi', 'Urban West', 'Zanzibar Urban West', 'Zanzibar Urban', 'West'],
  ['Kaskazini Unguja', 'Unguja North', 'North Unguja', 'Zanzibar North'],
  ['Kusini Unguja', 'Unguja South', 'South Unguja', 'Zanzibar South'],
  ['Kaskazini Pemba', 'Pemba North', 'North Pemba'],
  ['Kusini Pemba', 'Pemba South', 'South Pemba'],
];
/** Liberia's fifteen counties (UPU). */
const LIBERIAN_COUNTIES: readonly (readonly string[])[] = [
  ['Bomi'],
  ['Bong'],
  ['Gbarpolu'],
  ['Grand Bassa'],
  ['Grand Cape Mount', 'Cape Mount'],
  ['Grand Gedeh'],
  ['Grand Kru'],
  ['Lofa'],
  ['Margibi'],
  ['Maryland'],
  ['Montserrado'],
  ['Nimba'],
  ['River Cess', 'Rivercess'],
  ['River Gee'],
  ['Sinoe'],
];
/** Sierra Leone's sixteen districts since 2017. "Western Area" alone is two of them, so it is neither. */
const SIERRA_LEONEAN_DISTRICTS: readonly (readonly string[])[] = [
  ['Bo'],
  ['Bombali'],
  ['Bonthe'],
  ['Falaba'],
  ['Kailahun'],
  ['Kambia'],
  ['Karene'],
  ['Kenema'],
  ['Koinadugu'],
  ['Kono'],
  ['Moyamba'],
  ['Port Loko'],
  ['Pujehun'],
  ['Tonkolili'],
  ['Western Area Rural', 'Western Rural', 'Western Area (Rural)', 'Western Rural Area'],
  ['Western Area Urban', 'Western Urban', 'Western Area (Urban)', 'Western Urban Area'],
];
/** The Gambia's city, municipality and five regions, with the letters lists shorten them to. */
const GAMBIAN_REGIONS: readonly (readonly string[])[] = [
  ['Banjul', 'City of Banjul', 'Banjul City', 'Banjul City Council', 'BCC'],
  [
    ...['Kanifing', 'Kanifing Municipality', 'Kanifing Municipal Council', 'Kanifing Municipal'],
    ...['Kanifing Municipal Area', 'KMC', 'KM'],
  ],
  ['West Coast', 'Western', 'WCR'],
  ['North Bank', 'NBR'],
  ['Lower River', 'LRR'],
  ['Central River', 'CRR'],
  ['Upper River', 'URR'],
];

/** Zambia's ten provinces, Zimbabwe's ten (UPU) and Malawi's twenty-eight districts (Wikipedia). */
const ZAMBIAN_PROVINCES: readonly (readonly string[])[] = [
  ...[
    ['Central'],
    ['Copperbelt'],
    ['Eastern'],
    ['Luapula'],
    ['Lusaka'],
    ['Muchinga'],
    ['Northern'],
  ],
  ...[['North-Western', 'Northwestern'], ['Southern'], ['Western']],
];
const ZIMBABWEAN_PROVINCES: readonly (readonly string[])[] = [
  ...[['Bulawayo'], ['Harare'], ['Manicaland'], ['Mashonaland Central'], ['Mashonaland East']],
  ...[['Mashonaland West'], ['Masvingo'], ['Matabeleland North'], ['Matabeleland South']],
  ['Midlands'],
];
const MALAWIAN_DISTRICTS: readonly (readonly string[])[] = [
  ...[['Balaka'], ['Blantyre'], ['Chikwawa', 'Chikhwawa'], ['Chiradzulu'], ['Chitipa'], ['Dedza']],
  ...[['Dowa'], ['Karonga'], ['Kasungu'], ['Likoma'], ['Lilongwe'], ['Machinga'], ['Mangochi']],
  ...[['Mchinji'], ['Mulanje'], ['Mwanza'], ['Mzimba'], ['Neno'], ['Nkhata Bay', 'Nkhatabay']],
  ...[['Nkhotakota', 'Nkhota Kota'], ['Nsanje'], ['Ntcheu'], ['Ntchisi'], ['Phalombe'], ['Rumphi']],
  ...[['Salima'], ['Thyolo'], ['Zomba']],
];

/** Barbados' eleven parishes (the bundled names first) and Grenada's six (Wikipedia), each as forms write it. */
const saints = (...names: readonly string[]): readonly (readonly string[])[] =>
  names.map((name) => [`Saint ${name}`, `St. ${name}`, `St ${name}`]);
const BARBADIAN_PARISHES: readonly (readonly string[])[] = [
  ['Christ Church'],
  ...saints('Andrew', 'George', 'James', 'John', 'Joseph', 'Lucy', 'Michael', 'Peter', 'Philip'),
  ...saints('Thomas'),
];
const GRENADIAN_PARISHES: readonly (readonly string[])[] = [
  ...saints('Andrew', 'David', 'George', 'John', 'Mark', 'Patrick').map((names) => [
    ...names,
    ...names.map((name) => `${name}'s`),
  ]),
  [
    'Carriacou and Petite Martinique',
    ...['Carriacou & Petite Martinique', 'Carriacou', 'Carriacou and Petit Martinique'],
  ],
];

/** Antigua and Barbuda's six parishes and two dependencies, and Dominica's ten parishes (Wikipedia). */
const ANTIGUAN_PARISHES: readonly (readonly string[])[] = [
  ...saints('George', 'John', 'Mary', 'Paul', 'Peter', 'Philip'),
  ...[['Barbuda'], ['Redonda']],
];
const DOMINICA_PARISHES = saints(
  ...['Andrew', 'David', 'George', 'John', 'Joseph', 'Luke', 'Mark', 'Patrick', 'Paul', 'Peter'],
);
/** The two islands of Saint Kitts and Nevis, and Saint Lucia's ten districts (UPU). */
const KITTITIAN_ISLANDS: readonly (readonly string[])[] = [
  [
    'St. Kitts',
    'Saint Kitts',
    'St Kitts',
    'St. Christopher',
    'Saint Christopher',
    'St Christopher',
  ],
  ['Nevis'],
];
const SAINT_LUCIAN_DISTRICTS: readonly (readonly string[])[] = [
  ...[['Anse la Raye'], ['Canaries'], ['Castries'], ['Choiseul'], ['Dennery']],
  ...[['Gros Islet'], ['Laborie'], ['Micoud'], ['Soufrière'], ['Vieux Fort']],
];

/**
 * Papua New Guinea's twenty-two provinces by their English names, with the other names and letters forms use (UPU,
 * Wikipedia) and the Tok Pisin ones of the bundled list; and the Solomon Islands' nine with their capital.
 */
const PAPUA_NEW_GUINEAN_PROVINCES: readonly (readonly string[])[] = [
  ['Autonomous Region of Bougainville', 'Bougainville', 'ARoB', 'AROB', 'North Solomons'],
  ...[
    ['Central', 'Central Provins'],
    ['Chimbu', 'Simbu', 'Simbu Provins'],
  ],
  ['East New Britain', 'ENB', 'Is Niu Briten Provins'],
  ['East Sepik', 'ESP', 'Is Sepik Provins'],
  ['Eastern Highlands', 'EHP', 'Isten Hailans Provins'],
  ...[
    ['Enga', 'Enga Provins'],
    ['Gulf', 'Gulf Provins'],
    ['Hela', 'Hela Provins'],
  ],
  ...[
    ['Jiwaka', 'Jiwaka Provins'],
    ['Madang', 'Madang Provins'],
    ['Manus', 'Manus Provins'],
  ],
  ...[
    ['Milne Bay', 'MBP', 'Milen Be Provins'],
    ['Morobe', 'Morobe Provins'],
  ],
  [
    'National Capital District',
    'NCD',
    'National Capital',
    'Port Moresby',
    'Nesenel Kapitol Distrik',
  ],
  ['New Ireland', 'NIP', 'Niu Ailan Provins'],
  ['Oro', 'Northern', 'Oro Provins'],
  ['Sandaun', 'West Sepik', 'Sandaun Provins'],
  ['Southern Highlands', 'SHP', 'Sauten Hailans Provins'],
  ['West New Britain', 'WNB', 'WNBP', 'Wes Niu Briten Provins'],
  ['Western', 'Fly', 'Western Provins'],
  ['Western Highlands', 'WHP', 'Western Hailans Provins'],
];
const SOLOMON_ISLANDS_PROVINCES: readonly (readonly string[])[] = [
  ...[
    ['Central', 'Central Islands'],
    ['Choiseul', 'Lauru'],
    ['Guadalcanal'],
    ['Isabel', 'Santa Isabel'],
  ],
  [
    'Honiara',
    'Honiara City',
    'Honiara City Council',
    'Capital Territory',
    'Honiara Capital Territory',
  ],
  ...[['Makira-Ulawa', 'Makira', 'Makira Ulawa', 'Makira/Ulawa', 'Makira and Ulawa'], ['Malaita']],
  ['Rennell and Bellona', 'Rennell-Bellona', 'Rennell & Bellona', 'Renbel', 'Rennell/Bellona'],
  ...[['Temotu'], ['Western']],
];

/** A name with an okina, which people type with any apostrophe or with none. */
const okina = (name: string) => [
  name,
  ...['’', '‘', 'ʻ', '`', ''].map((mark) => name.replaceAll("'", mark)),
];
/** Tonga's island groups (ISO 3166-2). */
const TONGAN_ISLANDS: readonly (readonly string[])[] = [
  ['Tongatapu'],
  okina("Vava'u"),
  okina("Ha'apai"),
  okina("'Eua"),
  ['Niuas', 'The Niuas', 'Ongo Niua'],
];
/** Tuvalu's islands, as the postal union writes them; "Nanumaga" is also written "Nanumanga". */
const TUVALUAN_ISLANDS: readonly (readonly string[])[] = [
  ...[['Funafuti'], ['Nanumaga', 'Nanumanga'], ['Nanumea'], ['Niulakita'], ['Niutao'], ['Nui']],
  ...[['Nukufetau'], ['Nukulaelae'], ['Vaitupu']],
];
/** An island with a north and a south, which lists shorten ("Sth Tarawa"). */
const northAndSouth = (island: string) =>
  [
    ['North', 'Nth', 'N.', 'Northern'],
    ['South', 'Sth', 'S.', 'Southern'],
  ].map(([long, ...short]) => [
    `${long} ${island}`,
    ...short.map((way) => `${way} ${island}`),
    `${island} ${long}`,
  ]);
/** Kiribati's islands where people live, as the postal union names them. */
const KIRIBATI_ISLANDS: readonly (readonly string[])[] = [
  ...[['Abaiang'], ['Abemama'], ['Aranuka'], ['Arorae'], ['Banaba', 'Ocean Island'], ['Beru']],
  ...[['Butaritari'], ['Kanton', 'Canton', 'Abariringa']],
  // Folded, "Christmas Island" loses its last word.
  ['Kiritimati', 'Christmas Island', 'Christmas', 'Kiritimati Island'],
  ...[['Kuria'], ['Maiana'], ['Makin'], ['Marakei'], ['Nikunau'], ['Nonouti'], ['Onotoa']],
  ...northAndSouth('Tabiteuea'),
  ...northAndSouth('Tarawa'),
  ...[['Tabuaeran', 'Fanning Island', 'Fanning'], ['Tamana'], ['Teraina', 'Washington Island']],
];

/** Nauru's fourteen districts, as the UPU and the bundled data write them, and the FSM's four states. */
const NAURUAN_DISTRICTS: readonly (readonly string[])[] = [
  ...[['Aiwo'], ['Anabar'], ['Anetan'], ['Anibare', 'Anabare'], ['Baitsi', 'Baiti'], ['Boe']],
  ...[['Buada'], ['Denigomodu', 'Denig'], ['Ewa'], ['Ijuw'], ['Meneng'], ['Nibok'], ['Uaboe']],
  ['Yaren'],
].map((names) => names.flatMap((name) => [name, `${name} District`]));
const MICRONESIAN_STATES: readonly (readonly string[])[] = [
  ...[
    ['Chuuk', 'Chuuk State', 'Truk'],
    ['Kosrae', 'Kosrae State', 'Kusaie'],
  ],
  ...[
    ['Pohnpei', 'Pohnpei State', 'Ponape'],
    ['Yap', 'Yap State'],
  ],
];
/** Palau's sixteen states (the bundled names, and Wikipedia's spellings). */
const PALAUAN_STATES: readonly (readonly string[])[] = [
  ...[['Aimeliik'], ['Airai'], ['Angaur', 'Ngeaur'], ['Hatohobei', 'Tobi'], ['Kayangel']],
  ...[['Koror'], ['Melekeok'], ['Ngaraard'], ['Ngarchelong'], ['Ngardmau']],
  ...[['Ngeremlengui', 'Ngaremlengui'], ['Ngatpang'], ['Ngchesar'], ['Ngiwal']],
  ...[['Peleliu', 'Beliliou'], ['Sonsorol']],
].map((names) => names.flatMap((name) => [name, `${name} State`]));

/** The names, and each after the words a list may put before it ("Île d'Anjouan", "إقليم عرتا"). */
const withWords = (names: readonly (readonly string[])[], words: readonly string[]) =>
  names.map((all) => [...all, ...all.flatMap((name) => words.map((word) => `${word}${name}`))]);
const CENTRAL_AFRICAN_REGIONS: Readonly<Record<string, readonly (readonly string[])[]>> = {
  BI: BURUNDIAN_PROVINCES,
  GH: GHANAIAN_REGIONS,
  NG: NIGERIAN_STATES,
  // "NCR" and "National Capital Region" are Delhi's too, so only a list in the Philippines means them so.
  PH: PHILIPPINE_PROVINCES.map((names) =>
    names[0] === 'Metro Manila'
      ? [...names, 'NCR', 'National Capital Region', 'Metropolitan Manila']
      : names,
  ),
  RW: RWANDAN_PROVINCES,
  KE: KENYAN_COUNTIES,
  TZ: TANZANIAN_REGIONS,
  ZM: ZAMBIAN_PROVINCES,
  ZW: ZIMBABWEAN_PROVINCES,
  MW: MALAWIAN_DISTRICTS,
  LR: LIBERIAN_COUNTIES,
  SL: SIERRA_LEONEAN_DISTRICTS,
  GM: GAMBIAN_REGIONS,
  JM: JAMAICAN_PARISHES,
  BS: BAHAMIAN_ISLANDS_IN_LISTS,
  BZ: BELIZEAN_DISTRICTS,
  GY: GUYANESE_REGIONS_IN_LISTS,
  BB: BARBADIAN_PARISHES,
  GD: GRENADIAN_PARISHES,
  AG: ANTIGUAN_PARISHES,
  DM: DOMINICA_PARISHES,
  KN: KITTITIAN_ISLANDS,
  LC: SAINT_LUCIAN_DISTRICTS,
  PG: PAPUA_NEW_GUINEAN_PROVINCES,
  SB: SOLOMON_ISLANDS_PROVINCES,
  TO: TONGAN_ISLANDS,
  TV: TUVALUAN_ISLANDS,
  KI: KIRIBATI_ISLANDS,
  NR: NAURUAN_DISTRICTS,
  FM: MICRONESIAN_STATES,
  PW: PALAUAN_STATES,
  // Uganda's districts are free text, and new ones are made: each is matched whole, as saved.
  UG: [],
  LS: LESOTHO_DISTRICTS,
  SZ: ESWATINI_REGIONS,
  SS: SOUTH_SUDANESE_STATES,
  SD: SUDANESE_STATES,
  KW: KUWAITI_GOVERNORATES,
  BH: BAHRAINI_GOVERNORATES,
  OM: OMANI_GOVERNORATES,
  AE: EMIRATES_IN_LISTS,
  SA: SAUDI_REGIONS,
  YE: YEMENI_GOVERNORATES,
  IQ: IRAQI_GOVERNORATES,
  SY: SYRIAN_GOVERNORATES,
  JO: JORDANIAN_GOVERNORATES,
  PS: PALESTINIAN_GOVERNORATES,
  LB: LEBANESE_GOVERNORATES,
  MA: MOROCCAN_REGIONS,
  DZ: ALGERIAN_WILAYAS,
  TN: TUNISIAN_GOVERNORATES,
  CM: CAMEROONIAN_REGIONS,
  GA: GABONESE_PROVINCES,
  GN: GUINEAN_REGIONS,
  CF: CENTRAL_AFRICAN_PREFECTURES,
  TD: CHADIAN_PROVINCES,
  MG: MALAGASY_REGIONS,
  // Its districts too are matched whole (`regionOption`), with or without their accents.
  SC: SEYCHELLOIS_ISLANDS,
  VU: VANUATU_PROVINCES,
  // `foldRegion` takes "région" and "région de" away, but not the "d'" of "Région d'Arta".
  DJ: withWords(DJIBOUTIAN_REGIONS, ["d'", 'd’', 'إقليم ', 'منطقة ']),
  LY: LIBYAN_DISTRICTS,
  MR: MAURITANIAN_WILAYAS,
  SO: SOMALI_REGIONS,
  KM: withWords(COMORIAN_ISLANDS, [
    ...['Île ', 'Île autonome '].flatMap((ile) =>
      ['', 'de ', 'de la ', "d'", 'd’'].map((de) => `${ile}${de}`),
    ),
    'Island of ',
    'جزيرة ',
  ]),
};

/** "Région du Nord-Ouest", "NORTH-WEST REGION" and "north west" as one: no accents or hyphens. */
const foldRegion = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[-\s]+/g, ' ')
    .trim()
    .replace(
      /^(?:region administrative|region|province|prefecture) (?:de l['’]|du |de la |de )?/,
      '',
    )
    .replace(/ (?:region|province|prefecture)$/, '')
    // Chad's in Arabic: "ولاية كانم", and a final taa marbuta written as haa.
    .replace(/ة/g, 'ه')
    .replace(/^(?:ولايه|مدينه) /, '');

/** "Muscat Governorate", "Governorate of Muscat", "محافظة مسقط", and a bare "Gov.". */
const GOVERNORATE =
  /^(?:governorate|governate) of (?:the )?|^محافظه | (?:governorate|governate|gov\.?)$/;
/**
 * "047 - Nairobi City County", "County of Kisumu", "KAMPALA DISTRICT", and Liberia's "Nimba County", as
 * the name alone.
 */
const PART_WORDS: Readonly<Record<string, RegExp>> = {
  KE: /^county (?:government )?of |(?: city)? county$/,
  UG: /^district of | district$/,
  MW: /^district of | district$/,
  LS: /^district of | district$/,
  SS: /^state of | state$/,
  SD: /^state of | state$/,
  KW: GOVERNORATE,
  BH: GOVERNORATE,
  OM: GOVERNORATE,
  // The second is "إمارة", as `foldRegion` writes it.
  AE: /^emirate of | emirate$|^اماره /,
  SA: /^(?:emirate|province|region) of | emirate$/,
  YE: /^governorate of | governorate$/,
  IQ: GOVERNORATE,
  SY: GOVERNORATE,
  JO: GOVERNORATE,
  PS: GOVERNORATE,
  LB: /^(?:governorate|governate|gouvernorat|mou?hafazat?) (?:of |de |du |d')?(?:the |la |l')?|^محافظه | (?:governorate|governate|gov\.?|mou?hafazat?)$/,
  // "جهة" as `foldRegion` writes it, which takes "région de" and "ولاية" away itself.
  MA: /^(?:region d['’]|جهه )|^region of (?:the )?/,
  DZ: /^wilaya (?:of |de la |de l['’]|de |du |d['’])?|^province d['’]| wilaya$/,
  TN: /^(?:governorate|gouvernorat) (?:of |de la |de l['’]|de |du |d['’])?| (?:governorate|gouvernorat)$/,
  LY: /^district of (?:the )?| district$|^(?:شعبيه|منطقه) /,
  MR: /^(?:la )?wil+aya (?:de l['’] ?|de la |de |du |d['’] ?|of )?| wil+aya$/,
  SO: /^region of | gobol$|^gobolka |^(?:اقليم|محافظه) /,
  LR: /^county of | county$/,
  SL: /^district of | district$/,
  JM: /^parish of | parish$/,
  BZ: /^district of | district$/,
  BB: /^parish of | parish$/,
  GD: /^parish of | parish$/,
  AG: /^parish of | parish$/,
  DM: /^parish of | parish$/,
  KN: /^island of | island$/,
  TO: /^(?:island|island group) of | (?:islands?|island group|group|division)$/,
  TV: /^(?:island|atoll) of | (?:island|atoll)$/,
  KI: /^(?:island|atoll) of | (?:island|atoll)$/,
  LC: /^(?:district|quarter) of | (?:district|quarter)$/,
  NR: /^district of | district$/,
  FM: /^state of | state$/,
  PW: /^state of | state$/,
};
/** Countries whose lists may number the names, or write such a word beside them. */
const NUMBERED_NAMES: ReadonlySet<string> = new Set([
  'KE',
  'UG',
  'TZ',
  'MW',
  'LS',
  'SS',
  'SD',
  'KW',
  'BH',
  'OM',
  'AE',
  'SA',
  'YE',
  'IQ',
  'SY',
  ...['JO', 'PS', 'LB'],
  ...['MA', 'DZ', 'TN'],
  ...['LY', 'MR', 'SO'],
  'LR',
  'SL',
  'JM',
  'BZ',
  'BB',
  'GD',
  'AG',
  'DM',
  'KN',
  'LC',
  'TO',
  'TV',
  'KI',
  'NR',
  'FM',
  'PW',
]);
const foldName = (country: string, text: string): string => {
  if (!NUMBERED_NAMES.has(country)) return foldRegion(text);
  const name = foldRegion(text.replace(/^\s*\d{1,3}(?:\s*[-–.:]\s*|\s+)/u, ''));
  return Object.hasOwn(PART_WORDS, country) ? name.replace(PART_WORDS[country]!, '') : name;
};

/**
 * The names of a saved région, province, préfecture or island of a country of
 * `CENTRAL_AFRICAN_REGIONS`, or null when it isn't one. Their
 * names hold each other ("Nord", "Extrême-Nord", "Nord-Ouest"), so a list's option counts only when
 * it is one of them whole (`regionOption`), never when it only holds or shares a word.
 */
function centralAfricanRegion(country: string, region: string): readonly string[] | null {
  if (!Object.hasOwn(CENTRAL_AFRICAN_REGIONS, country)) return null;
  const saved = foldName(country, region);
  return (
    CENTRAL_AFRICAN_REGIONS[country]!.find((names) =>
      names.some((name) => foldName(country, name) === saved),
    ) ?? null
  );
}

/**
 * The one option that names such a saved région, province or préfecture ("North West" or
 * "Nord-Ouest / North West" for "Nord-Ouest"), null when none does or several do. Undefined for any
 * other country, whose options are matched as usual. Null too for one of Burundi's five provinces in a
 * list of the old ones, where "Gitega" is a smaller place.
 */
export function regionOption(
  country: string,
  region: string,
  options: readonly string[],
): string | null | undefined {
  if (!Object.hasOwn(CENTRAL_AFRICAN_REGIONS, country)) return undefined;
  const known = centralAfricanRegion(country, region);
  if (
    country === 'BI' &&
    known &&
    options.some((option) => OLD_BURUNDIAN_PROVINCES.has(foldRegion(option)))
  )
    return null;
  // A list of wilayas by their numbers alone ("16", "31"): the table is in their order.
  if (country === 'DZ' && known && options.some((option) => /^\s*\d/u.test(option))) {
    const numbers = options.filter((option) => /\p{L}|\d/u.test(option));
    if (numbers.every((option) => /^\s*0?\d{1,2}\s*$/u.test(option))) {
      const own = CENTRAL_AFRICAN_REGIONS.DZ!.indexOf(known) + 1;
      const same = numbers.filter((option) => Number(option) === own);
      return same.length === 1 ? same[0]! : null;
    }
  }
  const wanted = new Set((known ?? [region]).map((name) => foldName(country, name)));
  const found = options.filter((option) => {
    // "Western Area (Urban)" is one name, which the parts below would cut in two.
    if (country === 'SL' && wanted.has(foldName(country, option))) return true;
    const names = option
      .split(/[/(),;|]/)
      // "Nairobi (047)", "Alger (16)": a county's or wilaya's number.
      .filter((part) => !['KE', 'DZ'].includes(country) || !/^\s*\d{1,3}\s*$/u.test(part))
      .map((part) => foldName(country, part))
      .filter(Boolean);
    return names.length > 0 && names.every((name) => wanted.has(name));
  });
  return found.length === 1 ? found[0]! : null;
}

/**
 * Every name of a saved Irish county, or of a Canadian province or territory, code included, for a form's list that has
 * another of them ("QC", "Quebec", "Québec"); none when it isn't one.
 */
export function provinceNames(country: string, region: string): readonly string[] {
  // "County Dublin" and "Dublin" in a list, for "Co. Dublin".
  const county =
    country === 'IE' ? /^(?:co\.?|county) (.+)$/iu.exec(region.trim())?.[1] : undefined;
  if (county) return [`Co. ${county}`, `Co ${county}`, `County ${county}`, county];
  if (country !== 'CA') return [];
  const saved = region.trim().toLowerCase();
  return (
    CANADIAN_PROVINCES.find((names) => names.some((name) => name.toLowerCase() === saved)) ?? []
  );
}

/**
 * Where Alex asks for more than the bundled layout writes. Bangladeshi forms ask for the district
 * apart ("District", জেলা), and Pakistani ones for the province ("Province", صوبہ), which the
 * postal layouts leave out; Alex keeps it as the region, free text, so those fields can fill.
 * Written addresses (`address-line.ts`) keep the bundled format.
 */
const FORM_OVERRIDES: Record<string, Partial<Entry>> = {
  // Canada: the bundled provinces with their French names, as forms in Quebec list them.
  CA: { k: CANADIAN_PROVINCES.map((names) => [...names]) },
  // United Kingdom: the county, which the bundled layout leaves out since the post doesn't need it, but
  // forms still ask ("County"). Optional: nobody must have one.
  GB: { f: '%N%n%O%n%A%n%C%n%S%n%Z', s: 'county' },
  // South Africa: the province, which the bundled layout leaves out since the post needs it only without a
  // code, but forms ask for it. Optional, like the suburb.
  ZA: {
    f: '%N%n%O%n%A%n%D%n%C%n%S%n%Z',
    a: 'suburb',
    s: 'province',
    // Without the codes, which are other countries' too.
    k: SOUTH_AFRICAN_PROVINCES.map((names) => names.filter((name) => name.length > 3)),
  },
  // Namibia: the suburb and the region, which mail leaves out (UPU).
  NA: {
    f: '%N%n%O%n%A%n%D%n%C%n%S%n%Z',
    a: 'suburb',
    s: 'region',
    k: NAMIBIAN_REGIONS.map((names) => [...names]),
  },
  // Botswana: no postcode (UPU) and no region; the ward or suburb is the area.
  BW: { f: '%N%n%O%n%A%n%D%n%C', a: 'neighborhood', r: 'AC' },
  // Nigeria: the area (Garki, Ikeja) under a name people use there.
  NG: { a: 'neighborhood' },
  // Ghana: no bundled layout. The postcode is GA-183, and with four digits more the digital address
  // (GhanaPostGPS), kept either way; few people know theirs, so nobody must give one.
  GH: {
    f: '%N%n%O%n%A%n%D%n%C %Z%n%S',
    a: 'neighborhood',
    s: 'region',
    z: '[A-Z][A-Z\\d][- ]?\\d{3,4}(?:[- ]?\\d{4})?',
    r: 'AC',
    k: GHANAIAN_REGIONS.map((names) => [...names]),
  },
  // The Philippines: the area is the barangay; the provinces as they are now.
  PH: { a: 'neighborhood', k: PHILIPPINE_PROVINCES.map((names) => [...names]) },
  // Kenya: forms ask the county, which the bundled layout leaves out.
  KE: {
    f: '%N%n%O%n%A%n%C%n%S%n%Z',
    s: 'county',
    k: KENYAN_COUNTIES.map((names) => [...names]),
  },
  // Uganda: no bundled layout. Forms ask the district, free text: lists spell them in many ways, and new
  // ones are made. The five-digit postcode is of 2026 (UPU).
  UG: { f: '%N%n%O%n%A%n%Z %C%n%S', s: 'district', r: 'AC', z: '\\d{5}' },
  // Tanzania: the region stands under the postcode and town (UPU), which the bundled layout leaves out.
  TZ: {
    f: '%N%n%O%n%A%n%Z %C%n%S',
    s: 'region',
    k: TANZANIAN_REGIONS.map((names) => [...names]),
  },
  // Zambia: the province, and the compound or suburb ("Northmead"), which the bundled layout leaves out.
  // Codes were "not yet assigned" (UPU, 2013), so nobody must give one.
  ZM: {
    f: '%N%n%O%n%A%n%D%n%C %Z%n%S',
    a: 'suburb',
    s: 'province',
    r: 'AC',
    k: ZAMBIAN_PROVINCES.map((names) => [...names]),
  },
  // Zimbabwe: no bundled layout and no postcode (UPU); the suburb stands before the town.
  ZW: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'suburb',
    s: 'province',
    r: 'AC',
    k: ZIMBABWEAN_PROVINCES.map((names) => [...names]),
  },
  // Malawi: the area ("Chichiri", "Area 47"), the six-digit postcode of 2021 before the town (UPU), and
  // the district, which forms ask.
  MW: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'district',
    r: 'AC',
    z: '\\d{6}',
    k: MALAWIAN_DISTRICTS.map((names) => [...names]),
  },
  // Mauritius: the locality, and the postcode after the town or village (UPU, 2026). No region.
  MU: { f: '%N%n%O%n%A%n%D%n%C %Z', a: 'locality', r: 'AC' },
  // Lesotho: the bundled street, town and three-digit code, and one of the ten districts.
  LS: {
    f: '%N%n%O%n%A%n%C %Z%n%S',
    s: 'district',
    k: LESOTHO_DISTRICTS.map((names) => [...names]),
  },
  // Eswatini: the same, with one of the four regions.
  SZ: {
    f: '%N%n%O%n%A%n%C%n%Z%n%S',
    s: 'region',
    k: ESWATINI_REGIONS.map((names) => [...names]),
  },
  // South Sudan: no bundled layout and no postcode (UPU); the residential area and the state.
  SS: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'state',
    r: 'AC',
    k: SOUTH_SUDANESE_STATES.map((names) => [...names]),
  },
  // Sudan: the neighborhood (الحي), five digits above the town (UPU), and the state (الولاية).
  SD: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'state',
    k: SUDANESE_STATES.map((names) => [...names]),
  },
  // Kuwait: the area ("Salmiya", UPU's district line) and one of the six governorates, which the bundled layout
  // leaves out and forms ask. The block, avenue and house stand in the street line.
  KW: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    k: KUWAITI_GOVERNORATES.map((names) => [...names]),
  },
  // Bahrain: the same, with four governorates. The postcode after the town is the block (UPU).
  BH: {
    f: '%N%n%O%n%A%n%D%n%C %Z%n%S',
    a: 'neighborhood',
    s: 'region',
    k: BAHRAINI_GOVERNORATES.map((names) => [...names]),
  },
  // Oman: the same, with eleven governorates and the three-digit postcode above the town (UPU). The wilayat
  // under the governorate is asked.
  OM: {
    f: '%N%n%O%n%A%n%D%n%Z%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    k: OMANI_GOVERNORATES.map((names) => [...names]),
  },
  // The United Arab Emirates: the bundled layout has no neighborhood and gives the emirates in Arabic first. No
  // postcode (UPU).
  AE: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'emirate',
    r: 'AC',
    k: EMIRATES.map((names) => [...names]),
  },
  // Qatar: no bundled layout; the neighborhood and the city, with no postcode (UPU) and no region: forms name none.
  QA: { f: '%N%n%O%n%A%n%D%n%C', a: 'neighborhood', r: 'AC' },
  // Saudi Arabia: the bundled layout with the district (الحي), which the national address has, and the region,
  // which it leaves out but forms ask. The postcode above the town (UPU: "13337 / RIYADH").
  SA: {
    f: '%N%n%O%n%A%n%D%n%Z%n%C%n%S',
    a: 'district',
    s: 'region',
    r: 'AC',
    k: SAUDI_REGIONS.map((names) => [...names]),
  },
  // Yemen: no bundled layout and no postcode (UPU). The neighborhood, and the governorate (المحافظة), shown as "Region".
  YE: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: YEMENI_GOVERNORATES.map((names) => [...names]),
  },
  // Iraq: the bundled layout with the neighborhood (الحي) and Halabja, a governorate since 2025. The postcode, which few
  // use, below the town (UPU).
  IQ: {
    f: '%N%n%O%n%A%n%D%n%C%n%Z%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    z: '\\d{5}',
    k: IRAQI_GOVERNORATES.map((names) => [...names]),
  },
  // Syria: no bundled layout and no postcode (UPU).
  SY: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: SYRIAN_GOVERNORATES.map((names) => [...names]),
  },
  // Jordan: the bundled layout with the neighborhood and the governorate (المحافظة), which forms ask apart; the
  // postcode goes after the town (UPU). Palestine and Lebanon: the same; the UPU knows no Lebanese postcode.
  JO: {
    f: '%N%n%O%n%A%n%D%n%C %Z%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: JORDANIAN_GOVERNORATES.map((names) => [...names]),
  },
  PS: {
    f: '%N%n%O%n%A%n%D%n%C %Z%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: PALESTINIAN_GOVERNORATES.map((names) => [...names]),
  },
  LB: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: LEBANESE_GOVERNORATES.map((names) => [...names]),
  },
  // Morocco, Algeria and Tunisia: the bundled layout (the postcode before the town, UPU) with the neighborhood
  // (quartier, الحي) and the region (région, الجهة), the wilaya (الولاية) or the gouvernorat (الولاية), which forms ask.
  MA: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: MOROCCAN_REGIONS.map((names) => [...names]),
  },
  DZ: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: ALGERIAN_WILAYAS.map((names) => [...names]),
  },
  TN: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: TUNISIAN_GOVERNORATES.map((names) => [...names]),
  },
  // Libya and Mauritania: no bundled layout and no postcode (UPU). The part of town and the district (شعبية) or the
  // wilaya (الولاية). Somalia: the bundled layout with the part of town, and the postcode with its two letters.
  LY: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'district',
    r: 'AC',
    k: LIBYAN_DISTRICTS.map((names) => [...names]),
  },
  MR: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: MAURITANIAN_WILAYAS.map((names) => [...names]),
  },
  SO: {
    f: '%N%n%O%n%A%n%D%n%C %Z%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: SOMALI_REGIONS.map((names) => [...names]),
  },
  // Liberia: the county, which the bundled layout leaves out, but forms and CV guides ask it. The
  // community ("Sinkor") goes under the street. Neither is needed.
  LR: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'county',
    k: LIBERIAN_COUNTIES.map((names) => [...names]),
  },
  // Sierra Leone: no bundled layout, and no postcode (UPU). The part of town and the district.
  SL: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'district',
    r: 'AC',
    k: SIERRA_LEONEAN_DISTRICTS.map((names) => [...names]),
  },
  // The Gambia: no bundled layout, and no postcode (UPU). Forms ask the region. Without the short
  // letters, which mean other things elsewhere.
  GM: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: GAMBIAN_REGIONS.map((names) => names.filter((name) => !/^[A-Z]{2,3}$/.test(name))),
  },
  // Jamaica: the bundled layout, with the parishes in the ways lists write them.
  JM: { s: 'parish', k: JAMAICAN_PARISHES.map((names) => [...names]) },
  // The Bahamas: the same with the islands. No postcode, and mail goes to a P.O. Box (UPU).
  BS: { k: BAHAMIAN_ISLANDS.map((names) => names.filter((name) => !/^[A-Z.]{2,4}$/.test(name))) },
  // Belize: no bundled layout and no postcode (UPU). The part of town ("Kings Park") and the district.
  BZ: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'district',
    r: 'AC',
    k: BELIZEAN_DISTRICTS.map((names) => [...names]),
  },
  // Guyana: no bundled layout. The village or quarter ("Lacytown"), the town, the seven-digit postcode
  // below it (UPU), which nobody must give, and the region, which mail leaves out.
  GY: {
    f: '%N%n%O%n%A%n%D%n%C%n%Z%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    z: '\\d{7}',
    k: GUYANESE_REGIONS.map((names) => [...names]),
  },
  // Trinidad and Tobago, and Saint Vincent and the Grenadines: the neighborhood or village ("Longdenville") under the
  // street, as the UPU writes it, and no region, which the forms read there don't ask. The bundled postcodes.
  TT: { f: '%N%n%O%n%A%n%D%n%C%n%Z', a: 'neighborhood' },
  VC: { f: '%N%n%O%n%A%n%D%n%C %Z', a: 'neighborhood' },
  // Barbados: the neighborhood too; the parish is the region.
  BB: {
    f: '%N%n%O%n%A%n%D%n%C, %S %Z',
    a: 'neighborhood',
    s: 'parish',
    k: BARBADIAN_PARISHES.map((names) => [...names]),
  },
  // Grenada: no bundled layout, and no postcode (UPU). The neighborhood or village and the parish.
  GD: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'parish',
    r: 'AC',
    k: GRENADIAN_PARISHES.map((names) => names.filter((name) => !name.endsWith("'s"))),
  },
  // Antigua and Barbuda, and Dominica: no postcode (UPU). The parish is kept; nobody must give one.
  AG: {
    f: '%N%n%O%n%A%n%C%n%S',
    s: 'parish',
    r: 'AC',
    k: ANTIGUAN_PARISHES.map((names) => [...names]),
  },
  DM: {
    f: '%N%n%O%n%A%n%C%n%S',
    s: 'parish',
    r: 'AC',
    k: DOMINICA_PARISHES.map((names) => [...names]),
  },
  // Saint Kitts and Nevis: the bundled layout with its postcode, KN and four digits (UPU: "KN0101").
  KN: {
    f: '%N%n%O%n%A%n%C%n%S%n%Z',
    s: 'island',
    z: 'KN ?\\d{4}',
    r: 'ACS',
    k: KITTITIAN_ISLANDS.map((names) => [...names]),
  },
  // Saint Lucia: no bundled layout. The postcode after the town (UPU: "CASTRIES, LC04 101"), and the district.
  LC: {
    f: '%N%n%O%n%A%n%C%n%S%n%Z',
    s: 'district',
    z: 'LC ?\\d{2} {0,2}\\d{3}',
    r: 'AC',
    k: SAINT_LUCIAN_DISTRICTS.map((names) => [...names]),
  },
  // Samoa: no bundled layout. The village, or the part of Apia, and the town with its postcode, WS and four
  // digits (UPU: "Manono Tai, Manono WS1190"). No region: forms read ask neither the island nor the district.
  WS: {
    f: '%N%n%O%n%A%n%D%n%C %Z',
    a: 'village_township',
    z: 'WS ?\\d{4}',
    r: 'AC',
  },
  // Tonga: no bundled layout and no postcode (UPU). The village and the island group.
  TO: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'village_township',
    s: 'island',
    r: 'AC',
    k: TONGAN_ISLANDS.map((names) => [...names]),
  },
  // Tuvalu: the bundled layout with its postcode, TUV and three digits, before the village (UPU: "TUV150 Vaiaku").
  TV: {
    f: '%N%n%O%n%A%n%Z %C%n%S',
    s: 'island',
    z: 'TUV ?\\d{3}',
    r: 'ACS',
    k: TUVALUAN_ISLANDS.map((names) => [...names]),
  },
  // Kiribati: the village, then the island with its postcode, KI and four digits (UPU: "Sth Tarawa KI0107").
  KI: {
    f: '%N%n%O%n%A%n%C%n%S %Z',
    s: 'island',
    z: 'KI ?\\d{4}',
    r: 'ACS',
    k: KIRIBATI_ISLANDS.map((names) => [...names]),
  },
  // Nauru: the bundled district, with the UPU's spellings, and the country's one postcode of 2026, NRU68, which
  // nobody must give. Its new name may change the letters. No towns.
  NR: {
    f: '%N%n%O%n%A%n%S%n%Z',
    s: 'district',
    r: 'AS',
    z: 'NR[UO] ?\\d{2}',
    k: NAURUAN_DISTRICTS.map((names) => [...names]),
  },
  // The Marshall Islands: the bundled town and ZIP code, without a state, which there are none of. ZIP codes run
  // from 96960 to 96970 (UPU).
  MH: { f: '%N%n%O%n%A%n%C %Z', r: 'ACZ' },
  // The Federated States of Micronesia and Palau: the bundled layouts, with the states in the ways lists write them.
  // Mail in Palau doesn't write the state, so nobody must give one.
  FM: { k: MICRONESIAN_STATES.map((names) => [...names]) },
  PW: { r: 'ACZ', k: PALAUAN_STATES.map((names) => [...names]) },
  // Niger: forms ask the quartier and the région, which the bundled layout leaves out (PCGN: seven
  // régions and the urban community of Niamey).
  NE: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    k: [
      ['Agadez'],
      ['Diffa'],
      ['Dosso'],
      ['Maradi'],
      ['Niamey'],
      ['Tahoua'],
      ['Tillabéri', 'Tillabery', 'Tillaberi'],
      ['Zinder'],
    ],
  },
  // Chad: no postcode; forms ask the quartier and the province, which the bundled layout leaves out.
  TD: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'province',
    r: 'AC',
    k: CHADIAN_PROVINCES.map((names) => [...names]),
  },
  // Djibouti: a five-digit postcode before the town (UPU), which few people use; forms ask the quartier
  // and the région, which the bundled layout leaves out.
  DJ: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    z: '\\d{5}',
    r: 'AC',
    k: DJIBOUTIAN_REGIONS.map((names) => [...names]),
  },
  // The Comoros: no postcode; the island is the region.
  KM: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'island',
    r: 'AC',
    k: COMORIAN_ISLANDS.map((names) => [...names]),
  },
  // Haiti: the postcode is written with its HT ("HT6120", UPU) and kept either way; forms ask for
  // the quartier and the département too.
  HT: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'department',
    z: '(?:HT[- ]?)?\\d{4}',
    k: [
      ['Artibonite'],
      ['Centre'],
      ["Grand'Anse", 'Grande-Anse'],
      ['Nippes'],
      ['Nord'],
      ['Nord-Est'],
      ['Nord-Ouest'],
      ['Ouest'],
      ['Sud'],
      ['Sud-Est'],
    ],
  },
  // Luxembourg's postcode is written with its L- ("L-1234"), and kept either way.
  LU: { z: '(?:L-?)?\\d{4}' },
  BD: { f: '%N%n%O%n%A%n%C - %Z%n%S', s: 'district' },
  PK: { f: '%N%n%O%n%A%n%D%n%C-%Z%n%S', s: 'province' },
  // Portuguese forms ask for the district (distrito), which the postal address leaves out: free
  // text, since no district list is bundled.
  PT: { f: '%N%n%O%n%A%n%Z %C%n%S', s: 'district' },
  // Angola has no postal codes and Google's data no layout: forms ask the street, the bairro, the
  // município and the província, kept as the area, the city and the region.
  AO: { f: '%N%n%O%n%A%n%D%n%C%n%S', a: 'neighborhood', s: 'province', r: 'AC' },
  // Argentina: the old four-digit postal code is still written, beside the full CPA ("C1425ABC").
  AR: { z: '\\d{4}|[A-HJ-NP-Z]\\d{4}[A-Z]{3}' },
  // Chile: forms ask for the comuna apart ("Comuna"), which the bundled layout leaves out.
  CL: { f: '%N%n%O%n%A%n%D%n%Z %C%n%S', a: 'commune', s: 'region' },
  // Ivory Coast: forms ask the quartier, which the bundled layout leaves out. No postcode is listed.
  CI: { f: '%N%n%O%n%A%n%D%n%C', a: 'neighborhood' },
  // Cameroon and Gabon: no postcodes and no bundled layout; forms ask the quartier, and the région
  // or the province.
  CM: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    r: 'AC',
    k: CAMEROONIAN_REGIONS.map((names) => [...new Set(names)]),
  },
  GA: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'province',
    r: 'AC',
    k: GABONESE_PROVINCES.map((names) => [...names]),
  },
  // Guinea: forms ask the quartier and the région; the three-digit postcode goes with a PO box (UPU).
  GN: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    z: '\\d{3}',
    k: GUINEAN_REGIONS.map((names) => [...names]),
  },
  // The Central African Republic: no postcode and no bundled layout; the quartier and the préfecture.
  CF: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'prefecture',
    r: 'AC',
    k: CENTRAL_AFRICAN_PREFECTURES.map((names) => [...names]),
  },
  // Senegal: forms ask the quartier and the région, which the bundled layout leaves out.
  SN: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    k: [
      ['Dakar'],
      ['Diourbel'],
      ['Fatick'],
      ['Kaffrine'],
      ['Kaolack'],
      ['Kédougou'],
      ['Kolda'],
      ['Louga'],
      ['Matam'],
      ['Saint-Louis'],
      ['Sédhiou'],
      ['Tambacounda'],
      ['Thiès'],
      ['Ziguinchor'],
    ],
  },
  // Mali: the bundled data has no layout. Forms ask the quartier and the région, one of nineteen since
  // 2023, or Bamako, a district of its own; there is no postcode (UPU).
  ML: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    k: [
      ['Bamako'],
      ['Kayes'],
      ['Koulikoro'],
      ['Sikasso'],
      ['Ségou', 'Segou'],
      ['Mopti'],
      ['Tombouctou', 'Timbuktu'],
      ['Gao'],
      ['Kidal'],
      ['Taoudénit', 'Taoudéni'],
      ['Ménaka', 'Menaka'],
      ['Nioro', 'Nioro du Sahel'],
      ['Kita'],
      ['Dioïla', 'Dioila'],
      ['Nara'],
      ['Bougouni'],
      ['Koutiala'],
      ['San'],
      ['Douentza'],
      ['Bandiagara'],
    ],
  },
  // Burkina Faso: the quartier, the five-digit postcode (UPU, 2021) and the région, one of seventeen by
  // their names since July 2025, which the bundled layout leaves out.
  BF: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    z: '\\d{5}',
    k: [
      ['Bankui'],
      ['Djôrô'],
      ['Goulmou'],
      ['Guiriko'],
      ['Kadiogo'],
      ['Kuilsé'],
      ['Liptako'],
      ['Nakambé'],
      ['Nando'],
      ['Nazinon'],
      ['Oubri'],
      ['Sirba'],
      ['Soum'],
      ['Sourou'],
      ['Tannounyan'],
      ['Tapoa'],
      ['Yaadga'],
    ],
  },
  // Benin: the bundled data has no layout. The regions are the twelve départements; there is no postcode
  // (UPU).
  BJ: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'department',
    k: [
      ['Alibori'],
      ['Atacora'],
      ['Atlantique'],
      ['Borgou'],
      ['Collines'],
      ['Couffo'],
      ['Donga'],
      ['Littoral'],
      ['Mono'],
      ['Ouémé', 'Oueme'],
      ['Plateau'],
      ['Zou'],
    ],
  },
  // Togo: no bundled layout and no postcode (UPU) either. The five régions, and the capital's district,
  // which has its own governor and which forms list apart or leave in Maritime.
  TG: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'region',
    k: [
      ['Centrale'],
      ['Grand Lomé', 'Grand-Lomé', 'Grand Lome', 'District autonome du Grand Lomé'],
      ['Kara'],
      ['Maritime'],
      ['Plateaux'],
      ['Savanes'],
    ],
  },
  // Madagascar: the lot, the quarter, the three-digit postcode and the town (UPU, 2011), and the région.
  MG: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'region',
    k: MALAGASY_REGIONS.map((names) => [...names]),
  },
  // Seychelles: the street, the district (the locality), and the island (UPU, 2023). The bundled layout
  // has no place for a district beside the town.
  SC: { f: '%N%n%O%n%A%n%D%n%C%n%S', a: 'district', s: 'island' },
  // Fiji: no bundled layout and no postcode (UPU, 2004). The suburb under the street, and no region: a
  // province is where a family is registered.
  FJ: { f: '%N%n%O%n%A%n%D%n%C', a: 'suburb', r: 'AC' },
  // Papua New Guinea: the bundled layout has no suburb, and its provinces only in Tok Pisin. Few people know
  // their postcode, so nobody must give one.
  PG: {
    f: '%N%n%O%n%A%n%D%n%C %Z %S',
    a: 'suburb',
    s: 'province',
    r: 'AC',
    k: PAPUA_NEW_GUINEAN_PROVINCES.map((names) => [...names]),
  },
  // The Solomon Islands: no bundled layout and no postcode (UPU, 2005).
  SB: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'suburb',
    s: 'province',
    r: 'AC',
    k: SOLOMON_ISLANDS_PROVINCES.map((names) => [...names]),
  },
  // Vanuatu: no postcode (UPU, 2005), and one of six provinces.
  VU: {
    f: '%N%n%O%n%A%n%C%n%S',
    s: 'province',
    k: VANUATU_PROVINCES.map((names) => [...names]),
  },
  // Burundi: no bundled layout and no postcode (UPU). The avenue, the quartier, the town and one of the five
  // provinces.
  BI: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'province',
    k: BURUNDIAN_PROVINCES.map((names) => [...names]),
  },
  // Rwanda: no bundled layout and no postcode (UPU) either. Forms ask the province and the district, which
  // is kept as the area; the sector, cell and village below it are asked.
  RW: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'district',
    s: 'province',
    k: RWANDAN_PROVINCES.map((names) => [...names]),
  },
  // The Democratic Republic of the Congo: forms ask the avenue, the quartier, the commune, the town and
  // the province (26 since 2015); the postcode is seven digits (UPU), rarely written.
  CD: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'province',
    z: '\\d{7}',
    k: [
      ['Bas-Uele', 'Bas-Uélé'],
      ['Équateur', 'Equateur'],
      ['Haut-Katanga'],
      ['Haut-Lomami'],
      ['Haut-Uele', 'Haut-Uélé'],
      ['Ituri'],
      ['Kasaï', 'Kasai'],
      ['Kasaï-Central', 'Kasai-Central', 'Kasaï central', 'Kasai central'],
      ['Kasaï-Oriental', 'Kasai-Oriental', 'Kasaï oriental', 'Kasai oriental'],
      ['Kinshasa'],
      ['Kongo-Central', 'Kongo Central'],
      ['Kwango'],
      ['Kwilu'],
      ['Lomami'],
      ['Lualaba'],
      ['Mai-Ndombe', 'Maï-Ndombe'],
      ['Maniema'],
      ['Mongala'],
      ['Nord-Kivu', 'North Kivu'],
      ['Nord-Ubangi'],
      ['Sankuru'],
      ['Sud-Kivu', 'South Kivu'],
      ['Sud-Ubangi'],
      ['Tanganyika'],
      ['Tshopo'],
      ['Tshuapa'],
    ],
  },
  // The Republic of the Congo: no postcode (UPU). Its regions are départements, fifteen since 2024.
  CG: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'department',
    k: [
      ['Bouenza'],
      ['Brazzaville'],
      ['Congo-Oubangui'],
      ['Cuvette'],
      ['Cuvette-Ouest'],
      ['Djoué-Léfini', 'Djoue-Lefini'],
      ['Kouilou'],
      ['Lékoumou', 'Lekoumou'],
      ['Likouala'],
      ['Niari'],
      ['Nkéni-Alima', 'Nkeni-Alima'],
      ['Plateaux'],
      ['Pointe-Noire'],
      ['Pool'],
      ['Sangha'],
    ],
  },
  // Colombia's area is the barrio, and its city (municipio) is always written.
  CO: { a: 'neighborhood', r: 'ACS' },
  // Bolivia has no postal codes in use (UPU) and Google's data no layout: forms ask the zona, the
  // city and the departamento.
  BO: {
    f: '%N%n%O%n%A%n%D%n%C%n%S',
    a: 'neighborhood',
    s: 'department',
    k: [
      ['Beni'],
      ['Chuquisaca'],
      ['Cochabamba'],
      ['La Paz'],
      ['Oruro'],
      ['Pando'],
      ['Potosí'],
      ['Santa Cruz'],
      ['Tarija'],
    ],
  },
  // Dominican forms ask the sector and the provincia, which the bundled layout leaves out.
  DO: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'province',
    k: [
      ['Azua'],
      ['Baoruco', 'Bahoruco'],
      ['Barahona'],
      ['Dajabón'],
      ['Distrito Nacional'],
      ['Duarte'],
      ['Elías Piña'],
      ['El Seibo', 'El Seybo'],
      ['Espaillat'],
      ['Hato Mayor'],
      ['Hermanas Mirabal'],
      ['Independencia'],
      ['La Altagracia'],
      ['La Romana'],
      ['La Vega'],
      ['María Trinidad Sánchez'],
      ['Monseñor Nouel'],
      ['Monte Cristi'],
      ['Monte Plata'],
      ['Pedernales'],
      ['Peravia'],
      ['Puerto Plata'],
      ['Samaná'],
      ['San Cristóbal'],
      ['San José de Ocoa'],
      ['San Juan'],
      ['San Pedro de Macorís'],
      ['Sánchez Ramírez'],
      ['Santiago'],
      ['Santiago Rodríguez'],
      ['Santo Domingo'],
      ['Valverde'],
    ],
  },
  // Peruvian forms ask the distrito, which the bundled layout leaves out, and the departamento, by
  // the names forms use (24 departments and Callao: "Lima" and "Cusco", not the regional
  // government's and "Cuzco"). The provincia between them isn't kept.
  PE: {
    f: '%N%n%O%n%A%n%D%n%C %Z%n%S',
    a: 'district',
    s: 'department',
    k: [
      ['Amazonas'],
      ['Áncash', 'Ancash'],
      ['Apurímac'],
      ['Arequipa'],
      ['Ayacucho'],
      ['Cajamarca'],
      ['Callao'],
      ['Cusco', 'Cuzco'],
      ['Huancavelica'],
      ['Huánuco'],
      ['Ica'],
      ['Junín'],
      ['La Libertad'],
      ['Lambayeque'],
      ['Lima', 'Municipalidad Metropolitana de Lima', 'Gobierno Regional de Lima'],
      ['Loreto'],
      ['Madre de Dios'],
      ['Moquegua'],
      ['Pasco'],
      ['Piura'],
      ['Puno'],
      ['San Martín'],
      ['Tacna'],
      ['Tumbes'],
      ['Ucayali'],
    ],
  },
  // Costa Rican forms ask the provincia, the cantón (kept as the city) and the distrito, which the
  // bundled layout leaves out.
  CR: { f: '%N%n%O%n%A%n%D%n%C, %S%n%Z', a: 'district', s: 'province' },
  // Guatemalan forms ask the municipio (the city) and the departamento, which the bundled layout
  // leaves out, from the postal union's list. The zona is part of the street line.
  GT: {
    f: '%N%n%O%n%A%n%Z - %C%n%S',
    s: 'department',
    k: [
      ['Alta Verapaz'],
      ['Baja Verapaz'],
      ['Chimaltenango'],
      ['Chiquimula'],
      ['El Progreso'],
      ['Escuintla'],
      ['Guatemala'],
      ['Huehuetenango'],
      ['Izabal'],
      ['Jalapa'],
      ['Jutiapa'],
      ['Petén', 'Peten'],
      ['Quetzaltenango'],
      ['Quiché', 'Quiche', 'El Quiché'],
      ['Retalhuleu'],
      ['Sacatepéquez', 'Sacatepequez'],
      ['San Marcos'],
      ['Santa Rosa'],
      ['Sololá', 'Solola'],
      ['Suchitepéquez', 'Suchitepequez'],
      ['Totonicapán', 'Totonicapan'],
      ['Zacapa'],
    ],
  },
  // El Salvador: the colonia, which the bundled layout leaves out, and the departamentos with their
  // accents (Google's data has "Calatenango" for Chalatenango). The city is the town: a distrito
  // since 2024.
  SV: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'department',
    k: [
      ['Ahuachapán', 'Ahuachapan'],
      ['Cabañas'],
      ['Chalatenango'],
      ['Cuscatlán', 'Cuscatlan'],
      ['La Libertad'],
      ['La Paz'],
      ['La Unión', 'La Union'],
      ['Morazán', 'Morazan'],
      ['San Miguel'],
      ['San Salvador'],
      ['San Vicente'],
      ['Santa Ana'],
      ['Sonsonate'],
      ['Usulután', 'Usulutan'],
    ],
  },
  // Honduras: the colonia or barrio. Postcodes are five digits, or two letters and four digits (UPU).
  HN: { f: '%N%n%O%n%A%n%D%n%C, %S%n%Z', a: 'neighborhood', z: '\\d{5}|[A-Z]{2} ?\\d{4}' },
  // Ecuador: the bundled layout has neither the province nor the part of town (sector, barrio).
  EC: {
    f: '%N%n%O%n%A%n%D%n%Z%n%C%n%S',
    a: 'neighborhood',
    s: 'province',
    r: 'ACS',
    k: [
      ['Azuay'],
      ['Bolívar'],
      ['Cañar'],
      ['Carchi'],
      ['Chimborazo'],
      ['Cotopaxi'],
      ['El Oro'],
      ['Esmeraldas'],
      ['Galápagos'],
      ['Guayas'],
      ['Imbabura'],
      ['Loja'],
      ['Los Ríos'],
      ['Manabí'],
      ['Morona Santiago'],
      ['Napo'],
      ['Orellana'],
      ['Pastaza'],
      ['Pichincha'],
      ['Santa Elena'],
      ['Santo Domingo de los Tsáchilas'],
      ['Sucumbíos'],
      ['Tungurahua'],
      ['Zamora Chinchipe'],
    ],
  },
  // Uruguay: the barrio, which the bundled layout leaves out.
  UY: { f: '%N%n%O%n%A%n%D%n%Z %C, %S', a: 'neighborhood', s: 'department', r: 'ACS' },
  // Paraguay: the barrio and the departamento, which the bundled layout leaves out. Asunción, the
  // capital, belongs to none and stands beside them.
  PY: {
    f: '%N%n%O%n%A%n%D%n%Z %C%n%S',
    a: 'neighborhood',
    s: 'department',
    k: [
      ['Alto Paraguay'],
      ['Alto Paraná'],
      ['Amambay'],
      ['Asunción'],
      ['Boquerón'],
      ['Caaguazú'],
      ['Caazapá'],
      ['Canindeyú'],
      ['Central'],
      ['Concepción'],
      ['Cordillera'],
      ['Guairá'],
      ['Itapúa'],
      ['Misiones'],
      ['Ñeembucú'],
      ['Paraguarí'],
      ['Presidente Hayes'],
      ['San Pedro'],
    ],
  },
  // Venezuela: the urbanización or sector, which the bundled layout leaves out, and the states by
  // the names they have now (the bundled ones are the Distrito Federal and Vargas).
  VE: {
    f: '%N%n%O%n%A%n%D%n%C %Z, %S',
    a: 'neighborhood',
    k: [
      ['Amazonas'],
      ['Anzoátegui'],
      ['Apure'],
      ['Aragua'],
      ['Barinas'],
      ['Bolívar'],
      ['Carabobo'],
      ['Cojedes'],
      ['Delta Amacuro'],
      ['Dependencias Federales'],
      ['Distrito Capital'],
      ['Falcón'],
      ['Guárico'],
      ['La Guaira', 'Vargas'],
      ['Lara'],
      ['Mérida'],
      ['Miranda'],
      ['Monagas'],
      ['Nueva Esparta'],
      ['Portuguesa'],
      ['Sucre'],
      ['Táchira'],
      ['Trujillo'],
      ['Yaracuy'],
      ['Zulia'],
    ],
  },
  // Nicaragua: the barrio, which the postal union's examples write and the bundled layout leaves
  // out. The city is the municipio.
  NI: { f: '%N%n%O%n%A%n%D%n%Z%n%C, %S', a: 'neighborhood', r: 'ACS' },
  // Panama: the barriada or urbanización, which the bundled layout leaves out. The distrito and the
  // corregimiento above it aren't kept, so forms that ask them are left to be asked.
  PA: { f: '%N%n%O%n%A%n%D%n%C%n%S', a: 'neighborhood', s: 'province', r: 'ACS' },
};

export const ADDRESS_COUNTRIES: CountryCode[] = Object.keys(DATA).sort();

const CODES: Record<string, AddressField> = {
  A: 'street',
  D: 'area',
  C: 'city',
  S: 'region',
  Z: 'postalCode',
};

const REGION_LABELS: Record<string, AddressLayout['labels']['region']> = {
  state: 'state',
  province: 'province',
  prefecture: 'prefecture',
  county: 'county',
  emirate: 'emirate',
  district: 'district',
  // Cape Verde's islands, and those of the Bahamas, Kiribati and other island countries.
  island: 'island',
  parish: 'parish',
};

const AREA_LABELS: Record<string, AddressLayout['labels']['area']> = {
  neighborhood: 'neighborhood',
  district: 'district',
  suburb: 'suburb',
  village_township: 'village_township',
  commune: 'commune',
};

const POSTAL_LABELS: Record<string, AddressLayout['labels']['postalCode']> = {
  zip: 'zip',
  postal: 'postal',
  pin: 'pin',
  eircode: 'eircode',
};

const GENERIC: AddressLayout = {
  rows: [['street'], ['city', 'region', 'postalCode']],
  required: ['street', 'city'],
  labels: { region: 'region', area: 'locality', postalCode: 'postal' },
  postalPattern: null,
  regions: [],
};

function rowsOf(format: string): AddressField[][] {
  const rows: AddressField[][] = [];
  for (const line of format.split('%n')) {
    const row: AddressField[] = [];
    for (const [, letter] of line.matchAll(/%([A-Za-z])/g)) {
      const field = CODES[letter!];
      if (field && !rows.flat().includes(field) && !row.includes(field)) row.push(field);
    }
    if (row.length > 0) rows.push(row);
  }
  return rows;
}

function patternOf(zip: string | undefined): RegExp | null {
  if (!zip) return null;
  try {
    return new RegExp(`^(?:${zip})$`, 'i');
  } catch {
    return null;
  }
}

function build(entry: Entry): AddressLayout {
  // The country's own order; the Latin-script order only where the data has no other.
  const rows = rowsOf(entry.f ?? entry.l ?? '');
  if (rows.length === 0) return GENERIC;
  const fields = rows.flat();
  // Some countries (Japan) write the city inside the street line. Alex asks for it on its own,
  // right after the region, because a resume's header needs it.
  if (!fields.includes('city') && fields.includes('region')) {
    const at = rows.findIndex((row) => row.includes('region'));
    rows.splice(at + 1, 0, ['city']);
    fields.push('city');
  }
  const required = [...(entry.r ?? 'AC')]
    .map((letter) => CODES[letter])
    .filter((field): field is AddressField => !!field && fields.includes(field));
  return {
    rows,
    required,
    labels: {
      region: REGION_LABELS[entry.s ?? ''] ?? (entry.s ? 'region' : 'province'),
      area: AREA_LABELS[entry.a ?? ''] ?? (entry.a ? 'locality' : 'suburb'),
      postalCode: POSTAL_LABELS[entry.p ?? ''] ?? 'postal',
    },
    postalPattern: patternOf(entry.z),
    regions: (entry.k ?? []).map(([key, ...others]) => ({ key: key!, names: [key!, ...others] })),
  };
}

/**
 * Russian names of the regions Google's data gives only in the country's other language
 * (Belarusian, Kazakh), keyed by the data's own name: forms in Russian there use these. Belarus:
 * ru.wikipedia "Административное деление Белоруссии"; Kazakhstan: ru.wikipedia
 * "Административно-территориальное деление Казахстана" (both read 2026-12-19). Almaty keeps
 * "Алматы", its name in Kazakhstan's official Russian (Wikipedia writes Алма-Ата).
 */
const RUSSIAN_REGIONS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  BY: {
    'Брэсцкая вобласць': 'Брестская область',
    'Віцебская вобласць': 'Витебская область',
    'Гомельская вобласць': 'Гомельская область',
    'горад Мінск': 'город Минск',
    'Гродзенская вобласць': 'Гродненская область',
    'Магілёўская вобласць': 'Могилёвская область',
    'Мінская вобласць': 'Минская область',
  },
  KZ: {
    'Абай облысы': 'Абайская область',
    'Ақмола облысы': 'Акмолинская область',
    'Ақтөбе облысы': 'Актюбинская область',
    Алматы: 'Алматы',
    'Алматы облысы': 'Алматинская область',
    Астана: 'Астана',
    'Атырау облысы': 'Атырауская область',
    'Батыс Қазақстан облысы': 'Западно-Казахстанская область',
    'Жамбыл облысы': 'Жамбылская область',
    'Жетісу облысы': 'Жетысуская область',
    'Қарағанды облысы': 'Карагандинская область',
    'Қостанай облысы': 'Костанайская область',
    'Қызылорда облысы': 'Кызылординская область',
    'Маңғыстау облысы': 'Мангистауская область',
    'Павлодар облысы': 'Павлодарская область',
    'Солтүстік Қазақстан облысы': 'Северо-Казахстанская область',
    'Түркістан облысы': 'Туркестанская область',
    'Ұлытау облысы': 'Улытауская область',
    'Шығыс Қазақстан облысы': 'Восточно-Казахстанская область',
    Шымкент: 'Шымкент',
  },
};

/** Countries whose list gives the name in Latin letters first and in Arabic second. */
const IN_TWO_SCRIPTS: ReadonlySet<string> = new Set([
  ...['TD', 'DJ', 'KM', 'SD', 'SA', 'YE', 'AE', 'KW', 'BH', 'OM', 'IQ', 'SY'],
  ...['JO', 'PS', 'LB'],
  ...['MA', 'DZ', 'TN'],
  ...['LY', 'MR', 'SO'],
]);

/**
 * A saved region as a form in `language` writes it: its Russian name on a Russian form where the
 * bundled data holds it in another language (Belarus, Kazakhstan), a Canadian province's French
 * name on a French form, a Cameroonian région's or Rwandan province's French or English name, and the
 * Arabic name of a Chadian province, a Djiboutian région, a Comorian island, a Sudanese state, a Saudi region, an
 * emirate, a Yemeni, Kuwaiti, Bahraini, Omani, Iraqi, Syrian, Jordanian, Palestinian or Lebanese governorate, a
 * Moroccan région, an Algerian or Mauritanian wilaya, a Tunisian gouvernorat, a Libyan district or a Somali region on
 * an Arabic form;
 * otherwise as saved.
 */
export function regionIn(country: string, region: string, language: string): string {
  if (country === 'CA') {
    const [code, english, french = english] = provinceNames(country, region);
    if (!english || !french || region.trim().toUpperCase() === code) return region;
    return language === 'fr' ? french : language === 'en' ? english : region;
  }
  if (country === 'CM') {
    const names = centralAfricanRegion(country, region);
    if (!names) return region;
    return language === 'fr' ? names[0]! : language === 'en' ? names[1]! : region;
  }
  if (country === 'RW') {
    const names = centralAfricanRegion(country, region);
    if (!names) return region;
    return language === 'en' ? names[0]! : language === 'fr' ? names[1]! : region;
  }
  if (IN_TWO_SCRIPTS.has(country)) {
    const names = centralAfricanRegion(country, region);
    if (!names) return region;
    if (country === 'LB' && language === 'fr') return lebaneseGovernorateInFrench(names[0]!);
    return language === 'ar' ? names[1]! : names[0]!;
  }
  if (language !== 'ru') return region;
  const names = Object.hasOwn(RUSSIAN_REGIONS, country) ? RUSSIAN_REGIONS[country]! : {};
  return Object.hasOwn(names, region.trim()) ? names[region.trim()]! : region;
}

/** Every name of a saved region in the country's list, with and without hyphens; or as saved. */
export function regionNames(country: CountryCode, region: string): readonly string[] {
  const saved = region.trim().toLowerCase();
  const names = addressLayout(country).regions.find((one) =>
    one.names.some((name) => name.toLowerCase() === saved),
  )?.names ?? [region];
  return names.flatMap((name) => [name, name.replace(/-/g, ' ')]);
}

const cache = new Map<string, AddressLayout>();

/** How a country writes an address; an unknown country gets the generic layout. */
export function addressLayout(country: CountryCode): AddressLayout {
  const known = Object.hasOwn(DATA, country);
  if (!known) return GENERIC;
  let layout = cache.get(country);
  if (!layout) {
    layout = build({ ...DATA[country]!, ...FORM_OVERRIDES[country] });
    // The Russian names too, so a region typed or picked in Russian is found.
    const russian = Object.hasOwn(RUSSIAN_REGIONS, country) ? RUSSIAN_REGIONS[country]! : {};
    layout.regions = layout.regions.map((region) =>
      Object.hasOwn(russian, region.key) && !region.names.includes(russian[region.key]!)
        ? { ...region, names: [...region.names, russian[region.key]!] }
        : region,
    );
    cache.set(country, layout);
  }
  return layout;
}
