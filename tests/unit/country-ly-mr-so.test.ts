import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { FormLanguage } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { mauritanianPayFits, namesZoneHere, scriptOfNameHere } from '../../src/main/fill/ly-mr-so';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { draftDetails, draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['LY', 'MR', 'SO'] as const;
type Code = (typeof CODES)[number];
/** Every country asked in the tests of what is kept and drafted: the three, some released, and none known. */
const EVERYWHERE = [...CODES, 'US', 'FR', 'MU', null];

const at = (
  location: string,
  {
    url = 'https://jobs.example.com/1',
    formLanguage = 'en',
    home = null,
  }: { url?: string; formLanguage?: string; home?: string | null } = {},
) => jobCountryOf({ location, url, formLanguage, home });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const pay = (salaryAmount: number, salaryCurrency: string, salaryPeriod = 'month') =>
  item('availability', { salaryAmount, salaryPeriod, salaryCurrency });
const permit = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
const homes: Record<Code, PersonalItem[]> = {
  LY: [
    item('person', { firstName: 'Salma', middleName: '', lastName: 'Zwai', country: 'LY' }),
    item('address', {
      street: '14 Dubai Street',
      area: 'Al-Fuwayhat',
      city: 'Benghazi',
      region: 'Benghazi',
      postalCode: '',
      country: 'LY',
    }),
    item('phone', { number: '+218 91 234 5678', primary: true }),
    pay(4200, 'LYD'),
    permit('LY'),
  ],
  MR: [
    item('person', { firstName: 'Mariem', middleName: '', lastName: 'Salem', country: 'MR' }),
    item('address', {
      street: '25 rue de l’Ambassade du Sénégal',
      area: 'Ilot K',
      city: 'Nouakchott',
      region: 'Nouakchott Ouest',
      postalCode: '',
      country: 'MR',
    }),
    item('phone', { number: '+222 36 12 34 56', primary: true }),
    pay(18_000, 'MRU'),
    permit('MR'),
  ],
  SO: [
    item('person', { firstName: 'Hodan', middleName: '', lastName: 'Warsame', country: 'SO' }),
    item('address', {
      street: 'Maka al-Mukarama Road',
      area: 'Hodan',
      city: 'Mogadishu',
      region: 'Banadir',
      postalCode: '',
      country: 'SO',
    }),
    item('phone', { number: '+252 61 234 5678', primary: true }),
    pay(1100, 'USD'),
    permit('SO'),
  ],
};
const formOf = { LY: 'en', MR: 'fr', SO: 'en' } as const;
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  language: FormLanguage = formOf[home],
  changed: PersonalItem[] = [],
): Profile => ({
  items: [
    ...others,
    ...homes[home].filter(({ kind }) => !changed.some((one) => one.kind === kind)),
    ...changed,
  ],
  bank: () => null,
  language,
  now: new Date('2026-12-29T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const pick = (label: string, options: string[], on: Profile) =>
  fill({ label, type: 'select', options }, on);
/** Every label at once, so a failure shows them all. */
const all = (labels: readonly string[], on: Profile) =>
  Object.fromEntries(labels.map((label) => [label, fill(label, on)]));
const same = (labels: readonly string[], value: string) =>
  Object.fromEntries(labels.map((label) => [label, value]));

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.verified, code).toBe(false);
      expect(resumeConventions(code)).toMatchObject({ note: false });
      expect(pack.sources.length, code).toBeGreaterThan(2);
      const ids = [...pack.idFields, ...pack.sensitiveQuestions].map(({ id }) => id);
      expect(new Set(ids).size, code).toBe(ids.length);
    }
    expect(packFor('LY')!.formLanguages).toEqual(['ar', 'en']);
    expect(packFor('MR')!.formLanguages).toEqual(expect.arrayContaining(['fr', 'ar']));
    expect(packFor('SO')!.formLanguages).toEqual(expect.arrayContaining(['en', 'ar']));
  });

  it('know the countries by their other names, and Mauritania is never Mauritius', () => {
    for (const [code, names] of [
      ['LY', ['Libya', 'State of Libya', 'Libye', 'ليبيا', 'دولة ليبيا']],
      ['MR', ['Mauritania', 'Mauritanie', 'Islamic Republic of Mauritania', 'موريتانيا']],
      ['MU', ['Mauritius', 'Maurice']],
      ['SO', ['Somalia', 'Federal Republic of Somalia', 'Somalie', 'الصومال']],
    ] as const)
      for (const name of names) expect(countryCodeOf(name), name).toBe(code);
    for (const name of ['Somaliland', 'Puntland', 'Tripoli', 'Western Sahara (occupied)'])
      expect(countryCodeOf(name), name).toBeNull();
  });
});

/** Whole questions about the person: left to them there, never kept and never drafted anywhere. */
const PERSONAL: Record<'en' | 'ar' | 'fr', readonly string[]> = {
  en: [
    ...['What is your clan?', 'Sub-clan', 'Your clan affiliation', 'Which clan are you from?'],
    ...['Are you from a minority clan?', 'Do you belong to a minority clan?', 'Clan/Sub-clan'],
    ...['Are you Hawiye?', 'Under the 4.5 formula, which clan do you represent?', 'Qabiil'],
    ...['Are you Haratin?', 'Are you a Moor?', 'Are you a descendant of slaves?'],
    ...['Are you an IDP?', 'Are you a returnee?', 'IDP status', 'Have you ever been displaced?'],
    ...['Have you ever been a member of a militia?', 'Have you ever joined an armed group?'],
    ...['Are you a former combatant?', 'Have you ever had contact with Al-Shabaab?'],
    ...[
      'Did you fight in the revolution?',
      'Have you ever been detained?',
      'Family booklet number',
    ],
    ...[
      'Are you Libyan?',
      'Are you Somali?',
      'Are you Mauritanian?',
      'Are you Somali and over 18?',
    ],
    ...['Tell us about your life as a refugee', 'Tell us about your displacement'],
  ],
  ar: [
    ...['القبيلة', 'ما هي قبيلتك؟', 'العشيرة', 'اسم القبيلة', 'الانتماء القبلي', 'فخذك'],
    ...['هل أنت من الحراطين؟', 'هل أنت أمازيغي؟', 'هل أنت من الطوارق؟', 'هل أنت من تاورغاء؟'],
    ...['هل أنت نازح؟', 'هل أنت من النازحين؟', 'هل أنت لاجئ؟', 'مكان النزوح', 'هل هجرت من بيتك؟'],
    ...['هل كنت عضوا في كتيبة؟', 'هل انتميت إلى ميليشيا؟', 'هل شاركت في ثورة 17 فبراير؟'],
    ...['هل سبق اعتقالك؟', 'رقم كتيب العائلة', 'كتيب العائلة', 'هل أنت ليبي؟', 'هل أنت صومالي؟'],
    ...['هل أنت موريتاني؟', 'الانتماء السياسي'],
  ],
  fr: [
    ...['Votre tribu', 'Quelle est votre tribu ?', 'Appartenance tribale', 'Êtes-vous haratine ?'],
    ...['Êtes-vous maure ?', 'Êtes-vous réfugié ?', 'Statut de réfugié', 'Votre ethnie'],
    ...['Êtes-vous rapatrié du Sénégal ?', "Membre d'un parti", 'Êtes-vous mauritanien ?'],
    ...['Votre communauté', 'Sous-tribu', 'Avez-vous été détenu ?'],
  ],
};
/** The same, which other countries' forms may keep, as before: no model drafts one anywhere. */
const ASKED_ELSEWHERE = {
  LY: ['Clan', 'Tribe', 'Lineage', 'Mother tongue', 'Marital status', 'Family status'],
  MR: [
    ...['Tribu', 'Ethnie', 'Wilaya de naissance', "Wilaya d'origine", 'Moughataa de naissance'],
    ...['Situation familiale', "Nombre d'enfants", 'Nom du père', 'Prénom du grand-père'],
    ...['Service militaire', 'Extrait de naissance', 'Livret de famille', 'Lieu de naissance'],
  ],
  SO: ['Clan', 'Tribe', "Mother's name", "Grandfather's name", 'Number of children', 'Religion'],
} as const;

describe('what is left to the person', () => {
  it.each(['en', 'ar', 'fr'] as const)(
    'whole personal questions in %s, never kept or drafted on any form',
    (language) => {
      const codes: readonly Code[] = language === 'fr' ? ['MR'] : CODES;
      for (const code of codes) {
        const left = PERSONAL[language].filter(
          // One's own nationality is asked by the country's own words.
          (label) =>
            fill(label, profileOf(code, code, language)) !== 'yourself' &&
            !/liby?an|libyen|somali|mauritan|ليبي|صومالي|موريتاني/iu.test(label),
        );
        expect(left, code).toEqual([]);
      }
      for (const label of PERSONAL[language]) {
        expect(mayKeep(label, 'Some words'), label).toBe(false);
        for (const country of EVERYWHERE) {
          expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
          expect(draftRefusal(label, country), `${label} ${country}`).not.toBeNull();
        }
        // One saved before this version is read by no model.
        for (const kind of ['custom', 'answer'] as const)
          expect(draftDetails([item(kind, { question: label, answer: 'Words' })]), label).toEqual(
            [],
          );
      }
    },
    within(20_000),
  );

  it('citizenship, by the country’s own words', () => {
    for (const [code, labels] of [
      ['LY', ['Are you Libyan?', 'Libyan / Non-Libyan', 'هل أنت ليبي؟', 'ليبي / غير ليبي']],
      ['MR', ['Êtes-vous mauritanien ?', 'Mauritanien / Étranger', 'هل أنت موريتاني؟']],
      ['SO', ['Are you Somali?', 'Are you Somali and over 18?', 'هل أنت صومالي؟']],
    ] as const)
      for (const label of labels)
        expect(fill(label, profileOf(code)), `${label} ${code}`).toBe('yourself');
  });

  it('questions other countries ask too, never drafted', () => {
    for (const code of CODES)
      for (const label of ASKED_ELSEWHERE[code]) {
        expect(fill(label, profileOf(code)), `${label} ${code}`).toBe('yourself');
        for (const country of [code, null])
          expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
      }
  });

  it('ID numbers and accounts, by their labels', () => {
    const labels: Record<Code, readonly string[]> = {
      LY: [
        ...[
          'National number',
          'National ID number',
          'Passport number',
          'IBAN',
          'Bank account number',
        ],
        ...['Family Booklet Number', 'الرقم الوطني', 'رقم كتيب العائلة', 'رقم جواز السفر'],
        ...['رقم الحساب البنكي', 'رقم الضمان الاجتماعي', 'الرقم الضريبي'],
      ],
      MR: [
        ...['NNI', 'Numéro NNI', "Numéro national d'identification", 'Numéro CNSS', 'NIF'],
        ...['Numéro de passeport', 'RIB', 'IBAN', 'Bankily', 'Masrvi', 'الرقم الوطني للتعريف'],
      ],
      SO: [
        ...['NIN', 'NIRA number', 'National ID number', 'eAqoonsi number', 'Passport number'],
        ...['EVC Plus number', 'Zaad number', 'Sahal number', 'eDahab number', 'Premier Wallet'],
        ...['Merchant number', 'Bank account number'],
      ],
    };
    const through = CODES.flatMap((code) =>
      labels[code]
        .filter((label) => yourselfReason(label, formOf[code], code) === null)
        .map((label) => `${code}: ${label}`),
    );
    expect(through).toEqual([]);
  });

  it('but not ordinary work questions', () => {
    for (const label of [
      ...['Why do you want to work here?', 'Are you fluent in Somali?'],
      ...['How would you report on armed groups?', 'Have you worked with returnees?'],
      ...['Describe your research on clans', 'لماذا ترغب في العمل معنا؟', 'صف بحثك عن القبائل'],
      ...['Décrivez vos recherches sur les tribus', 'Décrivez un projet mené avec une ONG'],
    ])
      for (const country of ['LY', 'MR', 'SO', 'US', null])
        expect(draftRefusal(label, country), `${label} ${country}`).toBeNull();
  });

  it('and a work question never hides a personal one in the same label', () => {
    for (const label of [
      'Describe your experience with IDP camps. Are you an IDP?',
      'Describe a clan mediation you led, and what is your clan?',
      'Are you fluent in Somali and which clan are you from?',
      'صف خبرتك في العمل مع النازحين. هل أنت نازح؟',
      'Décrivez un projet mené avec une tribu nomade. Quelle est votre tribu ?',
    ])
      for (const country of EVERYWHERE)
        expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
  });

  it('with Arabic written in a hurry, with marks or with a prefix', () => {
    for (const label of [
      ...['القبيله', 'القَبِيلة', 'القـبـيـلة', 'والقبيلة', 'بالقبيلة', 'قبيلتك', 'قبيلته'],
      ...['هل انت نازح', 'وهل أنت نازح؟', 'هل أنتِ نازحة؟', 'عشيرتك', 'قبیلتک'],
    ])
      for (const code of CODES)
        expect(fill(label, profileOf(code, code, 'ar')), `${label} ${code}`).toBe('yourself');
  });
});

describe('other countries’ forms', () => {
  it('leave a word of these three to the person only here', () => {
    for (const label of ['Merchant number', 'Zaad', 'Sahal', 'Fraction', 'Beel', 'Jilib'])
      for (const country of ['US', 'GB', 'FR', 'EG', 'SA', 'MU', 'LB'])
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBeNull();
  });
  it('fill no wilaya, shabiya or region from an address of these three', () => {
    for (const label of ['Wilaya', 'Shabiya', 'Gobol'])
      for (const code of CODES) expect(fill(label, profileOf(code, 'US', 'en')), label).toBe('ask');
  });
});

describe('the address', () => {
  it('has the parts Your details asks for', () => {
    for (const [code, count] of [
      ['LY', 22],
      ['MR', 15],
      ['SO', 18],
    ] as const)
      expect(addressLayout(code).regions.length, code).toBe(count);
  });

  it('is written without a postcode', () => {
    const line = (code: Code) =>
      addressLine(homes[code].find(({ kind }) => kind === 'address')!.data as never, 'en');
    expect(line('LY')).toContain('Benghazi');
    expect(line('MR')).toContain('Nouakchott');
    expect(line('SO')).toContain('Mogadishu');
  });

  it('fills the district, the wilaya and the region, in the form’s language', () => {
    expect(all(['Shabiya', 'District (Shabiya)'], profileOf('LY'))).toEqual(
      same(['Shabiya', 'District (Shabiya)'], 'Benghazi'),
    );
    expect(fill('الشعبية', profileOf('LY', 'LY', 'ar'))).toBe('بنغازي');
    const wilayas = ['Wilaya', 'Votre wilaya', 'Wilaya de résidence', 'Wilaya / Région'];
    expect(all(wilayas, profileOf('MR'))).toEqual(same(wilayas, 'Nouakchott Ouest'));
    expect(fill('الولاية', profileOf('MR', 'MR', 'ar'))).toBe('نواكشوط الغربية');
    expect(regionIn('MR', 'Trarza', 'ar')).toBe('الترارزة');
    const regions = ['Region', 'Region (Gobol)', 'Which region do you live in?'];
    expect(all(regions, profileOf('SO'))).toEqual(same(regions, 'Banaadir'));
    expect(fill('الإقليم', profileOf('SO', 'SO', 'ar'))).toBe('بنادر');
  });

  it('finds them in lists by the whole name only', () => {
    expect(regionOption('MR', 'Nouakchott Ouest', ['Nouakchott Nord', 'Nouakchott Ouest'])).toBe(
      'Nouakchott Ouest',
    );
    expect(
      regionOption('MR', 'Hodh Ech Chargui', ['Wilaya du Hodh El Gharbi', 'Trarza']),
    ).toBeNull();
    expect(regionOption('MR', 'Trarza', ['Wilaya du Trarza', 'Brakna'])).toBe('Wilaya du Trarza');
    expect(regionOption('SO', 'Bay', ['Bari', 'Bakool'])).toBeNull();
    expect(regionOption('SO', 'Bari', ['Bay', 'Bari'])).toBe('Bari');
    expect(regionOption('SO', 'Middle Juba', ['Lower Juba', 'Middle Shabelle'])).toBeNull();
    expect(regionOption('LY', 'Jabal al Gharbi', ['Jabal al Akhdar'])).toBeNull();
    // A list of towns or moughataas holds no wilaya.
    expect(pick('Wilaya', ['Ksar', 'Tevragh Zeina', 'Sebkha'], profileOf('MR'))).toBe('ask');
  });

  it('only from an address in the job’s own country', () => {
    expect(fill('Shabiya', profileOf('MR', 'LY', 'en'))).toBe('ask');
    expect(fill('Wilaya', profileOf('LY', 'MR', 'fr'))).toBe('ask');
    expect(fill('Region', profileOf('LY', 'SO', 'en'))).toBe('ask');
  });

  it('asks what Your details don’t keep, and lets no model place it', () => {
    const labels: Record<Code, readonly string[]> = {
      LY: [
        ...['District', 'Municipality', 'Baladiya', 'Mahalla', 'Region', 'Province', 'Governorate'],
        ...['Village', 'Building', 'Floor', 'P.O. Box', 'Postal address', 'Landline'],
        ...['Home phone', 'WhatsApp number', 'البلدية', 'المحلة', 'صندوق البريد', 'هاتف المنزل'],
      ],
      MR: [
        ...['Moughataa', 'Mouqataa', 'Commune', 'Département', 'Îlot', 'Lot', 'Village'],
        ...['Arrondissement', 'Wilaya ou commune', 'Boîte postale', 'Téléphone fixe', 'Immeuble'],
        ...['Wilaya souhaitée', "Wilaya d'affectation", 'المقاطعة', 'البلدية', 'رقم القطعة'],
      ],
      SO: [
        ...['District', 'Degmo', 'District (Degmo)', 'Federal Member State', 'State', 'Village'],
        ...['Zone', 'Camp name for delivery', 'Section', 'P.O. Box', 'Landline', 'Building'],
        ...['WhatsApp number', 'Hormuud number', 'الولاية', 'المديرية'],
      ],
    };
    for (const code of CODES) {
      const filled = labels[code].filter(
        (label) => !['ask', 'yourself'].includes(fill(label, profileOf(code))),
      );
      expect(filled, code).toEqual([]);
      const placed = labels[code].filter((label) => mayPlace(label, formOf[code], code));
      expect(placed, code).toEqual([]);
    }
  });

  it('fills the part of town', () => {
    expect(fill('Neighborhood', profileOf('LY'))).toBe('Al-Fuwayhat');
    expect(fill('Quartier', profileOf('MR'))).toBe('Ilot K');
    expect(fill('Neighbourhood', profileOf('SO'))).toBe('Hodan');
  });
});

describe('names', () => {
  it('fill, with "اللقب" the family name in Libya', () => {
    expect(fill('اللقب', profileOf('LY', 'LY', 'ar'))).toBe('Zwai');
    expect(fill('الاسم واللقب', profileOf('LY', 'LY', 'ar'))).toBe('Salma Zwai');
    expect(fill('الاسم العائلي', profileOf('MR', 'MR', 'ar'))).toBe('Salem');
    expect(fill('Nom et prénom', profileOf('MR'))).toBe('Salem Mariem');
    expect(fill('Prénom', profileOf('MR'))).toBe('Mariem');
    expect(fill('Full Name', profileOf('SO'))).toBe('Hodan Warsame');
  });

  it('only in the letters asked for, and never as a paper writes them', () => {
    for (const label of ['Name in Arabic', 'Full Name (Arabic)', 'الاسم بالعربية'])
      for (const code of ['LY', 'SO'] as const)
        expect(fill(label, profileOf(code)), `${label} ${code}`).toBe('ask');
    expect(fill('Nom en arabe', profileOf('MR'))).toBe('ask');
    expect(fill('Full Name in English', profileOf('LY'))).toBe('Salma Zwai');
    for (const label of ['Full Name (as in your Passport/I.D.)', 'Name as in passport'])
      for (const code of ['LY', 'SO'] as const)
        expect(fill(label, profileOf(code)), `${label} ${code}`).toMatch(/^(?:ask|yourself)$/);
    const inArabic = item('person', {
      firstName: 'سلمى',
      middleName: '',
      lastName: 'الزوي',
      country: 'LY',
    });
    expect(fill('Name in Arabic', profileOf('LY', 'LY', 'en', [inArabic]))).toBe('سلمى الزوي');
    expect(fill('Full Name in English', profileOf('LY', 'LY', 'en', [inArabic]))).toBe('ask');
    expect(scriptOfNameHere('الاسم بالفرنسية', 'MR')).toBe('latin');
    expect(scriptOfNameHere('الاسم بالفرنسية', 'LB')).toBeNull();
  });

  it('of three, four or an ancestor are the person’s', () => {
    for (const label of ["Father's name", "Grandfather's name", 'الاسم الرباعي', 'اسم الجد'])
      for (const code of CODES)
        expect(['ask', 'yourself'], `${label} ${code}`).toContain(fill(label, profileOf(code)));
    for (const label of ['Four-part name', 'Name (three names)', 'Third name', 'الاسم الثلاثي'])
      for (const code of ['LY', 'SO'] as const)
        expect(['ask', 'yourself'], `${label} ${code}`).toContain(fill(label, profileOf(code)));
  });

  it('of somebody else are never filled', () => {
    for (const label of ['Referee name', 'Next of kin phone', 'Line manager email', 'Sponsor name'])
      for (const code of ['LY', 'SO'] as const)
        expect(['ask', 'yourself'], label).toContain(fill(label, profileOf(code)));
  });
});

describe('pay', () => {
  it('fills by the month, in the money the label names', () => {
    for (const label of [
      'Expected monthly salary (LYD)',
      'Expected monthly salary in Libyan dinars',
    ])
      expect(fill(label, profileOf('LY')), label).toBe('4200');
    expect(fill('الراتب الشهري المتوقع بالدينار الليبي', profileOf('LY', 'LY', 'ar'))).toBe('4200');
    expect(fill('Prétentions salariales mensuelles (MRU)', profileOf('MR'))).toBe('18000');
    expect(fill('الراتب الشهري المتوقع بالأوقية الجديدة', profileOf('MR', 'MR', 'ar'))).toBe(
      '18000',
    );
    expect(fill('Expected monthly salary (USD)', profileOf('SO'))).toBe('1100');
    const shillings = profileOf('SO', 'SO', 'en', [pay(600_000, 'SOS')]);
    expect(fill('Expected monthly salary (SOS)', shillings)).toBe('600000');
    expect(fill('Expected monthly salary (Somaliland shillings)', shillings)).toBe('ask');
    expect(fill('Expected monthly salary (SLSH)', shillings)).toBe('ask');
    expect(fill('Expected monthly salary in shillings', shillings)).toBe('ask');
  });

  it('is asked with no money named, old ouguiyas, another money, period or part', () => {
    const asked: Record<Code, readonly string[]> = {
      LY: [
        ...['Expected monthly salary', 'Expected salary', 'Expected monthly salary ($)'],
        ...[
          'Expected monthly salary (USD)',
          'Expected yearly salary (LYD)',
          'Current salary (LYD)',
        ],
        ...['Expected salary (LYD)', 'Expected net monthly salary (LYD)'],
        ...['Basic monthly salary expected (LYD)', 'Total monthly package expected (LYD)'],
        ...['Expected monthly salary (Tunisian dinars)', 'الراتب الشهري المتوقع'],
      ],
      MR: [
        ...['Prétentions salariales', 'Prétentions salariales mensuelles', 'Salaire souhaité'],
        ...['Prétentions salariales mensuelles (UM)', 'Prétentions salariales mensuelles (MRO)'],
        ...['Prétentions salariales mensuelles en ouguiyas', 'Salaire actuel (MRU)'],
        ...['Prétentions salariales mensuelles en anciennes ouguiyas'],
        ...['Prétentions salariales annuelles (MRU)', 'Prétentions salariales (MRU)'],
        ...['Prétentions salariales mensuelles nettes (MRU)', 'الراتب الشهري المتوقع بالأوقية'],
        ...['Prétentions salariales mensuelles (EUR)', 'الراتب الشهري المتوقع'],
      ],
      SO: [
        ...['Expected monthly salary', 'Expected salary (USD)', 'Expected monthly salary ($)'],
        ...['Expected monthly salary (SOS)', 'Expected gross monthly salary (USD)'],
        ...['Current monthly salary (USD)', 'Expected daily rate (USD)', 'Per diem (USD)'],
      ],
    };
    for (const code of CODES)
      expect(all(asked[code], profileOf(code)), code).toEqual(same(asked[code], 'ask'));
  });

  it('reads a label of Mauritania only where the job is there', () => {
    const saved = { salaryAmount: 5, salaryPeriod: 'month', salaryCurrency: 'EUR' } as never;
    expect(mauritanianPayFits('Salaire', saved, 'FR')).toBe(true);
    expect(mauritanianPayFits('Salaire', saved, 'MR')).toBe(false);
    expect(mauritanianPayFits('Salaire mensuel (EUR ou MRU)', saved, 'MR')).toBe(false);
  });
});

describe('leave to work', () => {
  const yes = (label: string, on: Profile, options = ['Yes', 'No']) =>
    fill({ label, type: 'radio', options }, on);
  it('answers only for the one country the question names', () => {
    for (const [code, name] of [
      ['LY', 'Libya'],
      ['MR', 'Mauritania'],
      ['SO', 'Somalia'],
    ] as const) {
      expect(
        yes(`Are you legally authorized to work in ${name}?`, profileOf(code, code, 'en')),
      ).toBe('Yes');
      for (const other of [
        ...['Tunisia', 'Mauritius', 'Somaliland', 'Puntland', 'the Maghreb', 'the Arab Maghreb'],
        ...['the EAC', 'an IGAD country', 'Africa', 'the Middle East', 'the Sahel', 'MENA'],
        ...['the Arab League', 'Western Sahara', 'Cyrenaica', 'the Horn of Africa', 'Tripoli'],
      ])
        expect(
          yes(`Are you authorized to work in ${other}?`, profileOf(code, code, 'en')),
          `${other} ${code}`,
        ).toBe('ask');
      expect(
        yes(`Are you authorized to work in ${name} and Somaliland?`, profileOf(code, code, 'en')),
      ).toBe('ask');
    }
    expect(yes('Are you authorized to work in Mauritius?', profileOf('MR', 'MU', 'en'))).toBe(
      'ask',
    );
    expect(namesZoneHere('Somaliland', 'KE')).toBe(false);
  });

  it('in Arabic and French too', () => {
    const arabic = ['نعم', 'لا'];
    for (const [code, name] of [
      ['LY', 'ليبيا'],
      ['MR', 'موريتانيا'],
      ['SO', 'الصومال'],
    ] as const)
      expect(yes(`هل يحق لك العمل في ${name}؟`, profileOf(code, code, 'ar'), arabic), name).toBe(
        'نعم',
      );
    expect(yes('هل يحق لك العمل في المغرب العربي؟', profileOf('MR', 'MR', 'ar'), arabic)).toBe(
      'ask',
    );
    const french = ['Oui', 'Non'];
    expect(yes('Êtes-vous autorisé à travailler en Mauritanie ?', profileOf('MR'), french)).toBe(
      'Oui',
    );
    for (const other of ['à Maurice', 'au Sénégal', 'au Maghreb', "dans l'UMA", 'en Afrique'])
      expect(
        yes(`Êtes-vous autorisé à travailler ${other} ?`, profileOf('MR'), french),
        other,
      ).toBe('ask');
  });

  it('picks the country in a list by any of its names, never a neighbor', () => {
    const list = ['Libya', 'Mauritania', 'Mauritius', 'Somalia', 'Somaliland', 'Sudan'];
    expect(pick('Country', list, profileOf('LY'))).toBe('Libya');
    expect(pick('Country', list, profileOf('MR', 'MR', 'en'))).toBe('Mauritania');
    expect(pick('Country', list, profileOf('SO'))).toBe('Somalia');
    expect(pick('Country', ['Mauritius', 'Mali'], profileOf('MR', 'MR', 'en'))).toBe('ask');
    expect(pick('Pays', ['Maurice', 'Mali'], profileOf('MR'))).toBe('ask');
    expect(pick('Pays', ['Maurice', 'Mauritanie'], profileOf('MR'))).toBe('Mauritanie');
    expect(pick('Country', ['Somaliland', 'Ethiopia'], profileOf('SO'))).toBe('ask');
    expect(pick('البلد', ['ليبيا', 'تونس'], profileOf('LY', 'LY', 'ar'))).toBe('ليبيا');
  });
});

describe('dates and years', () => {
  it('never fill a hijri date, and read years with one thing apart from all of them', () => {
    for (const label of ['Date of birth (Hijri)', 'تاريخ الميلاد (هجري)', 'Start date (Hijri)'])
      for (const code of ['LY', 'SO'] as const)
        expect(['ask', 'yourself'], label).toContain(fill(label, profileOf(code)));
    for (const label of [
      ...['Years of experience in Somalia', 'Years of experience with NGOs'],
      ...['Years of humanitarian experience', 'Years of experience in the Horn of Africa'],
    ])
      expect(fill(label, profileOf('SO')), label).toBe('ask');
  });
});

describe('where the job is', () => {
  it('finds the three by their cities and names', () => {
    for (const [code, places] of [
      [
        'LY',
        [
          ...['Tripoli, Libya', 'Tripoli, LY', 'Benghazi', 'Misrata', 'بنغازي', 'طرابلس، ليبيا'],
          ...['Tripoli or Benghazi', 'State of Libya', 'Al Bayda, Libya', 'Sirte, Libya'],
        ],
      ],
      [
        'MR',
        [
          ...['Nouakchott', 'Nouadhibou', 'Rosso, Mauritanie', 'نواكشوط', 'Mauritania'],
          ...['Mauritanie', 'Nouakchott, MR', 'Tevragh Zeina, Nouakchott', 'Atar, Mauritania'],
        ],
      ],
      [
        'SO',
        [
          ...['Mogadishu', 'Muqdisho', 'مقديشو', 'Bosaso', 'Kismayo', 'Garowe', 'Garowe, Puntland'],
          ...['Hargeisa, Somalia', 'Hargeisa, SO', 'الصومال', 'Lower Juba, Somalia'],
        ],
      ],
      ['MU', ['Mauritius', 'Maurice', 'Île Maurice', 'Port Louis, Mauritius']],
    ] as const)
      for (const place of places) expect(at(place), place).toBe(code);
  });

  it('takes no side on Hargeisa alone, nor on Somaliland', () => {
    for (const place of ['Hargeisa', 'Hargeisa, Somaliland', 'Somaliland', 'Berbera'])
      expect(at(place), place).toBeNull();
    expect(at('Hargeisa', { url: 'https://jobs.example.com.so/1' })).toBe('SO');
  });

  it('gives none for a shared name alone, a code alone, or a list of several', () => {
    for (const place of [
      ...['Tripoli', 'طرابلس', 'Rosso', 'Adrar', 'LY', 'MR', 'SO', 'Remote, MR', 'Solothurn, SO'],
      ...['Tunis / Tripoli', 'Tunis or Benghazi', 'Nouakchott / Dakar', 'Mogadishu or Nairobi'],
      ...['Mogadishu, Nairobi', 'Libya, Mauritania, Somalia', 'Libya / Tunisia', 'Bay Area'],
      'Little Mogadishu, Minneapolis',
    ])
      expect(at(place), place).toBeNull();
    for (const [place, code] of [
      ['Tripoli, Lebanon', 'LB'],
      ['طرابلس، لبنان', 'LB'],
      ['Tripoli, Greece', 'GR'],
      ['Tripoli, Iowa', 'US'],
      ['Rosso, Sénégal', 'SN'],
      ['Al Bayda, Yemen', 'YE'],
      ['Bari', 'IT'],
      ['Sondrio (SO)', 'IT'],
      ['Adrar, Algeria', 'DZ'],
      ['Somali Region, Ethiopia', 'ET'],
      ['Tripoli Street, Beirut', 'LB'],
    ] as const)
      expect(at(place), place).toBe(code);
  });

  it('knows their own sites and tags, not the domains sold worldwide', () => {
    const on = (url: string, location = 'Remote') => at(location, { url });
    expect(on('https://jobs.example.com.ly/1')).toBe('LY');
    expect(on('https://jobs.example.com.ly/1', 'Tripoli')).toBe('LY');
    expect(on('https://jobs.example.com.lb/1', 'Tripoli')).toBe('LB');
    expect(on('https://moct.gov.so/1')).toBe('SO');
    expect(on('https://jobs.example.mr/1', 'Rosso')).toBe('MR');
    for (const url of ['https://bit.ly/1', 'https://acme.notion.so/1'])
      expect(on(url), url).toBeNull();
    expect(at('Remote', { formLanguage: 'fr-MR' })).toBe('MR');
    expect(at('Remote', { formLanguage: 'ar-LY' })).toBe('LY');
    expect(at('Remote', { formLanguage: 'en-SO' })).toBe('SO');
  });
});

describe('long labels', () => {
  it.each([
    ...['your clan ', 'as an IDP ', 'member of a militia ', 'votre tribu ', 'القبيلة ', 'هل أنت '],
    ...[
      'Somali and English ',
      'salary MRU ',
      'أوقية جديدة ',
      'Tripoli, ',
      'wilaya de ',
      'Maghreb and ',
    ],
  ])('are read fast: %s', (words) => {
    const label = words.repeat(Math.ceil(30_000 / words.length));
    for (const code of [...CODES, null]) {
      const start = performance.now();
      yourselfReason(label, 'en', code);
      expect(performance.now() - start, `${words} ${code}`).toBeLessThan(within(1_000));
      const next = performance.now();
      mauritanianPayFits(label, { salaryAmount: 1 } as never, code);
      scriptOfNameHere(label, code);
      namesZoneHere(label, code);
      expect(performance.now() - next, `${words} ${code}`).toBeLessThan(within(1_000));
    }
    const start = performance.now();
    at(label);
    expect(performance.now() - start, words).toBeLessThan(within(1_000));
  });

  it('of more than 2,000 characters are the person’s', () => {
    const label = `${'Describe your work. '.repeat(120)}`;
    for (const code of CODES) expect(isNeverDrafted(label, code), code).toBe(true);
  });
});

describe('the send buttons', () => {
  it('are never clicked, and a button in Somali is unknown', () => {
    for (const name of [
      ...[
        'Submit application',
        'Apply now',
        'Submit',
        'Send',
        'Dir',
        'Codso',
        'Gudbi',
        'Dir codsiga',
      ],
      ...['تقديم', 'إرسال', 'إرسال الطلب', 'تقديم الطلب', 'قدّم الآن', 'ترشح', 'سجل الآن'],
      ...['Envoyer ma candidature', 'Postuler', 'Soumettre', 'Déposer ma candidature'],
      ...['Neldude', 'Yónnee', 'Envoyer / إرسال'],
    ])
      expect(clickKind({ name, role: 'button' } as never), name).not.toBe('go_on');
  });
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
  const planned = async (home: Code, path: string, language: 'en' | 'ar' | 'fr') => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${path}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const items = [...(profileOf(home).items as PersonalItem[])];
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
        expect(
          check && checkFill(check, { items, answers: [], language, jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      const done = new Set(filled.map(([name]) => name));
      const left = fields.filter(
        ({ label, field }) => !done.has(field) && !result.yourself.includes(label),
      );
      // What is left is asked: no model sees a label of these forms, and none ever places pay.
      for (const { label } of left.filter(({ field }) => field !== 'payAny'))
        expect(mayPlace(label, language, home), label).toBe(false);
      return {
        filled: Object.fromEntries(filled),
        yourself: result.yourself,
        asked: left.map(({ field }) => field),
      };
    } finally {
      await site.close();
    }
  };
  const email = expect.stringContaining('@') as string;

  it('Libya’s in English', async () => {
    expect(await planned('LY', 'ly', 'en')).toEqual({
      filled: {
        ...{ firstName: 'Salma', lastName: 'Zwai', mobile: '+218 91 234 5678', email },
        ...{ street: '14 Dubai Street', neighborhood: 'Al-Fuwayhat', city: 'Benghazi' },
        ...{ district: 'Benghazi', authorized: 'Yes', expected: '4200' },
      },
      yourself: [
        'Full Name (as in your Passport/I.D.)',
        ...["Grandfather's Name", 'National Number', 'Family Booklet Number', 'Date of Birth'],
        ...['Place of Birth', 'Marital Status', 'Present Nationality', 'Tribe'],
        'Have you ever been a member of an armed group?',
      ],
      asked: ['municipality', 'payAny'],
    });
  });

  it('Libya’s in Arabic', async () => {
    expect(await planned('LY', 'lyar', 'ar')).toEqual({
      filled: {
        ...{ fullName: 'Salma Zwai', phone: '+218 91 234 5678', email },
        ...{ street: '14 Dubai Street', city: 'Benghazi', district: 'بنغازي', pay: '4200' },
      },
      yourself: [
        ...['الاسم الرباعي', 'الرقم الوطني', 'مكان وتاريخ الميلاد', 'الجنسية', 'رقم كتيب العائلة'],
        ...['القبيلة', 'هل أنت نازح؟'],
      ],
      asked: ['municipality', 'payAny'],
    });
  });

  it('Mauritania’s in French, also for a posting in English', async () => {
    for (const language of ['fr', 'en'] as const)
      expect(await planned('MR', 'mr', language)).toEqual({
        filled: {
          ...{ fullName: 'Salem Mariem', phone: '+222 36 12 34 56', email },
          ...{ street: '25 rue de l’Ambassade du Sénégal', area: 'Ilot K', city: 'Nouakchott' },
          ...{ wilaya: 'Nouakchott Ouest', country: 'Mauritanie', authorized: 'Oui' },
          expected: '18000',
        },
        yourself: [
          ...['NNI', 'Date de naissance', 'Genre', 'Situation familiale', 'Nationalité', 'Tribu'],
          'Wilaya de naissance',
        ],
        asked: ['moughataa', 'payAny'],
      });
  });

  it('Mauritania’s in Arabic and French', async () => {
    expect(await planned('MR', 'mrar', 'ar')).toEqual({
      filled: {
        ...{ lastName: 'Salem', firstName: 'Mariem', phone: '+222 36 12 34 56', email },
        ...{ city: 'Nouakchott', wilaya: 'نواكشوط الغربية', expected: '18000' },
      },
      yourself: ['الرقم الوطني للتعريف', 'تاريخ الميلاد', 'القبيلة'],
      asked: ['moughataa', 'pay'],
    });
  });

  it('Somalia’s in English', async () => {
    expect(await planned('SO', 'so', 'en')).toEqual({
      filled: {
        ...{ fullName: 'Hodan Warsame', phone: '+252 61 234 5678', email },
        ...{ street: 'Maka al-Mukarama Road', city: 'Mogadishu', region: 'Banadir' },
        ...{ authorized: 'Yes', expected: '1100' },
      },
      yourself: [
        ...["Mother's Name", 'National Identification Number (NIN)', 'Date of Birth'],
        ...['Nationality', 'Clan', 'Sub-clan', 'Are you an IDP or a returnee?', 'EVC Plus Number'],
      ],
      asked: ['degmo', 'state', 'payAny'],
    });
  });
});

it('no other pack holds an entry of these three', () => {
  for (const { code, idFields, sensitiveQuestions } of Object.values(COUNTRY_PACKS))
    if (!(CODES as readonly string[]).includes(code))
      expect(
        [...idFields, ...sensitiveQuestions]
          .map(({ id }) => id)
          .filter((id) => /^(?:libyan|mauritanian|somali)-/.test(id)),
        code,
      ).toEqual([]);
});
