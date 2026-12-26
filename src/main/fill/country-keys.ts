import type { CountryCode } from '@shared/countries';
import { normalizeLabel, type FieldKey } from './field-labels';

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
 * Paraguay's "Barrio / Compañía", and Panama's "Barriada", elsewhere a shanty town.
 */
const NEIGHBOURHOOD: Readonly<Record<CountryCode, RegExp>> = {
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
  // "Legally entitled to work in Canada", the human rights commissions' own wording.
  [
    'authorized',
    /(?:legally )?entitled to work|(?:l[ée]galement )?autoris[ée](?: e)? à travailler|le droit de travailler|en droit de travailler/u,
  ],
];

/**
 * What a country's forms ask that Your details don't keep: asked, never filled with another part, and
 * never placed by a model.
 * - Ecuador: the cantón and the parroquia (parts of the province and of the cantón; "Ciudad / Cantón"
 *   is the city), the cross street ("Calle secundaria"), and a landline ("Teléfono convencional").
 * - Nicaragua: the distrito (Managua's), the municipio and departamento in one field, and a landline.
 * - Panama: the distrito (or municipio) and the corregimiento, in Spanish and English, under the
 *   province; the home's landline.
 * - Canada: the région administrative; Haiti: the section communale. Both: names in French other than
 *   the person's own now, and a company's department.
 * - Nicaragua and Panama: the comarca (a rural community in Nicaragua; "Provincia o comarca" is Panama's region).
 */
const UNKEPT: Readonly<Record<CountryCode, readonly RegExp[]>> = {
  CA: [ADMINISTRATIVE_REGION, FRENCH_OTHER_NAME, FRENCH_DEPARTMENT],
  EC: [
    /^(?!.*(?<![\p{L}\p{N}])ciudad(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])(?:cant[oó]n|parroquia)(?![\p{L}\p{N}])/u,
    /^(?!.*principal).*(?<![\p{L}\p{N}])(?:calle|direcci[oó]n) (?:secundaria|transversal)(?![\p{L}\p{N}])/u,
    CONVENCIONAL,
  ],
  HN: [RURAL_ASKED.HN!],
  HT: [SECTION_COMMUNALE, FRENCH_OTHER_NAME],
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
  SV: [RURAL_ASKED.SV!],
  VE: VENEZUELA_ASKED,
};

/** Whether a label on a form for a job in this country asks for a part Your details don't keep. */
export const asksUnkeptPart = (label: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null &&
  Object.hasOwn(UNKEPT, jobCountry) &&
  UNKEPT[jobCountry]!.some((pattern) => pattern.test(normalizeLabel(label)));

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
  if (asksUnkeptPart(label, jobCountry)) return null;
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
  if (key !== null || jobCountry === null) return key;
  if (DEPARTAMENTO_IS_UNIT.has(jobCountry) && APARTMENT.test(normalizeLabel(label))) return 'unit';
  if (jobCountry === 'CA')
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
