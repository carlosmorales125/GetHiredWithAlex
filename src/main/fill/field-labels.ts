import { asciiDigits } from '@shared/digits';
import type { FormLanguage } from '@shared/languages';
import {
  asksAnotherInFrench,
  asksFrenchMobility,
  asksOtherFrenchName,
  namesFrenchThing,
} from './french';

/** The facts a form field can ask for that Your details answer directly. */
export const FIELD_KEYS = [
  'firstName',
  'lastName',
  'middleName',
  'fullName',
  'firstNameReading',
  'lastNameReading',
  'fullNameReading',
  'preferredName',
  'email',
  'phone',
  'street',
  'streetNumber',
  'building',
  'unit',
  'registeredAddress',
  'city',
  'area',
  'region',
  'postalCode',
  'country',
  'linkedin',
  'github',
  'website',
  'currentCompany',
  'currentTitle',
  'yearsExperience',
  'school',
  'degree',
  'fieldOfStudy',
  'authorized',
  'sponsorship',
  'atLeast18',
  'relocate',
  'startDate',
  'noticePeriod',
  'salary',
  'heardAbout',
  'gender',
  'ethnicity',
  'disability',
  'veteran',
] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

/** How a name is read (furigana): asked only on forms in some countries, so not every language has labels. */
export const READING_KEYS = ['firstNameReading', 'lastNameReading', 'fullNameReading'] as const;
type ReadingKey = (typeof READING_KEYS)[number];

/**
 * The parts of an address some countries' forms ask for on their own: the house number and the
 * complement (Brazil, Japan), the building (Russia's корпус and строение), and the address as
 * registered (Indonesia, Vietnam, Pakistan). English and the languages of those countries have
 * labels.
 */
export const ADDRESS_PART_KEYS = ['streetNumber', 'building', 'unit', 'registeredAddress'] as const;
type AddressPartKey = (typeof ADDRESS_PART_KEYS)[number];
type OptionalKey = ReadingKey | AddressPartKey;

type Labels = Record<Exclude<FieldKey, OptionalKey>, readonly string[]> &
  Partial<Record<OptionalKey, readonly string[]>>;

/**
 * How forms label each field, in each language, written by hand. The first label of each is the
 * most common one. Labels are matched as whole words, and the longest match wins, so "Email
 * address" is the email and not the street address.
 */
const en: Labels = {
  firstName: ['first name', 'given name', 'forename', 'christian name', 'legal first name'],
  lastName: ['last name', 'family name', 'surname', 'legal last name'],
  // A middle name, its initial (`asksInitial`) or a patronymic.
  middleName: ['middle name', 'middle names', 'middle initial', 'patronymic', 'patronymic name'],
  fullName: ['full name', 'name', 'your name', 'legal name'],
  firstNameReading: ['first name furigana', 'first name reading', 'first name katakana'],
  lastNameReading: [
    'last name furigana',
    'last name reading',
    'last name katakana',
    'furigana (last name)',
  ],
  fullNameReading: ['furigana', 'name furigana', 'name reading', 'name in katakana'],
  preferredName: ['preferred name', 'nickname', 'preferred first name'],
  email: ['email', 'e-mail', 'email address'],
  phone: [
    'phone',
    'phone number',
    'mobile',
    'telephone',
    'cell phone',
    'mobile number',
    'contact no',
    'contact number',
  ],
  street: ['street address', 'address', 'street', 'address line 1', 'street name'],
  // Singapore writes the block or house number apart: "Blk/House No.", "Block No.".
  streetNumber: [
    'house number',
    'street number',
    'building number',
    'blk/house no',
    'house/block no',
    'block/house no',
    'blk no',
    'block no',
    'block number',
    'house no',
  ],
  // Russia's корпус or строение, a building within the house number.
  building: ['korpus', 'stroenie', 'korpus/stroenie'],
  // Singapore's unit: "#05-123".
  unit: [
    'address line 2',
    'apartment',
    'apt',
    'suite',
    'apartment number',
    'apartment, suite, etc.',
    'unit no',
    'unit number',
  ],
  // Pakistan's, Bangladesh's (and India's) "Permanent address" is the one on the ID card; the
  // present or postal address is where the person lives.
  registeredAddress: [
    'registered address',
    'address as registered',
    'permanent address',
    'address as per cnic',
    'address as per nid',
    'registered residence address',
    'household registration address',
    'hukou address',
    'registration address',
    'address of registration',
    'propiska address',
  ],
  city: ['city', 'town'],
  area: ['neighborhood', 'suburb', 'locality'],
  // "District" is read as the region, Bangladesh's level under the division; where the job
  // country's addresses have a state or an area of their own, `resolve` fills it from the area.
  region: ['state', 'province', 'region', 'state/province', 'district'],
  postalCode: [
    'zip code',
    'zip',
    'postal code',
    'postcode',
    'post code',
    'pin code',
    'pincode',
    'eircode',
  ],
  country: ['country', 'country of residence'],
  linkedin: ['linkedin', 'linkedin profile', 'linkedin url'],
  github: ['github', 'github url', 'github profile'],
  website: ['website', 'portfolio', 'personal website', 'portfolio url'],
  currentCompany: ['current company', 'current employer', 'most recent employer'],
  currentTitle: ['current title', 'current job title', 'current position'],
  yearsExperience: ['years of experience', 'total experience', 'years of relevant experience'],
  school: ['school', 'university', 'college', 'institution'],
  degree: ['degree'],
  fieldOfStudy: ['discipline', 'field of study', 'major'],
  authorized: [
    'legally authorized to work',
    'authorized to work',
    'eligible to work',
    'work authorization',
  ],
  sponsorship: ['sponsorship', 'visa sponsorship', 'require sponsorship'],
  atLeast18: ['at least 18', '18 years', 'over 18'],
  relocate: ['relocate', 'relocation'],
  startDate: ['start date', 'earliest start', 'when can you start', 'available to start'],
  noticePeriod: ['notice period'],
  salary: [
    'desired salary',
    'salary',
    'compensation',
    'salary expectations',
    'expected salary',
    'current ctc',
    'expected ctc',
    'ctc',
  ],
  heardAbout: ['how did you hear', 'hear about us', 'how did you find'],
  gender: ['gender', 'sex'],
  ethnicity: ['race', 'ethnicity', 'race/ethnicity'],
  disability: ['disability'],
  veteran: ['veteran', 'protected veteran'],
};

/**
 * Spanish labels with those forms write without accents too ("Codigo postal", "TELEFONO"). The ñ
 * stays: it is a letter of its own, not an accent.
 */
const withoutAcute = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0301\u0308]/g, '')
    .normalize('NFC');
const plainToo = (labels: Labels): Labels =>
  Object.fromEntries(
    Object.entries(labels).map(([key, list]) => [
      key,
      [...new Set([...list, ...list.map(withoutAcute)])],
    ]),
  ) as unknown as Labels;

/** French labels without any of their accents too ("Prenom", "Societe actuelle", "Role"). */
const unaccentedToo = (labels: Labels): Labels =>
  Object.fromEntries(
    Object.entries(labels).map(([key, list]) => [
      key,
      [...new Set([...list, ...list.map((one) => one.normalize('NFD').replace(/\p{M}/gu, ''))])],
    ]),
  ) as unknown as Labels;

/**
 * Spanish, as forms in Spain and Latin America word it. Not here on purpose, because each means
 * different things, so it is asked or read by the job's country (`resolve.ts`): "Departamento" (a
 * region, an apartment or a team), "Municipio", "Comuna", and "Piso" or "Puerta" alone, since Your
 * details keep the floor and door together (`SPANISH_ASKED`).
 */
const es: Labels = plainToo({
  firstName: ['nombre', 'nombres', 'primer nombre', 'nombre de pila'],
  lastName: ['apellido', 'apellidos'],
  middleName: ['segundo nombre'],
  fullName: ['nombre completo'],
  preferredName: ['nombre preferido'],
  email: [
    'correo electrónico',
    'correo',
    'email',
    'e-mail',
    'dirección de correo',
    'dirección de email',
    'dirección de e-mail',
  ],
  phone: [
    'teléfono',
    'número de teléfono',
    'celular',
    'móvil',
    'número de celular',
    'número celular',
    'número de móvil',
    'número móvil',
    'teléfono celular',
    'teléfono móvil',
    'teléfono de contacto',
  ],
  street: [
    'dirección',
    'calle',
    'domicilio',
    'nombre de la calle',
    'nombre de la vía',
    'calle y número',
    'calle y altura',
  ],
  // Mexico's "Número exterior" is the house number, Chile's "Numeración" too. "Altura" alone may be
  // the person's height, so only "Altura de la calle" counts (Argentina).
  streetNumber: [
    'número exterior',
    'núm exterior',
    'num exterior',
    'no exterior',
    'nro exterior',
    'número de calle',
    'número de la calle',
    'altura de la calle',
    'número de casa',
    'numeración',
  ],
  // The floor and door together, or the number inside a building.
  unit: [
    'piso y puerta',
    'piso/puerta',
    'piso / puerta',
    'piso puerta',
    'piso y departamento',
    'piso/departamento',
    'piso / departamento',
    'piso departamento',
    'piso/depto',
    'piso / depto',
    'piso depto',
    'piso/dpto',
    'piso / dpto',
    'piso dpto',
    'número interior',
    'núm interior',
    'num interior',
    'no interior',
    'nro interior',
    'apartamento',
    'número de apartamento',
    'número de departamento',
    'complemento de dirección',
    'complemento de la dirección',
  ],
  city: ['ciudad', 'localidad'],
  area: ['barrio', 'colonia', 'urbanización', 'distrito', 'fraccionamiento'],
  region: ['estado', 'provincia', 'región', 'entidad federativa'],
  postalCode: ['código postal'],
  country: ['país'],
  linkedin: ['linkedin', 'perfil de linkedin'],
  github: ['github'],
  website: ['sitio web', 'página web', 'portafolio', 'portfolio', 'web personal'],
  currentCompany: ['empresa actual', 'empleador actual'],
  currentTitle: ['cargo actual', 'puesto actual'],
  yearsExperience: ['años de experiencia'],
  school: ['universidad', 'escuela', 'institución educativa', 'centro de estudios'],
  degree: ['título', 'titulación', 'grado académico'],
  fieldOfStudy: ['carrera', 'especialidad', 'área de estudio', 'campo de estudio'],
  authorized: [
    'autorizado para trabajar',
    'autorizada para trabajar',
    'autorizado/a para trabajar',
    'autorización de trabajo',
    'autorización para trabajar',
    'permiso de trabajo',
    'permiso para trabajar',
    'derecho a trabajar',
  ],
  sponsorship: ['patrocinio', 'patrocinio de visa', 'patrocinio de visado'],
  atLeast18: ['18 años', 'mayor de edad', 'mayor de 18'],
  // Not "traslado" alone: "medio de traslado" and "tiempo de traslado" ask about the commute.
  relocate: [
    'reubicarse',
    'reubicarte',
    'reubicación',
    'mudarse',
    'mudarte',
    'trasladarse',
    'trasladarte',
    'disponibilidad de traslado',
    'cambio de residencia',
    'cambiar de residencia',
  ],
  startDate: [
    'fecha de inicio',
    'fecha de incorporación',
    'disponibilidad para empezar',
    'disponibilidad de incorporación',
    'disponibilidad para incorporarte',
    'fecha de disponibilidad',
    'cuándo puedes empezar',
    'cuándo podrías empezar',
    'cuándo puedes incorporarte',
    'cuándo podrías incorporarte',
  ],
  noticePeriod: ['periodo de preaviso', 'período de preaviso', 'preaviso'],
  // Chile's "renta" is the pay; alone it may be the income tax, so only with its other words.
  salary: [
    'salario',
    'sueldo',
    'pretensión salarial',
    'pretensiones salariales',
    'expectativa salarial',
    'expectativas salariales',
    'aspiración salarial',
    'aspiraciones salariales',
    'pretensión económica',
    'pretensiones económicas',
    'expectativa económica',
    'expectativas económicas',
    'pretensión de renta',
    'pretensiones de renta',
    'expectativa de renta',
    'expectativas de renta',
    'renta esperada',
    'renta líquida esperada',
    'renta pretendida',
    'renta deseada',
    'renta líquida',
    'renta actual',
    'última renta',
    'remuneración',
    'cuánto te gustaría ganar',
    'cuánto ganas',
  ],
  heardAbout: [
    'cómo se enteró',
    'cómo te enteraste',
    'cómo supiste',
    'cómo nos conociste',
    'cómo nos has conocido',
  ],
  gender: ['género', 'sexo'],
  ethnicity: ['raza', 'etnia', 'origen étnico'],
  disability: ['discapacidad'],
  veteran: ['veterano'],
});

const fr: Labels = unaccentedToo({
  firstName: ['prénom', 'prénoms'],
  lastName: ['nom de famille', 'nom', 'noms'],
  middleName: ['deuxième prénom', 'second prénom', 'autres prénoms'],
  fullName: ['nom complet', 'prénom et nom'],
  // Not "nom d'usage", a family name that may differ from the one Your details keep (`french.ts`).
  preferredName: ['prénom usuel'],
  email: [
    'e-mail',
    'courriel',
    'adresse e-mail',
    'adresse électronique',
    'email',
    'adresse email',
    'adresse mail',
    'adresse courriel',
    'adresse de messagerie',
    'courrier électronique',
  ],
  phone: [
    'téléphone',
    'numéro de téléphone',
    'portable',
    'mobile',
    'numéro de portable',
    'numéro de mobile',
    'téléphone portable',
    'téléphone mobile',
    'numéro de tél',
    'n° de tél',
    'tél portable',
    'tél mobile',
  ],
  street: [
    'adresse',
    'rue',
    'adresse postale',
    'rue et numéro',
    'rue et n°',
    'rue et no',
    'nom de la rue',
    'nom de rue',
    'nom de la voie',
    'nom de voie',
    'numéro et voie',
    'n° et voie',
    'numéro et nom de voie',
    'numéro et nom de la voie',
    'numéro et nom de rue',
    'numéro et nom de la rue',
    'n° et nom de la rue',
    'n° et nom de rue',
    'adresse ligne 1',
    "ligne d'adresse 1",
  ],
  // The house number apart from the street, as Swiss forms ask it ("Rue", "N°").
  streetNumber: [
    'numéro de rue',
    'numéro de maison',
    'numéro de voie',
    'numéro de la voie',
    'n° de voie',
    'n° de rue',
  ],
  // A Belgian box number ("Rue de la Loi 16 bte 2", bpost), as its own field, and the line for the
  // flat, floor and building on French forms.
  unit: [
    'numéro de boîte',
    "complément d'adresse",
    'complément adresse',
    "complément de l'adresse",
    "numéro d'appartement",
    "n° d'appartement",
    'adresse ligne 2',
    "ligne d'adresse 2",
    'adresse 2',
  ],
  // Swiss French: "Localité" is the town, "NPA" the postal code, "Canton" the region.
  city: ['ville', 'localité', 'commune'],
  area: ['quartier', 'lieu-dit', 'arrondissement'],
  region: ['région', 'province', 'état', 'département', 'canton'],
  postalCode: ['code postal', 'npa', 'npa localité'],
  country: ['pays', 'pays/région', 'pays / région', 'pays ou région'],
  linkedin: ['linkedin', 'profil linkedin'],
  github: ['github', 'adresse github'],
  website: ['site web', 'site internet', 'portfolio'],
  currentCompany: ['entreprise actuelle', 'employeur actuel', 'société actuelle'],
  currentTitle: ['poste actuel', 'fonction actuelle'],
  yearsExperience: ["années d'expérience", "ans d'expérience"],
  school: ['établissement', 'école', 'université'],
  degree: ['diplôme'],
  fieldOfStudy: ["domaine d'études", 'spécialité', 'filière'],
  authorized: [
    'autorisé à travailler',
    'autorisée à travailler',
    'autorisé e à travailler',
    'autorisation de travail',
    'permis de travail',
  ],
  sponsorship: ['parrainage', 'sponsorisation', 'parrainage de visa'],
  atLeast18: ['18 ans', 'majeur'],
  relocate: ['déménager', 'relocalisation', 'mobilité géographique'],
  startDate: [
    'date de début',
    'date de disponibilité',
    'disponibilité',
    'disponible à partir de',
    'disponible à partir du',
    'disponible à compter du',
  ],
  noticePeriod: ['préavis', 'délai de préavis', 'période de préavis'],
  salary: [
    'salaire',
    'prétentions salariales',
    'prétention salariale',
    'rémunération',
    'prétentions financières',
  ],
  heardAbout: [
    'comment avez-vous connu',
    'comment avez-vous entendu parler',
    'comment nous avez-vous connu',
    'comment nous avez-vous connus',
    'comment avez-vous découvert',
  ],
  gender: ['genre', 'sexe'],
  ethnicity: ['origine ethnique', 'race'],
  disability: ['handicap', 'situation de handicap'],
  veteran: ['ancien combattant', 'vétéran'],
});

const de: Labels = {
  firstName: ['vorname'],
  lastName: ['nachname', 'familienname'],
  middleName: ['zweiter vorname'],
  fullName: ['vollständiger name', 'name'],
  preferredName: ['rufname', 'bevorzugter name'],
  email: ['e-mail', 'e-mail-adresse', 'email'],
  phone: ['telefon', 'telefonnummer', 'handynummer', 'mobilnummer'],
  // Swiss German writes "ss" for "ß" ("Strasse").
  street: [
    'straße',
    'strasse',
    'adresse',
    'anschrift',
    'straße und hausnummer',
    'strasse und hausnummer',
    'straße und nr',
    'strasse und nr',
    'strasse nr',
  ],
  // The house number apart from the street ("Musterstraße", "12a"), as German forms ask it.
  streetNumber: ['hausnummer', 'hausnr', 'haus-nr'],
  // "Adresszusatz" holds the rest of the street line (floor, rear building); a c/o line names
  // someone else and is asked (`OTHER_PARTY_WORDS`).
  unit: ['adresszusatz'],
  city: ['stadt', 'ort', 'wohnort'],
  area: ['stadtteil', 'ortsteil', 'bezirk', 'viertel'],
  region: ['bundesland', 'region', 'kanton'],
  postalCode: ['postleitzahl', 'plz'],
  country: ['land'],
  linkedin: ['linkedin', 'linkedin-profil'],
  github: ['github'],
  website: ['webseite', 'website', 'portfolio'],
  currentCompany: ['aktueller arbeitgeber', 'aktuelles unternehmen'],
  currentTitle: ['aktuelle position', 'aktuelle berufsbezeichnung'],
  yearsExperience: ['jahre berufserfahrung', 'berufserfahrung in jahren', 'jahre erfahrung'],
  school: ['hochschule', 'universität', 'schule', 'bildungseinrichtung'],
  degree: ['abschluss', 'studienabschluss'],
  fieldOfStudy: ['studienfach', 'studiengang', 'fachrichtung'],
  authorized: ['arbeitserlaubnis', 'arbeitsberechtigung'],
  sponsorship: ['visumsponsoring', 'sponsoring'],
  atLeast18: ['18 jahre', 'volljährig'],
  relocate: ['umzug', 'umziehen', 'umzugsbereitschaft'],
  startDate: [
    'eintrittsdatum',
    'eintrittstermin',
    'frühester eintrittstermin',
    'frühestmöglicher eintrittstermin',
    'frühestmögliches eintrittsdatum',
    'startdatum',
    'verfügbar ab',
  ],
  noticePeriod: ['kündigungsfrist'],
  // "Lohn" is the Swiss and Austrian word for pay as well.
  salary: [
    'gehaltsvorstellung',
    'gehaltsvorstellungen',
    'gehalt',
    'wunschgehalt',
    'gehaltswunsch',
    'lohnvorstellung',
    'lohnvorstellungen',
    'lohnwunsch',
    'lohn',
  ],
  heardAbout: ['wie haben sie von uns erfahren', 'wie sind sie auf uns aufmerksam geworden'],
  gender: ['geschlecht'],
  ethnicity: ['ethnische herkunft', 'ethnische zugehörigkeit'],
  disability: ['behinderung', 'schwerbehinderung'],
  veteran: ['veteranenstatus', 'veteran'],
};

const ptBR: Labels = {
  firstName: ['nome', 'primeiro nome'],
  lastName: ['sobrenome', 'último nome'],
  middleName: ['nome do meio', 'segundo nome'],
  fullName: ['nome completo'],
  // Not "nome social": a social name is a sensitive question (the Brazil pack), never filled.
  preferredName: ['nome preferido', 'como prefere ser chamado'],
  email: ['e-mail', 'email', 'endereço de e-mail'],
  phone: ['telefone', 'celular', 'número de telefone'],
  street: ['endereço', 'rua', 'logradouro'],
  streetNumber: ['número do endereço', 'número da residência', 'número residencial'],
  unit: ['complemento'],
  city: ['cidade', 'município'],
  area: ['bairro', 'distrito'],
  region: ['estado', 'uf'],
  postalCode: ['cep', 'código postal'],
  country: ['país'],
  linkedin: ['linkedin', 'perfil do linkedin'],
  github: ['github'],
  website: ['site', 'website', 'portfólio'],
  currentCompany: ['empresa atual', 'empregador atual'],
  currentTitle: ['cargo atual'],
  yearsExperience: ['anos de experiência'],
  school: ['instituição de ensino', 'universidade', 'faculdade', 'escola'],
  degree: ['diploma', 'grau acadêmico', 'titulação'],
  fieldOfStudy: ['curso', 'área de estudo'],
  authorized: ['autorizado a trabalhar', 'autorização de trabalho', 'permissão de trabalho'],
  sponsorship: ['patrocínio', 'patrocínio de visto'],
  atLeast18: ['18 anos', 'maior de idade'],
  relocate: ['realocação', 'mudar de cidade', 'mudança'],
  startDate: ['data de início', 'disponibilidade para início'],
  noticePeriod: ['aviso prévio'],
  salary: [
    'pretensão salarial',
    'salário',
    'remuneração',
    'expectativa salarial',
    'salário pretendido',
  ],
  heardAbout: ['como soube', 'como ficou sabendo', 'como conheceu'],
  gender: ['gênero', 'sexo'],
  ethnicity: ['raça', 'etnia', 'cor ou raça'],
  disability: ['deficiência', 'pcd'],
  veteran: ['veterano'],
};

/**
 * European Portuguese, with the spellings from before the 1990 spelling agreement ("actual",
 * "electrónico") that Angolan and Mozambican forms still use.
 */
const ptPT: Labels = {
  firstName: ['nome próprio', 'primeiro nome', 'nome'],
  lastName: ['apelido', 'apelidos'],
  middleName: ['nome do meio', 'segundo nome'],
  fullName: ['nome completo'],
  preferredName: ['nome preferido'],
  email: [
    'e-mail',
    'correio eletrónico',
    'correio electrónico',
    'endereço de e-mail',
    'endereço de correio eletrónico',
    'endereço de correio electrónico',
  ],
  // "Celular" is the Angolan and Mozambican word for the mobile.
  phone: ['telefone', 'telemóvel', 'número de telefone', 'número de telemóvel', 'celular'],
  street: ['morada', 'rua', 'endereço'],
  // The door number apart from the street ("Rua das Flores", "14"); "Nº" alone is a whole label.
  streetNumber: [
    'número de porta',
    'número da porta',
    'n.º de porta',
    'n.º da porta',
    'nº de porta',
    'nº da porta',
    'n.º de polícia',
  ],
  // The floor and side ("3.º Esq."), or the unit of a building (fração).
  unit: ['andar', 'andar/lado', 'andar e lado', 'fração', 'fracção'],
  city: ['cidade', 'localidade'],
  // Not "freguesia" (the parish) nor "concelho" or "município" (the municipality): Your details
  // keep neither, so they are asked (`asksPortugueseDivision`), but Angola's município is the city.
  area: ['bairro'],
  // "Distrito" is the region on a Portuguese form, where Your details asks the district as the
  // region (`FORM_OVERRIDES.PT`); for a job elsewhere, as in Mozambique, it is asked
  // (`districtKey` in `resolve.ts`). The islands of Cape Verde and the provinces of Angola and
  // Mozambique are the region too.
  region: ['distrito', 'região', 'província', 'ilha', 'região autónoma'],
  postalCode: ['código postal'],
  country: ['país'],
  linkedin: ['linkedin', 'perfil do linkedin'],
  github: ['github'],
  website: ['sítio web', 'website', 'portefólio'],
  currentCompany: [
    'empresa atual',
    'empresa actual',
    'entidade empregadora atual',
    'entidade empregadora actual',
  ],
  currentTitle: ['cargo atual', 'cargo actual', 'função atual', 'função actual'],
  yearsExperience: ['anos de experiência'],
  school: ['instituição de ensino', 'universidade', 'faculdade', 'escola'],
  degree: [
    'grau académico',
    'diploma',
    'habilitações literárias',
    'habilitações académicas',
    'habilitações',
  ],
  fieldOfStudy: ['curso', 'área de estudo'],
  authorized: ['autorizado a trabalhar', 'autorização de trabalho'],
  sponsorship: ['patrocínio', 'patrocínio de visto'],
  atLeast18: ['18 anos', 'maior de idade'],
  relocate: ['mudar de residência', 'relocalização', 'mudança'],
  startDate: ['data de início', 'disponibilidade'],
  noticePeriod: ['aviso prévio', 'pré-aviso'],
  salary: [
    'expectativa salarial',
    'pretensão salarial',
    'pretensões salariais',
    'remuneração pretendida',
    'salário pretendido',
    'vencimento pretendido',
    'salário',
    'remuneração',
    'vencimento',
  ],
  heardAbout: ['como soube', 'como teve conhecimento'],
  gender: ['género', 'sexo'],
  ethnicity: ['etnia', 'origem étnica'],
  disability: ['deficiência', 'incapacidade'],
  veteran: ['antigo combatente', 'veterano'],
};

const id: Labels = {
  firstName: ['nama depan'],
  lastName: ['nama belakang'],
  middleName: ['nama tengah'],
  fullName: ['nama lengkap', 'nama sesuai ktp', 'nama sesuai identitas'],
  preferredName: ['nama panggilan'],
  email: ['email', 'e-mail', 'surel', 'alamat email', 'alamat surel'],
  phone: [
    'nomor telepon',
    'no. telepon',
    'telepon',
    'nomor hp',
    'no. hp',
    'no hp',
    'nomor handphone',
    'handphone',
    'ponsel',
    'nomor ponsel',
    'nomor whatsapp',
    'no. whatsapp',
    'whatsapp',
  ],
  street: [
    'alamat',
    'alamat jalan',
    'jalan',
    'alamat domisili',
    'alamat tempat tinggal',
    'alamat lengkap',
  ],
  streetNumber: ['nomor rumah'],
  registeredAddress: ['alamat sesuai ktp', 'alamat ktp', 'alamat sesuai kartu identitas'],
  city: ['kota', 'kabupaten', 'kota/kabupaten', 'kabupaten/kota'],
  area: ['kelurahan', 'kecamatan', 'desa'],
  region: ['provinsi'],
  postalCode: ['kode pos'],
  country: ['negara'],
  linkedin: ['linkedin', 'profil linkedin'],
  github: ['github'],
  website: ['situs web', 'website', 'portofolio'],
  currentCompany: ['perusahaan saat ini', 'perusahaan sekarang'],
  currentTitle: ['jabatan saat ini', 'posisi saat ini'],
  yearsExperience: ['tahun pengalaman', 'lama pengalaman'],
  school: ['universitas', 'sekolah', 'institusi pendidikan', 'perguruan tinggi'],
  degree: ['gelar'],
  fieldOfStudy: ['jurusan', 'bidang studi'],
  authorized: ['izin kerja', 'berhak bekerja', 'diizinkan bekerja'],
  sponsorship: ['sponsor visa', 'sponsorship'],
  atLeast18: ['18 tahun'],
  relocate: ['relokasi', 'pindah'],
  startDate: ['tanggal mulai', 'mulai bekerja'],
  noticePeriod: ['masa pemberitahuan', 'periode pemberitahuan'],
  salary: ['gaji', 'ekspektasi gaji', 'gaji yang diharapkan', 'harapan gaji'],
  heardAbout: ['dari mana anda mengetahui', 'bagaimana anda mengetahui'],
  gender: ['jenis kelamin', 'gender'],
  // "Suku" alone is the ethnic group, "suku cadang" spare parts: the pack reads the bare word.
  ethnicity: ['suku bangsa', 'etnis'],
  disability: ['disabilitas', 'penyandang disabilitas'],
  veteran: ['veteran'],
};

const vi: Labels = {
  // "Tên" alone is the given name (a whole label below); "Tên đệm" and "Tên lót" ask for the
  // middle name, "Tên công ty" for a company's.
  firstName: ['tên riêng'],
  lastName: ['họ'],
  middleName: ['tên đệm', 'tên lót'],
  fullName: ['họ và tên', 'họ tên', 'họ và tên đầy đủ', 'tên đầy đủ'],
  preferredName: ['tên thường gọi'],
  email: ['email', 'thư điện tử', 'địa chỉ email', 'địa chỉ thư điện tử'],
  phone: [
    'số điện thoại',
    'điện thoại',
    'số điện thoại di động',
    'điện thoại di động',
    'số di động',
    'sđt',
    'số zalo',
    'điện thoại liên hệ',
  ],
  // Where the person lives now; the permanent registered residence (thường trú) is apart.
  street: [
    'địa chỉ',
    'đường',
    'nơi ở hiện tại',
    'nơi ở hiện nay',
    'chỗ ở hiện nay',
    'chỗ ở hiện tại',
    'địa chỉ hiện tại',
    'địa chỉ tạm trú',
    'địa chỉ liên hệ',
    'nơi ở',
  ],
  streetNumber: ['số nhà'],
  registeredAddress: [
    'địa chỉ thường trú',
    'hộ khẩu thường trú',
    'nơi thường trú',
    'nơi đăng ký thường trú',
  ],
  city: ['thành phố'],
  // Since 1 July 2025 the commune level (xã, phường, đặc khu) is the only one below the
  // province; quận and huyện stay for addresses written before.
  area: ['phường', 'đặc khu', 'quận', 'huyện'],
  region: ['tỉnh', 'bang', 'tỉnh/thành phố', 'tỉnh / thành phố', 'tỉnh thành phố'],
  postalCode: ['mã bưu điện', 'mã bưu chính'],
  country: ['quốc gia'],
  linkedin: ['linkedin', 'hồ sơ linkedin'],
  github: ['github'],
  website: ['trang web', 'website', 'portfolio'],
  currentCompany: ['công ty hiện tại'],
  currentTitle: ['chức danh hiện tại', 'vị trí hiện tại'],
  yearsExperience: ['số năm kinh nghiệm', 'năm kinh nghiệm'],
  school: ['trường', 'trường học', 'đại học'],
  degree: ['bằng cấp', 'học vị'],
  fieldOfStudy: ['chuyên ngành', 'ngành học'],
  authorized: ['được phép làm việc', 'giấy phép lao động'],
  sponsorship: ['bảo lãnh visa', 'bảo lãnh thị thực'],
  atLeast18: ['18 tuổi'],
  relocate: ['chuyển địa điểm', 'chuyển nơi ở'],
  startDate: ['ngày bắt đầu', 'ngày có thể bắt đầu'],
  noticePeriod: ['thời gian báo trước'],
  salary: [
    'mức lương',
    'lương mong muốn',
    'lương',
    'mức lương mong muốn',
    'mức lương kỳ vọng',
    'lương kỳ vọng',
    'mức lương đề xuất',
  ],
  heardAbout: ['biết đến chúng tôi', 'nguồn thông tin tuyển dụng'],
  gender: ['giới tính'],
  ethnicity: ['dân tộc', 'chủng tộc'],
  disability: ['khuyết tật'],
  veteran: ['cựu chiến binh'],
};

const ru: Labels = {
  firstName: ['имя'],
  lastName: ['фамилия'],
  middleName: ['отчество'],
  // ФИО: family name, given name and patronymic, in that order (`orderedName`). A label naming
  // the parts is written in its own order (`nameParts`): "Имя и фамилия" is "Иван Иванов".
  fullName: [
    'фио',
    'ф и о',
    'полное имя',
    'фамилия имя отчество',
    'имя отчество фамилия',
    'имя и фамилия',
    'фамилия и имя',
    'имя фамилия',
    'фамилия имя',
  ],
  preferredName: ['предпочитаемое имя'],
  email: ['электронная почта', 'email', 'e-mail', 'адрес электронной почты', 'эл почта'],
  phone: [
    'телефон',
    'номер телефона',
    'мобильный телефон',
    'контактный телефон',
    'сотовый телефон',
  ],
  // Where the person lives (фактический адрес, адрес проживания); the registration address
  // (прописка) is `registeredAddress`.
  street: [
    'адрес',
    'улица',
    'фактический адрес',
    'адрес проживания',
    'адрес фактического проживания',
  ],
  streetNumber: ['дом', 'номер дома'],
  building: ['корпус', 'строение', 'корпус/строение', 'корпус строение'],
  unit: ['квартира', 'номер квартиры'],
  registeredAddress: [
    'адрес регистрации',
    'адрес по прописке',
    'адрес прописки',
    'адрес постоянной регистрации',
  ],
  city: ['город', 'населённый пункт', 'населенный пункт'],
  area: ['район', 'микрорайон'],
  region: ['регион', 'область', 'край', 'регион/область', 'субъект рф'],
  postalCode: ['почтовый индекс', 'индекс'],
  country: ['страна'],
  linkedin: ['linkedin', 'профиль linkedin'],
  github: ['github'],
  website: ['сайт', 'веб-сайт', 'портфолио'],
  currentCompany: ['текущая компания', 'текущее место работы', 'текущий работодатель'],
  currentTitle: ['текущая должность'],
  yearsExperience: ['лет опыта', 'опыт работы', 'стаж работы'],
  school: ['учебное заведение', 'университет', 'вуз'],
  degree: ['степень', 'квалификация', 'учёная степень'],
  fieldOfStudy: ['специальность', 'направление подготовки'],
  authorized: ['разрешение на работу', 'право на работу'],
  sponsorship: ['визовая поддержка', 'спонсорство визы'],
  atLeast18: ['18 лет', 'совершеннолетний'],
  relocate: ['переезд', 'релокация', 'готовность к переезду'],
  startDate: ['дата начала работы', 'дата выхода', 'когда можете приступить'],
  noticePeriod: ['срок уведомления', 'срок предупреждения'],
  salary: [
    'желаемая зарплата',
    'зарплата',
    'заработная плата',
    'ожидаемая зарплата',
    'зарплатные ожидания',
    'желаемый уровень дохода',
  ],
  heardAbout: ['как вы узнали'],
  gender: ['пол'],
  ethnicity: ['этническая принадлежность', 'раса', 'национальность'],
  disability: ['инвалидность'],
  veteran: ['ветеран'],
};

const ar: Labels = {
  firstName: ['الاسم الأول'],
  lastName: ['اسم العائلة', 'الاسم الأخير', 'الكنية'],
  middleName: ['الاسم الأوسط'],
  fullName: ['الاسم الكامل', 'الاسم'],
  preferredName: ['الاسم المفضل'],
  email: ['البريد الإلكتروني', 'الإيميل'],
  phone: [
    'رقم الهاتف',
    'الهاتف',
    'رقم هاتف',
    'هاتف',
    'رقم الجوال',
    'الجوال',
    'رقم المحمول',
    'المحمول',
    'رقم الموبايل',
    'الموبايل',
  ],
  street: ['العنوان', 'الشارع'],
  city: ['المدينة'],
  area: ['الحي', 'الحي السكني'],
  region: ['المنطقة', 'الولاية', 'المحافظة'],
  postalCode: ['الرمز البريدي'],
  country: ['الدولة', 'البلد'],
  linkedin: ['لينكد إن', 'linkedin'],
  github: ['github'],
  website: ['الموقع الإلكتروني', 'الموقع'],
  currentCompany: ['الشركة الحالية', 'جهة العمل الحالية'],
  currentTitle: ['المسمى الوظيفي الحالي'],
  yearsExperience: ['سنوات الخبرة'],
  school: ['الجامعة', 'المدرسة', 'المؤسسة التعليمية'],
  degree: ['الدرجة العلمية', 'المؤهل'],
  fieldOfStudy: ['التخصص', 'مجال الدراسة'],
  authorized: ['تصريح العمل', 'مصرح لك بالعمل', 'إذن العمل'],
  sponsorship: ['رعاية التأشيرة', 'كفالة'],
  atLeast18: ['18 عاما', '18 سنة'],
  relocate: ['الانتقال'],
  startDate: ['تاريخ البدء', 'تاريخ بدء العمل'],
  noticePeriod: ['فترة الإشعار', 'مدة الإشعار'],
  salary: ['الراتب المتوقع', 'الراتب'],
  heardAbout: ['كيف عرفت', 'كيف سمعت عنا'],
  gender: ['الجنس', 'النوع'],
  ethnicity: ['الأصل العرقي', 'العرق'],
  disability: ['الإعاقة'],
  veteran: ['محارب قديم', 'المحاربين القدامى'],
};

/** Egyptian forms use mostly the same words, with a few of their own. */
const arz: Labels = {
  ...ar,
  email: [...ar.email, 'الميل'],
  phone: ['رقم الموبايل', ...ar.phone.filter((one) => one !== 'رقم الموبايل'), 'رقم التليفون'],
  salary: ['المرتب المتوقع', ...ar.salary, 'المرتب'],
  relocate: [...ar.relocate, 'النقل'],
};

const ur: Labels = {
  firstName: ['پہلا نام'],
  lastName: ['آخری نام', 'خاندانی نام'],
  middleName: ['درمیانی نام'],
  fullName: ['پورا نام', 'نام'],
  preferredName: ['پسندیدہ نام'],
  email: ['ای میل', 'ای میل ایڈریس'],
  phone: ['فون نمبر', 'فون', 'موبائل نمبر'],
  street: ['پتہ', 'گلی', 'موجودہ پتہ', 'رہائشی پتہ', 'ڈاک کا پتہ'],
  // The permanent address, on the CNIC.
  registeredAddress: ['مستقل پتہ', 'شناختی کارڈ کے مطابق پتہ'],
  city: ['شہر'],
  area: ['محلہ', 'علاقہ', 'ضلع', 'تحصیل'],
  region: ['صوبہ', 'ریاست'],
  postalCode: ['پوسٹل کوڈ', 'زپ کوڈ', 'پن کوڈ', 'پنکوڈ'],
  country: ['ملک'],
  linkedin: ['لنکڈ ان', 'linkedin'],
  github: ['github'],
  website: ['ویب سائٹ', 'پورٹ فولیو'],
  currentCompany: ['موجودہ کمپنی', 'موجودہ آجر'],
  currentTitle: ['موجودہ عہدہ'],
  yearsExperience: ['تجربے کے سال', 'سالوں کا تجربہ'],
  school: ['یونیورسٹی', 'اسکول', 'تعلیمی ادارہ'],
  degree: ['ڈگری'],
  fieldOfStudy: ['مضمون', 'شعبہ تعلیم'],
  authorized: ['کام کرنے کی اجازت', 'ورک پرمٹ'],
  sponsorship: ['ویزا اسپانسرشپ', 'اسپانسرشپ'],
  atLeast18: ['18 سال'],
  relocate: ['نقل مکانی', 'منتقل'],
  startDate: ['شروع کرنے کی تاریخ', 'آغاز کی تاریخ'],
  noticePeriod: ['نوٹس کی مدت', 'نوٹس پیریڈ'],
  salary: ['متوقع تنخواہ', 'تنخواہ', 'موجودہ سی ٹی سی', 'متوقع سی ٹی سی', 'سی ٹی سی'],
  heardAbout: ['آپ نے ہمارے بارے میں کیسے سنا', 'کیسے پتہ چلا'],
  gender: ['جنس'],
  ethnicity: ['نسل', 'نسلی پس منظر'],
  disability: ['معذوری'],
  veteran: ['سابق فوجی'],
};

const hi: Labels = {
  firstName: ['पहला नाम'],
  lastName: ['अंतिम नाम', 'कुलनाम', 'सरनेम'],
  middleName: ['मध्य नाम'],
  fullName: ['पूरा नाम', 'नाम'],
  preferredName: ['पसंदीदा नाम'],
  email: ['ईमेल', 'ईमेल पता', 'ई-मेल'],
  phone: ['फ़ोन नंबर', 'फोन नंबर', 'फ़ोन', 'फोन', 'मोबाइल नंबर'],
  street: ['पता', 'सड़क'],
  city: ['शहर'],
  area: ['मोहल्ला', 'इलाका', 'तहसील'],
  region: ['राज्य', 'प्रांत'],
  postalCode: ['पिन कोड', 'पोस्टल कोड', 'पिनकोड'],
  country: ['देश'],
  linkedin: ['लिंक्डइन', 'linkedin'],
  github: ['github'],
  website: ['वेबसाइट', 'पोर्टफोलियो'],
  currentCompany: ['वर्तमान कंपनी', 'वर्तमान नियोक्ता'],
  currentTitle: ['वर्तमान पद'],
  yearsExperience: ['अनुभव के वर्ष', 'वर्षों का अनुभव'],
  school: ['विश्वविद्यालय', 'स्कूल', 'शिक्षण संस्थान', 'कॉलेज'],
  degree: ['डिग्री', 'उपाधि'],
  fieldOfStudy: ['अध्ययन का क्षेत्र', 'विषय'],
  authorized: ['काम करने की अनुमति', 'वर्क परमिट'],
  sponsorship: ['वीज़ा प्रायोजन', 'प्रायोजन'],
  atLeast18: ['18 वर्ष'],
  relocate: ['स्थानांतरण', 'स्थानांतरित'],
  startDate: ['शुरू करने की तारीख', 'आरंभ तिथि', 'ज्वाइनिंग की तारीख'],
  noticePeriod: ['नोटिस अवधि', 'नोटिस पीरियड', 'सूचना अवधि'],
  salary: ['अपेक्षित वेतन', 'वेतन', 'वर्तमान सीटीसी', 'अपेक्षित सीटीसी', 'सीटीसी'],
  heardAbout: ['आपको हमारे बारे में कैसे पता चला'],
  gender: ['लिंग'],
  ethnicity: ['जातीयता', 'नस्ल'],
  disability: ['विकलांगता', 'दिव्यांगता'],
  veteran: ['पूर्व सैनिक'],
};

const mr: Labels = {
  firstName: ['पहिले नाव'],
  lastName: ['आडनाव'],
  middleName: ['मधले नाव'],
  fullName: ['पूर्ण नाव', 'संपूर्ण नाव', 'नाव'],
  preferredName: ['पसंतीचे नाव'],
  email: ['ईमेल', 'ईमेल पत्ता', 'ई-मेल'],
  phone: ['फोन नंबर', 'फोन', 'मोबाईल नंबर', 'दूरध्वनी'],
  street: ['पत्ता', 'रस्ता'],
  city: ['शहर'],
  area: ['मोहल्ला', 'परिसर', 'तालुका'],
  region: ['राज्य'],
  postalCode: ['पिन कोड', 'पिनकोड', 'पोस्टल कोड'],
  country: ['देश'],
  linkedin: ['लिंक्डइन', 'linkedin'],
  github: ['github'],
  website: ['वेबसाइट', 'संकेतस्थळ'],
  currentCompany: ['सध्याची कंपनी', 'सध्याचा नियोक्ता'],
  currentTitle: ['सध्याचे पद'],
  yearsExperience: ['अनुभवाची वर्षे', 'वर्षांचा अनुभव'],
  school: ['विद्यापीठ', 'शाळा', 'महाविद्यालय', 'शैक्षणिक संस्था'],
  degree: ['पदवी'],
  fieldOfStudy: ['अभ्यासाचे क्षेत्र', 'विषय'],
  authorized: ['काम करण्याची परवानगी', 'वर्क परमिट'],
  sponsorship: ['व्हिसा प्रायोजकत्व', 'प्रायोजकत्व'],
  atLeast18: ['18 वर्षे'],
  relocate: ['स्थलांतर', 'स्थलांतरित'],
  startDate: ['सुरू करण्याची तारीख', 'रुजू होण्याची तारीख'],
  noticePeriod: ['नोटीस कालावधी', 'नोटिस कालावधी', 'नोटीस पीरियड'],
  salary: ['अपेक्षित पगार', 'पगार', 'वेतन', 'सध्याचा सीटीसी', 'अपेक्षित सीटीसी', 'सीटीसी'],
  heardAbout: ['आमच्याबद्दल कसे कळले'],
  gender: ['लिंग'],
  ethnicity: ['वंश', 'जात'],
  disability: ['अपंगत्व', 'दिव्यांगत्व'],
  veteran: ['माजी सैनिक'],
};

const bn: Labels = {
  firstName: ['প্রথম নাম'],
  lastName: ['শেষ নাম', 'পদবি'],
  middleName: ['মধ্য নাম', 'মাঝের নাম'],
  fullName: ['পুরো নাম', 'সম্পূর্ণ নাম', 'নাম'],
  preferredName: ['পছন্দের নাম', 'ডাকনাম'],
  email: ['ইমেল', 'ইমেইল', 'ইমেল ঠিকানা'],
  phone: ['ফোন নম্বর', 'ফোন', 'মোবাইল নম্বর'],
  street: ['ঠিকানা', 'রাস্তা', 'বর্তমান ঠিকানা', 'যোগাযোগের ঠিকানা'],
  // Bangladesh's permanent address, on the NID.
  registeredAddress: ['স্থায়ী ঠিকানা'],
  city: ['শহর'],
  area: ['এলাকা', 'মহল্লা', 'থানা'],
  // জেলা (district), as "District" in English.
  region: ['রাজ্য', 'বিভাগ', 'প্রদেশ', 'জেলা'],
  postalCode: ['পোস্টাল কোড', 'পিন কোড', 'ডাক কোড', 'পিনকোড', 'পোস্ট কোড', 'পোস্টকোড'],
  country: ['দেশ'],
  linkedin: ['লিংকডইন', 'linkedin'],
  github: ['github'],
  website: ['ওয়েবসাইট', 'পোর্টফোলিও'],
  currentCompany: ['বর্তমান কোম্পানি', 'বর্তমান নিয়োগকর্তা'],
  currentTitle: ['বর্তমান পদ'],
  yearsExperience: ['অভিজ্ঞতার বছর', 'বছরের অভিজ্ঞতা'],
  school: ['বিশ্ববিদ্যালয়', 'স্কুল', 'শিক্ষা প্রতিষ্ঠান', 'কলেজ'],
  degree: ['ডিগ্রি'],
  fieldOfStudy: ['অধ্যয়নের ক্ষেত্র', 'বিষয়'],
  authorized: ['কাজ করার অনুমতি', 'ওয়ার্ক পারমিট'],
  sponsorship: ['ভিসা স্পনসরশিপ', 'স্পনসরশিপ'],
  atLeast18: ['18 বছর'],
  relocate: ['স্থানান্তর', 'স্থানান্তরিত'],
  startDate: ['শুরুর তারিখ', 'যোগদানের তারিখ'],
  noticePeriod: ['নোটিশ পিরিয়ড', 'নোটিশের সময়কাল'],
  salary: ['প্রত্যাশিত বেতন', 'বেতন', 'বর্তমান সিটিসি', 'প্রত্যাশিত সিটিসি', 'সিটিসি'],
  heardAbout: ['আমাদের সম্পর্কে কীভাবে জানলেন'],
  gender: ['লিঙ্গ'],
  ethnicity: ['জাতিগত পরিচয়', 'জাতি'],
  disability: ['প্রতিবন্ধিতা'],
  veteran: ['প্রাক্তন সৈনিক'],
};

const te: Labels = {
  firstName: ['మొదటి పేరు'],
  lastName: ['ఇంటి పేరు', 'చివరి పేరు'],
  middleName: ['మధ్య పేరు'],
  fullName: ['పూర్తి పేరు', 'పేరు'],
  preferredName: ['ఇష్టమైన పేరు'],
  email: ['ఇమెయిల్', 'ఈమెయిల్', 'ఇమెయిల్ చిరునామా'],
  phone: ['ఫోన్ నంబర్', 'ఫోన్', 'మొబైల్ నంబర్'],
  street: ['చిరునామా', 'వీధి'],
  city: ['నగరం'],
  area: ['ప్రాంతం', 'మండలం', 'కాలనీ'],
  region: ['రాష్ట్రం'],
  postalCode: ['పిన్ కోడ్', 'పోస్టల్ కోడ్', 'పిన్కోడ్'],
  country: ['దేశం'],
  linkedin: ['లింక్డ్ఇన్', 'linkedin'],
  github: ['github'],
  website: ['వెబ్‌సైట్', 'పోర్ట్‌ఫోలియో'],
  currentCompany: ['ప్రస్తుత కంపెనీ', 'ప్రస్తుత యజమాని'],
  currentTitle: ['ప్రస్తుత హోదా'],
  yearsExperience: ['అనుభవ సంవత్సరాలు', 'సంవత్సరాల అనుభవం'],
  school: ['విశ్వవిద్యాలయం', 'పాఠశాల', 'కళాశాల', 'విద్యా సంస్థ'],
  degree: ['డిగ్రీ'],
  fieldOfStudy: ['అధ్యయన రంగం', 'సబ్జెక్టు'],
  authorized: ['పని చేయడానికి అనుమతి', 'వర్క్ పర్మిట్'],
  sponsorship: ['వీసా స్పాన్సర్‌షిప్', 'స్పాన్సర్‌షిప్'],
  atLeast18: ['18 సంవత్సరాలు'],
  relocate: ['మకాం మార్చడం', 'బదిలీ'],
  startDate: ['ప్రారంభ తేదీ', 'చేరే తేదీ'],
  noticePeriod: ['నోటీసు వ్యవధి', 'నోటీస్ పీరియడ్'],
  salary: ['ఆశించిన జీతం', 'జీతం', 'ప్రస్తుత సీటీసీ', 'ఆశించిన సీటీసీ', 'సీటీసీ'],
  heardAbout: ['మా గురించి ఎలా తెలిసింది'],
  gender: ['లింగం'],
  ethnicity: ['జాతి', 'జాతి నేపథ్యం'],
  disability: ['వైకల్యం'],
  veteran: ['మాజీ సైనికుడు'],
};

const ja: Labels = {
  firstName: ['名', 'ファーストネーム'],
  lastName: ['姓', '苗字', '名字'],
  middleName: ['ミドルネーム'],
  fullName: ['氏名', 'フルネーム', '名前', 'お名前'],
  firstNameReading: [
    'メイ',
    '名（フリガナ）',
    '名（ふりがな）',
    '名（カナ）',
    'フリガナ（メイ）',
    'メイ（カナ）',
  ],
  lastNameReading: [
    'セイ',
    '姓（フリガナ）',
    '姓（ふりがな）',
    '姓（カナ）',
    'フリガナ（セイ）',
    'セイ（カナ）',
  ],
  fullNameReading: ['フリガナ', 'ふりがな', '氏名（フリガナ）', '氏名（ふりがな）', '氏名（カナ）'],
  preferredName: ['呼び名', '通称'],
  email: ['メールアドレス', 'メール', 'eメール', '電子メール'],
  phone: ['電話番号', '電話', '携帯電話', '携帯番号'],
  // 番地 alone is the block and lot number; a street field in Japanese holds it too.
  street: ['住所', '町名・番地', '町名番地', '丁目'],
  streetNumber: ['番地'],
  unit: ['建物名', '部屋番号', '建物名・部屋番号', 'マンション名', '住所2'],
  city: ['市区町村', '市'],
  area: ['町名', '地区', '町域'],
  region: ['都道府県', '州'],
  postalCode: ['郵便番号'],
  country: ['国', '国名'],
  linkedin: ['linkedin'],
  github: ['github'],
  website: ['ウェブサイト', 'ホームページ', 'ポートフォリオ'],
  currentCompany: ['現在の会社', '現在の勤務先'],
  currentTitle: ['現在の役職', '現在の職種'],
  yearsExperience: ['経験年数', '実務経験年数'],
  school: ['学校名', '大学名', '大学', '学校'],
  degree: ['学位'],
  fieldOfStudy: ['専攻', '学部'],
  authorized: ['就労資格', '就労許可'],
  sponsorship: ['ビザスポンサー', 'ビザのスポンサー', '就労ビザ支援'],
  atLeast18: ['18歳以上', '18歳'],
  relocate: ['転居', '引っ越し', '移住'],
  startDate: ['入社可能日', '勤務開始日', '開始日'],
  noticePeriod: ['退職予告期間', '予告期間'],
  salary: ['希望年収', '給与', '希望給与', '年収'],
  heardAbout: ['知ったきっかけ', '何で知りました', 'どこで知りました'],
  gender: ['性別'],
  ethnicity: ['人種', '民族'],
  disability: ['障害', '障がい'],
  veteran: ['退役軍人'],
};

const zh: Labels = {
  firstName: ['名', '名字'],
  lastName: ['姓', '姓氏'],
  middleName: ['中间名'],
  // The name in Latin letters (姓名拼音, 英文名) fills only from a name written so in Your details
  // (`asksLatinName`).
  fullName: ['姓名', '全名', '英文名', '英文姓名', '姓名拼音', '拼音姓名'],
  preferredName: ['常用名', '昵称'],
  email: ['电子邮件', '电子邮箱', '邮箱', '邮件地址'],
  phone: ['电话号码', '电话', '手机号码', '手机'],
  // Where the person lives now (现居住地址) or takes post (通讯地址).
  street: ['地址', '街道地址', '详细地址', '现居住地址', '现住址', '通讯地址', '联系地址'],
  // The hukou (household registration) address, on the ID card: 户籍地址, 户口所在地.
  registeredAddress: ['户籍地址', '户籍所在地', '户口所在地', '户口地址'],
  city: ['城市'],
  area: ['街道', '社区', '地区'],
  region: ['省份', '省', '州'],
  postalCode: ['邮政编码', '邮编'],
  country: ['国家'],
  linkedin: ['领英', 'linkedin'],
  github: ['github'],
  website: ['个人网站', '网站', '作品集'],
  currentCompany: ['当前公司', '目前公司', '现任雇主'],
  currentTitle: ['当前职位', '目前职位'],
  yearsExperience: ['工作年限', '工作经验年限', '经验年限'],
  school: ['学校', '毕业院校', '大学'],
  degree: ['学位'],
  fieldOfStudy: ['专业'],
  authorized: ['工作许可', '合法工作', '工作资格'],
  sponsorship: ['签证担保', '担保'],
  atLeast18: ['年满18', '18岁'],
  relocate: ['搬迁', '异地工作', '调动'],
  startDate: ['入职日期', '到岗时间', '开始日期'],
  noticePeriod: ['离职通知期', '通知期'],
  salary: ['期望薪资', '薪资', '薪水', '期望工资', '薪资要求', '年薪', '月薪'],
  heardAbout: ['如何得知', '从哪里得知', '了解渠道'],
  gender: ['性别'],
  ethnicity: ['种族', '民族'],
  disability: ['残疾'],
  veteran: ['退伍军人'],
};

/**
 * Dutch, read on Belgian forms (Flanders and Brussels) only: the app isn't translated into it.
 * "Naam" alone beside "Voornaam" is the family name (`bareNameKey`); "Bus" is the box number
 * after the house number (bpost: "Volklorenlaan 81 bus 15"), read only as the whole label.
 */
const nl: Labels = {
  firstName: ['voornaam', 'voornamen'],
  lastName: ['achternaam', 'familienaam'],
  middleName: ['tweede voornaam', 'tussenvoegsel'],
  fullName: ['volledige naam', 'naam', 'voor- en achternaam', 'voornaam en naam'],
  preferredName: ['roepnaam'],
  email: ['e-mail', 'e-mailadres', 'emailadres', 'email', 'e-mail adres'],
  phone: [
    'telefoon',
    'telefoonnummer',
    'gsm',
    'gsm-nummer',
    'gsm nummer',
    'mobiel',
    'mobiel nummer',
    'mobiele telefoon',
    'mobiel telefoonnummer',
  ],
  street: [
    'straat',
    'straatnaam',
    'adres',
    'straat en huisnummer',
    'straat en nummer',
    'straat + nr',
    'straat + huisnummer',
    'straat en nr',
  ],
  streetNumber: ['huisnummer', 'huisnr'],
  unit: ['busnummer', 'bus nr', 'bus nummer'],
  city: ['woonplaats', 'plaats', 'gemeente', 'stad'],
  area: ['deelgemeente', 'wijk'],
  region: ['provincie', 'regio'],
  postalCode: ['postcode'],
  country: ['land'],
  linkedin: ['linkedin', 'linkedin-profiel', 'linkedin profiel'],
  github: ['github'],
  website: ['website', 'webpagina', 'portfolio'],
  currentCompany: ['huidige werkgever', 'huidig bedrijf'],
  currentTitle: ['huidige functie', 'huidige functietitel'],
  yearsExperience: ['jaren ervaring', 'jaren werkervaring', 'aantal jaren ervaring'],
  school: ['onderwijsinstelling', 'school', 'universiteit', 'hogeschool'],
  degree: ['diploma', 'behaalde diploma'],
  fieldOfStudy: ['studierichting', 'studiegebied'],
  authorized: ['gerechtigd om te werken', 'toestemming om te werken', 'mag je werken'],
  sponsorship: ['visumsponsoring', 'sponsoring'],
  atLeast18: ['18 jaar', 'meerderjarig'],
  relocate: ['verhuizen', 'verhuisbereidheid', 'bereid om te verhuizen'],
  startDate: ['startdatum', 'begindatum', 'beschikbaar vanaf', 'beschikbaarheid'],
  noticePeriod: ['opzegtermijn', 'opzeggingstermijn', 'opzegperiode'],
  salary: [
    'salarisverwachting',
    'salarisverwachtingen',
    'salaris',
    'gewenst salaris',
    'loonverwachting',
    'loonverwachtingen',
    'gewenst loon',
    'loon',
  ],
  heardAbout: [
    'hoe heb je ons gevonden',
    'hoe heeft u ons gevonden',
    'hoe ben je bij ons terechtgekomen',
    'hoe heb je over deze vacature gehoord',
  ],
  gender: ['geslacht'],
  ethnicity: ['etnische afkomst', 'etniciteit'],
  disability: ['handicap', 'arbeidshandicap', 'beperking'],
  veteran: ['veteraan', 'veteranenstatus'],
};

/**
 * Words the two Portuguese read differently: "apelido" is the family name in Portugal and a
 * nickname in Brazil; "distrito" is Portugal's region and a Brazilian district. With the job's
 * country unknown, a label holding one is asked (`labelLanguage`), never filled.
 */
export const PORTUGUESE_FALSE_FRIENDS = ['apelido', 'apelidos', 'distrito', 'distritos'] as const;

export const FIELD_LABELS: Record<FormLanguage, Labels> = {
  en,
  es,
  fr,
  de,
  'pt-BR': ptBR,
  'pt-PT': ptPT,
  id,
  vi,
  ru,
  ar,
  arz,
  ur,
  hi,
  mr,
  bn,
  te,
  ja,
  'zh-Hans': zh,
  nl,
};

/** The words for yes and no on option lists, the first of each the most common. */
export const YES_NO: Record<FormLanguage, { yes: readonly string[]; no: readonly string[] }> = {
  en: { yes: ['yes'], no: ['no'] },
  es: { yes: ['sí', 'si'], no: ['no'] },
  fr: { yes: ['oui'], no: ['non'] },
  de: { yes: ['ja'], no: ['nein'] },
  'pt-BR': { yes: ['sim'], no: ['não'] },
  'pt-PT': { yes: ['sim'], no: ['não'] },
  id: { yes: ['ya'], no: ['tidak'] },
  vi: { yes: ['có'], no: ['không'] },
  ru: { yes: ['да'], no: ['нет'] },
  ar: { yes: ['نعم'], no: ['لا'] },
  arz: { yes: ['أيوه', 'نعم'], no: ['لأ', 'لا'] },
  ur: { yes: ['ہاں', 'جی ہاں'], no: ['نہیں'] },
  hi: { yes: ['हाँ', 'हां'], no: ['नहीं'] },
  mr: { yes: ['होय'], no: ['नाही'] },
  bn: { yes: ['হ্যাঁ'], no: ['না'] },
  te: { yes: ['అవును'], no: ['కాదు', 'లేదు'] },
  ja: { yes: ['はい'], no: ['いいえ'] },
  'zh-Hans': { yes: ['是'], no: ['否'] },
  nl: { yes: ['ja'], no: ['nee'] },
};

export { asciiDigits };

/**
 * Arabic letters written several ways, as one: alef with hamza or madda and alef wasla as alef,
 * taa marbuta as haa, alef maqsura and Persian yeh as yaa, Persian kaf as kaf, hamza on waw or
 * yaa as the bare letter, and no tatweel. Egyptian forms write الإسم and الاسم, الحالة and
 * الحاله, القومي and القومى for the same label. The form's label and the labels it is compared
 * with are both folded.
 */
export function foldArabic(text: string): string {
  if (!/[؀-ۿ]/u.test(text)) return text;
  return text
    .replace(/[أإآٱ]/gu, 'ا')
    .replace(/ة/gu, 'ه')
    .replace(/[ىی]/gu, 'ي')
    .replace(/ک/gu, 'ك')
    .replace(/ؤ/gu, 'و')
    .replace(/ئ/gu, 'ي')
    .replace(/ـ/gu, '');
}

/**
 * A pattern matched against normalized labels, its Arabic-script letters folded as
 * `normalizeLabel` folds the label (آپ کا is read اپ كا, سی وی سي وي). Every pattern with
 * Arabic-script letters that reads `normalizeLabel` output must go through this.
 */
export function foldedPattern(pattern: RegExp): RegExp {
  return new RegExp(foldArabic(pattern.source), pattern.flags);
}

/**
 * A label as it is compared: one form of each letter, lower case, digits in 0 to 9, without
 * Arabic vowel marks, joiners, stars and "(required)"; Arabic letters folded (`foldArabic`).
 */
export function normalizeLabel(label: string): string {
  return foldArabic(asciiDigits(label.normalize('NFKC').toLowerCase().replace(/[’`´]/g, "'")))
    .replace(/[ً-ٰٟ‌‍]/g, '')
    .replace(/\((?:optional|required)\)|\*/g, ' ')
    .replace(/[^\p{L}\p{M}\p{N}'/-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Scripts written without spaces between words, where a label is found anywhere in the text. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const WORD = '\\p{L}\\p{M}\\p{N}';

/**
 * A synonym as a whole-word pattern, made once: labels are compared on every field. Page texts
 * (choices, values) come here too, so the cache is emptied when it reaches `WHOLE_WORDS_CAP`.
 */
const wholeWords = new Map<string, RegExp>();
export const WHOLE_WORDS_CAP = 2_000;

/** How many patterns are cached, for tests. */
export const wholeWordsCached = () => wholeWords.size;

/** Whether a normalized label holds a normalized synonym. One-letter synonyms must be all of it. */
export function holds(label: string, synonym: string): boolean {
  if (label === synonym) return true;
  // First, as it is the cheapest: a label is compared with thousands of synonyms.
  if (!label.includes(synonym)) return false;
  if ([...synonym].length < 2) return false;
  if (UNSPACED.test(synonym)) return true;
  let pattern = wholeWords.get(synonym);
  if (!pattern) {
    const escaped = synonym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    pattern = new RegExp(`(?<![${WORD}])${escaped}(?![${WORD}])`, 'u');
    if (wholeWords.size >= WHOLE_WORDS_CAP) wholeWords.clear();
    wholeWords.set(synonym, pattern);
  }
  return pattern.test(label);
}

const normalized = Object.fromEntries(
  Object.entries(FIELD_LABELS).map(([language, labels]) => [
    language,
    Object.entries(labels).map(([key, synonyms]) => ({
      key: key as FieldKey,
      synonyms: synonyms.map(normalizeLabel),
    })),
  ]),
) as Record<FormLanguage, { key: FieldKey; synonyms: string[] }[]>;

/**
 * Labels that ask for a field only when they are the whole label: Brazilian forms ask for the
 * house number as just "Número", while "Número de telefone" or "Número do documento" ask for
 * something else; Indonesian forms ask for the name as just "Nama".
 */
const WHOLE_LABELS: Partial<Record<FormLanguage, Partial<Record<FieldKey, readonly string[]>>>> = {
  // "Número" alone beside "Calle" is the house number, but beside "Tipo de documento" it is the
  // document's (`bareNumberKey` in `resolve.ts`). "Población" is the town on Spain's forms.
  es: {
    streetNumber: ['número', 'numero', 'nº', 'n.º', 'n°', 'nro', 'núm', 'num'],
    unit: ['interior'],
    city: ['población', 'poblacion'],
    postalCode: ['cp', 'c.p.'],
    email: ['mail'],
    // Whole only: "Acepto que me contacten por WhatsApp" asks for consent.
    phone: ['whatsapp', 'número de whatsapp', 'numero de whatsapp'],
  },
  'pt-BR': { streetNumber: ['número', 'numero'] },
  // "Nº" or "N.º" alone beside "Morada" is the door number; "no" is also a word ("in the").
  'pt-PT': { streetNumber: ['nº', 'n.º', 'n°', 'número', 'numero'] },
  // "Nr." alone beside "Straße" is the house number; "Telefonnr." asks something else.
  de: { streetNumber: ['nr'] },
  // "N°", "No" or "Numéro" alone beside "Rue" is the house number; "Boîte" (bte) alone is a
  // Belgian box number (bpost), while "Boîte postale" is a PO box.
  // "Tél." and "Mail" alone: "tel" is also "such", and "mail" the message. "Voie" is the street, and
  // "voie professionnelle" isn't.
  fr: {
    streetNumber: ['n°', 'no', 'nº', 'numéro', 'numero'],
    unit: ['boîte', 'bte', 'appartement', 'appt', 'appartement / étage'],
    street: ['voie', 'libellé de la voie'],
    phone: ['tél', 'tel', 'n° tél', 'n° tel'],
    email: ['mail', 'votre mail', 'mél', 'mel'],
    postalCode: ['cp'],
    salary: ['prétentions', 'pretentions'],
  },
  // "Nr." or "Nummer" alone beside "Straat" is the house number; "Bus" alone is the box number.
  nl: { streetNumber: ['nr', 'nummer', 'huisnr'], unit: ['bus'] },
  // "Nama perusahaan", "Nama atasan" and "Nama sekolah" are the names of something else.
  id: { fullName: ['nama'] },
  // "M.I." and "MI": the middle initial, only as the whole label.
  en: { middleName: ['m i', 'mi'] },
  // "Tên công ty" is something else, and "Tên đệm" the middle name; "Xã" alone is the commune,
  // while "Mạng xã hội" is social media and "Bảo hiểm xã hội" social insurance.
  vi: { firstName: ['tên'], area: ['xã'] },
};
const whole = Object.fromEntries(
  Object.entries(WHOLE_LABELS).map(([language, labels]) => [
    language,
    new Map(
      Object.entries(labels).flatMap(([key, synonyms]) =>
        synonyms.map((synonym) => [normalizeLabel(synonym), key as FieldKey] as const),
      ),
    ),
  ]),
) as Partial<Record<FormLanguage, Map<string, FieldKey>>>;

/** The best field for a normalized label, in the page's language first, then in English. */
function bestKey(text: string, language: FormLanguage): FieldKey | null {
  for (const code of language === 'en' ? (['en'] as const) : [language, 'en' as const]) {
    const exact = whole[code]?.get(text);
    if (exact) return exact;
    let best: { key: FieldKey; length: number; exact: boolean } | null = null;
    for (const { key, synonyms } of normalized[code]) {
      for (const synonym of synonyms) {
        if (!holds(text, synonym)) continue;
        const exact = text === synonym;
        const length = [...synonym].length;
        if (!best || (exact && !best.exact) || (exact === best.exact && length > best.length)) {
          best = { key, length, exact };
        }
      }
    }
    if (best) return best.key;
  }
  return null;
}

const KANA = '\\p{Script=Hiragana}\\p{Script=Katakana}ー';
/**
 * Words that make a field ask for how something is written in kana, each only as a word of its
 * own: not next to other kana (カナダ, Canada, is no marker), and かな not after a kanji either
 * (確かな is a word, 氏名カナ asks for the reading).
 */
const KANA_MARKERS = new RegExp(
  [
    `(?<![${KANA}])(?:フリガナ|ふりがな|カタカナ|ひらがな|カナ)(?![${KANA}])`,
    `(?<![${KANA}\\p{Script=Han}])かな(?![${KANA}\\p{Script=Han}])`,
    '\\b(?:furigana|katakana|hiragana|kana)\\b',
  ].join('|'),
  'gu',
);
/** A weaker marker: "Name reading" asks for the reading, "Reading" alone may ask anything. */
const READING_MARKER = /\breading\b/gu;

/** The reading that goes with each part of a name. */
const READING_OF: Partial<Record<FieldKey, FieldKey>> = {
  firstName: 'firstNameReading',
  firstNameReading: 'firstNameReading',
  lastName: 'lastNameReading',
  lastNameReading: 'lastNameReading',
  fullName: 'fullNameReading',
  fullNameReading: 'fullNameReading',
};

const holdsMarker = (text: string, marker: RegExp) => new RegExp(marker.source, 'u').test(text);

/** The label without its markers, and the field the rest asks for (null when nothing is left). */
function withoutMarker(text: string, marker: RegExp, language: FormLanguage) {
  const rest = text.replace(marker, ' ').replace(/\s+/g, ' ').trim();
  return { rest, key: rest ? bestKey(rest, language) : null };
}

/**
 * Words for the house number, in the street labels that ask for the street and number together
 * ("Calle y número", "Straße und Hausnummer"). Each language's `streetNumber` labels count too.
 */
const NUMBER_WORDS: Partial<Record<FormLanguage, readonly string[]>> = {
  en: ['number', 'house number'],
  // "Calle y altura" (Argentina), "Calle y Nro." and "Calle y N.º" ("n o") too.
  es: ['número', 'numero', 'altura', 'nro', 'núm', 'num', 'nº', 'n.º'],
  // "N°" reads as "n" once its sign is gone.
  fr: ['numéro', 'numero', 'no', 'n'],
  de: ['hausnummer', 'nummer', 'nr'],
  'pt-BR': ['número', 'numero'],
  'pt-PT': ['número', 'numero', 'número da porta'],
  id: ['nomor', 'nomor rumah'],
  vi: ['số nhà', 'số'],
  ru: ['дом', 'номер дома'],
  nl: ['huisnummer', 'nummer', 'nr'],
};
/**
 * Street labels that hold the house number without naming it: a Japanese 住所 line is written
 * with its 番地 (千代田1-1).
 */
const STREET_HOLDS_NUMBER: Partial<Record<FormLanguage, readonly string[]>> = { ja: ['住所'] };
const numberWords = (language: FormLanguage) =>
  [
    ...new Set(
      [language, 'en' as const].flatMap((code) => [
        ...(NUMBER_WORDS[code] ?? []),
        ...(FIELD_LABELS[code].streetNumber ?? []),
      ]),
    ),
  ]
    .map(normalizeLabel)
    .filter(Boolean)
    .sort((a, b) => [...b].length - [...a].length);

/** The label without its words for the house number. */
function withoutNumber(text: string, language: FormLanguage): string {
  let rest = text;
  for (const word of numberWords(language)) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    rest = rest.replace(new RegExp(`(?<![${WORD}])${escaped}(?![${WORD}])`, 'gu'), ' ');
  }
  return rest.replace(/\s+/g, ' ').trim();
}

/**
 * Whether a street field asks for the house number with it ("Logradouro e número", "Số nhà, tên
 * đường"), so the street is filled with its number, in the country's order.
 */
export function asksNumberToo(label: string, language: FormLanguage = 'en'): boolean {
  const text = normalizeLabel(label);
  return (
    labelKey(label, language) === 'street' &&
    (withoutNumber(text, language) !== text ||
      (STREET_HOLDS_NUMBER[language] ?? []).some((word) => holds(text, normalizeLabel(word))))
  );
}

/**
 * Whether a street field names the house number itself ("Logradouro e número", "Straße und
 * Hausnummer"), not only by holding it, as a Japanese 住所 does.
 */
export function namesHouseNumber(label: string, language: FormLanguage = 'en'): boolean {
  const text = normalizeLabel(label);
  return labelKey(label, language) === 'street' && withoutNumber(text, language) !== text;
}

/**
 * Words for a whole address, in every language Alex speaks: a street field with one of them
 * ("Address", "Endereço completo", "Alamat lengkap", "Địa chỉ", 住所) asks for the whole street
 * line, while one without ("Logradouro", "Rua", "Street") asks for the street alone.
 */
const ADDRESS_WORDS = [
  'address',
  'dirección',
  'direccion',
  'domicilio',
  'adresse',
  'adres',
  'anschrift',
  'endereço',
  'endereco',
  'morada',
  'alamat',
  'địa chỉ',
  'адрес',
  'العنوان',
  'عنوان',
  'پتہ',
  'पता',
  'पत्ता',
  'ঠিকানা',
  'చిరునామా',
  '住所',
  '地址',
].map(normalizeLabel);

/** Whether a street field asks for the whole street line, with the number and complement. */
export function asksWholeAddress(label: string): boolean {
  const text = normalizeLabel(label);
  return ADDRESS_WORDS.some((word) => holds(text, word));
}

/**
 * Words that make an address field ask for the address on the ID card or the residence record,
 * whatever words come between: "Alamat lengkap sesuai KTP", "Địa chỉ theo CCCD".
 */
const REGISTERED_WORDS: Partial<Record<FormLanguage, readonly string[]>> = {
  en: [
    'registered',
    'id card',
    'cnic',
    'nid',
    'hukou',
    'household registration',
    'registration address',
    'place of registration',
    'propiska',
  ],
  // The ID card or residence roll by name, and the tax or legal address, which may be another one.
  es: [
    'dni',
    'ine',
    'cédula',
    'cedula',
    'documento de identidad',
    'padrón',
    'padron',
    'empadronamiento',
    'fiscal',
    'legal',
  ],
  id: ['ktp', 'e-ktp', 'kartu identitas', 'identitas', 'kartu tanda penduduk'],
  vi: ['thường trú', 'căn cước', 'cccd', 'cmnd', 'hộ khẩu'],
  ur: ['شناختی کارڈ'],
  bn: ['এনআইডি', 'জাতীয় পরিচয়পত্র'],
  // China's hukou: 户籍 and 户口 (household registration).
  'zh-Hans': ['户籍', '户口'],
  // Russia's registration (регистрация, прописка): "Индекс по прописке", "Город регистрации".
  ru: ['регистрации', 'регистрация', 'по прописке', 'прописки', 'прописка'],
};
/**
 * "Permanent": the address on the ID card only where the job country's forms ask for one
 * (`address.registered`: India, Pakistan, Bangladesh). Elsewhere, as on US campus forms, the
 * permanent address is the home one.
 */
const PERMANENT_WORDS: Partial<Record<FormLanguage, readonly string[]>> = {
  en: ['permanent'],
  ur: ['مستقل'],
  bn: ['স্থায়ী'],
};
/**
 * Other words for the registration address, only where the job country's forms ask for one
 * (`address.registered`): "City of registration", "Street (registration)", "Address as per
 * passport", "Адрес (как в паспорте)", since a Russian passport holds the registration stamp.
 * Elsewhere a "registration" or a passport may be anything.
 */
const REGISTRATION_WORDS: Partial<Record<FormLanguage, readonly string[]>> = {
  en: ['registration', 'as per passport', 'as in passport', 'as in the passport'],
  ru: ['как в паспорте', 'по паспорту'],
};
const holdsAnyOf = (
  text: string,
  language: FormLanguage,
  table: Partial<Record<FormLanguage, readonly string[]>>,
) =>
  [language, 'en' as const]
    .flatMap((code) => table[code] ?? [])
    .some((word) => holds(text, normalizeLabel(word)));
const asksRegistered = (text: string, language: FormLanguage, permanentToo = true) =>
  holdsAnyOf(text, language, REGISTERED_WORDS) ||
  (permanentToo &&
    (holdsAnyOf(text, language, PERMANENT_WORDS) ||
      holdsAnyOf(text, language, REGISTRATION_WORDS)));

/**
 * Whether a field asks about the address on the ID card or residence record ("Kota sesuai KTP",
 * "Phường/Xã theo CCCD"): its part then comes only from the address marked as registered. With
 * `registers` false (the job country's forms ask for no registered address), "permanent" alone
 * doesn't count.
 */
export function asksRegisteredAddress(
  label: string,
  language: FormLanguage = 'en',
  registers = true,
): boolean {
  return asksRegistered(normalizeLabel(label), language, registers);
}

/** Words that ask for a number: "NID Number", "CNIC No.", "NID #", নম্বর, نمبر. */
const ID_NUMBER =
  /(?<![\p{L}\p{N}])(?:number|no|nr|num|n o|nro|n[úu]mero)(?![\p{L}\p{N}])|#|নম্বর|নং|نمبر|نمبرز/u;

/**
 * Whether a label asks for the address on an ID card ("Address as per NID", "এনআইডি অনুযায়ী
 * ঠিকানা") and no number: the ID check lets it through, though it names the card.
 */
export function asksCardAddress(label: string, language: FormLanguage = 'en'): boolean {
  const text = normalizeLabel(label);
  if (labelKey(label, language) !== 'registeredAddress' || ID_NUMBER.test(text)) return false;
  // In Spanish the ID must qualify the address and be the last thing named: "Documento de identidad
  // y domicilio" and "NIF y domicilio fiscal" ask for the ID too.
  return language !== 'es' || SPANISH_CARD_ADDRESS.test(text) || asksRegistered(text, 'en');
}
/** "Domicilio según DNI", "Domicilio que figura en el INE", "Dirección de la cédula", and no more. */
const SPANISH_CARD_ADDRESS =
  /^(?:(?:tu|su|mi) )?(?:direcci[óo]n|domicilio|calle)(?: (?:complet[oa]|actual|particular))? (?:seg[úu]n|que (?:figura|aparece|consta) en|como (?:figura|aparece|consta) en|registrad[oa] en|conforme a|del?|en) ?(?:el |la |su |tu |mi )?(?:dni|ine|c[ée]dula(?: de (?:identidad|ciudadan[íi]a))?|documento(?: nacional)? de identidad)(?: vigente)?$/u;

/**
 * Words that ask for a name in Latin letters: pinyin (姓名拼音), an English name (英文名,
 * "English name"), or a name in Latin letters on a Russian form ("ФИО латиницей").
 */
const LATIN_NAME_WORDS = [
  '拼音',
  '英文',
  'pinyin',
  'english name',
  'name in english',
  'латиницей',
  'на латинице',
  'латинскими буквами',
].map(normalizeLabel);

/** Whether a name field asks for the name in Latin letters (姓名拼音, 英文名, "English name"). */
export function asksLatinName(label: string): boolean {
  const text = normalizeLabel(label);
  return LATIN_NAME_WORDS.some((word) => holds(text, word));
}

/** A part of a person's name, as a label names it. */
export type NamePart = 'given' | 'family' | 'middle';
const PART_KEY = { given: 'firstName', family: 'lastName', middle: 'middleName' } as const;
const NAME_PARTS = Object.keys(PART_KEY) as NamePart[];
const PART_KEYS: ReadonlySet<FieldKey> = new Set([...Object.values(PART_KEY), 'fullName']);
/**
 * English words for a part listed under one "name": "First, middle and last name", "First and
 * middle name". Only in a label that holds "name" too.
 */
const BARE_PART_WORDS: Record<NamePart, readonly string[]> = {
  given: ['first', 'given'],
  family: ['last', 'family'],
  middle: ['middle'],
};

/**
 * Words for the whole name, in every language Alex speaks ("Full name", "Nombre completo",
 * "Полное имя", ФИО): a label with one asks for the whole name in the usual order, even when it
 * mentions the middle name ("Full name (including middle name)"). Only a label that lists the
 * parts themselves ("Surname, Name, Patronymic") is written in its own order.
 */
const WHOLE_NAME_WORDS = [
  'full name',
  'full legal name',
  'legal name',
  'complete name',
  'nombre completo',
  'nom complet',
  'vollständiger name',
  'nome completo',
  'nama lengkap',
  'tên đầy đủ',
  'họ và tên đầy đủ',
  'полное имя',
  'фио',
  'ф и о',
  'الاسم الكامل',
  'پورا نام',
  'पूरा नाम',
  'पूर्ण नाव',
  'संपूर्ण नाव',
  'পুরো নাম',
  'সম্পূর্ণ নাম',
  'పూర్తి పేరు',
].map(normalizeLabel);
const namesWholeName = (text: string) => WHOLE_NAME_WORDS.some((word) => holds(text, word));

/** Every whole-word place of a normalized word in a normalized text: [start, end). */
function spansOf(text: string, word: string): [number, number][] {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [...text.matchAll(new RegExp(`(?<![${WORD}])${escaped}(?![${WORD}])`, 'gu'))].map(
    (match) => [match.index, match.index + match[0].length],
  );
}

/**
 * The parts of the name a label names, in its own order, from a normalized text: "Фамилия, имя,
 * отчество" is family, given, middle; "Surname, Name, Patronymic" too ("Name" among other parts
 * is the given name); "Имя и отчество" is given, middle. The longest words are read first, so
 * "Middle name" is one part, not the middle and a bare "name".
 */
function namePartsOf(text: string, language: FormLanguage): NamePart[] {
  const taken: [number, number][] = [];
  const at: Partial<Record<NamePart, number>> = {};
  const take = (part: NamePart, words: readonly string[]) => {
    for (const word of [...words].sort((a, b) => b.length - a.length)) {
      for (const [start, end] of spansOf(text, word)) {
        if (taken.some(([from, to]) => start < to && end > from)) continue;
        taken.push([start, end]);
        if (at[part] === undefined || start < at[part]) at[part] = start;
      }
    }
  };
  const words = NAME_PARTS.flatMap((part) =>
    [...new Set([language, 'en' as const])].flatMap((code) =>
      (FIELD_LABELS[code][PART_KEY[part]] ?? []).map((word) => ({
        part,
        word: normalizeLabel(word),
      })),
    ),
  ).sort((a, b) => b.word.length - a.word.length);
  for (const { part, word } of words) take(part, [word]);
  if (holds(text, 'name') || holds(text, 'names')) {
    for (const part of NAME_PARTS) take(part, BARE_PART_WORDS[part]);
    // "Surname, Name, Patronymic": a bare "Name" beside other parts is the given name.
    if (at.given === undefined && (at.family !== undefined || at.middle !== undefined)) {
      take('given', ['name']);
    }
  }
  return NAME_PARTS.filter((part) => at[part] !== undefined).sort((a, b) => at[a]! - at[b]!);
}

/**
 * The parts a name field names, in its own order, when it names at least two: "Имя и фамилия"
 * asks for the given name, then the family name, and no patronymic; "Фамилия, имя, отчество" for
 * all three, family name first; "Имя и отчество" for the given name and patronymic. Null when the
 * label names fewer ("ФИО", "Full name", "Middle name"), or is in a script without spaces, where
 * those words sit inside others (姓名).
 */
export function nameParts(label: string, language: FormLanguage): NamePart[] | null {
  const text = normalizeLabel(label);
  if (UNSPACED.test(text) || namesWholeName(text)) return null;
  const parts = namePartsOf(text, language);
  return parts.length >= 2 ? parts : null;
}

/** Labels that ask for the middle name's initial only: "Middle initial", "M.I.", "MI". */
const INITIAL = /(?:^|\s)initials?(?:\s|$)|^m ?i$/u;

/** Whether a middle name field asks for its initial only ("Middle initial", "M.I."). */
export function asksInitial(label: string): boolean {
  return INITIAL.test(normalizeLabel(label));
}

/**
 * Words for a citizenship, residency or work pass status ("Citizenship status", "Singapore PR",
 * "Work Pass Type"): a work permit answer, kept only in Your details' work permit part, never as
 * the person's own question and never in a draft, on any form.
 */
const PERMIT_STATUS_WORDS = [
  'citizenship status',
  'citizenship',
  'residency status',
  'residential status',
  'residence status',
  'immigration status',
  'visa status',
  'visa type',
  'pass type',
  'type of pass',
  'type of work pass',
  'work permit type',
  'type of work permit',
  'permanent resident',
  '国籍身份',
  '居民身份',
  '公民或永久居民',
  '永久居民',
  '准证类型',
].map(normalizeLabel);

/** Whether a label asks for a citizenship, residency or work pass status. */
export function asksPermitStatus(label: string): boolean {
  const text = normalizeLabel(label);
  return PERMIT_STATUS_WORDS.some((word) => holds(text, word));
}

/**
 * Words for an academic title or a name's prefix ("Akademischer Titel", "Titel", "Dr.", "Prof."):
 * Your details keep none, so the field is asked, never placed by a model and never taken from the
 * salutation ("Titel/Anrede" is the salutation, which the person fills in, `yourselfReason`).
 */
const ACADEMIC_TITLE_WORDS = [
  'titel',
  'akademischer titel',
  'akademischer grad',
  'namenszusatz',
  'academic title',
].map(normalizeLabel);

/** Whether a field asks for an academic title ("Akademischer Titel", "Titel"). */
export function asksAcademicTitle(label: string): boolean {
  const text = normalizeLabel(label);
  return ACADEMIC_TITLE_WORDS.some((word) => holds(text, word));
}

/**
 * Portugal's municipality (concelho, município) and parish (freguesia), Angola's comuna and
 * Timor-Leste's posto administrativo and suco, which Your details keep no field for: asked, never
 * filled from another part of the address and never placed by a model. Angola's município is the
 * exception: Your details asks it as the city (`FORM_OVERRIDES.AO`, `municipalityKey` in
 * `resolve.ts`).
 */
const PORTUGUESE_DIVISION_WORDS = [
  'concelho',
  'freguesia',
  'município',
  'municipio',
  'comuna',
  'posto administrativo',
  'suco',
].map(normalizeLabel);

/**
 * Whether a field asks for a division Your details doesn't keep ("Concelho", "Freguesia", "Suco").
 * Spanish spells two of the words the same: "Municipio" and Chile's "Comuna" on a Spanish form
 * (`spanish`) aren't Portugal's or Angola's, so a model may place them. "Município" with its accent
 * is always Portuguese.
 */
export function asksPortugueseDivision(label: string, spanish = false): boolean {
  const text = normalizeLabel(label);
  if (spanish && !holds(text, 'município'))
    return PORTUGUESE_DIVISION_WORDS.some(
      (word) => word !== 'municipio' && word !== 'comuna' && holds(text, word),
    );
  return PORTUGUESE_DIVISION_WORDS.some((word) => holds(text, word));
}

/** Whether a field asks for the municipality on a Portuguese form ("Município"). */
export function asksMunicipality(label: string): boolean {
  const text = normalizeLabel(label);
  return ['município', 'municipio'].map(normalizeLabel).some((word) => holds(text, word));
}

/** Whether a field asks for a district on a Portuguese form ("Distrito", "Distritos"). */
export function asksPortugueseDistrict(label: string): boolean {
  const text = normalizeLabel(label);
  return ['distrito', 'distritos'].some((word) => holds(text, word));
}

/** Words for a district, which `labelKey` reads as the region. */
const DISTRICT_WORDS = ['district', 'জেলা'].map(normalizeLabel);

/** Whether a field asks for the district ("District", জেলা). */
export function namesDistrict(label: string): boolean {
  const text = normalizeLabel(label);
  return DISTRICT_WORDS.some((word) => holds(text, word));
}

/** Street-level fields: a street and number together, or a registered address, read rightly. */
function addressPart(key: FieldKey | null, text: string, language: FormLanguage) {
  if (key === 'streetNumber') {
    // "House number and street" asks for both: the street, with its number.
    const rest = withoutNumber(text, language);
    if (rest && rest !== text && bestKey(rest, language) === 'street') return 'street';
  }
  if (key === 'street' && asksRegistered(text, language)) return 'registeredAddress';
  return key;
}

/** The fields that hold the person's own name, or how it is read. */
const NAME_KEYS: ReadonlySet<FieldKey> = new Set([
  'firstName',
  'lastName',
  'middleName',
  'fullName',
  'firstNameReading',
  'lastNameReading',
  'fullNameReading',
  'preferredName',
]);

/**
 * Words for "name" in labels, in every language Alex speaks. A label with one of them and a word
 * for a family member (`FAMILY_WORDS`) asks for that person's name.
 */
export const NAME_WORDS: readonly string[] = [
  'name',
  'names',
  'nombre',
  'nombres',
  'nom',
  'noms',
  'prénom',
  'prénoms',
  'vorname',
  'nachname',
  'naam',
  'voornaam',
  'achternaam',
  'familienaam',
  'nome',
  'nomes',
  'nama',
  'tên',
  'họ tên',
  'họ và tên',
  'имя',
  'фио',
  'اسم',
  'الاسم',
  'أسماء',
  'الأسماء',
  'نام',
  'नाम',
  'नाव',
  'নাম',
  'పేరు',
  '氏名',
  '名前',
  'お名前',
  'フルネーム',
  '姓名',
  '名字',
  'フリガナ',
  'ふりがな',
];

/**
 * Words for a family member, in every language Alex speaks: with a word for "name" the label asks
 * for a parent's, spouse's, guardian's or child's name, which is never the person's own, never
 * kept and never sent to a model. Not "family" alone: "Family name" is the person's surname.
 * Not the Indonesian "bapak" and "ibu" alone, which also address the applicant ("Nama Bapak/Ibu").
 * Japanese words without spaces need two characters or more (父の, 父親).
 */
export const FAMILY_WORDS: readonly string[] = [
  // English
  'father',
  "father's",
  'fathers',
  'mother',
  "mother's",
  'mothers',
  'parent',
  "parent's",
  'parents',
  "parents'",
  'spouse',
  "spouse's",
  'spouses',
  'husband',
  "husband's",
  'wife',
  "wife's",
  'guardian',
  "guardian's",
  'guardians',
  'child',
  "child's",
  'children',
  "children's",
  'son',
  'daughter',
  'sibling',
  'siblings',
  'brother',
  'sister',
  'family member',
  'family members',
  "family member's",
  'next of kin',
  // Spanish
  'padre',
  'madre',
  'padres',
  'cónyuge',
  'esposo',
  'esposa',
  'tutor',
  'hijo',
  'hija',
  'hijos',
  'hijas',
  'pareja',
  'hermano',
  'hermana',
  'hermanos',
  'hermanas',
  'abuelo',
  'abuela',
  'abuelos',
  'concubino',
  'concubina',
  'novio',
  'novia',
  'conviviente',
  // French
  'père',
  'mère',
  'conjoint',
  'conjointe',
  'époux',
  'épouse',
  'tuteur',
  'enfant',
  'enfants',
  // German
  'vater',
  'vaters',
  'mutter',
  'eltern',
  'ehepartner',
  'ehepartners',
  'ehemann',
  'ehefrau',
  'vormund',
  'kinder',
  // Portuguese
  'pai',
  'mãe',
  'genitor',
  'genitora',
  'cônjuge',
  'esposo',
  'marido',
  'companheiro',
  'companheira',
  'responsável',
  'filho',
  'filha',
  'filhos',
  'dependente',
  'dependentes',
  // Indonesian
  'ayah',
  'ayah kandung',
  'ibu kandung',
  'suami',
  'istri',
  'isteri',
  'suami/istri',
  'pasangan',
  'wali',
  'orang tua',
  'orangtua',
  'anak',
  // Vietnamese
  'cha',
  'mẹ',
  'bố',
  'vợ',
  'chồng',
  'vợ/chồng',
  'cha mẹ',
  'giám hộ',
  'người giám hộ',
  'phụ huynh',
  // Russian
  'отец',
  'отца',
  'мать',
  'матери',
  'родители',
  'родителей',
  'супруг',
  'супруга',
  'супруги',
  'опекун',
  'опекуна',
  'детей',
  // Arabic, Modern Standard and Egyptian
  'الأب',
  'الوالد',
  'والد',
  'الأم',
  'الوالدة',
  'والدة',
  'الوالدين',
  'الزوج',
  'الزوجة',
  'زوج',
  'زوجة',
  'ولي الأمر',
  'الوصي',
  'الأبناء',
  'الأولاد',
  // Urdu
  'والد',
  'والدہ',
  'ولدیت',
  'شوہر',
  'بیوی',
  'سرپرست',
  'شریک حیات',
  // Hindi and Marathi
  'पिता',
  'माता',
  'माँ',
  'पति',
  'पत्नी',
  'अभिभावक',
  'जीवनसाथी',
  'वडिलांचे',
  'वडील',
  'आईचे',
  'पालकाचे',
  'जोडीदाराचे',
  // Bengali
  'পিতার',
  'পিতা',
  'বাবার',
  'মাতার',
  'মায়ের',
  'স্বামী',
  'স্ত্রী',
  'স্বামী/স্ত্রীর',
  'অভিভাবকের',
  // Telugu
  'తండ్రి',
  'తల్లి',
  'భర్త',
  'భార్య',
  'సంరక్షకుని',
  'జీవిత భాగస్వామి',
  // Japanese
  '父の',
  '母の',
  '父親',
  '母親',
  '父氏名',
  '母氏名',
  '両親',
  '保護者',
  '親権者',
  '家族',
  '配偶者',
  '夫の',
  '妻の',
  '子供',
  '子ども',
  '兄弟',
  '姉妹',
  '親族',
  '続柄',
  // Chinese
  '父亲',
  '母亲',
  '父母',
  '配偶',
  '丈夫',
  '妻子',
  '监护人',
  '家属',
  '家庭成员',
  // Dutch
  'vader',
  'moeder',
  'ouder',
  'ouders',
  'echtgenoot',
  'echtgenote',
  'voogd',
  'kinderen',
];

/**
 * Words for someone other than the person, or for an organization: a name field with one of them
 * ("Company name", "Reference name", "Emergency contact name", 緊急連絡先氏名) asks for that name,
 * never the person's own, so it is asked rather than filled. In every language, since a form's
 * language may be read wrongly.
 */
const OTHER_PARTY_WORDS: readonly string[] = [
  // English
  'company',
  "company's",
  'employer',
  "employer's",
  'organization',
  'organisation',
  'business',
  'firm',
  'institution',
  'agency',
  'reference',
  'references',
  'referee',
  'referrer',
  "referrer's",
  'referral',
  'referring',
  'referred',
  'emergency',
  'supervisor',
  "supervisor's",
  'manager',
  "manager's",
  'recruiter',
  "recruiter's",
  'recommender',
  'contact person',
  'guarantor',
  "guarantor's",
  // Spanish
  'empresa',
  'compañía',
  'organización',
  'institución',
  'compania',
  'organizacion',
  'institucion',
  'referencia',
  'emergencia',
  'jefe',
  'gerente',
  'conyuge',
  'apoderado',
  'apoderada',
  'beneficiario',
  'beneficiaria',
  'reclutador',
  'reclutadora',
  // French
  'entreprise',
  'société',
  'employeur',
  'organisme',
  'référence',
  'urgence',
  'superviseur',
  'responsable hiérarchique',
  // German
  'firma',
  'unternehmen',
  'arbeitgeber',
  'arbeitgebers',
  'referenz',
  'notfall',
  'notfallkontakt',
  'notfallkontakts',
  'vorgesetzter',
  'vorgesetzten',
  'ansprechpartner',
  // A c/o line ("c/o", "zu Händen"): the person at whose address mail arrives, never the
  // applicant's own name.
  'c/o',
  'zu händen',
  'z hd',
  // Portuguese
  'empresa',
  'companhia',
  'organização',
  'instituição',
  'empregador',
  'referência',
  'emergência',
  'emergencia',
  'gestor',
  'chefe',
  'recrutador',
  'indicação',
  'indicou',
  // Indonesian
  'perusahaan',
  'instansi',
  'organisasi',
  'referensi',
  'darurat',
  'atasan',
  'manajer',
  'perekrut',
  // Vietnamese
  'công ty',
  'tổ chức',
  'cơ quan',
  'tham chiếu',
  'người tham chiếu',
  'khẩn cấp',
  'người quản lý',
  'người giới thiệu',
  // Russian
  'компании',
  'компания',
  'организации',
  'работодателя',
  'руководителя',
  'рекомендателя',
  'экстренной',
  'контактного лица',
  'контактное лицо',
  // Arabic
  'الشركة',
  'شركة',
  'المؤسسة',
  'مؤسسة',
  'المنظمة',
  'جهة العمل',
  'المرجع',
  'مرجع',
  'المعرف',
  'الطوارئ',
  'طوارئ',
  'المدير',
  'المشرف',
  // Urdu, Hindi, Marathi, Bengali, Telugu
  'کمپنی',
  'कंपनी',
  'कंपनीचे',
  'আপৎকালীন',
  'কোম্পানির',
  'কোম্পানি',
  'కంపెనీ',
  // Japanese
  '会社',
  '企業',
  '勤務先',
  '法人',
  '団体',
  '緊急連絡先',
  '推薦者',
  '紹介者',
  '上司',
  '担当者',
  // Chinese
  '公司',
  '单位',
  '紧急联系人',
  '推荐人',
  '证明人',
];

/** The kinds of someone else a form may ask about. */
export type Party = 'emergency' | 'reference' | 'supervisor' | 'relative' | 'organization';

/**
 * Words for someone else, in every language Alex speaks, by kind, with the plural and genitive
 * forms whole-word matching needs ("emergencias", "des Managers", "पर्यवेक्षकाचा"). A field for
 * the person's own details that holds one ("Supervisor phone", 上级电话, "Telefone para
 * emergências") asks for that party's, never the person's own. Typed by language, so no
 * language can be left without them; `tests/unit/other-party.test.ts` checks each kind.
 * Words that are also ordinary words of a personal label are left out ("keluarga", in "Nama
 * keluarga", family name; the Indonesian "saudara", also "you").
 */
export const SOMEONE_ELSE_WORDS: Record<FormLanguage, Record<Party, readonly string[]>> = {
  en: {
    emergency: ['emergency', 'emergencies'],
    reference: ['reference', 'references', "reference's", 'referee', 'referees', "referee's"],
    supervisor: [
      'supervisor',
      'supervisors',
      'manager',
      'managers',
      "manager's",
      'boss',
      "boss's",
      'line manager',
      'hiring manager',
    ],
    relative: [
      'relative',
      'relatives',
      "relative's",
      'next of kin',
      'alternate contact',
      'alternative contact',
      'secondary contact',
    ],
    organization: ['company', 'employer', 'employers', 'organization', 'business'],
  },
  es: {
    emergency: ['emergencia', 'emergencias'],
    reference: ['referencia', 'referencias', 'referente'],
    supervisor: ['supervisor', 'supervisora', 'jefe', 'jefa', 'gerente', 'responsable'],
    relative: ['familiar', 'familiares', 'pariente', 'parientes'],
    organization: ['empresa', 'empleador', 'empleadora', 'compañía'],
  },
  fr: {
    emergency: ['urgence', 'urgences'],
    reference: ['référence', 'références', 'référent'],
    supervisor: ['superviseur', 'responsable', 'supérieur', 'manager', 'chef'],
    // Not "proche" alone: "la ville la plus proche" is the nearest town.
    relative: ['un proche', 'proches', 'proche parent'],
    organization: ['entreprise', 'société', 'employeur'],
  },
  de: {
    emergency: ['notfall', 'notfalls', 'notfälle', 'notfällen'],
    reference: ['referenz', 'referenzen'],
    supervisor: [
      'vorgesetzte',
      'vorgesetzter',
      'vorgesetzten',
      'manager',
      'managers',
      'chef',
      'chefs',
      'führungskraft',
    ],
    relative: ['angehörige', 'angehöriger', 'angehörigen', 'verwandte', 'verwandten'],
    organization: ['firma', 'unternehmen', 'unternehmens', 'arbeitgeber', 'arbeitgebers'],
  },
  'pt-BR': {
    emergency: ['emergência', 'emergências', 'emergencia', 'emergencias'],
    reference: ['referência', 'referências', 'referencia'],
    supervisor: ['supervisor', 'supervisora', 'gestor', 'gestora', 'gerente', 'chefe'],
    relative: ['parente', 'parentes', 'familiar', 'familiares'],
    organization: ['empresa', 'empregador', 'empregadora'],
  },
  'pt-PT': {
    emergency: ['emergência', 'emergências', 'urgência'],
    reference: ['referência', 'referências'],
    supervisor: ['chefia', 'chefe', 'superior hierárquico', 'gestor', 'supervisor'],
    relative: ['familiar', 'familiares', 'parente', 'parentes'],
    organization: ['empresa', 'entidade empregadora', 'empregador'],
  },
  id: {
    emergency: ['darurat'],
    reference: ['referensi', 'pemberi referensi'],
    supervisor: ['atasan', 'manajer', 'penyelia', 'supervisor'],
    relative: ['kerabat'],
    organization: ['perusahaan', 'pemberi kerja', 'instansi'],
  },
  vi: {
    emergency: ['khẩn cấp'],
    reference: ['tham chiếu', 'người tham chiếu', 'người giới thiệu'],
    supervisor: ['cấp trên', 'quản lý', 'người quản lý', 'giám sát'],
    relative: ['người thân', 'họ hàng'],
    organization: ['công ty', 'cơ quan', 'nhà tuyển dụng'],
  },
  ru: {
    emergency: ['экстренной', 'экстренный', 'экстренного', 'экстренных', 'чрезвычайной'],
    reference: ['рекомендателя', 'рекомендатель', 'рекомендующего'],
    supervisor: ['руководителя', 'руководитель', 'начальника', 'начальник', 'менеджера'],
    relative: ['родственника', 'родственник', 'родственников', 'родственники'],
    organization: ['компании', 'компания', 'организации', 'работодателя'],
  },
  ar: {
    emergency: ['الطوارئ', 'طوارئ', 'للطوارئ'],
    reference: ['المرجع', 'مرجع', 'للمرجع', 'المعرف'],
    supervisor: ['المشرف', 'مشرف', 'للمشرف', 'المدير', 'مدير', 'للمدير', 'الرئيس المباشر'],
    relative: ['الأقارب', 'أقارب'],
    organization: ['الشركة', 'شركة', 'للشركة', 'صاحب العمل', 'جهة العمل', 'المؤسسة'],
  },
  arz: {
    emergency: ['الطوارئ', 'طوارئ', 'للطوارئ'],
    reference: ['المرجع', 'مرجع', 'للمرجع'],
    supervisor: ['المشرف', 'مشرف', 'المدير', 'مدير', 'الريس المباشر'],
    relative: ['الأقارب', 'أقارب', 'قرايب'],
    organization: ['الشركة', 'شركة', 'صاحب الشغل', 'صاحب العمل'],
  },
  ur: {
    emergency: ['ہنگامی', 'ایمرجنسی'],
    reference: ['حوالہ', 'ریفرنس'],
    supervisor: ['نگران', 'سپروائزر', 'مینیجر', 'منیجر', 'باس'],
    relative: ['رشتہ دار', 'رشتے دار'],
    organization: ['کمپنی', 'آجر', 'ادارہ', 'ادارے'],
  },
  hi: {
    emergency: ['आपातकालीन', 'आपात'],
    reference: ['संदर्भ', 'रेफरेंस'],
    supervisor: ['पर्यवेक्षक', 'प्रबंधक', 'मैनेजर', 'बॉस'],
    relative: ['रिश्तेदार'],
    organization: ['कंपनी', 'नियोक्ता', 'संस्था'],
  },
  mr: {
    emergency: ['आपत्कालीन', 'आणीबाणी'],
    reference: ['संदर्भ'],
    supervisor: [
      'पर्यवेक्षक',
      'पर्यवेक्षकाचा',
      'पर्यवेक्षकाचे',
      'व्यवस्थापक',
      'व्यवस्थापकाचा',
      'व्यवस्थापकाचे',
      'मॅनेजर',
    ],
    relative: ['नातेवाईक', 'नातेवाईकाचा', 'नातेवाईकाचे'],
    organization: ['कंपनी', 'कंपनीचा', 'कंपनीचे', 'कंपनीची', 'नियोक्ता', 'नियोक्त्याचा', 'नियोक्त्याचे'],
  },
  bn: {
    emergency: ['জরুরি', 'জরুরী', 'আপৎকালীন'],
    reference: ['রেফারেন্স', 'রেফারেন্সের'],
    supervisor: [
      'সুপারভাইজার',
      'সুপারভাইজারের',
      'তত্ত্বাবধায়ক',
      'তত্ত্বাবধায়কের',
      'ম্যানেজার',
      'ম্যানেজারের',
      'ব্যবস্থাপক',
      'ব্যবস্থাপকের',
    ],
    relative: ['আত্মীয়', 'আত্মীয়ের'],
    organization: ['কোম্পানি', 'কোম্পানির', 'নিয়োগকর্তা', 'নিয়োগকর্তার', 'প্রতিষ্ঠান', 'প্রতিষ্ঠানের'],
  },
  te: {
    emergency: ['అత్యవసర'],
    reference: ['రిఫరెన్స్'],
    supervisor: ['పర్యవేక్షకుడు', 'పర్యవేక్షకుని', 'మేనేజర్', 'నిర్వాహకుడు', 'నిర్వాహకుని'],
    relative: ['బంధువు', 'బంధువుల', 'బంధువుని'],
    organization: ['కంపెనీ', 'యజమాని', 'సంస్థ'],
  },
  ja: {
    emergency: ['緊急'],
    reference: ['推薦者', '照会先', '紹介者', 'リファレンス'],
    supervisor: ['上司', '管理者', 'マネージャー', 'マネジャー', '責任者'],
    relative: ['親戚', '親族'],
    organization: ['会社', '企業', '勤務先', '雇用主', '法人'],
  },
  'zh-Hans': {
    emergency: ['紧急'],
    reference: ['推荐人', '证明人', '背调'],
    supervisor: ['上级', '主管', '领导', '经理'],
    relative: ['亲属', '亲戚'],
    organization: ['公司', '单位', '雇主', '企业'],
  },
  // Not "familie" alone: "Familienaam" is the person's own family name.
  nl: {
    emergency: ['noodgeval', 'noodgevallen', 'nood', 'noodcontact'],
    reference: ['referentie', 'referenties', 'referentiepersoon'],
    supervisor: ['leidinggevende', 'leidinggevenden', 'manager', 'chef', 'baas', 'overste'],
    relative: ['familielid', 'familieleden', 'verwant', 'verwanten'],
    organization: ['bedrijf', 'onderneming', 'werkgever', 'organisatie'],
  },
};

/** The other-party words and the words for a family member (`FAMILY_WORDS`), normalized. */
const otherPartyWords = [
  ...new Set(
    [
      ...OTHER_PARTY_WORDS,
      ...FAMILY_WORDS,
      ...Object.values(SOMEONE_ELSE_WORDS).flatMap((kinds) => Object.values(kinds).flat()),
    ].map(normalizeLabel),
  ),
].filter(Boolean);

/**
 * Words for another person a part of a form may be about: an emergency contact, a reference or
 * referee, a relative or family member, a supervisor or manager (`asAsked`). Not organizations:
 * the person's own fields stand under "Company questions", "Вопросы от работодателя", "Current
 * company" or "Referral" too.
 */
const sectionPartyWords = [
  ...new Set(
    [
      ...Object.values(SOMEONE_ELSE_WORDS).flatMap(
        ({ emergency, reference, supervisor, relative }) => [
          ...emergency,
          ...reference,
          ...supervisor,
          ...relative,
        ],
      ),
      ...FAMILY_WORDS,
      'contact person',
      'recommender',
      'контактного лица',
      'контактное лицо',
      '緊急連絡先',
      '推薦者',
      '紧急联系人',
      '推荐人',
      '证明人',
    ].map(normalizeLabel),
  ),
].filter(Boolean);
/** "Hiring manager questions" are the company's questions, not about a manager. */
const FROM_THE_COMPANY = /(?<![\p{L}\p{M}\p{N}])hiring managers?(?![\p{L}\p{M}\p{N}])/gu;

/**
 * Russian headings about other people, by stem, with any case ending: Рекомендации,
 * Рекомендатели, Сведения о родственниках, Члены семьи, Контактное лицо на случай…
 * Headings only: a field labelled "Рекомендации" still asks for its own answer.
 */
const RUSSIAN_PARTY_STEMS =
  /(?<![\p{L}\p{M}])(?:рекомендац|рекомендател|родствен|член\p{L}*\s+семь|контактн\p{L}*\s+лиц)/u;

/**
 * Words for questions, in the languages Alex speaks: a heading with one ("Company questions",
 * "Вопросы от работодателя", "Hiring manager questions") holds the company's questions to the
 * person, not someone else's details.
 */
const QUESTIONS_WORDS = [
  'question',
  'questions',
  'preguntas',
  'fragen',
  'perguntas',
  'pertanyaan',
  'câu hỏi',
  'вопросы',
  'вопросов',
  'أسئلة',
  'الأسئلة',
  'سوالات',
  'प्रश्न',
  'প্রশ্ন',
  'ప్రశ్నలు',
  '質問',
  '问题',
].map(normalizeLabel);

/**
 * Whether a normalized section heading is about someone else, so the fields under it are that
 * party's, never the person's own: another person ("Emergency contact", "References",
 * "Relatives", "Supervisor contact details"), an employer or a referral ("Previous employer",
 * "Current company", "Who referred you?"). A heading of the company's questions to the person
 * ("Company questions", "Вопросы от работодателя", "Hiring manager questions") is not, unless it
 * names another person.
 */
export function sectionNamesSomeoneElse(text: string): boolean {
  const rest = text.replace(FROM_THE_COMPANY, ' ');
  if (sectionPartyWords.some((word) => holds(rest, word)) || RUSSIAN_PARTY_STEMS.test(rest))
    return true;
  return namesOtherParty(text) && !QUESTIONS_WORDS.some((word) => holds(text, word));
}

/** Every language's words for an emergency, normalized. */
const emergencyWords = [
  ...new Set(Object.values(SOMEONE_ELSE_WORDS).flatMap(({ emergency }) => emergency)),
]
  .map(normalizeLabel)
  .filter(Boolean);

/**
 * Whether a normalized label names someone else, a family member or an organization ("Company
 * name", "Reference email", "Spouse's phone", 公司地址).
 */
export function namesOtherParty(text: string): boolean {
  return otherPartyWords.some((word) => holds(text, word));
}

/**
 * The fields filled from the person's own details: their names, email, phone, address and links.
 * A label for one of them that names someone else or an organization ("Company address",
 * "Supervisor phone", 父亲电话) asks for that party's, never the person's own. Fields whose own
 * labels name an organization, such as the current employer or the school ("Institution"), are
 * not among them.
 */
const OWN_KEYS: ReadonlySet<FieldKey> = new Set([
  ...NAME_KEYS,
  'email',
  'phone',
  'street',
  'streetNumber',
  'building',
  'unit',
  'registeredAddress',
  'area',
  'city',
  'region',
  'postalCode',
  'country',
  'linkedin',
  'github',
  'website',
]);

/**
 * The keys a model may say a field asks for when code can't tell (`classify_fields`): the
 * person's own names, contact details, address and links. Never a name's reading, which only the
 * person writes, nor the address as registered, which code tells apart.
 */
export const MODEL_KEYS = [...OWN_KEYS].filter(
  (key) => !(READING_KEYS as readonly FieldKey[]).includes(key) && key !== 'registeredAddress',
) as readonly FieldKey[];

/** Whether a label asks for a thing's name, such as "Building Name": never the person's. */
export function namesThing(label: string): boolean {
  const text = normalizeLabel(label);
  return THING_NAME.test(text) || SPANISH_THING_NAME.test(text) || namesFrenchThing(text);
}

/** A Spanish word pattern, whole words, with or without accents. */
const spanishWords = (words: string) => new RegExp(`(?<![${WORD}])(?:${words})(?![${WORD}])`, 'u');

/**
 * Spanish labels that hold a word of a field Alex fills but ask for something else, which is asked:
 * the maiden or second surname, a landline or second phone, the phone's country code, the kind of
 * street, the cross streets, the state of one's studies, a permit's number or date.
 */
const SPANISH_ANOTHER: Partial<Record<FieldKey, RegExp>> = {
  lastName: spanishWords('de solter[ao]|de casad[ao]'),
  phone: spanishWords(
    'fijo|alternativo|alterno|secundario|adicional|otro|segundo|recados|mensajes|trabajo|laboral|oficina|casa|particular|tipo de',
  ),
  country: spanishWords('c[óo]digo (?:de|del) pa[íi]s|prefijo|tipo de'),
  street: spanishWords('tipo de|entre'),
  region: spanishWords(
    'estado (?:actual )?(?:de|del|de la|de los|de las|de tus?|de sus?) (?!residencia|rep[úu]blica|la rep[úu]blica|m[ée]xico|domicilio|origen)[^ ]+|estado actual',
  ),
  unit: spanishWords('calle|domicilio'),
  degree: spanishWords('puesto|cargo|vacante|tesis'),
  authorized: spanishWords(
    'necesitas?|necesitar[áa]s?|necesitar[íi]as?|requieres?|requerir[áa]s?|tipo de|n[úu]mero|fecha|vencimiento|vigencia|caducidad',
  ),
};
/** A mobile named too: "Teléfono fijo o celular" takes the person's phone. */
const SPANISH_MOBILE = spanishWords('celular|m[óo]vil|principal');

/** Whether a Spanish label holding a field's word asks for something else (`SPANISH_ANOTHER`). */
function asksAnother(key: FieldKey, text: string, language: FormLanguage): boolean {
  if (language !== 'es' || !SPANISH_ANOTHER[key]?.test(text)) return false;
  return !(key === 'phone' && SPANISH_MOBILE.test(text) && !/segundo|otro|tipo de/u.test(text));
}

/**
 * One of the person's two surnames asked apart: "Primer apellido", "Apellido paterno" (the first),
 * "Segundo apellido", "Apellido materno" (the second), in Spanish and English. Null for a label
 * with neither, or with both ("Apellidos (paterno y materno)"), which asks for all of them.
 */
export function asksOneSurname(label: string): 'first' | 'second' | null {
  const text = normalizeLabel(label);
  if (!/apellido|surname|last name|family name/u.test(text)) return null;
  const first = FIRST_SURNAME.test(text);
  const second = SECOND_SURNAME.test(text);
  return first === second ? null : first ? 'first' : 'second';
}
const FIRST_SURNAME = spanishWords(
  'primer|primero|1er|1ero|1|1o|paterno|first surname|first last name|first family name|paternal',
);
const SECOND_SURNAME = spanishWords(
  'segundo|2do|2|2o|materno|second surname|second last name|second family name|maternal',
);

/** Spanish address and phone parts Your details don't keep apart, or that may mean several things. */
const SPANISH_ASKED: ReadonlySet<string> = new Set(
  [
    'piso',
    'puerta',
    'escalera',
    'bloque',
    'portal',
    'torre',
    'manzana',
    'lote',
    'departamento',
    'depto',
    'dpto',
    'altura',
    'tipo de vía',
    'tipo de via',
    'comunidad autónoma',
    'comunidad autonoma',
    'entre calles',
    // Mexico City's boroughs, in the municipality's place.
    'alcaldía',
    'alcaldia',
    'delegación',
    'delegacion',
    'código de área',
    'codigo de area',
    'prefijo',
    'lada',
  ].map(normalizeLabel),
);

/**
 * Whether a whole label is a Spanish part that must be asked: "Piso" and "Puerta" apart, when Your
 * details keep "3.º B" as one, or "Departamento", a region or an apartment. A model never places it.
 */
export function asksSpanishPart(label: string): boolean {
  return SPANISH_ASKED.has(normalizeLabel(label));
}

const INJURY_PAY =
  /^(?=.*(?<!\p{L})compensation(?!\p{L})).*(?<!\p{L})(?:injur\p{L}*|accidents?|claims?|work(?:er|men|man)s?['’]?s?['’]? compensation)(?!\p{L})/isu;
/**
 * What a form field asks for, by its label, so Alex can fill it: in the page's language first,
 * then in English, which many forms use whatever their language. Null when no label fits. A label
 * that asks for kana (フリガナ（セイ）, 氏名（カナ）) is always a name's reading, never the name
 * itself; a kana field for anything else, such as an address, is not filled (null). The guards use
 * `fieldKey`, which still sees the field under the marker.
 */
export function labelKey(label: string, language: FormLanguage = 'en'): FieldKey | null {
  // Money paid for an injury is no pay wanted ("Have you ever received compensation for an injury?").
  if (INJURY_PAY.test(label)) return null;
  const key = nameKeyOrOther(label, language);
  const text = normalizeLabel(label);
  if (key && asksAnother(key, text, language)) return null;
  if (key && language === 'fr') {
    if (NAME_KEYS.has(key) && asksOtherFrenchName(text)) return null;
    if (asksAnotherInFrench(key, text)) return null;
  }
  if (key === 'phone' && language === 'en' && asksFrenchMobility(text)) return null;
  if (key && NAME_KEYS.has(key) && language === 'en' && OTHER_ENGLISH_NAME.test(text)) return null;
  if (key && language === 'en' && ENGLISH_ANOTHER[key]?.test(text)) return null;
  // "Nombre de usuario" isn't the person's name. Only here: for the guards it stays a name.
  if (key && NAME_KEYS.has(key) && SPANISH_THING_NAME.test(text)) return null;
  // "Company name", "Reference email", "Spouse's phone": never the person's own.
  return key && OWN_KEYS.has(key) && namesOtherParty(text) ? null : key;
}

/**
 * "Maiden name", "Your birth name", "Name at birth": a name Your details don't keep. Not "Full name
 * (including maiden name)", which asks for the person's own.
 */
const OTHER_ENGLISH_NAME =
  /^(?:[^ ]+ )?(?:maiden|married name|birth name|(?:sur|(?:last|family|full) )?name at birth)(?!\p{L})|^(?:(?:your|any|all|the|other|please|enter|state|list|give|provide) ){0,4}(?:former|previous|prior|past)(?: (?:first|last|family|legal|full|sur|or|and|other|maiden)| ?\/ ?(?:former|maiden|other)){0,4} ?(?:sur)?names?(?!\p{L})/u;

/**
 * English labels that hold a word of a field Alex fills but ask for something else, on every form: an
 * house's number or name, an address the person had or has only for a while, the third line of an address, and a question about
 * school that takes no school's name ("Did your parents attend university?", "Did you receive free
 * school meals?", "Type of school").
 */
const ENGLISH_ANOTHER: Partial<Record<FieldKey, RegExp>> = {
  fullName: /^(?:(?:house|building|property) )?(?:number|no) ?(?:\/|or) ?name$/u,
  street:
    /(?<!\p{L})(?:(?:previous|former|prior|past|term[- ]?time) (?:(?:home|residential|street|mailing|postal) )?address(?:es)?(?!\p{L})|address (?:line )?[3-9](?!\p{N}))/u,
  school:
    /^(?:did|do|does|were|was|are|is|have|has|had) |(?<!\p{L})(?:(?:type|kind) of (?:school|college|university)|school type|school meals|parents?|guardians?|carers?)(?!\p{L})/u,
};

/**
 * Whether a label asks for a detail of someone to reach in an emergency: a word for an emergency,
 * in any language, and a field filled from the person's own details in any language ("Emergency
 * phone", 紧急电话, "Telefone para emergências", "Phone number where we can reach you in an
 * emergency"). "Describe an emergency you handled" asks for no such detail.
 */
export function asksEmergencyDetail(label: string): boolean {
  const text = normalizeLabel(label);
  if (!emergencyWords.some((word) => holds(text, word))) return false;
  return (Object.keys(FIELD_LABELS) as FormLanguage[]).some((language) => {
    const key = nameKeyOrOther(label, language);
    return key !== null && OWN_KEYS.has(key);
  });
}

/**
 * Things a form may ask the name of, in English: a building, estate or other place, or a project.
 * "Building Name", "Name of the estate" and "Project name" are never the person's name; Your
 * details keep no building name (the unit holds "#05-123"), so they are asked. Labels with their
 * own field keep it ("Street name", "School name"). Chinese labels (大厦名称, 楼宇名称) hold no
 * word for a person's name, so they never were one.
 */
const THING_WORDS = [
  'house',
  'building',
  'buildings',
  'condo',
  'condominium',
  'estate',
  'apartment',
  'block',
  'tower',
  'property',
  'development',
  'project',
  'product',
  'program',
  'programme',
  'course',
  'event',
  'team',
  'department',
  'bank',
  'fund',
  'hotel',
];
const THING_NAME = new RegExp(
  `(?:^|\\s)(?:${THING_WORDS.join('|')})\\s+names?(?:\\s|$)|(?:^|\\s)names?\\s+of\\s+(?:the\\s+|your\\s+)?(?:${THING_WORDS.join('|')})(?:\\s|$)`,
  'u',
);

/**
 * "Nombre de usuario", "Nombre del puesto", "Nombre de la universidad": the name of something else,
 * unless it is the applicant's ("Nombre del candidato") or the given name ("Nombre de pila").
 */
const SPANISH_THING_NAME = new RegExp(
  `(?<![${WORD}])nombres?(?: s)? (?:del|de) (?!pila|(?:la |los |las )?(?:candidat|postulante|solicitante|aspirante|interesad))[^ ]`,
  'u',
);

/** "E-mail address", "E mail address", "Adresse e-mail", "E-Mail-Adresse": the email, in any language. */
const EMAIL_ADDRESS = new RegExp(
  `(?<![${WORD}])(?:e[- ]?mails?[- ](?:address(?:es)?|adresse|adres)|adresse (?:e[- ]?mail))(?![${WORD}])`,
  'u',
);
/** "Web address", "IP address": no place where anyone lives. */
const MACHINE_ADDRESS = new RegExp(`(?<![${WORD}])(?:web|ip|mac) address(?:es)?(?![${WORD}])`, 'u');

function nameKeyOrOther(label: string, language: FormLanguage): FieldKey | null {
  const text = normalizeLabel(label);
  if (!text) return null;
  const key = nameKeyOrOtherOf(text, language);
  if (key === 'street') {
    if (EMAIL_ADDRESS.test(text)) return 'email';
    if (MACHINE_ADDRESS.test(text)) return null;
  }
  // "Building Name", "Name of the estate": a thing's name, never the person's.
  if (key && NAME_KEYS.has(key) && THING_NAME.test(text)) return null;
  return key;
}

function nameKeyOrOtherOf(text: string, language: FormLanguage): FieldKey | null {
  if (holdsMarker(text, KANA_MARKERS)) {
    const { rest, key } = withoutMarker(text, KANA_MARKERS, language);
    if (!rest) return 'fullNameReading';
    return key ? (READING_OF[key] ?? null) : null;
  }
  if (holdsMarker(text, READING_MARKER)) {
    const { key } = withoutMarker(text, READING_MARKER, language);
    const reading = key ? READING_OF[key] : undefined;
    if (reading) return reading;
  }
  const key = bestKey(text, language);
  // "Surname, Name, Patronymic", "Имя и отчество": a label naming the middle name or patronymic
  // with another part asks for the whole name in its order, not the middle name alone.
  if (key && PART_KEYS.has(key) && !UNSPACED.test(text)) {
    // "Full name (including middle name)", "Полное имя, включая отчество": the whole name.
    if (namesWholeName(text)) return 'fullName';
    const parts = namePartsOf(text, language);
    if (parts.length >= 2 && parts.includes('middle')) return 'fullName';
    // "Nombre y apellidos", "Apellidos y nombres", "First and last name": never one part alone.
    if (parts.includes('given') && parts.includes('family')) return 'fullName';
  }
  return addressPart(key, text, language);
}

/**
 * What a form field is about, for the guards: as `labelKey`, but a field asked in kana is still
 * the field under the marker (住所（フリガナ） is the street, 性別（カナ） the gender), so what is
 * sensitive or kept from models stays so in any script.
 */
export function fieldKey(label: string, language: FormLanguage = 'en'): FieldKey | null {
  // Someone else's name ("Emergency contact name") is still about a name here: never for a model.
  const key = nameKeyOrOther(label, language);
  if (key) return key;
  const text = normalizeLabel(label);
  return holdsMarker(text, KANA_MARKERS) ? withoutMarker(text, KANA_MARKERS, language).key : null;
}
