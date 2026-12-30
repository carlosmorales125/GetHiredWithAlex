import {
  asksLebaneseLeaveToWork,
  LEBANESE_FRENCH_ASKED,
  lebaneseHalves,
  lebaneseKey,
} from './jo-ps-lb';
import {
  asksMaghrebMobile,
  asksMaghrebRegion,
  asksUnkeptInMaghreb,
  inMoroccoAlgeriaTunisia,
} from './ma-dz-tn';
import { asksMauritanianWilaya, MAURITANIAN_ASKED } from './ly-mr-so';
import type { CountryCode } from '@shared/countries';
import { FRENCH_SPEAKING_AFRICA } from '@shared/countries/names';
import { arabicFormKey, readsArabicWhole } from './arabic';
import { CONGOS, namesPostNom } from './congo';
import { asksUnkeptInEnglish, englishKey } from './english';
import { labelKey, normalizeLabel, type FieldKey } from './field-labels';
import {
  asksGivenNames,
  holdsGivenNames,
  ISLAND_MONEY,
  MALAGASY_ASKED,
  PLAIN_RIGHT_TO_WORK,
  SEYCHELLOIS_ASKED,
  seychelloisPart,
  VANUATU_ASKED,
} from './islands';
import { namedPlaces } from './named-countries';

/**
 * Labels that ask for a field only on forms of some countries, because elsewhere the same word
 * asks for something else. Kept apart from `FIELD_LABELS`, whose words mean the same in a language
 * wherever it is spoken.
 */

/** Where "Departamento" is an apartment. It is a region in Colombia, Peru, Uruguay and others. */
const DEPARTAMENTO_IS_UNIT: ReadonlySet<CountryCode> = new Set(['AR', 'CL', 'EC']);

/**
 * "Departamento", "Depto.", "Dpto.", "N° de depto", "Piso y departamento", "Casa/Depto",
 * "Departamento u oficina", as the whole label. "Piso" alone (the floor) isn't one: Your details
 * keep the floor and the apartment together, so it is asked. In some Argentine provinces a
 * departamento is also a division of the province; the review shows what was filled.
 */
const APARTMENT =
  /^(?:(?:n|no|nro|numero|número)(?: de)? )?(?:(?:piso|casa|block|torre) ?(?:y|o|\/|-)? ?)?(?:departamento|depto|dpto|dto)(?: ?(?:u|o|y|\/|-) ?(?:oficina|casa|piso|block|torre))?$/;

/** "Comuna", "Comuna de residencia", as the whole label: "Comuna de nacimiento" isn't the home. */
const COMUNA = /^comuna(?: de (?:residencia|domicilio))?$/;

/** Whether a field asks for the Chilean comuna the person lives in. */
export const asksComuna = (label: string): boolean => COMUNA.test(normalizeLabel(label));

/**
 * Whether a label names a comuna at all ("Comuna o ciudad", "¿En qué comuna vives?"): a model never
 * says what it asks for, in any language or country, since the city is often taken for it.
 */
export const namesComuna = (label: string): boolean =>
  /(?<![\p{L}\p{N}])comunas?(?![\p{L}\p{N}])/u.test(normalizeLabel(label));

/** "Cantón", "Cantón de residencia": Costa Rica's town, kept as the city (`FORM_OVERRIDES.CR`). */
const CANTON = /^cant[óo]n(?: (?:de (?:residencia|domicilio)|donde (?:vive|reside)))?$/;

/** "Otras señas": in Costa Rica, how to get there from a known place, which is the street line. */
const OTRAS_SENAS =
  /^(?:otras se[ñn]as|se[ñn]as exactas|otras se[ñn]as exactas|direcci[óo]n por se[ñn]as)$/;

/**
 * Guatemala's "Zona" ("5a. avenida 10-20, zona 10"), which Your details keep inside the street:
 * asked, and never placed by a model, which would take the region or the area for it.
 */
export const asksZona = (label: string, jobCountry: CountryCode | null): boolean =>
  jobCountry === 'GT' && /(?:^| )zona(?: |$)/.test(normalizeLabel(label));

/**
 * The neighbourhood by the word one country uses for it, as the whole label: Bolivia's "Zona" and
 * the Dominican Republic's and Venezuela's "Sector", elsewhere a sales region or a line of business,
 * Paraguay's "Barrio / Compañía", and Panama's "Barriada", elsewhere a shanty town. In Cameroon's
 * English "Quarter" is the quartier, elsewhere three months.
 */
const NEIGHBOURHOOD: Readonly<Record<CountryCode, RegExp>> = {
  CM: /^(?:quarter|neighbou?rhood|quartier)(?: ?(?:or|ou|\/|-) ?(?:quarter|neighbou?rhood|quartier))?(?: (?:of residence|de r[ée]sidence|where you live))?$/u,
  BO: /^zona(?: ?(?:o|\/|y) ?(?:barrio|villa))?(?: (?:de residencia|del? domicilio|donde vive))?$/,
  DO: /^sector(?: ?(?:o|\/|y) ?(?:barrio|urbanización|urbanizacion|paraje))?(?: (?:de residencia|del? domicilio|donde vive))?$/,
  // The barrio, or in the country the compañía, which alone is a company.
  PY: /^barrio ?(?:o|\/|y|-) ?(?:compañía|compania)$/,
  VE: /^(?:sector|urb)(?: ?(?:o|\/|y|-) ?(?:barrio|urbanización|urbanizacion|urb|sector))?(?: (?:de residencia|del? domicilio|donde vive))?$/,
  PA: /^barriada(?: ?(?:o|\/|y) ?(?:barrio|sector|residencial))?(?: (?:de residencia|del? domicilio|donde vive))?$/,
};

/** Uruguay's, Ecuador's and Panama's "Apto.", "N.º de apto." (the apartment) and "N.º de puerta" (the house number). */
const APTO = /^(?:(?:n|n o|no|nro|numero|número) (?:de )?)?apto$/;
const PUERTA = /^(?:n|n o|no|nro|numero|número) (?:de )?puerta$/;

/** A landline asked by its own name: "Teléfono convencional" in Ecuador and Nicaragua. */
const CONVENCIONAL = /^(?!.*(?:celular|m[oó]vil)).*(?<![\p{L}\p{N}])convencional(?![\p{L}\p{N}])/u;

/** The home's landline ("Teléfono residencial", "Teléfono de residencia"). */
const HOME_LINE =
  /^(?!.*(?:celular|m[oó]vil)).*(?<![\p{L}\p{N}])tel[eé]fono (?:de (?:la |su )?)?residencia(?:l)?(?![\p{L}\p{N}])/u;

/** "Comarca" with no provincia beside it. */
const COMARCA = /^(?!.*provincia).*(?<![\p{L}\p{N}])comarca(?![\p{L}\p{N}])/u;

/** "¿Puede trabajar en el interior del país?" in Nicaragua and Panama: a yes or no, not the country. */
const INSIDE_COUNTRY = /(?<![\p{L}\p{N}])(?:interior|dentro|fuera) del pa[ií]s(?![\p{L}\p{N}])/u;

/**
 * Rural places below the town, which Your details don't keep either: El Salvador's cantón and
 * caserío, Honduras's aldea and caserío.
 */
const RURAL_ASKED: Readonly<Record<CountryCode, RegExp>> = {
  SV: /(?<![\p{L}\p{N}])(?:cant[oó]n|caser[ií]o)(?![\p{L}\p{N}])/u,
  HN: /(?<![\p{L}\p{N}])(?:aldea|caser[ií]o)(?![\p{L}\p{N}])/u,
};

/**
 * The same on a Venezuelan form: the municipio and the parroquia (Caracas lies in several municipios;
 * "Ciudad / Municipio" is the city), and the phone at home ("Teléfono habitación", "Teléfono local"),
 * unless a mobile will do too.
 */
const VENEZUELA_ASKED = [
  /^(?!.*(?<![\p{L}\p{N}])ciudad(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])(?:municipio|parroquia)(?![\p{L}\p{N}])/u,
  /^(?!.*(?:celular|m[oó]vil)).*(?<![\p{L}\p{N}])(?:tel[eé]fono|tel[eé]f|telf|tlf|tel)(?![\p{L}\p{N}]).*(?<![\p{L}\p{N}])(?:habitaci[oó]n|local|cantv)(?![\p{L}\p{N}])/u,
];

/**
 * The same on a Paraguayan form: a landline ("Teléfono línea baja"), and a label that asks for the
 * distrito and the departamento at once.
 */
const PARAGUAY_ASKED = [
  /^(?!.*(?:celular|m[oó]vil)).*(?<![\p{L}\p{N}])(?:l[ií]nea baja|tel[eé]fono baja)(?![\p{L}\p{N}])/u,
  /^(?=.*(?<![\p{L}\p{N}])(?:distrito|municipio)(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])departamento(?![\p{L}\p{N}])/u,
];

/** French words as whole words of a normalized label. */
const french = (words: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${words})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

/**
 * The same on French forms in French-speaking Africa (`FRENCH_SPEAKING_AFRICA`), for more of its
 * countries to share (`divisions`: what is asked there besides, since in the Republic of the Congo the
 * département is kept). Your details keep the quartier, the city and, but for Ivory Coast, the région:
 * - The commune, which in Abidjan and Dakar is a part of the city ("Cocody"), and what else is asked
 *   with it ("Commune / Quartier", "Code postal/Commune"); "Ville / Commune" is the city.
 * - The other divisions: district, département (also a company's), arrondissement, sous-préfecture and
 *   village.
 * - "Lieu de résidence", which is a list of communes on a form in Abidjan and a town elsewhere.
 * - The PO box, which is what a postal address is there ("06 B.P. 37 ABIDJAN 06").
 * - "Adresse à Dakar" (a second address), and where the person comes from ("Région d'origine").
 * - Past and present pay in the plural, which no word list reads.
 */
const frenchAfricaAsked = (divisions: string, district = '|districts?') => [
  /^(?!.*(?<![\p{L}\p{N}])ville(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])communes?(?![\p{L}\p{N}])/u,
  french(`${divisions}${district}|arrondissements?|sous-pr[ée]fectures?|villages?`),
  french("lieu (?:de r[ée]sidence|d'habitation|de domicile)"),
  french('bo[îi]te postale|b ?p|adresse postale'),
  french('adresse [àa]'),
  french("(?:r[ée]gion|ville|pays|quartier) d'origine"),
  // The same on forms in English.
  /^(?!.*(?<!\p{L})(?:mobile|cell|cellular)(?!\p{L})).*(?<!\p{L})(?:landline|fixed|home|office|work|business) (?:line|tele\s?phone|phone|tel|number)(?!\p{L})/u,
  french('(?:other|second|secondary|alternat(?:e|ive)) (?:tele)?phone(?: number)?|whatsapp'),
  // "Salaires actuels", "Vos derniers salaires".
  french('salaires'),
];
const FRENCH_AFRICA_ASKED = frenchAfricaAsked('d[ée]partements?');

/**
 * "Province" in the Democratic Republic of the Congo and "Département" in the Republic of the Congo are
 * the region Your details keep, only as the home's and as the whole label: "Province d'affectation" and
 * "Département des ventes" are the job's.
 */
const CONGO_REGION = french('provinces?|d[ée]partements?');
const CONGO_HOME_REGION = new RegExp(
  '^(?:(?:votre|your|current) )?(?:(?:r[ée]gion|state) ?(?:\\/|ou|or) ?)?(?:province|d[ée]partement)' +
    '(?: ?(?:\\/|ou|or) ?(?:r[ée]gion|state|province|d[ée]partement))?' +
    '(?: (?:de (?:votre )?(?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez)|actuel(?:le)?|of residence))?$',
  'u',
);

/** Where that is so: the two Congos, and Benin, whose regions are départements too. */
const DEPARTMENT_OR_PROVINCE: ReadonlySet<CountryCode> = new Set([...CONGOS, 'BJ']);

/**
 * What forms in the two Congos ask besides: the rural divisions of the Democratic Republic (territoire,
 * secteur, chefferie, groupement; "Ville ou territoire" is the town), the plot, the town and the region in
 * one field, and "Noms".
 */
const CONGO_ASKED = [
  // "Noms" alone is the family name and the post-nom.
  /^(?:vos |les )?noms$/u,
  /^(?!.*(?<![\p{L}\p{N}])ville(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])territoires?(?![\p{L}\p{N}])/u,
  french(
    "secteurs?(?! d'activit[ée])|chefferies?|groupements?|collectivit[ée]s?|localit[ée] rurale",
  ),
  // The town of birth, and the house number alone when the street's word is in its label.
  french('natale?s?'),
  /^(?:n|n o|no|num[ée]ro) (?:de |d')?(?:la |l')?(?:rue|avenue)$/u,
  french('communaut[ée]s? urbaines?|communaut[ée]s? rurales?|parcelles?'),
  /(?<![\p{L}\p{N}])(?:ville|city|town).*(?<![\p{L}\p{N}])(?:province|d[ée]partement)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])(?:province|d[ée]partement).*(?<![\p{L}\p{N}])(?:ville|city|town)(?![\p{L}\p{N}])/u,
];

/** "Avenue", "Avenue ou rue": the street, as forms in the Democratic Republic ask it. */
const AVENUE =
  /^(?:rue ?(?:\/|ou|et) ?)?avenue(?: ?(?:\/|ou) ?rue)?(?: ?(?:et|\/|-)? ?(?:n|n o|no|num[ée]ro))?$/u;
/** The same with the house number ("Avenue et n°", "Avenue, numéro"). */
export const asksAvenueAndNumber = (label: string): boolean => {
  const text = normalizeLabel(label);
  return AVENUE.test(text) && / (?:n|n o|no|num[ée]ro)$/u.test(text);
};

/**
 * The canton, a part of a département in Gabon and a chiefdom in Cameroon, elsewhere read as
 * Switzerland's, the region.
 */
const CANTON_ASKED = french('cantons?');

/** "Chief's name", "Name of Pastor": somebody else's, but for the applicant's and a school's. */
const SOMEONES_NAME =
  /(?<!\p{L})(?!(?:applicant|candidate|school|university|college|institution)'?s )\p{L}+'s (?:full |first |last |family )?names?(?!\p{L})|(?<!\p{L})names? of (?:the |your )?(?:(?:village |local |area )?chief|pastor|priest|imam|doctor|physician|elder|headman|counsell?or)(?!\p{L})/u;

/**
 * The same on forms in English, for Cameroon, Rwanda, Burundi, Djibouti, the Comoros and the islands: the place of residence, the PO
 * box and the postal address, the name at birth or by marriage, and pay that doesn't say it is the pay wanted.
 */
const ENGLISH_ASKED = [
  french('place of (?:residence|abode)'),
  /^(?:current )?residence$/u,
  french('p ?o box|post(?:al)? box|(?:postal|mailing|permanent) address|domicile permanent'),
  french('(?:maiden|married|birth) name|name at birth|surname at birth'),
  /^(?!.*(?:expect|desired|wanted|requir)).*(?<!\p{L})(?:salary|salaries|remuneration|pay|wages?|compensation)(?!\p{L})/u,
  // "Phone (home)", "Telephone (work)".
  /^(?!.*(?<!\p{L})(?:mobile|cell|cellular)(?!\p{L}))(?=.*(?<!\p{L})(?:(?:tele)?phone|tel)(?!\p{L})).*(?<!\p{L})(?:home|work|office|business|landline)(?!\p{L})/u,
  SOMEONES_NAME,
];

/** The same on Cameroonian forms: also the division (département) and sub-division, and the council. */
const CAMEROON_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  CANTON_ASKED,
  french('(?:sub[ -]?)?divisions?|councils?'),
  ...ENGLISH_ASKED,
];

/**
 * The same in Gabon, where the province is the level Your details keep: a "Région" that names no
 * province may be another place, such as a health region.
 */
const GABON_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  CANTON_ASKED,
  /^(?!.*(?<!\p{L})(?:provinces?|pays|country)(?!\p{L})).*(?<!\p{L})r[ée]gions?(?!\p{L})/u,
  french('domicile permanent'),
];

/**
 * The same on Malian forms: the cercle (under the région, over the commune), and the "porte", the
 * house's number, which Your details keep with the street ("Rue 406, porte 39"). "Adresse au Mali" is
 * asked, since a second address isn't kept.
 */
const MALI_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  french('cercles?'),
  /^(?:(?:num[ée]ro|n|no|n o) (?:de |de la )?)?porte$/u,
  french('adresse au'),
];

/**
 * The same on Burkinabè forms: the province, which is below the région there, the numbered secteur a
 * town is cut into, the "porte", and "Adresse au Burkina Faso".
 */
const BURKINA_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  french('provinces?|secteurs?|sectors?'),
  /^(?:(?:num[ée]ro|n|no|n o) (?:de |de la )?)?porte$/u,
  french('adresse au'),
];

/**
 * A plot or a house by its number alone, as the whole label: Benin's "Îlot", "Lot", "Carré" and "Parcelle",
 * and Togo's "Maison". Your details keep it with the street.
 */
const PLOT =
  /^(?:(?:num[ée]ro|n|no|n o) (?:de |du |de la |d')?)?(?:[îi]lot|lot|carr[ée]|parcelle|maison|porte)(?: ?(?:\/|-|et|ou) ?(?:n )?(?:[îi]lot|lot|carr[ée]|parcelle|maison|porte)){0,3}$/u;

/**
 * The same on Beninese forms, where the département is the region Your details keep
 * (`CONGO_HOME_REGION`): a "Région" that names no département may be another place, such as a health
 * region, and the country isn't divided into provinces.
 */
const BENIN_ASKED = [
  ...frenchAfricaAsked('sous-d[ée]partements?'),
  /^(?!.*(?<!\p{L})(?:d[ée]partements?|pays|country)(?!\p{L})).*(?<!\p{L})r[ée]gions?(?!\p{L})/u,
  french('provinces?'),
  PLOT,
  french('adresse au'),
];

/** The same on Togolese forms: the préfecture and the canton under the région, and a "province". */
const TOGO_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  CANTON_ASKED,
  french('pr[ée]fectures?|provinces?'),
  PLOT,
  french('adresse au'),
];

/**
 * The same in Guinea, where the préfecture is below the région Your details keep, and a town is cut into
 * communes, quartiers and secteurs. "Porte" and "Adresse en Guinée" as in Mali.
 */
const GUINEA_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  french('pr[ée]fectures?|provinces?|cantons?|secteurs?|sectors?'),
  /^(?:(?:num[ée]ro|n|no|n o) (?:de |de la )?)?porte$/u,
  french('adresse (?:au|en)|address in'),
];

/**
 * The same in the Central African Republic, where the préfecture is what Your details keep
 * (`PREFECTURE`): the région above it holds several.
 */
const CENTRAL_AFRICAN_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  /^(?!.*(?<!\p{L})(?:pays|country)(?!\p{L})).*(?<!\p{L})r[ée]gions?(?!\p{L})/u,
  french('provinces?|cantons?|secteurs?|sectors?'),
  /^(?:(?:num[ée]ro|n|no|n o) (?:de |de la )?)?porte$/u,
  french('adresse (?:au|en)|address in'),
];
/** The home's préfecture, as the whole label: "Préfecture d'affectation" is the job's. */
const PREFECTURE =
  /^(?:(?:votre|quelle est votre|your) )?pr[ée]fecture(?: (?:de (?:votre )?(?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez|vivez)|actuelle|of residence))?$/u;

/**
 * The same on Nigerien and Chadian forms: the canton, the plot ("Concession", "Lot", and N'Djamena's
 * "Carré"), the "porte", and "Adresse au Niger". Niger's urban communities are asked too, and its forms
 * have no province: the région is the level Your details keep. Chad's provinces were régions until 2018,
 * so both words are read there.
 */
const SAHEL_ASKED = [
  ...FRENCH_AFRICA_ASKED,
  CANTON_ASKED,
  french('concessions?|lots?|carr[ée]s?|secteurs?|sectors?'),
  /^(?:(?:num[ée]ro|n|no|n o) (?:de |de la )?)?porte$/u,
  french('adresse au'),
];
/**
 * The same on Djiboutian forms, where the région is the level Your details keep: the cité a quarter of
 * the capital is part of ("Cité du Stade"), and a province or préfecture.
 */
const DJIBOUTI_ASKED = [
  ...SAHEL_ASKED,
  ...ENGLISH_ASKED,
  french('provinces?|pr[ée]fectures?|cit[ée]s?|parcelles?'),
  french('adresse en|address in'),
];

/** The home's island, which Your details keep as the region of a Comorian address, as the whole label. */
const HOME_ISLAND =
  /^(?:(?:votre|quelle est votre|your|current) )?(?:[îi]le(?: autonome)?|island)(?: (?:de (?:votre )?(?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez|vivez)|actuelle|of residence|where you live))?$/u;
/**
 * The same on Comorian forms, where the island is the level Your details keep: the préfecture and the
 * "région" (Bambao, Itsandra), parts of an island; and another island than the home's, or an island
 * and a town in one field.
 */
const COMOROS_ASKED = [
  ...SAHEL_ASKED,
  ...ENGLISH_ASKED,
  /^(?!.*(?<!\p{L})(?:pays|country)(?!\p{L})).*(?<!\p{L})r[ée]gions?(?!\p{L})/u,
  french('provinces?|pr[ée]fectures?|parcelles?|cit[ée]s?'),
  french('adresse (?:aux?|en)|address in'),
  french('(?:[îi]les?|islands?)'),
];

const NIGER_ASKED = [...SAHEL_ASKED, french('provinces?|communaut[ée]s? urbaines?')];

/**
 * The same on Burundian forms: the zone and the colline (or sous-colline) a commune is divided into, the
 * plot, and "Adresse au Burundi". The province is the level Your details keep, so a "Région" that names
 * none is asked.
 */
const BURUNDI_ASKED = [
  // The family name, or every name.
  /^(?:vos |les )?noms$/u,
  ...FRENCH_AFRICA_ASKED,
  ...ENGLISH_ASKED,
  CANTON_ASKED,
  french('zones?|(?:sous[ -])?collines?|hills?|secteurs?|sectors?'),
  /^(?!.*(?<!\p{L})(?:provinces?|pays|country)(?!\p{L})).*(?<!\p{L})r[ée]gions?(?!\p{L})/u,
  PLOT,
  french('adresse (?:au|en)|address in'),
];

/**
 * The same on Rwandan forms, mostly in English: the sector, the cell and the village under the district,
 * also by their Kinyarwanda names, with the province's and the district's, since no field is filled from a
 * label in Kinyarwanda; and a home or work phone ("Telephone (home)"). The district and the province are
 * kept (`rwandanPlace`).
 */
const RWANDA_ASKED = [
  ...frenchAfricaAsked('d[ée]partements?', ''),
  ...ENGLISH_ASKED,
  CANTON_ASKED,
  french('sectors?|secteurs?|cells?(?! ?(?:phone|number|no|tel))|cellules?'),
  french('(?:plot|parcel|house plot)(?: (?:number|no))?|upi'),
  // "Desired institution", on a district's form, is the employer: only a school's is the person's.
  /^(?!.*(?<!\p{L})(?:schools?|education\p{L}*|academic|universit\p{L}*|learning|graduat\p{L}*|attended|degree|teaching)(?!\p{L})).*(?<!\p{L})institutions?(?!\p{L})/u,
  french('intara|akarere|umurenge|imirenge|akagari|umudugudu|amazina|aderesi|telefon[ei]?'),
  /^(?!.*(?<!\p{L})(?:provinces?|pays|country)(?!\p{L})).*(?<!\p{L})r[ée]gions?(?!\p{L})/u,
  PLOT,
  french('adresse (?:au|en)|address in'),
];
/** The home's district, as the whole label: "District of work" is the job's. */
const RWANDAN_DISTRICT =
  /^(?:(?:your|current|residential|votre|what is your|quel est votre) )?district(?: (?:of (?:residence|domicile)|de (?:votre )?(?:r[ée]sidence|domicile)|where you (?:live|reside)|o[ùu] vous (?:habitez|r[ée]sidez)|actuel))?$/u;
/** "Province/Kigali City", on a district's own form: the province, one of which is the City of Kigali. */
const PROVINCE_OR_KIGALI =
  /^(?:(?:your|current|votre) )?province ?(?:\/|-|or|ou)? ?(?:(?:the )?(?:kigali city|city of kigali)|(?:la )?ville de kigali)$/u;
/** The whole name, as Rwandan forms and the national ID ask it ("Names", "Noms", "Name of the applicant"). */
const RWANDAN_NAMES =
  /^(?:(?:your |applicant'?s? )?(?:full )?names|noms|names? of (?:the )?(?:applicant|candidate))$/u;

/** The field of a Rwandan form that only it words so, null when it is asked, undefined for any other. */
function rwandanKey(text: string): FieldKey | null | undefined {
  // `districtKey` in `resolve.ts` reads a district as the area Your details keep it in.
  if (namesDistrito(text)) return RWANDAN_DISTRICT.test(text) ? 'region' : null;
  if (PROVINCE_OR_KIGALI.test(text)) return 'region';
  return RWANDAN_NAMES.test(text) ? 'fullName' : undefined;
}

/**
 * A name in French that isn't the one the person goes by now ("Nom de naissance", "Nom de jeune
 * fille"), or of something else ("Nom du poste", "Nom d'utilisateur"): "Nom de famille" is their own.
 */
const FRENCH_OTHER_NAME =
  /(?<![\p{L}\p{N}])noms? (?:d'|(?:de|du|des|à)(?![\p{L}\p{N}])(?! ?famille))(?!usage)(?!.*(?<!\p{L})(?:[ée]tablissement|[ée]cole|universit[ée]|coll[èe]ge)(?!\p{L}))/u;

/** "Département souhaité", "Département de l'entreprise": the company's, never where one lives. */
const FRENCH_DEPARTMENT = /(?<![\p{L}\p{N}])d[ée]partement(?![\p{L}\p{N}])/u;
const HOME_DEPARTMENT =
  /^d[ée]partement(?: ?(?:\/|-|ou|et) ?(?:province|r[ée]gion|[ée]tat))?(?: (?:de (?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez)))?$/u;

/** Quebec's région administrative (Montérégie, Estrie), below the province. */
const ADMINISTRATIVE_REGION = /(?<![\p{L}\p{N}])r[ée]gions? administratives?(?![\p{L}\p{N}])/u;

/** Haiti's section communale, below the commune. */
const SECTION_COMMUNALE = /(?<![\p{L}\p{N}])sections? communales?(?![\p{L}\p{N}])/u;

/**
 * Canadian words for fields no word list knows, as the whole label: "Numéro civique" (the house
 * number), "Appartement", "Unit #", "Municipalité", "Cellulaire", "Attentes salariales".
 */
const CANADIAN_KEYS: readonly (readonly [FieldKey, RegExp])[] = [
  ['streetNumber', /^(?:(?:num[ée]ro|n|no|n o) civique|civic (?:number|no))$/u],
  [
    'unit',
    /^(?:(?:num[ée]ro|n|no|n o) (?:d'|de |du )?)?(?:appartement|app|appt|apt|unit[ée]?|unit|suite)(?: (?:number|no))?(?: ?\/ ?(?:appartement|app|apt|unit[ée]?|unit|suite|bureau))?$/u,
  ],
  ['city', /^(?:municipalit[ée]|municipality)(?: (?:de r[ée]sidence|of residence))?$/u],
  ['region', /^prov(?: ?\/ ?terr)?$/u],
  [
    'phone',
    /^(?:(?:num[ée]ro|n|no|n o) (?:de |du )?)?(?:t[ée]l[ée]phone )?cell(?:ulaire)?(?: ?\/ ?(?:cell|cellulaire|cell phone))?$/u,
  ],
  ['salary', /^(?:vos )?attentes salariales(?: annuelles)?$/u],
];

/**
 * "Are you legally entitled to work in Canada?", the human rights commissions' own wording: only the
 * plain question, read without its place (`namedPlaces`).
 */
const ENTITLED =
  /^(?:(?:are you )?(?:(?:currently|legally|lawfully) )*entitled to work|(?:[êe]tes-vous )?(?:(?:actuellement|l[ée]galement) )*(?:autoris[ée](?: ?\/?e)?|en droit|habilit[ée](?: ?\/?e)?) (?:à|de) travailler(?: l[ée]galement)?|(?:avez-vous )?(?:(?:actuellement|l[ée]galement) )*le droit de travailler(?: l[ée]galement)?)$/u;

/** Words of leave to work, and those that make it a question with another answer than yes. */
const LEAVE_TO_WORK =
  /(?<!\p{L})(?:entitle|authori[sz]|eligib|autoris|habilit|(?:right|allowed|permitted|able) to work|(?:to|you) work (?:in|legally)|visa|work permit|permis de travail|travailler (?:au|aux|en|l[ée]galement)|(?:en )?droit de travailler)/u;
const WORK_CONDITION =
  /(?<!\p{L})(?:(?:permits?|permis|visas?|needs?|needed|not|cannot|unable|only|solely|ne|n|pas|non|without|sans|sauf|except|unless|until|jusqu|seulement|uniquement|basis|base|status|statut|how|what|which|why|when|since|comment|pourquoi|quand|depuis|date|proof|preuve|documents?|employers?|employeurs?|besoin|faut)(?!\p{L})|\p{L}+n't(?!\p{L})|requir|requis|exig|n[ée]cess|restrict|condition|limit|expir|sponsor|parrain|fondement|motif|quel)/u;

/**
 * Whether a label on a Canadian, Haitian, Lebanese, Moroccan, Algerian or Tunisian form asks about a permit, a
 * condition, an end or the opposite of leave to work ("entitled to work only with a permit?", "On what basis…"): a saved
 * "yes" is no answer to it, so it is asked and never placed by a model.
 */
export function asksWorkCondition(label: string, jobCountry: CountryCode | null): boolean {
  if (
    jobCountry !== 'CA' &&
    jobCountry !== 'HT' &&
    jobCountry !== 'LB' &&
    !inMoroccoAlgeriaTunisia(jobCountry)
  )
    return false;
  const text = normalizeLabel(label);
  return LEAVE_TO_WORK.test(text) && WORK_CONDITION.test(text);
}
/** "Authorized to work without sponsorship?": the opposite of needing it. */
const WITHOUT = /(?<!\p{L})(?:without|sans)(?!\p{L})/u;

/**
 * What French and Monegasque forms ask of an address and a phone that Your details don't keep there:
 * - the département, région, arrondissement, quarter and lieu-dit ("Ville ou région" too; "Pays/Région"
 *   is the country), which no French address holds;
 * - the CEDEX and the PO box, for business mail;
 * - the kind of street, the phone's country code, and the building, staircase or floor alone, kept together in the complement;
 * - several parts in one field ("Code postal et ville", "Adresse (rue, code postal, ville)");
 * - a landline or work phone, unless a mobile will do too;
 * - pay that doesn't say it is the pay wanted ("Salaire", "Rémunération brute annuelle"): it may be the
 *   pay now, and Your details keep only the pay wanted.
 */
const FRANCE_ASKED = [
  /^(?!.*(?<![\p{L}\p{N}])pays(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])(?:d[ée]partements?|r[ée]gions?|provinces?|[ée]tat|cantons?)(?![\p{L}\p{N}])/u,
  /^(?!.*compl[ée]ment).*(?<![\p{L}\p{N}])(?:arrondissement|quartier|lieu-dit|lieu dit)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])(?:cedex|bo[îi]te postale|bp)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])(?:type|nature) (?:de |de la )?(?:voie|rue)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])indicatif(?![\p{L}\p{N}])/u,
  /^(?:num[ée]ro (?:de |du |d')?|n (?:de |du |d')?)?(?:b[âa]timent|b[âa]t|immeuble|r[ée]sidence|escalier|esc|[ée]tage|porte|entr[ée]e)$/u,
  /(?<![\p{L}\p{N}])(?:code postal|cp).*(?<![\p{L}\p{N}])(?:ville|commune)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])(?:ville|commune).*(?<![\p{L}\p{N}])(?:code postal|cp)(?![\p{L}\p{N}])/u,
  /^(?!.*(?:portable|mobile|personnel|principal)).*(?<![\p{L}\p{N}])(?:t[ée]l[ée]phone|t[ée]l|num[ée]ro).*(?<![\p{L}\p{N}])(?:fixe|professionnel|pro|bureau|domicile|secondaire|autre|second|2)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])(?:autre|second|deuxi[èe]me) (?:num[ée]ro|t[ée]l[ée]phone|portable|mobile)(?![\p{L}\p{N}])/u,
  /^(?!.*(?:pr[ée]tention|souhait|attend|d[ée]sir|demand|esp[ée]r|voulu)).*(?<![\p{L}\p{N}])(?:salaires?|r[ée]mun[ée]rations?)(?![\p{L}\p{N}])/u,
];

/**
 * What a country's forms ask that Your details don't keep: asked, never filled with another part, and
 * never placed by a model.
 * - Ecuador: the cantón and the parroquia (parts of the province and of the cantón; "Ciudad / Cantón"
 *   is the city), the cross street ("Calle secundaria"), and a landline ("Teléfono convencional").
 * - Nicaragua: the distrito (Managua's), the municipio and departamento in one field, and a landline.
 * - Panama: the distrito (or municipio) and the corregimiento, in Spanish and English, under the
 *   province; the home's landline.
 * - Burundi: the commune, zone and colline; Rwanda: the sector, cell and village.
 * - Niger, Chad, Djibouti and the Comoros: `SAHEL_ASKED`; labels in Arabic: `fill/arabic.ts`.
 * - The two Congos: `CONGO_ASKED`, and a province or département that isn't the home's.
 * - Canada: the région administrative; Haiti: the section communale. Both: names in French other than
 *   the person's own now, and a company's department.
 * - Nicaragua and Panama: the comarca (a rural community in Nicaragua; "Provincia o comarca" is Panama's region).
 */
const UNKEPT: Readonly<Record<CountryCode, readonly RegExp[]>> = {
  BF: BURKINA_ASKED,
  BI: BURUNDI_ASKED,
  BJ: BENIN_ASKED,
  CF: CENTRAL_AFRICAN_ASKED,
  CI: FRENCH_AFRICA_ASKED,
  CM: CAMEROON_ASKED,
  CA: [ADMINISTRATIVE_REGION, FRENCH_OTHER_NAME, FRENCH_DEPARTMENT],
  CD: [...FRENCH_AFRICA_ASKED, ...CONGO_ASKED],
  // The département is the region Your details keep there (`CONGO_HOME_REGION`).
  CG: [...frenchAfricaAsked('sous-d[ée]partements?'), ...CONGO_ASKED],
  DJ: DJIBOUTI_ASKED,
  // Beside `asksUnkeptInMaghreb`, for Morocco and Tunisia too.
  DZ: [...FRENCH_AFRICA_ASKED, ...ENGLISH_ASKED],
  EC: [
    /^(?!.*(?<![\p{L}\p{N}])ciudad(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])(?:cant[oó]n|parroquia)(?![\p{L}\p{N}])/u,
    /^(?!.*principal).*(?<![\p{L}\p{N}])(?:calle|direcci[oó]n) (?:secundaria|transversal)(?![\p{L}\p{N}])/u,
    CONVENCIONAL,
  ],
  FR: FRANCE_ASKED,
  GA: GABON_ASKED,
  GN: GUINEA_ASKED,
  HN: [RURAL_ASKED.HN!],
  HT: [SECTION_COMMUNALE, FRENCH_OTHER_NAME],
  KM: COMOROS_ASKED,
  LB: LEBANESE_FRENCH_ASKED,
  MA: [...FRENCH_AFRICA_ASKED, ...ENGLISH_ASKED],
  MC: FRANCE_ASKED,
  MG: [...FRENCH_AFRICA_ASKED, ...ENGLISH_ASKED, ...MALAGASY_ASKED],
  ML: MALI_ASKED,
  MR: [...SAHEL_ASKED, ...ENGLISH_ASKED, ...MAURITANIAN_ASKED],
  NE: NIGER_ASKED,
  NI: [
    /(?<![\p{L}\p{N}])(?:distritos?|districts?)(?![\p{L}\p{N}])/u,
    /(?<![\p{L}\p{N}])(?:municipio.*departamento|departamento.*municipio)(?![\p{L}\p{N}])/u,
    CONVENCIONAL,
    HOME_LINE,
    COMARCA,
  ],
  PA: [
    /(?<![\p{L}\p{N}])(?:distritos?|municipios?|corregimientos?|districts?|townships?)(?![\p{L}\p{N}])/u,
    HOME_LINE,
    COMARCA,
  ],
  PY: PARAGUAY_ASKED,
  RW: RWANDA_ASKED,
  // The district is kept there (`seychelloisPart`).
  SC: [...frenchAfricaAsked('d[ée]partements?', ''), ...ENGLISH_ASKED, ...SEYCHELLOIS_ASKED],
  SN: FRENCH_AFRICA_ASKED,
  SV: [RURAL_ASKED.SV!],
  TG: TOGO_ASKED,
  TD: SAHEL_ASKED,
  TN: [...FRENCH_AFRICA_ASKED, ...ENGLISH_ASKED],
  VE: VENEZUELA_ASKED,
  VU: [...FRENCH_AFRICA_ASKED, ...ENGLISH_ASKED, ...VANUATU_ASKED],
};

/**
 * Whether a label on a form for a job in this country asks for a part Your details don't keep. The
 * post-nom is one on every form.
 */
export function asksUnkeptPart(label: string, jobCountry: CountryCode | null): boolean {
  if (namesPostNom(label)) return true;
  // Labels in Arabic in Chad, Djibouti and the Comoros are read whole or asked, never placed by a
  // model. Before the table below, so that a country needs no row in it for that.
  if (readsArabicWhole(label, jobCountry)) return countryKey(null, label, jobCountry) === null;
  if (asksUnkeptInEnglish(label, jobCountry)) return true;
  if (jobCountry === null || !Object.hasOwn(UNKEPT, jobCountry)) return false;
  const text = normalizeLabel(label);
  if (jobCountry === 'KM' && HOME_ISLAND.test(text)) return false;
  if (asksMaghrebRegion(text, jobCountry)) return false;
  if (asksUnkeptInMaghreb(text, jobCountry)) return true;
  if (jobCountry === 'MR' && asksMauritanianWilaya(text)) return false;
  return (
    UNKEPT[jobCountry]!.some((pattern) => pattern.test(text)) ||
    seychelloisPart(text, jobCountry) === 'asked' ||
    (DEPARTMENT_OR_PROVINCE.has(jobCountry) &&
      CONGO_REGION.test(text) &&
      !CONGO_HOME_REGION.test(text))
  );
}

const OTHER_PLACE = french(
  "(?:ville|quartier|r[ée]gion|pays) (?:souhait[ée]e?|d'affectation|du poste|de travail|de d[ée]livrance)",
);
/**
 * Labels that hold a word of a field Alex fills but ask for something else, by the field:
 * - The name at birth or by marriage ("Nom de jeune fille", "Nom marital", "Nom d'usage"), and the
 *   name of a thing ("Nom de la structure", "Nom du poste"), unless it is the applicant's.
 * - A landline, a work or second phone, and a mobile money account.
 * - A state of mind or of things ("état d'esprit"): none of the countries has states.
 * - Another town than the home's ("Ville souhaitée").
 */
const AFRICAN_OTHER_NAME = new RegExp(
  `${french("noms? (?:marital|d'[ée]pouse|d'[ée]poux)").source}|(?<![\\p{L}\\p{N}])noms? (?:du |des |de la |de l'|de |d')(?!(?:la |l')?(?:famille|candidat|postulant|demandeur|int[ée]ress[ée]))`,
  'u',
);
const FRENCH_OTHER: Partial<Record<FieldKey, RegExp>> = {
  firstName: AFRICAN_OTHER_NAME,
  lastName: AFRICAN_OTHER_NAME,
  fullName: AFRICAN_OTHER_NAME,
  preferredName: AFRICAN_OTHER_NAME,
  region: new RegExp(`${french('[ée]tat').source}|${OTHER_PLACE.source}`, 'u'),
  city: OTHER_PLACE,
  area: OTHER_PLACE,
  country: OTHER_PLACE,
};
const FRENCH_OTHER_PHONE = french(
  'autre|second|secondaire|deuxi[èe]me|alternatif|2|money|compte|indicatif',
);
const FRENCH_LANDLINE = french('fixe|domicile|bureau|professionnel');
const FRENCH_MOBILE = french('portable|mobile|cellulaire');

/** French words for pay, for the pay the person wants, and for the pay they have or had. */
const FRENCH_PAY = french('salaires?|r[ée]mun[ée]rations?|traitement|solde');
const FRENCH_PAY_WANTED = /pr[ée]tention|souhait|attendu|d[ée]sir|demand|esp[ée]r|exig|voulu/u;
const FRENCH_PAY_HAD = /actuel|pr[ée]c[ée]dent|derni[èe]r|per[çc]u|ancien/u;

/**
 * The field a French label asks for in French-speaking Africa, or null when it only holds the
 * field's word (`FRENCH_OTHER`). A bare "Salaire" is null too: on a form in Abidjan it is the net pay
 * of the current job, and Your details hold the pay the person wants.
 */
function frenchAfricaKey(key: FieldKey | null, text: string): FieldKey | null {
  if (key === null || FRENCH_OTHER[key]?.test(text)) return null;
  if (key === 'phone') {
    if (FRENCH_OTHER_PHONE.test(text)) return null;
    return FRENCH_LANDLINE.test(text) && !FRENCH_MOBILE.test(text) ? null : key;
  }
  if (key === 'salary' && FRENCH_PAY_HAD.test(text)) return null;
  if (key === 'salary' && FRENCH_PAY.test(text)) return FRENCH_PAY_WANTED.test(text) ? key : null;
  return key;
}

/** A label's words for each part of an address, in French and English. */
const PLACE_WORDS: Partial<Record<FieldKey, RegExp>> = {
  street: french('adresses?|address|rue|street|avenue|voie|house'),
  area: french('quartiers?|quarters?|neighbou?rhood'),
  city: french('villes?|towns?|cit(?:y|ies)|communes?|localit[ée]s?'),
  region: french('r[ée]gions?|states?|provinces?|d[ée]partements?'),
  country: french('pays|country'),
};
/** Words that leave it the place where the person lives now. */
const HOME_WORDS = new RegExp(
  french(
    "obligatoire|requise?|required|mandatory|facultati(?:f|ve)|optionnel(?:le)?|optional|quel(?:le)?s?|est|dans|what|which|is|in|do|principale?|main|r[ée]sidence|r[ée]sidentielle|residential|domicile|habitation|territoires?|home|o[ùu]|where|you|vous|habitez|r[ée]sidez|vivez|live|reside|living|actuel(?:le)?s?|actuellement|current|currently|based|are|veuillez|indiquer|indiquez|saisir|please|enter|present|compl[èe]te|complete|full|exacte|exact|personnel(?:le)?|personal|g[ée]ographique|physique|physical|votre|your|nom|name|num[ée]ro|number|line|ligne|1|n|et|and|ou|or|de|du|des|la|le|the|of|d'(?:habitation)?|l'",
  ).source,
  'gu',
);

const HOME = french('home');
const PAYS_REGION = /^(?:pays|country) ?(?:\/|ou|or) ?(?:r[ée]gion)$/u;

/**
 * Whether a label of a form in French-speaking Africa asks for one part of where the person lives and
 * nothing else. "Région natale", "Originaire de (région)", "Province souhaitée", "Town of work" and
 * "Adresse du garant" hold the word but ask for another place, and "Ville et quartier" for two
 * parts: any word not known to mean the home makes it no such label, so it is asked.
 */
function asksHomePlace(key: FieldKey, text: string): boolean {
  if (!PLACE_WORDS[key]) return true;
  // "Home town", "Home region": where the family comes from as often as where one lives.
  if (key !== 'street' && HOME.test(text)) return false;
  const named = Object.values(PLACE_WORDS).filter((words) => words.test(text));
  // "Pays/Région" is a list of countries.
  if (key === 'country' && PAYS_REGION.test(text)) return true;
  if (named.length !== 1) return false;
  const rest = text
    .replace(new RegExp(named[0]!.source, 'gu'), ' ')
    .replace(HOME_WORDS, ' ')
    .replace(/[-/'\s]+/g, '');
  return rest === '';
}
/** The countries whose place fields are read so. */
const HOME_PLACES_ONLY: ReadonlySet<CountryCode> = new Set([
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

const FRENCH_IS_RARE: ReadonlySet<CountryCode> = new Set(['IQ', 'SY', 'JO', 'PS', 'LY', 'SO']);
/**
 * A label in French on a form in Iraq, Syria, Jordan, Palestine, Libya or Somalia, where French is rare: read with Lebanon's rules, so a
 * landline, a permanent address and a place that isn't the home are asked.
 */
const asksOtherwiseInFrench = (
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
): boolean => {
  if (key === null || jobCountry === null || !FRENCH_IS_RARE.has(jobCountry)) return false;
  if (labelKey(label, 'fr') !== key || labelKey(label, 'en') !== null) return false;
  const text = normalizeLabel(label);
  return (
    LEBANESE_FRENCH_ASKED.some((pattern) => pattern.test(text)) ||
    !asksHomePlace(key, text) ||
    frenchAfricaKey(key, text) === null
  );
};

/** Whether a label names a distrito at all ("Distrito", "District of residence"). */
export const namesDistrito = (label: string): boolean =>
  /(?<![\p{L}\p{N}])(?:distrito|district)(?![\p{L}\p{N}])/u.test(normalizeLabel(label));

/** "Distrito", "Distrito de residencia", as the whole label. */
const DISTRITO =
  /^(?:(?:distrito(?: (?:de (?:residencia|domicilio)|donde (?:vive|reside)))?)|district(?: of residence)?)$/;

/**
 * "Distrito" in El Salvador and Honduras, where the area Your details keep is the colonia. El
 * Salvador's is the town (its municipio until 2024), so the city; Honduras has none that a home
 * address uses, so it is asked, as is a label that asks for more ("Municipio y distrito").
 */
const distritoKey = (label: string, jobCountry: CountryCode): FieldKey | null =>
  jobCountry === 'SV' && DISTRITO.test(normalizeLabel(label)) ? 'city' : null;

/**
 * Paraguay's "Distrito" is the municipio and called a city: the city there, never the barrio it is read
 * as elsewhere, unless the barrio is named too.
 */
const BARRIO = /(?<![\p{L}\p{N}])(?:barrio|urbanizaci[oó]n|neighbou?rhood)(?![\p{L}\p{N}])/u;

/** Venezuela's word for the postal code. */
const ZONA_POSTAL = /^(?:c[oó]digo(?: postal)? ?(?:o|\/|y|-) ?)?zona postal$/;

/**
 * The field a label asks for on a form for a job in this country, when no word list knows it:
 * the apartment in Argentina, Chile, Ecuador, Uruguay and Panama, the comuna in Chile, which Your details
 * keep as the area of a Chilean address (`FORM_OVERRIDES.CL`), Costa Rica's cantón and "otras señas",
 * Canada's own words (`CANADIAN_KEYS`), El Salvador's and Paraguay's distrito, Venezuela's zona postal, and the neighbourhood
 * (`NEIGHBOURHOOD`). Otherwise the key as given.
 */
export function countryKey(
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
): FieldKey | null {
  // "Provincia, cantón y distrito" asks for all three, never one of them.
  if (jobCountry === 'CR' && key === 'region' && /cant[óo]n/.test(normalizeLabel(label)))
    return null;
  if (readsArabicWhole(label, jobCountry))
    return arabicFormKey(label, jobCountry, (french, half) => countryKey(french, half, jobCountry));
  const halves = lebaneseHalves(label, jobCountry);
  if (halves) {
    const [first, second] = halves.map((half) =>
      countryKey(labelKey(half.label, half.language), half.label, jobCountry),
    );
    return first === second ? first! : null;
  }
  if (jobCountry === 'LB' && asksLebaneseLeaveToWork(normalizeLabel(label))) return 'authorized';
  if (asksOtherwiseInFrench(key, label, jobCountry)) return null;
  const inEnglish = englishKey(key, label, jobCountry);
  if (inEnglish !== undefined) return inEnglish;
  // A Lebanese form in French: its own words, then what French labels mean in other countries too.
  if (jobCountry === 'LB') {
    const text = normalizeLabel(label);
    const own = lebaneseKey(text);
    if (own !== undefined) return own;
    return asksWorkCondition(label, jobCountry) ||
      asksUnkeptPart(label, jobCountry) ||
      (key !== null && !asksHomePlace(key, text))
      ? null
      : frenchAfricaKey(key, text);
  }
  if (asksUnkeptPart(label, jobCountry)) return null;
  if (
    (jobCountry === 'CD' || jobCountry === 'BI') &&
    key === null &&
    AVENUE.test(normalizeLabel(label))
  )
    return 'street';
  const inSeychelles = seychelloisPart(normalizeLabel(label), jobCountry);
  if (inSeychelles === 'area' || inSeychelles === 'region') return inSeychelles;
  if (jobCountry !== null && Object.hasOwn(ISLAND_MONEY, jobCountry)) {
    if (asksGivenNames(normalizeLabel(label), jobCountry)) return 'firstName';
    if (key === 'fullName' && holdsGivenNames.test(normalizeLabel(label))) return null;
    if ((key === null || key === 'country') && PLAIN_RIGHT_TO_WORK.test(namedPlaces(label).plain))
      return 'authorized';
  }
  if (jobCountry === 'RW') {
    const own = rwandanKey(normalizeLabel(label));
    if (own !== undefined) return own;
  }
  if (jobCountry === 'CF' && PREFECTURE.test(normalizeLabel(label))) return 'region';
  if (jobCountry === 'KM' && HOME_ISLAND.test(normalizeLabel(label))) return 'region';
  if (asksMaghrebRegion(normalizeLabel(label), jobCountry)) return 'region';
  if (asksMaghrebMobile(normalizeLabel(label), jobCountry)) return 'phone';
  if (jobCountry === 'MR' && asksMauritanianWilaya(normalizeLabel(label))) return 'region';
  if (jobCountry !== null && FRENCH_SPEAKING_AFRICA.has(jobCountry)) {
    if (
      (jobCountry === 'CM' || jobCountry === 'BI') &&
      key === null &&
      NEIGHBOURHOOD.CM!.test(normalizeLabel(label))
    )
      return 'area';
    if (
      key !== null &&
      HOME_PLACES_ONLY.has(jobCountry) &&
      !asksHomePlace(key, normalizeLabel(label))
    )
      return null;
    if ((key === 'authorized' || key === 'sponsorship') && asksWorkCondition(label, jobCountry))
      return null;
    return frenchAfricaKey(key, normalizeLabel(label));
  }
  if (
    (key === 'authorized' || (key === 'sponsorship' && WITHOUT.test(normalizeLabel(label)))) &&
    asksWorkCondition(label, jobCountry)
  )
    return null;
  if (
    jobCountry === 'HT' &&
    key === 'region' &&
    FRENCH_DEPARTMENT.test(normalizeLabel(label)) &&
    !HOME_DEPARTMENT.test(normalizeLabel(label))
  )
    return null;
  if ((jobCountry === 'SV' || jobCountry === 'HN') && namesDistrito(label))
    return distritoKey(label, jobCountry);
  if (jobCountry === 'PY' && (key === 'area' || key === 'region' || key === 'city')) {
    if (namesDistrito(label)) return BARRIO.test(normalizeLabel(label)) ? key : 'city';
  }
  if (
    key === 'country' &&
    (jobCountry === 'NI' || jobCountry === 'PA') &&
    INSIDE_COUNTRY.test(normalizeLabel(label))
  )
    return null;
  // "Entitled to work in this country?" isn't asking for the country.
  if (
    jobCountry === 'CA' &&
    (key === null || key === 'country') &&
    ENTITLED.test(namedPlaces(label).plain)
  )
    return 'authorized';
  if (key !== null || jobCountry === null) return key;
  if (DEPARTAMENTO_IS_UNIT.has(jobCountry) && APARTMENT.test(normalizeLabel(label))) return 'unit';
  if (jobCountry === 'CA' && !asksWorkCondition(label, jobCountry))
    return CANADIAN_KEYS.find(([, pattern]) => pattern.test(normalizeLabel(label)))?.[0] ?? null;
  if (jobCountry === 'CL' && asksComuna(label)) return 'area';
  if (jobCountry === 'VE' && ZONA_POSTAL.test(normalizeLabel(label))) return 'postalCode';
  if (jobCountry === 'CR' && CANTON.test(normalizeLabel(label))) return 'city';
  if (jobCountry === 'CR' && OTRAS_SENAS.test(normalizeLabel(label))) return 'street';
  if (
    Object.hasOwn(NEIGHBOURHOOD, jobCountry) &&
    NEIGHBOURHOOD[jobCountry]!.test(normalizeLabel(label))
  )
    return 'area';
  if (jobCountry === 'UY' || jobCountry === 'EC' || jobCountry === 'PA') {
    if (APTO.test(normalizeLabel(label))) return 'unit';
    if (jobCountry === 'UY' && PUERTA.test(normalizeLabel(label))) return 'streetNumber';
  }
  return key;
}
