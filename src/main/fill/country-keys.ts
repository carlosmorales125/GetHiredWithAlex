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
 * the Dominican Republic's "Sector", elsewhere a sales region or a line of business.
 */
const NEIGHBOURHOOD: Readonly<Record<CountryCode, RegExp>> = {
  BO: /^zona(?: ?(?:o|\/|y) ?(?:barrio|villa))?(?: (?:de residencia|del? domicilio|donde vive))?$/,
  DO: /^sector(?: ?(?:o|\/|y) ?(?:barrio|urbanización|urbanizacion|paraje))?(?: (?:de residencia|del? domicilio|donde vive))?$/,
};

/** Uruguay's "Apto.", "N.º de apto." (the apartment) and "N.º de puerta" (the house number). */
const APTO = /^(?:(?:n|n o|no|nro|numero|número) (?:de )?)?apto$/;
const PUERTA = /^(?:n|n o|no|nro|numero|número) (?:de )?puerta$/;

/**
 * What an Ecuadorian form asks that Your details don't keep: the cantón and the parroquia (parts of
 * the province and of the cantón; "Ciudad / Cantón" is the city), the cross street ("Calle
 * secundaria"), and a landline ("Teléfono convencional"). Asked, never filled with another part, and
 * never placed by a model.
 */
const ECUADOR_ASKED = [
  /^(?!.*(?<![\p{L}\p{N}])ciudad(?![\p{L}\p{N}])).*(?<![\p{L}\p{N}])(?:cant[oó]n|parroquia)(?![\p{L}\p{N}])/u,
  /^(?!.*principal).*(?<![\p{L}\p{N}])(?:calle|direcci[oó]n) (?:secundaria|transversal)(?![\p{L}\p{N}])/u,
  /^(?!.*(?:celular|m[oó]vil)).*(?<![\p{L}\p{N}])convencional(?![\p{L}\p{N}])/u,
];

/**
 * Rural places below the town, which Your details don't keep either: El Salvador's cantón and
 * caserío, Honduras's aldea and caserío.
 */
const RURAL_ASKED: Readonly<Record<CountryCode, RegExp>> = {
  SV: /(?<![\p{L}\p{N}])(?:cant[oó]n|caser[ií]o)(?![\p{L}\p{N}])/u,
  HN: /(?<![\p{L}\p{N}])(?:aldea|caser[ií]o)(?![\p{L}\p{N}])/u,
};

/** Whether a label on a form for a job in this country asks for a part Your details don't keep. */
export const asksUnkeptPart = (label: string, jobCountry: CountryCode | null): boolean =>
  (jobCountry === 'EC' && ECUADOR_ASKED.some((pattern) => pattern.test(normalizeLabel(label)))) ||
  (jobCountry !== null &&
    Object.hasOwn(RURAL_ASKED, jobCountry) &&
    RURAL_ASKED[jobCountry]!.test(normalizeLabel(label)));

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
 * The field a label asks for on a form for a job in this country, when no word list knows it:
 * the apartment in Argentina, Chile, Ecuador and Uruguay, the comuna in Chile, which Your details
 * keep as the area of a Chilean address (`FORM_OVERRIDES.CL`), Costa Rica's cantón and "otras señas",
 * El Salvador's distrito, and the neighbourhood (`NEIGHBOURHOOD`). Otherwise the key as given.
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
  if ((jobCountry === 'SV' || jobCountry === 'HN') && namesDistrito(label))
    return distritoKey(label, jobCountry);
  if (key !== null || jobCountry === null) return key;
  if (DEPARTAMENTO_IS_UNIT.has(jobCountry) && APARTMENT.test(normalizeLabel(label))) return 'unit';
  if (jobCountry === 'CL' && asksComuna(label)) return 'area';
  if (jobCountry === 'CR' && CANTON.test(normalizeLabel(label))) return 'city';
  if (jobCountry === 'CR' && OTRAS_SENAS.test(normalizeLabel(label))) return 'street';
  if (
    Object.hasOwn(NEIGHBOURHOOD, jobCountry) &&
    NEIGHBOURHOOD[jobCountry]!.test(normalizeLabel(label))
  )
    return 'area';
  if (jobCountry === 'UY' || jobCountry === 'EC') {
    if (APTO.test(normalizeLabel(label))) return 'unit';
    if (jobCountry === 'UY' && PUERTA.test(normalizeLabel(label))) return 'streetNumber';
  }
  return key;
}
