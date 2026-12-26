import type { CountryPack } from './schema';

type Labelled = CountryPack['sensitiveQuestions'];

/**
 * The personal questions forms in Spanish ask, which Alex leaves to the person. Written for
 * Equatorial Guinea (whose Labour Law, Ley 4/2021, art. 3, bars discrimination in access to work
 * by race, ethnicity, sex, religion, political opinion, social origin and union membership), to be
 * reused and widened by the Spanish-speaking packs to come. Labels in Spanish and English, matched
 * as whole words.
 *
 * Kept out on purpose, since a US form in Spanish asks them and Alex answers them there: the work
 * permission ("Permiso de trabajo", "autorizado para trabajar"), "mayor de edad" and "18 años"
 * (the age question US forms ask), and the US equal-opportunity questions keep their US ids
 * (gender, ethnicity, disability), so a US form's "Género" or "Raza" still fills from the US
 * answers.
 */
export const SPANISH_FORM_QUESTIONS: Labelled = [
  {
    id: 'date-of-birth',
    labels: {
      es: ['Fecha de nacimiento', 'Año de nacimiento', 'Fecha nacimiento'],
      en: ['Date of Birth', 'Birth Date'],
    },
    exact: { en: ['DOB'] },
  },
  {
    id: 'birthplace',
    labels: {
      es: ['Lugar de nacimiento', 'País de nacimiento', 'Natural de', 'Provincia de nacimiento'],
      en: ['Place of Birth', 'Birthplace', 'Country of birth'],
    },
  },
  {
    id: 'age',
    labels: { es: ['Qué edad tiene', 'Su edad', 'Tu edad'], en: ['How old are you'] },
    exact: { es: ['Edad'], en: ['Age'] },
  },
  {
    // The US id, so a US form's "Género" still fills from the US answers there.
    id: 'gender',
    labels: { es: ['Sexo', 'Género'], en: ['Gender', 'Sex'] },
  },
  {
    // "Tratamiento" (Sr., Sra., Don, Doña): the gender by another name.
    id: 'salutation',
    labels: { es: ['Tratamiento', 'Forma de tratamiento'], en: ['Salutation', 'Form of address'] },
    exact: { es: ['Sr./Sra.', 'Sra./Sr.', 'Señor/Señora', 'Don/Doña'] },
  },
  {
    id: 'marital-status',
    labels: {
      es: [
        'Estado civil',
        'Número de hijos',
        'Tiene hijos',
        'Cantidad de hijos',
        'Tienes hijos',
        'Cuántos hijos',
        'Hijos menores',
        'Situación familiar',
        'Situación conyugal',
        'Cargas familiares',
        // Dependants; `yourself.ts` lets the people someone managed through ("Experiencia con
        // personas a cargo").
        'Personas a cargo',
        'Personas a su cargo',
        'Personas a tu cargo',
        'Dependientes económicos',
        'Con quién vives',
        'Con quién vive',
      ],
      en: ['Marital Status', 'Number of Children'],
    },
    exact: { es: ['Hijos'] },
  },
  {
    // The name a transgender person is known by: never filled from the given name.
    id: 'social-name',
    labels: {
      es: ['Nombre social', 'Nombre autopercibido', 'Nombre identitario'],
      en: ['Social name'],
    },
  },
  {
    id: 'mother',
    labels: {
      es: ['Nombre de la madre', 'Nombre completo de la madre'],
      en: ["Mother's name", 'Mother name'],
    },
    words: {
      es: [
        ['nombre', 'madre'],
        ['ocupación', 'madre'],
        ['profesión', 'madre'],
      ],
    },
  },
  {
    id: 'father',
    labels: {
      es: ['Nombre del padre', 'Nombre completo del padre'],
      en: ["Father's name", 'Father name'],
    },
    words: {
      es: [
        ['nombre', 'padre'],
        ['ocupación', 'padre'],
        ['profesión', 'padre'],
      ],
    },
  },
  {
    id: 'citizenship',
    labels: { es: ['Nacionalidad'], en: ['Nationality'] },
    exact: { es: ['Ciudadanía'], en: ['Citizenship'] },
  },
  {
    // The residence card and visa, which tell the holder's nationality and status. Not "Permiso
    // de trabajo": the work permission question, answered from Your details.
    id: 'residence-permit',
    labels: {
      es: [
        'Permiso de residencia',
        'Tarjeta de residencia',
        'Tarjeta de residente',
        'Tipo de visado',
        'Tipo de visa',
        'Situación migratoria',
        'Estatus migratorio',
        'Condición migratoria',
        'Calidad migratoria',
      ],
      en: ['Residence permit', 'Residence card', 'Visa type'],
    },
  },
  {
    // The US id, as above.
    id: 'ethnicity',
    labels: {
      es: [
        'Etnia',
        'Origen étnico',
        'Grupo étnico',
        'Pertenencia étnica',
        'Autoidentificación étnica',
        'Pueblo indígena',
        'Pueblo originario',
        'Comunidad indígena',
        'Afrodescendiente',
        'Color de piel',
        'Raza',
      ],
      en: ['Ethnicity', 'Ethnic origin', 'Race'],
    },
  },
  {
    id: 'religion',
    labels: { es: ['Religión', 'Confesión religiosa', 'Creencias religiosas'], en: ['Religion'] },
    exact: { es: ['Credo'] },
  },
  {
    id: 'politics',
    labels: {
      es: [
        'Partido político',
        'Afiliación política',
        'Opinión política',
        'Ideología política',
        'Filiación política',
        'Militancia política',
        'Preferencia política',
        'Afiliación sindical',
        'Sindicato',
      ],
      en: ['Political opinion', 'Political affiliation', 'Union membership'],
    },
  },
  {
    // The US id, as above.
    id: 'disability',
    labels: {
      es: [
        'Discapacidad',
        'Grado de discapacidad',
        'Persona con discapacidad',
        'Capacidades diferentes',
        'Diversidad funcional',
        'Minusvalía',
        'Pensión de invalidez',
      ],
      en: ['Degree of disability', 'Person with disability'],
    },
  },
  {
    id: 'health',
    labels: {
      es: [
        'Estado de salud',
        'Enfermedad crónica',
        'Problemas de salud',
        'Embarazo',
        'Embarazada',
        'Grupo sanguíneo',
        'Tipo de sangre',
        'Tipo sanguíneo',
        'Factor RH',
        'Enfermedades crónicas',
        'Padece alguna enfermedad',
        'Padeces alguna enfermedad',
        'Antecedentes médicos',
        'Prueba de VIH',
      ],
      en: ['Health status', 'Medical history', 'Pregnancy'],
    },
    exact: { es: ['Estatura', 'Peso', 'Talla', 'Alergias', 'Enfermedades', 'Fuma', 'Fumas'] },
  },
  {
    id: 'sexual-orientation',
    labels: { es: ['Orientación sexual', 'LGBT', 'LGBTI', 'LGBTIQ'], en: ['Sexual orientation'] },
  },
  {
    id: 'criminal-record',
    labels: {
      es: [
        'Antecedentes penales',
        'Certificado de antecedentes penales',
        'Antecedentes no penales',
        'Antecedentes judiciales',
        'Antecedentes policiales',
        'Antecedentes criminales',
        'Certificado de antecedentes',
        'Ha sido condenado',
        'Ha sido condenada',
        'Has sido condenado',
        'Has sido condenada',
      ],
      en: ['Criminal record'],
    },
  },
  {
    // A resume's "Servicio militar: Ejército, 2004–2005" is experience: never taken out.
    id: 'military-service',
    formOnly: true,
    labels: {
      es: [
        'Servicio militar',
        'Situación militar',
        'Cartilla militar',
        'Libreta militar',
        'Obligaciones militares',
      ],
      en: ['Military service status', 'Military status'],
    },
  },
  {
    // The social stratum of one's home (Colombia's estrato) or one's class.
    id: 'social-class',
    labels: {
      es: ['Estrato socioeconómico', 'Estrato social', 'Nivel socioeconómico'],
      en: ['Socioeconomic stratum', 'Socioeconomic status'],
    },
    exact: { es: ['Estrato', 'Clase social', 'Tipo de vivienda'] },
  },
  {
    id: 'photo',
    labels: {
      es: [
        'Fotografía',
        'Foto tipo carné',
        'Foto carnet',
        'Foto carné',
        'Foto tamaño carnet',
        'Foto de perfil',
        'Foto reciente',
        'Subir foto',
        'Adjuntar foto',
        'Sube tu foto',
        'Adjunta tu foto',
      ],
      en: ['Upload photo'],
    },
    exact: { es: ['Foto'], en: ['Photo', 'Photograph'] },
  },
  {
    id: 'emergency-contact',
    labels: {
      es: ['Contacto de emergencia', 'Persona de contacto en caso de emergencia'],
      en: ['Emergency Contact'],
    },
  },
];

/**
 * Label lists of the same questions put together: each id once, its labels, exact labels, word
 * sets and stems in every language joined. A form-only question stays form-only, and one of some
 * countries' forms (`onlyOn`) stays theirs, only where every list says so.
 */
export function joinLabels(...lists: readonly Labelled[]): Labelled {
  const joined = new Map<string, Labelled[number]>();
  type Lists = Partial<Record<string, readonly unknown[]>>;
  const merge = <T extends Lists>(a: T | undefined, b: T | undefined): T | undefined => {
    if (!a) return b;
    if (!b) return a;
    const out: Lists = { ...a };
    for (const [language, list] of Object.entries(b))
      out[language] = [...new Set([...(out[language] ?? []), ...(list ?? [])])];
    return out as T;
  };
  for (const list of lists)
    for (const field of list) {
      const known = joined.get(field.id);
      if (!known) {
        joined.set(field.id, field);
        continue;
      }
      const exact = merge(known.exact, field.exact);
      const words = merge(known.words, field.words);
      const stems = merge(known.stems, field.stems);
      const except = merge(known.except, field.except);
      joined.set(field.id, {
        id: field.id,
        labels: merge(known.labels, field.labels)!,
        ...(exact ? { exact } : {}),
        ...(words ? { words } : {}),
        ...(stems ? { stems } : {}),
        ...(except ? { except } : {}),
        ...(known.formOnly && field.formOnly ? { formOnly: true } : {}),
        ...(known.onlyOn && known.onlyOn === field.onlyOn ? { onlyOn: known.onlyOn } : {}),
      });
    }
  return [...joined.values()];
}
