import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { countryCodeOf, FRENCH_SPEAKING_AFRICA } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import {
  mayPlace,
  resolveField,
  type FormField,
  type PageParts,
  type Profile,
} from '../../src/main/fill/resolve';
import { isNeverDrafted, labelLanguage, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { clickKind } from '../../src/main/harness/guards/submit';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { planPage } from '../../src/main/fill/plan-page';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['MA', 'DZ', 'TN'] as const;
type Code = (typeof CODES)[number];

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization'].includes(kind),
);
const pay = (salaryAmount: number, salaryCurrency: string, salaryPeriod: 'month' | 'year') =>
  item('availability', { salaryAmount, salaryPeriod, salaryCurrency });
const leave = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no', atLeast18: 'yes' });
const homes: Record<Code, PersonalItem[]> = {
  MA: [
    item('person', { firstName: 'Salma', middleName: 'Nour', lastName: 'Bennani', country: 'MA' }),
    item('address', {
      street: '23 boulevard Zerktouni',
      area: 'Maârif',
      city: 'Casablanca',
      region: 'Casablanca-Settat',
      postalCode: '20370',
      country: 'MA',
    }),
    pay(12000, 'MAD', 'month'),
  ],
  DZ: [
    item('person', { firstName: 'Amel', middleName: '', lastName: 'Kaci', country: 'DZ' }),
    item('address', {
      street: "2 rue de l'Indépendance",
      area: 'Hydra',
      city: 'Alger',
      region: 'Alger',
      postalCode: '16027',
      country: 'DZ',
    }),
    pay(90000, 'DZD', 'month'),
  ],
  TN: [
    item('person', { firstName: 'Ines', middleName: '', lastName: 'Trabelsi', country: 'TN' }),
    item('address', {
      street: '15 avenue Bourguiba',
      area: 'El Khadra',
      city: 'Tunis',
      region: 'Tunis',
      postalCode: '1003',
      country: 'TN',
    }),
    pay(2500, 'TND', 'month'),
  ],
};
const profileOf = (
  home: Code,
  language: Profile['language'] = 'fr',
  more: PersonalItem[] = [leave(home)],
  jobCountry: string | null = home,
): Profile => ({
  // Later items stand in for the ones of their kind before them.
  items: [
    ...others,
    ...homes[home].filter(({ kind }) => !more.some((one) => one.kind === kind)),
    ...more,
  ],
  bank: () => null,
  language,
  now: new Date('2026-12-29T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile, page?: PageParts) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    page ? { ...on, page } : on,
  );
  if (result.kind !== 'fill') return result.kind;
  // Every value the planner fills passes the guard too.
  expect(
    checkFill(
      {
        field: typeof field === 'string' ? { label: field, type: 'text' } : field,
        value: result.value,
        source: result.source,
      },
      { items: on.items, answers: [], language: on.language, jobCountry: on.jobCountry ?? null },
    ),
  ).toEqual({ ok: true });
  return result.value;
};
const kindOf = (name: string) =>
  clickKind({ role: 'button', name, href: null, filledOnPage: true });
const select = (label: string, options: string[]) => ({ label, type: 'select' as const, options });
const each = (label: string, language: Profile['language'] = 'fr') =>
  CODES.map((code) => fill(label, profileOf(code, language)));
/** What a form for a job elsewhere asks of the same person. */
const inCountry = (label: string, code: string | null) =>
  yourselfReason(label, labelLanguage(label, 'fr', code), code);

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['fr', 'ar']);
      expect(pack.formLanguages).toEqual(['fr', 'ar', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(8);
      expect(resumeConventions(code)).toEqual({ note: true, spots: [] });
      expect(pack.resume.pageSize).toBe('A4');
      for (const list of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = list.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
      }
      // Labels a landline, a second phone and a bare "Salaire" share with the rest of French-speaking Africa.
      expect(FRENCH_SPEAKING_AFRICA.has(code)).toBe(true);
    }
  });

  it('change no other country’s entries: theirs count on their own forms only', () => {
    for (const code of CODES)
      for (const { id, onlyOn } of [
        ...COUNTRY_PACKS[code]!.idFields,
        ...COUNTRY_PACKS[code]!.sensitiveQuestions,
      ])
        if (/^(?:ma-dz-tn|moroccan|algerian|tunisian)-/.test(id))
          expect(onlyOn, id).toBe('country');
  });
});

describe('addresses', () => {
  it('ask for the region each country names, with a postcode', () => {
    for (const [code, count] of [
      ['MA', 12],
      ['DZ', 69],
      ['TN', 24],
    ] as const) {
      const layout = addressLayout(code);
      expect(layout.regions?.length, code).toBe(count);
      expect(JSON.stringify(layout)).toMatch(/postalCode/);
    }
  });

  it('are written with the number first and the postcode before the town', () => {
    const line = (code: Code) =>
      addressLine(homes[code].find(({ kind }) => kind === 'address')!.data as never, 'fr');
    expect(line('MA')).toMatch(/^23 boulevard Zerktouni, Maârif, 20370 Casablanca/);
    expect(line('DZ')).toMatch(/16027 Alger/);
    expect(line('TN')).toMatch(/1003 Tunis/);
  });

  it('find the region in a list by a whole name in French or Arabic', () => {
    expect(regionIn('MA', 'Casablanca-Settat', 'ar')).toMatch(/الدار البيضاء/);
    expect(regionIn('DZ', 'Alger', 'ar')).toBe('الجزائر');
    expect(regionIn('TN', 'Tunis', 'ar')).toBe('تونس');
    expect(regionOption('TN', 'Tunis', ['Ariana', 'Tunis', 'Ben Arous'])).toBe('Tunis');
    expect(regionOption('DZ', 'Alger', ['15 - Tizi Ouzou', '16 - Alger'])).toBe('16 - Alger');
    expect(regionOption('DZ', 'Oran', ['Aïn Temouchent', 'Tlemcen'])).toBeNull();
    expect(regionOption('TN', 'Ariana', ['أريانة', 'تونس'])).toBe('أريانة');
  });
});

describe('what a form gets', () => {
  it.each([
    ['Nom', 'Bennani', 'Kaci', 'Trabelsi'],
    ['Prénom', 'Salma', 'Amel', 'Ines'],
    ['Nom et prénom', 'Bennani Salma', 'Kaci Amel', 'Trabelsi Ines'],
    ['Prénom et nom', 'Salma Bennani', 'Amel Kaci', 'Ines Trabelsi'],
    ['Adresse', '23 boulevard Zerktouni', "2 rue de l'Indépendance", '15 avenue Bourguiba'],
    ['Quartier', 'Maârif', 'Hydra', 'El Khadra'],
    ['Ville', 'Casablanca', 'Alger', 'Tunis'],
    ['Code postal', '20370', '16027', '1003'],
    ['Pays', 'Maroc', 'Algérie', 'Tunisie'],
    ['Région', 'Casablanca-Settat', 'ask', 'ask'],
    ['Wilaya', 'ask', 'Alger', 'ask'],
    ['Wilaya de résidence', 'ask', 'Alger', 'ask'],
    ['Gouvernorat', 'ask', 'ask', 'Tunis'],
    ['Gouvernorat de résidence', 'ask', 'ask', 'Tunis'],
    // Parts of the country nobody saved, a landline, and a name on a paper.
    ['Commune', 'ask', 'ask', 'ask'],
    ['Daïra', 'ask', 'ask', 'ask'],
    ['Délégation', 'ask', 'ask', 'ask'],
    ['Province / Préfecture', 'ask', 'ask', 'ask'],
    ['Cité', 'ask', 'ask', 'ask'],
    ["Wilaya d'affectation", 'ask', 'ask', 'ask'],
    ['Ville souhaitée', 'ask', 'ask', 'ask'],
    ['Code postal et ville', 'ask', 'ask', 'ask'],
    ['Adresse permanente', 'ask', 'ask', 'ask'],
    ['Tél. fixe', 'ask', 'ask', 'ask'],
    ['Téléphone du bureau', 'ask', 'ask', 'ask'],
    // The passport's own name is read before the name's.
    ['Nom complet (comme sur le passeport)', 'yourself', 'yourself', 'yourself'],
    ['Name as in passport', 'yourself', 'yourself', 'yourself'],
    ["Nom de l'entreprise", 'ask', 'ask', 'ask'],
    ['Années d’expérience en Algérie', 'ask', 'ask', 'ask'],
  ])('%s', (label, ma, dz, tn) => {
    expect(each(label)).toEqual([ma, dz, tn]);
  });

  it.each([
    ['الاسم الشخصي', 'Salma', 'ask', 'ask'],
    ['الاسم العائلي', 'Bennani', 'ask', 'ask'],
    ['اللقب', 'ask', 'Kaci', 'Trabelsi'],
    ['الاسم واللقب', 'Salma Nour Bennani', 'Amel Kaci', 'Ines Trabelsi'],
    ['Nom / اللقب', 'Bennani', 'Kaci', 'Trabelsi'],
    ['الاسم الشخصي (Prénom)', 'Salma', 'Amel', 'Ines'],
    ['المدينة', 'Casablanca', 'Alger', 'Tunis'],
    ['الجهة', 'الدار البيضاء سطات', 'ask', 'ask'],
    ['الولاية', 'ask', 'الجزائر', 'تونس'],
    ['البلد', 'المغرب', 'الجزائر', 'تونس'],
    ['البلدية', 'ask', 'ask', 'ask'],
    ['المعتمدية', 'ask', 'ask', 'ask'],
    ['العمالة أو الإقليم', 'ask', 'ask', 'ask'],
    ['هاتف المكتب', 'ask', 'ask', 'ask'],
    // Saved in Latin letters, so Alex has no name in Arabic.
    ['الاسم بالعربية', 'ask', 'ask', 'ask'],
    ['الاسم الرباعي', 'yourself', 'yourself', 'yourself'],
  ])('%s', (label, ma, dz, tn) => {
    expect(each(label, 'ar')).toEqual([ma, dz, tn]);
  });

  it('the phone by every name, GSM among them, and the email', () => {
    for (const label of ['Téléphone', 'GSM', 'N° GSM', 'Numéro de GSM', 'Téléphone portable'])
      for (const code of CODES) expect(fill(label, profileOf(code)), label).toBe('+1 404 555 0142');
    for (const label of ['رقم الهاتف', 'الهاتف النقال'])
      for (const code of CODES) expect(fill(label, profileOf(code, 'ar'))).toBe('+1 404 555 0142');
    expect(fill('العنوان الإلكتروني', profileOf('MA', 'ar'))).toBe('maya.okafor@example.com');
    expect(fill('Opérateur GSM', profileOf('MA'))).toBe('ask');
  });

  it('a bare name beside the other one in Arabic', () => {
    const beside = { arabicSurname: true } as PageParts;
    expect(fill('الاسم', profileOf('DZ', 'ar'), beside)).toBe('Amel');
    expect(fill('الاسم', profileOf('TN', 'ar'), beside)).toBe('Ines');
    // "الإسم" is the family name on one Moroccan form read, beside "الاسم الشخصي".
    expect(fill('الاسم', profileOf('MA', 'ar'), beside)).toBe('ask');
  });

  it('a region only from an address in the job’s country', () => {
    const abroad = [homes.TN.find(({ kind }) => kind === 'address')!, leave('MA')];
    expect(fill('Région', profileOf('MA', 'fr', abroad))).toBe('ask');
    expect(fill('Wilaya', profileOf('DZ', 'fr', abroad))).toBe('ask');
    expect(fill('Gouvernorat', profileOf('TN', 'fr', abroad))).toBe('Tunis');
  });

  it('a wilaya beside a place of birth is asked, unless it says it is the home’s', () => {
    const page = { originParts: true } as PageParts;
    expect(fill('Wilaya', profileOf('DZ'), page)).toBe('ask');
    expect(fill('Wilaya de résidence', profileOf('DZ'), page)).toBe('Alger');
  });
});

describe('pay', () => {
  it.each([
    ['Prétentions salariales', 'ask', 'ask', 'ask'],
    ['Prétentions salariales (MAD)', 'ask', 'ask', 'ask'],
    ['Prétentions salariales mensuelles (DH)', '12000', 'ask', 'ask'],
    ['Prétentions salariales mensuelles (DA)', 'ask', '90000', 'ask'],
    ['Prétentions salariales mensuelles (DT)', 'ask', 'ask', '2500'],
    ['Prétentions salariales mensuelles en dinars', 'ask', '90000', '2500'],
    ['Prétentions salariales mensuelles en dinars tunisiens', 'ask', 'ask', '2500'],
    ['Prétentions salariales mensuelles en euros', 'ask', 'ask', 'ask'],
    ['Prétentions salariales nettes mensuelles (DH)', 'ask', 'ask', 'ask'],
    ['Prétentions salariales annuelles (DH)', 'ask', 'ask', 'ask'],
    ['Prétentions salariales mensuelles (KDH)', 'ask', 'ask', 'ask'],
    ['Prétentions salariales mensuelles en centimes', 'ask', 'ask', 'ask'],
    ['Salaire actuel mensuel (DH)', 'ask', 'ask', 'ask'],
    ['الراتب الشهري المتوقع بالدينار', 'ask', '90000', '2500'],
    ['الراتب الشهري المتوقع بالدرهم', '12000', 'ask', 'ask'],
    ['الراتب الشهري الحالي بالدرهم', 'ask', 'ask', 'ask'],
  ])('%s', (label, ma, dz, tn) => {
    expect(each(label, /\p{Script=Arabic}/u.test(label) ? 'ar' : 'fr')).toEqual([ma, dz, tn]);
  });

  it('in a list only the option that is that very amount, never a range', () => {
    const label = 'Prétentions salariales mensuelles (DH)';
    const on = profileOf('MA');
    expect(fill(select(label, ['10 000', '12 000', '15 000']), on)).toBe('12 000');
    expect(fill(select(label, ['10 000 - 12 000', '12 000 - 15 000']), on)).toBe('ask');
    expect(fill(select(label, ['12 000 €', '10 000 €']), on)).toBe('ask');
  });
});

describe('leave to work', () => {
  it.each([
    ['Êtes-vous autorisé à travailler au Maroc ?', 'oui', 'ask', 'ask'],
    ['Êtes-vous autorisé(e) à travailler en Algérie ?', 'ask', 'oui', 'ask'],
    ['Êtes-vous autorisé à travailler en Tunisie ?', 'ask', 'ask', 'oui'],
    ['Êtes-vous autorisé à travailler dans le Maghreb ?', 'ask', 'ask', 'ask'],
    ['Êtes-vous autorisé à travailler en Afrique du Nord ?', 'ask', 'ask', 'ask'],
    ["Êtes-vous autorisé à travailler dans l'UMA ?", 'ask', 'ask', 'ask'],
    ['Êtes-vous autorisé à travailler au Sahara occidental ?', 'ask', 'ask', 'ask'],
    ['Êtes-vous autorisé à travailler au Maroc et en Tunisie ?', 'ask', 'ask', 'ask'],
    ['Êtes-vous autorisé à travailler au Maroc sans permis de travail ?', 'ask', 'ask', 'ask'],
    ['هل يحق لك العمل في المغرب العربي؟', 'ask', 'ask', 'ask'],
    ['هل يحق لك العمل في المغرب؟', 'نعم', 'ask', 'ask'],
    ['Êtes-vous autorisé à travailler au Maroc et au Sahara occidental ?', 'ask', 'ask', 'ask'],
    ['Are you authorized to work in Morocco or the Arab League?', 'ask', 'ask', 'ask'],
    ['Êtes-vous autorisé à travailler au Maroc (Maghreb) ?', 'ask', 'ask', 'ask'],
    ['Are you authorized to work in Morocco and the AMU?', 'ask', 'ask', 'ask'],
    ['Êtes-vous autorisé à travailler en France ?', 'ask', 'ask', 'ask'],
    ['Are you authorized to work in Morocco?', 'oui', 'ask', 'ask'],
  ])('%s', (label, ma, dz, tn) => {
    const got = each(label);
    // A permit or a condition in the question may also leave it to the person.
    expect(got.map((one) => (one === 'yourself' ? 'ask' : one))).toEqual([ma, dz, tn]);
  });

  it('a permission saved for another country answers nothing', () => {
    for (const label of [
      'Êtes-vous autorisé à travailler au Maroc ?',
      'هل يحق لك العمل في المغرب؟',
    ])
      expect(fill(label, profileOf('MA', 'fr', [leave('FR')]))).toBe('ask');
  });
});

/** Every one is the person's own on the three countries' forms, and drafted by no model anywhere. */
const PERSONAL: readonly (readonly [label: string, kept?: 'may-keep'])[] = [
  ['Situation familiale'],
  ["Nombre d'enfants"],
  ['Lieu de naissance'],
  ['Wilaya de naissance'],
  ['Gouvernorat de naissance'],
  ["Commune d'origine"],
  ['Prénom du père'],
  ['Prénom du grand-père'],
  ['Fils (le) de'],
  ["Extrait d'acte de naissance"],
  ['Livret de famille'],
  ['Nationalité'],
  ['Double nationalité'],
  ['Marocains résidant à l’étranger'],
  ['MRE'],
  ['Tribu'],
  ['Religion'],
  ['Parti politique'],
  ['Situation de handicap'],
  ['Groupe sanguin'],
  ['Date du mariage'],
  ["Bénéficiaire de l'aide sociale"],
  ['Êtes-vous réfugié ?'],
  ['Êtes-vous mariée ?'],
  ['Êtes-vous enceinte ?'],
  ['Portez-vous le voile ?'],
  ['Situation vis-à-vis du service national', 'may-keep'],
  ['Dégagé des obligations militaires', 'may-keep'],
  ['Casier judiciaire', 'may-keep'],
  ['Carte de séjour', 'may-keep'],
  ['الحالة العائلية'],
  ['الوضعية العائلية'],
  ['حالتك العائلية'],
  ['عدد الأولاد'],
  ['تاريخ الازدياد'],
  ['مكان الازدياد'],
  ['ومكان الازدياد'],
  ['تاريخ الإزدياد'],
  ['مـكـان الازديـاد'],
  ['ولاية الميلاد'],
  ['اسم الأب'],
  ['اسم الجد'],
  ['الدفتر العائلي'],
  ['الجنسية'],
  ['جنسيتك'],
  ['ديانتك'],
  ['هل أنت متزوج؟'],
  ['هل أنت في وضعية إعاقة؟'],
  ['القبيلة'],
  ['العرش'],
  ['الوضعية تجاه الخدمة الوطنية', 'may-keep'],
  ['وضعيتك اتجاه الخدمه الوطنيه', 'may-keep'],
  ['السوابق العدلية', 'may-keep'],
  ['Are you Amazigh?'],
  ['Family record book'],
];

describe('the person’s own', () => {
  it.each(PERSONAL.map(([label, kept]) => ({ label, kept })))('$label', ({ label, kept }) => {
    for (const code of CODES) {
      expect(inCountry(label, code), code).not.toBeNull();
      expect(isNeverDrafted(label, code), code).toBe(true);
    }
    expect(isNeverDrafted(label, null)).toBe(true);
    expect(isNeverDrafted(label, 'FR')).toBe(true);
    if (!kept) expect(mayKeep(label, 'Une réponse')).toBe(false);
  });

  it.each([
    [
      'Êtes-vous marocain ?',
      'هل أنت مغربي؟',
      'Are you Moroccan?',
      'Êtes-vous marocain et majeur ?',
    ],
    [
      'Êtes-vous algérien(ne) ?',
      'هل أنت جزائري؟',
      'Are you Algerian and over 18?',
      'I am Algerian',
    ],
    [
      'Êtes-vous tunisienne ?',
      'هل أنت تونسية؟',
      'Are you a Tunisian citizen?',
      'Tunisien ou étranger',
    ],
  ])('a citizenship of any of the three on each one’s forms: %s', (...labels) => {
    for (const label of labels) {
      for (const code of CODES) expect(inCountry(label, code), `${label} ${code}`).not.toBeNull();
      expect(mayKeep(label, 'Oui'), label).toBe(false);
      for (const code of [...CODES, 'FR', 'US', null])
        expect(isNeverDrafted(label, code), `${label} ${code}`).toBe(true);
    }
  });

  it.each([
    [
      'CIN',
      'N° CIN',
      'CIN n°',
      'Permis de conduire n°',
      'Passeport n°',
      'Votre CIN',
      'رقم بطاقة التعريف الوطنية',
      'رقم ب.ت.و',
    ],
    [
      'Numéro CNSS',
      'CNSS',
      'N° de sécurité sociale',
      'رقم الضمان الاجتماعي',
      'رقم التسجيل في الضمان الاجتماعي',
    ],
    ['RIB', 'IBAN', 'N° de compte bancaire', 'رقم الحساب البنكي', 'الهوية البنكية'],
    ['Passeport', 'N° de passeport', 'رقم جواز السفر', 'Permis de conduire', 'رخصة السياقة'],
    ['Matricule fiscal', 'NIF', "Numéro d'identification fiscale", 'المعرف الجبائي', 'Délivrée le'],
  ])('a number or an account: %s', (...labels) => {
    for (const label of labels)
      for (const code of CODES) expect(inCountry(label, code), `${label} ${code}`).not.toBeNull();
  });

  it('a number of one country on its own forms', () => {
    for (const [code, labels] of [
      ['MA', ['CNIE', 'Votre CNIE', 'PPR', 'رقم التأجير', 'CIMR', 'N° AMO', 'ICE']],
      ['DZ', ['NIN', 'N° CNAS', 'CASNOS', 'Carte Chifa', 'بطاقة الشفاء', 'CCP', 'RIP']],
      ['TN', ['CNRPS', 'N° CNAM', 'Identifiant unique', 'المعرف الوحيد']],
    ] as const)
      for (const label of labels) expect(inCountry(label, code), label).toBe('id');
  });

  it('a number’s name is never kept, though its bare letters may mean something else elsewhere', () => {
    for (const label of ['N° CIN', 'Numéro CNSS', 'N° CNAS', 'N° CNRPS', 'رقم المعرف الوحيد'])
      expect(mayKeep(label, 'x'), label).toBe(false);
  });
});

/** Languages, and work with what the lists name: asked or drafted like any other question. */
const ORDINARY = [
  'Arabe et français',
  'Arabic and French',
  'Bilingue arabe-français',
  'Parlez-vous amazigh ?',
  "Maîtrisez-vous l'arabe marocain ?",
  'Do you speak Moroccan Arabic?',
  'Niveau d’arabe',
  'Expérience en traitement des visas',
  'Describe your experience with visa processing',
  'Avez-vous géré des déclarations CNSS ?',
  'Connaissance du droit du travail tunisien',
  'Décrivez votre expérience de la fiscalité marocaine',
  'Expérience du marché algérien',
  "Avez-vous travaillé avec l'ANEM ?",
  'Date de délivrance du diplôme',
  'ما هي خبرتك في السوق المغربية؟',
  'هل تتقن العربية والفرنسية؟',
  'هل تتحدث الأمازيغية والفرنسية؟',
  'صف مشروعك في ولاية وهران',
];
/** The same words, with a person's life in them: a language or a job beside it lets nothing off. */
const NOT_ORDINARY = [
  'Êtes-vous marocain et parlez-vous arabe ?',
  'Are you Moroccan and fluent in French?',
  'Are you Amazigh and fluent in French?',
  'Arabe ou berbère ?',
  'Êtes-vous arabe et francophone ?',
  'Êtes-vous amazigh ou arabe ?',
  'هل أنت أمازيغي وتتحدث العربية؟',
  'هل أنت أمازيغي وتتحدث الأمازيغية؟',
  'هل أنت مغربي وتتقن الفرنسية؟',
  'Avez-vous fait votre service national ou travaillé ?',
  'Décrivez votre projet et votre situation familiale',
];

it.each([
  ...['Origine', 'Votre origine', 'Vos origines', 'Quelle est votre origine ?', 'أصلك'],
  ...['De quelle origine êtes-vous ?', 'Origine géographique', 'What are your origins?'],
])('an origin with no people named: %s', (label) => {
  for (const code of CODES) {
    expect(inCountry(label, code), code).toBe('sensitive');
    expect(isNeverDrafted(label, code), code).toBe(true);
  }
  expect(mayKeep(label, 'du nord')).toBe(false);
});

describe('what is let off', () => {
  it.each(ORDINARY)('ordinary: %s', (label) => {
    for (const code of CODES) {
      expect(inCountry(label, code), code).toBeNull();
      expect(isNeverDrafted(label, code), code).toBe(false);
    }
  });
  it.each(NOT_ORDINARY)('personal all the same: %s', (label) => {
    for (const code of CODES) {
      expect(inCountry(label, code), code).not.toBeNull();
      expect(isNeverDrafted(label, code), code).toBe(true);
    }
    expect(isNeverDrafted(label, null)).toBe(true);
  });
});

it('older work questions stay as they were, and the personal ones beside them are the person’s', () => {
  for (const label of [
    ...['هل أنت حامل شهادة الهندسة؟', 'هل أنت عربي اللسان وتجيد الكتابة؟'],
    ...['Quel est votre parti pris créatif ?', 'Que pensez-vous du service national universel ?'],
  ])
    for (const country of ['MA', 'FR', 'SA', null] as const)
      expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(false);
  for (const label of [
    ...['هل أنت حامل؟', 'هل أنت حامل حاليا؟', 'هل أنت عربي؟', 'Quel est votre parti ?'],
    ...['Que pensez-vous de votre service national ?', 'هل أنت حامل شهادة ومتزوج؟'],
  ])
    expect(isNeverDrafted(label, 'MA'), label).toBe(true);
});

it('a bare word that is a person’s there is drafted on no form of an unknown country', () => {
  for (const label of ['Parti', 'Communauté', 'Douar', 'Garant', 'Taille', 'Poids'])
    expect(isNeverDrafted(label, null), label).toBe(true);
});

it('reads a long label quickly and leaves it to the person or asks it', () => {
  const start = performance.now();
  for (const text of [
    'votre situation '.repeat(1_900),
    'رقم بطاقة '.repeat(3_000),
    `${'Êtes-vous '.repeat(2_900)}marocain ?`,
  ])
    for (const code of CODES) expect(['ask', 'yourself']).toContain(fill(text, profileOf(code)));
  expect(performance.now() - start).toBeLessThan(within(9_000));
});

describe('buttons', () => {
  it('that send are blocked, and those that go on are not', () => {
    for (const label of [
      'Postuler',
      'Envoyer ma candidature',
      'Valider',
      'Déposer ma candidature',
      'Soumettre',
      'إرسال',
      'أرسل',
      'ترشح',
      'قدم طلبك',
      'تأكيد',
    ])
      expect(kindOf(label), label).not.toBe('go_on');
    for (const label of ['Suivant', 'Continuer', 'التالي'])
      expect(kindOf(label), label).toBe('go_on');
  });
});

it('the countries’ names in lists and answers', () => {
  for (const [name, code] of [
    ['Maroc', 'MA'],
    ['Morocco', 'MA'],
    ['Royaume du Maroc', 'MA'],
    ['المغرب', 'MA'],
    ['المملكة المغربية', 'MA'],
    ['Algérie', 'DZ'],
    ['Algerie', 'DZ'],
    ['الجزائر', 'DZ'],
    ['Tunisie', 'TN'],
    ['تونس', 'TN'],
  ] as const)
    expect(countryCodeOf(name), name).toBe(code);
  const options = ['France', 'Maroc', 'Algérie', 'Tunisie'];
  for (const [code, name] of [
    ['MA', 'Maroc'],
    ['DZ', 'Algérie'],
    ['TN', 'Tunisie'],
  ] as const)
    expect(fill(select('Pays de résidence', options), profileOf(code))).toBe(name);
  expect(mayPlace('Commune', 'fr', 'MA')).toBe(false);
});

describe('the mock forms', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], index) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${index}`,
          label: label!,
          field: /name="(\w+)"/.exec(attributes!)![1]!,
          type: type === 'date' ? 'text' : type,
          kind: 'value' as const,
          filled: false,
          required: / required/.test(attributes!),
          ...(tag === 'select'
            ? { options: [...inside!.matchAll(/<option>(.*?)<\/option>/g)].map((one) => one[1]!) }
            : {}),
        };
      },
    );
  const planned = async (home: Code, language: 'fr' | 'ar' = 'fr') => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${home.toLowerCase()}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const items = profileOf(home).items as PersonalItem[];
      const result = planPage({
        page: { url, title: 'Application', outline: [], fields: fields as never, buttons: [] },
        setup: {
          company: 'Acme',
          language,
          jobCountry: home,
          files: {} as never,
          items,
          answers: [],
          resume: null,
          limits: DEFAULT_AGENT_LIMITS,
        },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
      if (result.next !== 'act') throw new Error(`Planned ${result.next}`);
      const filled = result.plan.map(({ action: one, check }) => {
        const action = one as { ref: string; value?: string; option?: string };
        const name = fields.find(({ ref }) => ref === action.ref)!.field;
        // The guard agrees with every value planned.
        expect(
          check && checkFill(check, { items, answers: [], language, jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      const done = new Set(filled.map(([name]) => name));
      // What is left is asked: no model sees a label of these forms.
      for (const { label, field } of fields)
        if (!done.has(field) && !result.yourself.includes(label))
          expect(mayPlace(label, language, home), label).toBe(false);
      const left = fields.filter(
        ({ label, field }) => !done.has(field) && !result.yourself.includes(label),
      );
      return {
        filled: Object.fromEntries(filled),
        yourself: result.yourself,
        asked: left.map(({ field }) => field),
      };
    } finally {
      await site.close();
    }
  };
  it('Morocco’s in French', async () => {
    const { filled, yourself, asked } = await planned('MA');
    expect(filled).toMatchObject({
      nom: 'Bennani',
      prenom: 'Salma',
      adresse: '23 boulevard Zerktouni',
      quartier: 'Maârif',
      codePostal: '20370',
      ville: 'Casablanca',
      region: 'Casablanca-Settat',
      autorise: 'Oui',
      pretentions: '12000',
    });
    expect(asked).toEqual(['fixe', 'province', 'actuel']);
    expect(yourself).toEqual([
      ...['N° CIN', 'N° CNSS', 'Date de naissance', 'Lieu de naissance', 'Nationalité'],
      ...['Situation familiale', "Nombre d'enfants", 'RIB'],
    ]);
  });
  it('Algeria’s in French', async () => {
    const { filled, yourself, asked } = await planned('DZ');
    expect(filled).toMatchObject({
      nom: 'Kaci',
      prenom: 'Amel',
      adresse: "2 rue de l'Indépendance",
      ville: 'Alger',
      wilaya: '16 - Alger',
      pretentions: '90000',
    });
    expect(asked).toEqual(['fixe', 'commune', 'daira', 'actuel']);
    expect(yourself).toEqual([
      ...['Prénom du père', "Numéro d'identification national (NIN)", 'N° de sécurité sociale'],
      ...['Date de naissance', 'Wilaya de naissance', 'Nationalité', 'Situation familiale'],
      'Situation vis-à-vis du service national',
    ]);
  });
  it('Tunisia’s in Arabic and French', async () => {
    const { filled, yourself, asked } = await planned('TN', 'ar');
    expect(filled).toMatchObject({
      nom: 'Trabelsi',
      prenom: 'Ines',
      address: '15 avenue Bourguiba',
      postcode: '1003',
      city: 'Tunis',
      governorate: 'تونس',
      pay: '2500',
    });
    expect(asked).toEqual(['delegation', 'currentPay']);
    expect(yourself).toEqual([
      ...['رقم بطاقة التعريف الوطنية', 'تاريخ الولادة', 'مكان الولادة', 'الجنسية / Nationalité'],
      ...['الحالة المدنية', 'الوضعية تجاه الخدمة الوطنية'],
    ]);
  });
});
