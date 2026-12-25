import type { CountryCode } from '@shared/countries';
import { normalizeLabel, type FieldKey } from './field-labels';

/**
 * Labels that ask for a field only on forms of some countries, because elsewhere the same word
 * asks for something else. Kept apart from `FIELD_LABELS`, whose words mean the same in a language
 * wherever it is spoken.
 */

/** Where "Departamento" is an apartment. It is a region in Colombia, Peru and others. */
const DEPARTAMENTO_IS_UNIT: ReadonlySet<CountryCode> = new Set(['AR', 'CL']);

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

/**
 * The field a label asks for on a form for a job in this country, when no word list knows it:
 * the apartment in Argentina and Chile, the comuna in Chile, which Your details keep as the
 * area of a Chilean address (`FORM_OVERRIDES.CL`), Costa Rica's cantón and "otras señas", and the
 * neighbourhood (`NEIGHBOURHOOD`). Otherwise the key as given.
 */
export function countryKey(
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
): FieldKey | null {
  // "Provincia, cantón y distrito" asks for all three, never one of them.
  if (jobCountry === 'CR' && key === 'region' && /cant[óo]n/.test(normalizeLabel(label)))
    return null;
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
  return key;
}
