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

/** Whether a label on a form for a job in this country asks for a part Your details don't keep. */
export const asksUnkeptPart = (label: string, jobCountry: CountryCode | null): boolean =>
  jobCountry === 'EC' && ECUADOR_ASKED.some((pattern) => pattern.test(normalizeLabel(label)));

/**
 * The field a label asks for on a form for a job in this country, when no word list knows it:
 * the apartment in Argentina, Chile, Ecuador and Uruguay, and the comuna in Chile, which Your
 * details keep as the area of a Chilean address (`FORM_OVERRIDES.CL`). Otherwise the key as given.
 */
export function countryKey(
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
): FieldKey | null {
  if (asksUnkeptPart(label, jobCountry)) return null;
  if (key !== null || jobCountry === null) return key;
  if (DEPARTAMENTO_IS_UNIT.has(jobCountry) && APARTMENT.test(normalizeLabel(label))) return 'unit';
  if (jobCountry === 'CL' && asksComuna(label)) return 'area';
  if (jobCountry === 'UY' || jobCountry === 'EC') {
    if (APTO.test(normalizeLabel(label))) return 'unit';
    if (jobCountry === 'UY' && PUERTA.test(normalizeLabel(label))) return 'streetNumber';
  }
  return key;
}
