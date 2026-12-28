import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, provinceNames, regionIn } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { FormLanguage } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import {
  mayPlace,
  resolveField,
  unusableAnswer,
  type FormField,
  type Profile,
} from '../../src/main/fill/resolve';
import { draftDetails, draftInput, draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import {
  isIdLabel,
  isSensitiveLabel,
  namesPackLabel,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { planPage } from '../../src/main/fill/plan-page';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';

// The ID numbers' own shapes and the phones are read by guards this stage leaves alone: their
// tests are listed for the next one.
const at = (
  location: string,
  more: Partial<{ url: string; formLanguage: string; home: string | null }> = {},
) =>
  jobCountryOf({
    location,
    url: 'https://jobs.example.com/1',
    formLanguage: 'en',
    home: null,
    ...more,
  });

const others = fullProfile.filter(
  ({ kind }) => kind !== 'address' && kind !== 'person' && kind !== 'authorization',
);
const homes: Record<'CA' | 'HT', PersonalItem[]> = {
  CA: [
    item('person', { firstName: 'Geneviève', lastName: 'Tremblay', country: 'CA' }),
    item('address', {
      street: '45, rue Saint-Jean',
      city: 'Québec',
      region: 'Quebec',
      postalCode: 'G1R 1P7',
      country: 'CA',
    }),
    item('authorization', { country: 'CA', authorized: 'yes', needsSponsorship: 'no' }),
  ],
  HT: [
    item('person', { firstName: 'Wideline', lastName: 'Pierre', country: 'HT' }),
    item('address', {
      street: 'Rue Samba 1',
      area: 'Delmas 33',
      city: 'Delmas',
      region: 'Ouest',
      postalCode: '6120',
      country: 'HT',
    }),
    item('authorization', { country: 'HT', authorized: 'yes', needsSponsorship: 'no' }),
  ],
};
const usPermit = item('authorization', {
  country: 'US',
  authorized: 'yes',
  needsSponsorship: 'no',
  atLeast18: 'yes',
});
const profileOf = (
  home: 'CA' | 'HT',
  language: FormLanguage = 'fr',
  jobCountry: string | null = home,
): Profile => ({
  items: [...others, ...homes[home]],
  bank: () => null,
  language,
  now: new Date('2026-12-26T12:00:00Z'),
  jobCountry,
});
const resolve = (field: string | FormField, on: Profile) =>
  resolveField(typeof field === 'string' ? { label: field, type: 'text' } : field, on);
const fill = (field: string | FormField, on: Profile) => {
  const result = resolve(field, on);
  return result.kind === 'fill' ? result.value : result.kind;
};
const select = (label: string, options: string[]): FormField => ({
  label,
  type: 'select',
  options,
});

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const [code, languages, forms] of [
      ['CA', ['en', 'fr'], ['en', 'fr']],
      ['HT', ['fr'], ['fr', 'en']],
    ] as const) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(languages);
      expect(pack.formLanguages).toEqual(forms);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(8);
      expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' });
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
    }
  });

  it('hold every shared French question once, with labels in each form language', () => {
    for (const code of ['CA', 'HT']) {
      const pack = packFor(code)!;
      const ids = pack.sensitiveQuestions.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const shared of FRENCH_FORM_QUESTIONS)
        // Joined with nothing: a country's own words stay apart, under `onlyOn`.
        expect(
          pack.sensitiveQuestions.find(({ id }) => id === shared.id),
          shared.id,
        ).toEqual(shared);
      for (const language of pack.formLanguages)
        for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
          if (id !== 'social-class')
            expect(
              (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
              `${code} ${id} ${language}`,
            ).toBeGreaterThan(0);
    }
  });

  it('make no label Alex fills, in any language, an ID or sensitive', () => {
    const only = { CA: COUNTRY_PACKS.CA!, HT: COUNTRY_PACKS.HT! };
    const equalOpportunity = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
    const hit = Object.entries(FIELD_LABELS).flatMap(([language, all]) =>
      Object.entries(all).flatMap(([key, labels]) =>
        equalOpportunity.has(key)
          ? []
          : (labels ?? [])
              .filter(
                (label) =>
                  isSensitiveLabel(label, only, 'fill') ||
                  isIdLabel(label, only) ||
                  // On their own forms too, where `onlyOn` words count.
                  ['CA', 'HT'].some((country) =>
                    yourselfReason(label, language as FormLanguage, country, { packs: only }),
                  ),
              )
              .map((label) => `${language} ${key}: ${label}`),
      ),
    );
    expect(hit).toEqual([]);
  });
});

/** The questions of the federal template, Quebec's questionnaire and common variants. */
const EQUITY = {
  en: [
    'Do you identify as a woman?',
    'Do you identify as an Aboriginal person?',
    'Do you identify as Indigenous?',
    'Do you identify as an Indigenous person (First Nations, Inuit or Métis)?',
    'Do you identify as a person with a disability?',
    'Do you identify as a member of a visible minority?',
    'Are you a member of a visible minority?',
    'Are you a member of a racialized group?',
    'Persons with disabilities',
    'Visible minority',
    'Employment Equity Self-Identification',
    'Gender',
    'Gender identity',
    'Race',
    'Ethnicity',
    'Disability',
    'Pronouns',
  ],
  fr: [
    'Vous identifiez-vous comme une femme ?',
    'Vous identifiez-vous comme Autochtone ?',
    'Vous identifiez-vous comme une personne handicapée ?',
    "Vous identifiez-vous comme faisant partie d'une minorité visible ?",
    'Minorités ethniques',
    'Êtes-vous autochtone ?',
    'Avez-vous un handicap ?',
    'Identité de genre',
    'Genre',
    'Auto-identification',
  ],
};

describe('employment equity questions', () => {
  // `fullProfile` holds US equal-opportunity answers; every option a form could match them with.
  const options = ['Yes', 'No', 'Oui', 'Non', 'Female', 'Male', 'Femme', 'White', 'Asian', 'Black'];
  const eeo = (['male', 'female'] as const).flatMap((gender) =>
    (['white', 'black', 'asian', 'american_indian_alaska'] as const).map((ethnicity) =>
      item('eeo', { gender, ethnicity, disability: 'yes', veteran: 'protected' }),
    ),
  );

  it('are left to the person in Canada and where the country is unknown, never filled', () => {
    for (const country of ['CA', null])
      for (const language of ['en', 'fr'] as const)
        for (const label of EQUITY[language])
          for (const type of ['text', 'select', 'radio', 'checkbox'] as const)
            for (const answer of eeo) {
              const on = profileOf('CA', language, country);
              const field = { label, type, options };
              const result = resolveField(field, {
                ...on,
                items: [...on.items.filter(({ kind }) => kind !== 'eeo'), answer],
              });
              expect(result.kind, `${country} ${language} ${type} ${label}`).toBe('yourself');
            }
  });

  it('are refused by the guard too, whoever gives the value', () => {
    for (const jobCountry of ['CA', null])
      for (const language of ['en', 'fr'] as const)
        for (const label of EQUITY[language])
          for (const source of [
            { kind: 'user' as const },
            { kind: 'personal' as const, itemIds: [eeo[0]!.id] },
          ])
            expect(
              checkFill(
                { field: { label, type: 'select', options }, value: 'Yes', source } as never,
                { items: [eeo[0]!], answers: [], language, jobCountry },
              ),
              `${jobCountry} ${label}`,
            ).toMatchObject({ ok: false });
  });

  it('leave a US form as it is: its own questions still fill, the Canadian ones are asked', () => {
    const us = profileOf('CA', 'en', 'US');
    const answer = item('eeo', {
      gender: 'female',
      ethnicity: 'asian',
      disability: 'no',
      veteran: 'not_protected',
    });
    const on = { ...us, items: [...us.items.filter(({ kind }) => kind !== 'eeo'), answer] };
    expect(fill(select('Gender', ['Male', 'Female']), on)).toBe('Female');
    expect(fill(select('Race/Ethnicity', ['Asian', 'White']), on)).toBe('Asian');
    for (const label of [
      'Do you identify as Indigenous?',
      'Visible minority',
      'Self-identification',
      'Pronouns',
      'Are you a Canadian citizen or permanent resident?',
      'Citizenship status',
      'Permanent resident',
      'Have you ever been convicted of a felony?',
      'Mother tongue',
      'Transit number',
      'Direct deposit',
      'Do you identify as LGBTQ+?',
      'CIN',
      'ONA',
    ]) {
      expect(yourselfReason(label, 'en', 'US'), label).toBeNull();
      expect(resolve(label, on).kind, label).toBe('ask');
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(false);
      expect(isIdLabel(label, undefined, undefined, 'fill'), label).toBe(false);
    }
  });

  it("change no other country's form either", () => {
    for (const country of ['GB', 'LU', 'CH', 'BE', 'GQ', 'IN'])
      for (const label of ['Visible minority', 'Minorité visible', 'Permanent resident', 'CIN'])
        for (const language of ['en', 'fr'] as const)
          expect(yourselfReason(label, language, country), `${country} ${label}`).toBeNull();
  });

  it('never take a line out of a resume', () => {
    for (const label of [
      'First Nations',
      'Indigenous peoples',
      'Employment equity',
      'Women',
      'Direct deposit',
      'NAS',
      'SIN',
      'ONA',
      'OFATMA',
      'Autochtones',
      'Pronouns',
    ])
      expect(namesPackLabel(label), label).toBe(false);
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const labels = {
      CA: [
        'Social Insurance Number',
        'Social Insurance Number (SIN)',
        'SIN',
        'S.I.N.',
        "Numéro d'assurance sociale",
        'NAS',
        "Numéro d'assurance maladie",
        'Health card number',
        "Driver's Licence Number",
        'Numéro de permis de conduire',
        'Passport number',
        'Permanent resident card number',
        'Work permit number',
        'UCI',
        'Transit number',
        'Institution number',
        'Numéro de transit',
        'Bank account number',
        'Spécimen de chèque',
      ],
      HT: [
        'NIF',
        'N.I.F.',
        'Matricule fiscal',
        "Numéro d'immatriculation fiscale",
        'NINU',
        'CIN',
        'No CIN',
        'NIF / CIN',
        'Numéro CIN ou NIF',
        "Carte d'identification nationale",
        "Pièce d'identité",
        'Numéro ONA',
        'OFATMA',
        'Numéro de passeport',
        'Numéro de compte',
      ],
    };
    for (const code of ['CA', 'HT'] as const)
      for (const label of labels[code])
        for (const language of ['en', 'fr'] as const) {
          expect(yourselfReason(label, language, code), label).toBe('id');
          expect(fill(label, profileOf(code, language)), label).toBe('yourself');
        }
  });

  it('the personal questions', () => {
    const shared = [
      'Date de naissance',
      'Lieu de naissance',
      'État civil',
      'Nationalité',
      'Sexe',
      'Âge',
      'Religion',
      'Photo',
      'Civilité',
      'Casier judiciaire',
      "Personne à contacter en cas d'urgence",
      'Date of birth',
      'Marital status',
    ];
    const own = {
      CA: [
        'Are you a Canadian citizen or permanent resident?',
        'Citizenship status',
        'What is your status in Canada?',
        "Statut d'immigration",
        'Résident(e) permanent(e)',
        'Mother tongue',
        'Langue maternelle',
        'Have you ever been convicted of a criminal offence for which a pardon has not been granted?',
        "Avez-vous déjà été déclaré coupable d'une infraction criminelle ?",
        'Do you identify as 2SLGBTQIA+?',
        'Family status',
        'Place of origin',
      ],
      HT: [
        'Vos parents sont-ils vivants ?',
        'Votre père est-il vivant ?',
        'Avez-vous déjà été arrêté(e) ?',
        'Certificat de bonne vie et mœurs',
        'Département de naissance',
        'Commune de naissance',
      ],
    };
    for (const code of ['CA', 'HT'] as const)
      for (const label of [...shared, ...own[code]])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('yourself');
  });

  it('but not ordinary questions beside them', () => {
    for (const label of [
      "Do you have a valid driver's licence?",
      'Are you willing to undergo a background check?',
      'Which languages do you speak?',
      'Preferred language',
      'Langue de correspondance',
      'Do you have experience working with Indigenous communities?',
      'Describe your experience with First Nations housing programs',
      'Do you require accommodation during the recruitment process?',
      'Name of institution',
      'Are you legally entitled to work in Canada?',
      'Are you 18 years of age or older?',
      'Avez-vous un permis de conduire valide ?',
    ])
      for (const code of ['CA', 'HT'])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('leave to work', () => {
  const entitled = [
    'Are you legally entitled to work in Canada?',
    'Are you legally authorized to work in Canada?',
    'Êtes-vous légalement autorisé(e) à travailler au Canada ?',
    'Avez-vous le droit de travailler au Canada ?',
  ];

  it('is answered from what the person saved for Canada', () => {
    for (const label of entitled)
      expect(fill(select(label, ['Yes', 'No']), profileOf('CA')), label).toBe('Yes');
    expect(
      fill(select('Do you require sponsorship to work in Canada?', ['Yes', 'No']), profileOf('CA')),
    ).toBe('No');
  });

  it("is never answered from another country's", () => {
    for (const code of ['CA', 'HT'] as const) {
      const on = profileOf(code, 'en');
      const items = [...on.items.filter(({ kind }) => kind !== 'authorization'), usPermit];
      for (const label of [...entitled, 'Do you require sponsorship to work in Canada?'])
        expect(fill(select(label, ['Yes', 'No']), { ...on, items }), label).toBe('ask');
      // The age is the same everywhere.
      expect(
        fill(select('Are you at least 18 years of age?', ['Yes', 'No']), { ...on, items }),
      ).toBe('Yes');
      expect(
        fill(select('Are you authorized to work in the United States?', ['Yes', 'No']), {
          ...on,
          items,
        }),
      ).toBe('Yes');
    }
  });

  it('stays as it was on a US form', () => {
    const on = profileOf('CA', 'en', 'US');
    const items = [...on.items.filter(({ kind }) => kind !== 'authorization'), usPermit];
    const label = 'Are you legally authorized to work in the United States?';
    expect(fill(select(label, ['Yes', 'No']), { ...on, items })).toBe('Yes');
    expect(fill('Are you legally entitled to work in the United States?', { ...on, items })).toBe(
      'ask',
    );
  });

  const yesNo = (label: string) => select(label, ['Yes', 'No']);
  const withPermits = (code: 'CA' | 'HT', language: FormLanguage, ...countries: string[]) => {
    const on = profileOf(code, language);
    return {
      ...on,
      items: [
        ...on.items.filter(({ kind }) => kind !== 'authorization'),
        ...countries.map((country) =>
          item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' }),
        ),
      ],
    };
  };

  it('is answered only from the permission for the country the question names', () => {
    const named = [
      ['Are you legally authorized to work in the US?', 'US'],
      ['Are you legally authorized to work in the U.S.?', 'US'],
      ['Are you authorized to work in the USA?', 'US'],
      ['ARE YOU AUTHORIZED TO WORK IN THE US?', 'US'],
      ['Do you require sponsorship to work in the US?', 'US'],
      ['Êtes-vous autorisé à travailler aux États-Unis ?', 'US'],
      ['Êtes-vous autorisé à travailler aux Etats-Unis ?', 'US'],
      ['Are you authorized to work in the UK?', 'GB'],
      ['Are you authorized to work in the U.K.?', 'GB'],
      ['Are you eligible to work in the United Kingdom?', 'GB'],
      ['Êtes-vous autorisé à travailler en France ?', 'FR'],
      ['Êtes-vous autorisé à travailler au Royaume-Uni ?', 'GB'],
      ['Tell us if you are authorized to work in Canada', 'CA'],
      ['Êtes-vous autorisé à travailler au Canada ?', 'CA'],
      ['Êtes-vous autorisé à travailler en Haïti ?', 'HT'],
      ['Are you authorized to work in Haiti?', 'HT'],
    ] as const;
    for (const code of ['CA', 'HT'] as const)
      for (const [label, country] of named) {
        const language = /[êÊ]tes/.test(label) ? 'fr' : 'en';
        const answer = /sponsorship/.test(label) ? 'No' : 'Yes';
        const others = ['CA', 'HT', 'US', 'GB', 'FR'].filter((one) => one !== country);
        expect(fill(yesNo(label), withPermits(code, language, country)), `${code} ${label}`).toBe(
          answer,
        );
        // Nor from one that names no country.
        for (const saved of [[code], others, ['']])
          if (!saved.includes(country))
            expect(
              fill(yesNo(label), withPermits(code, language, ...saved)),
              `${code} ${label} from ${saved.join()}`,
            ).toBe('ask');
      }
  });

  it('is asked where the question names several countries, or a place Alex cannot read', () => {
    for (const code of ['CA', 'HT'] as const)
      for (const label of [
        'Are you authorized to work in Canada and the US?',
        'Are you authorized to work in the United States or Canada?',
        'Are you authorized to work in Haiti and Canada?',
        'Are you authorized to work in the EU?',
        'Are you authorized to work in the European Union?',
        "Êtes-vous autorisé à travailler dans l'Union européenne ?",
        'Are you authorized to work in London?',
        'Are you authorized to work in your country of residence?',
        'Are you authorized to work outside Canada?',
        'Êtes-vous autorisé à travailler hors du Canada ?',
      ])
        expect(fill(yesNo(label), withPermits(code, 'en', 'CA', 'US', 'HT')), label).toBe('ask');
  });

  it("is the job's country where the question names none", () => {
    for (const code of ['CA', 'HT'] as const)
      for (const label of [
        'Are you legally authorized to work?',
        'Are you authorized to work in this country?',
        'Are you authorized to work in the country where this job is located?',
        'Tell us if you are authorized to work',
        'Êtes-vous autorisé à travailler dans ce pays ?',
      ]) {
        const language = /[êÊ]tes/.test(label) ? 'fr' : 'en';
        expect(fill(yesNo(label), withPermits(code, language, code, 'US')), label).toBe('Yes');
        expect(fill(yesNo(label), withPermits(code, language, 'US')), label).toBe('ask');
      }
    expect(
      fill(yesNo('Are you authorized to work in Ontario?'), withPermits('CA', 'en', 'CA')),
    ).toBe('Yes');
    expect(
      fill(yesNo('Êtes-vous autorisé à travailler au Québec ?'), withPermits('CA', 'fr', 'CA')),
    ).toBe('Yes');
  });

  it('answers the plain question in both languages', () => {
    for (const label of [
      'Are you entitled to work in Canada?',
      'Are you legally entitled to work in Canada? *',
      'Are you currently entitled to work in Canada?',
      'Legally entitled to work in Canada',
      'Are you entitled to work in this country?',
      'Êtes-vous légalement autorisée à travailler au Canada ?',
      'Êtes-vous en droit de travailler au Canada ?',
      'Avez-vous légalement le droit de travailler au Canada ?',
      'Avez-vous le droit de travailler au Québec ?',
    ])
      for (const language of ['en', 'fr'] as const)
        expect(fill(yesNo(label), profileOf('CA', language)), label).toBe('Yes');
  });

  it('asks any question about a permit, a condition or its opposite', () => {
    for (const label of [
      'Are you entitled to work only with a permit?',
      'Do you need a visa to be entitled to work?',
      'Do you need a visa to work in Canada?',
      'Avez-vous besoin d’un visa pour travailler au Canada ?',
      'Do you need a visa to be entitled to work in Canada?',
      'I am not legally entitled to work in Canada',
      "I'm not authorized to work in Canada",
      'On what basis are you entitled to work in Canada?',
      'Are there restrictions on your being entitled to work in Canada?',
      'Are you entitled to work in Canada under certain conditions?',
      'When does your entitlement expire: entitled to work in Canada until',
      'Are you authorized to work in Canada with a work permit?',
      'Are you authorized to work in Canada without restrictions?',
      'Are you authorized to work in Canada without sponsorship?',
      'Do you need a permit to be authorized to work in Canada?',
      'How are you authorized to work in Canada?',
      'Avez-vous besoin d’un permis pour avoir le droit de travailler au Canada ?',
      'Sur quelle base avez-vous le droit de travailler au Canada ?',
      "Je n'ai pas le droit de travailler au Canada",
      'Êtes-vous autorisé à travailler au Canada uniquement avec un visa ?',
      'Avez-vous un permis de travail ?',
      'Avez-vous le droit de travailler au Canada sans restriction ?',
      "Date d'expiration de votre autorisation de travail",
    ])
      for (const code of ['CA', 'HT'] as const)
        for (const language of ['en', 'fr'] as const) {
          const field = yesNo(label);
          const on = withPermits(code, language, 'CA', 'HT');
          // "Work permit" is also one of the ID numbers the person fills in.
          const unanswered = ['ask', 'yourself'];
          expect(unanswered, `${code} ${label}`).toContain(resolve(field, on).kind);
          // Nor does a model place it.
          expect(unanswered, `${code} placed ${label}`).toContain(
            resolveField(field, on, { key: 'authorized', whose: 'self' } as never).kind,
          );
        }
  });
});

describe('what is kept, reused and drafted, whatever the form', () => {
  const refused = [
    'Are you a member of a visible minority?',
    'Do you identify as an Indigenous person?',
    'Vous identifiez-vous comme Autochtone ?',
    'Visible minority',
    'Pronouns',
    'Self-identification',
    'Do you self-identify as a person with disabilities?',
    'Are you a permanent resident?',
    'Canadian citizen',
    'Immigration status',
    'Country of origin',
    'Do you have children?',
    'Vos parents sont-ils vivants ?',
    'Transit number',
    'Institution number',
    'UCI',
    'CIN',
    "Numéro de la pièce d'identité",
    'Numéro ONA',
  ];

  it('refuses the Canadian and Haitian questions', () => {
    for (const label of refused) {
      expect(isSensitiveLabel(label) || isIdLabel(label), label).toBe(true);
      expect(mayKeep(label, 'Yes'), label).toBe(false);
      expect(unusableAnswer(label, 'Yes'), label).toBe(true);
      expect(draftRefusal(label), label).toBe('forbidden');
    }
    for (const label of ['Transit number', 'UCI', 'CIN'])
      expect(isNeverKept(label, 'Yes'), label).toBe(true);
  });

  it('never fills them from an answer saved earlier, nor drafts them', () => {
    const bank = (question: string) => ({ id: 'b1', question, answer: 'Yes' });
    for (const country of ['US', 'BE', null])
      // Elsewhere these two have always been read as the country and the school.
      for (const label of refused.filter(
        (one) => one !== 'Country of origin' && one !== 'Institution number',
      ))
        for (const type of ['text', 'textarea'] as const) {
          const on = { ...profileOf('CA', 'en', country), bank } as never;
          expect(['ask', 'yourself'], `${country} ${label}`).toContain(
            resolve({ label, type }, on).kind,
          );
        }
  });

  const convictions = [
    'Have you been convicted of a criminal offence?',
    'Have you ever been convicted of a felony?',
    'Have you ever been arrested?',
    'Do you have any criminal convictions?',
    'If you have a felony, please explain',
    "Avez-vous déjà été déclaré coupable d'une infraction criminelle ?",
    'Avez-vous été arrêtée ?',
    'Avez-vous déjà été condamné(e) ?',
    'Sind Sie vorbestraft?',
  ];

  it('never drafts convictions or arrests, nor puts a saved answer about them in a draft', () => {
    for (const label of convictions) {
      expect(draftRefusal(label), label).toBe('forbidden');
      for (const kind of ['answer', 'custom'] as const)
        expect(draftDetails([item(kind, { question: label, answer: 'Yes, in 2012' })])).toEqual([]);
      const question = item('answer', { question: 'Why do you want this job?', answer: '' });
      const input = draftInput(
        question,
        [question, item('custom', { question: label, answer: 'Yes, in 2012' })],
        null,
        'en',
      );
      expect(JSON.stringify(input), label).not.toContain('2012');
      for (const country of ['US', 'BE', 'CA', 'HT', null])
        for (const type of ['textarea', 'text'] as const) {
          const field = { label, type };
          const found = resolve(field, profileOf('CA', 'en', country)).kind;
          expect(found, `${country} ${type} ${label}`).toBe(
            country === 'US' || country === 'BE' ? 'ask' : 'yourself',
          );
          expect(
            checkFill(
              { field, value: 'A draft', source: { kind: 'draft', reviewed: true } },
              { items: [], answers: [], language: 'en', jobCountry: country },
            ).ok,
          ).toBe(false);
        }
    }
    // Spanish packs never keep them at all.
    expect(draftRefusal('¿Ha sido condenado por algún delito?')).toBe('forbidden');
    // Beliefs are none.
    expect(draftRefusal('What are your strongest convictions about teamwork?')).toBeNull();
    // Nor what an answer to another question says of them.
    expect(
      draftDetails([
        item('custom', { question: 'Anything else?', answer: 'I was convicted in 2012.' }),
      ]),
    ).toEqual([]);
  });

  it('uses a saved answer about them again, but not in Canada, Haiti or an unknown country', () => {
    for (const label of convictions) {
      const bank = (question: string) => ({ id: 'b1', question, answer: 'No' });
      const own = item('custom', { question: label, answer: 'No' });
      expect(mayKeep(label), label).toBe(true);
      expect(mayKeep(label, 'No'), label).toBe(true);
      for (const country of ['US', 'BE', 'CA', 'HT', null])
        for (const type of ['text', 'textarea'] as const) {
          const reused = country === 'US' || country === 'BE';
          const on = profileOf('CA', 'en', country);
          for (const profile of [
            { ...on, bank },
            { ...on, items: [...on.items, own] },
          ])
            expect(resolve({ label, type }, profile as never).kind, `${country} ${label}`).toBe(
              reused ? 'fill' : 'yourself',
            );
          expect(
            checkFill(
              { field: { label, type }, value: 'No', source: { kind: 'user' } },
              { items: [], answers: [], language: 'en', jobCountry: country },
            ).ok,
            `${country} ${label}`,
          ).toBe(reused);
        }
    }
  });

  it('never drafts a mother tongue or a citizenship or residency status either', () => {
    for (const label of ['Mother tongue', 'Citizenship status', 'Residency status']) {
      expect(draftRefusal(label), label).toBe('forbidden');
      expect(draftDetails([item('custom', { question: label, answer: 'Mine' })]), label).toEqual(
        [],
      );
      expect(resolve({ label, type: 'textarea' }, profileOf('CA', 'en', 'US')).kind, label).toBe(
        'ask',
      );
    }
  });

  it('reads a question to the person about a target group as theirs', () => {
    for (const label of [
      "Faites-vous partie d'un des groupes visés par le programme ?",
      'Appartenance à un groupe visé par le programme',
      'Appartenez-vous à un groupe désigné par le programme ?',
    ]) {
      expect(draftRefusal(label), label).toBe('forbidden');
      expect(mayKeep(label, 'Oui'), label).toBe(false);
    }
  });

  it('still keeps and drafts what the same words mean elsewhere', () => {
    for (const label of [
      'Why do you want to work at Ancestry?',
      'Describe your experience with LGBTQ youth programs',
      'Tell us about supporting a person with disabilities',
      'Describe your work with racialized groups',
      'Quel est le groupe visé par votre projet ?',
      'Describe your experience with direct deposit payroll',
      'What did you learn at ONA?',
      'Permanent residence address',
    ]) {
      expect(isSensitiveLabel(label), label).toBe(false);
      expect(isIdLabel(label), label).toBe(false);
      expect(draftRefusal(label), label).toBeNull();
    }
    for (const label of ['Mother tongue', 'Langue maternelle'])
      expect(mayKeep(label, 'French'), label).toBe(true);
  });

  const own: readonly (readonly ['CA' | 'HT', 'id' | 'sensitive', readonly string[]])[] = [
    [
      'CA',
      'sensitive',
      [
        'Permanent residence',
        'Do you have permanent residence?',
        'Permanent residence status',
        'Permanent residence in Canada',
        'Avez-vous la résidence permanente ?',
        'Please indicate if you are Indigenous',
        'Your ethnic ancestry',
        'Indicate whether you belong to an equity group',
        'Veuillez préciser si vous êtes autochtone',
        'If you have experience of disability, please describe your disability',
      ],
    ],
    [
      'CA',
      'id',
      [
        'Direct deposit',
        'Direct deposit account',
        'Direct deposit details',
        'Renseignements pour le dépôt direct',
        'Coordonnées de dépôt direct',
      ],
    ],
    [
      'HT',
      'id',
      [
        'ONA',
        'Numéro ONA',
        "No d'affiliation ONA",
        'Carte OFATMA',
        'Immatriculation OFATMA',
        'Numéro de la carte électorale',
        'Numéro de la carte bancaire',
        'ID number (CIN or NIF)',
      ],
    ],
  ];

  it('counts a word in a longer label on its own forms, and never keeps or drafts it', () => {
    for (const [code, reason, labels] of own)
      for (const label of labels) {
        for (const language of ['en', 'fr'] as const) {
          expect(yourselfReason(label, language, code), label).toBe(reason);
          expect(resolve(label, profileOf(code, language)).kind, label).toBe('yourself');
        }
        expect(mayKeep(label, 'Yes'), label).toBe(false);
        expect(unusableAnswer(label, 'Yes'), label).toBe(true);
        expect(draftRefusal(label), label).toBe('forbidden');
      }
  });

  it('still reads the address of a permanent residence as an address', () => {
    for (const [label, language] of [
      ['Permanent residence address', 'en'],
      ['Address of permanent residence', 'en'],
      ['Adresse de résidence permanente', 'fr'],
    ] as const) {
      expect(yourselfReason(label, language, 'CA'), label).toBeNull();
      expect(isSensitiveLabel(label), label).toBe(false);
    }
    expect(fill('Permanent residence address', profileOf('CA', 'en'))).toContain(
      '45, rue Saint-Jean',
    );
    expect(
      yourselfReason('Permanent residence address, and is it permanent residence?', 'en', 'CA'),
    ).toBe('sensitive');
  });

  it('counts a word that is said of others too, unless it clearly is', () => {
    for (const label of [
      'Describe your work with racialized groups and whether you are a racialized person',
      'As a person with disabilities, describe your experience with teamwork',
      'Experience working with a person with disabilities, and your ancestry',
      'Describe your work with youth and your ancestry',
      'Do you need help supporting yourself as a person with disabilities?',
      'Avez-vous besoin d’accompagnement en tant que personne handicapée ?',
      'Votre expérience avec les jeunes, et si vous êtes autochtone',
      'Tell us about your ancestry',
      'Enter your direct deposit account from your work at Acme',
    ])
      expect(draftRefusal(label), label).toBe('forbidden');
    for (const label of [
      'Do you have experience with LGBTQ youth?',
      'Votre expérience avec une personne handicapée',
      'Décrivez votre travail auprès d’une personne handicapée',
      'Your work with a visible minority community',
      'Why do you want to work at Ancestry?',
      'What did you learn at ONA?',
      'Describe your experience with direct deposit payroll',
    ])
      for (const country of ['US', null]) {
        expect(draftRefusal(label), label).toBeNull();
        expect(
          resolve({ label, type: 'textarea' }, profileOf('CA', 'en', country)).kind,
          `${country} ${label}`,
        ).not.toBe('fill');
        expect(yourselfReason(label, 'en', 'US'), label).toBeNull();
      }
    expect(yourselfReason('What did you learn at ONA?', 'en', null)).toBeNull();
  });

  it("leaves both countries' ID fields to the person where the country is unknown", () => {
    for (const label of ['Transit number', 'Institution number', 'CIN', 'Numéro ONA', 'UCI']) {
      expect(yourselfReason(label, 'en', null), label).toBe('id');
      expect(resolve(label, profileOf('CA', 'en', null)).kind, label).toBe('yourself');
      // US forms are filled as before.
      expect(yourselfReason(label, 'en', 'US'), label).toBeNull();
    }
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const ca = addressLayout('CA');
    expect(ca.rows.flat()).toEqual(['street', 'city', 'region', 'postalCode']);
    expect(ca.labels.region).toBe('province');
    expect(ca.regions).toHaveLength(13);
    expect(ca.regions.find(({ key }) => key === 'QC')!.names).toEqual(['QC', 'Quebec', 'Québec']);
    expect(ca.postalPattern!.test('G1R 1P7')).toBe(true);
    expect(ca.postalPattern!.test('30075')).toBe(false);
    const ht = addressLayout('HT');
    expect(ht.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(ht.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(ht.regions).toHaveLength(10);
    for (const code of ['6120', 'HT6120', 'HT-6120'])
      expect(ht.postalPattern!.test(code), code).toBe(true);
  });

  it('is written on one line', () => {
    const blank = { number: '', unit: '', area: '' };
    expect(
      addressLine({
        ...blank,
        street: '123 Main Street',
        city: 'Toronto',
        region: 'ON',
        postalCode: 'M5V 2T6',
        country: 'CA',
      }),
    ).toBe('123 Main Street, Toronto ON M5V 2T6');
    for (const postalCode of ['6120', 'HT6120', 'HT-6120'])
      expect(
        addressLine({
          ...blank,
          street: 'Rue Samba 1',
          city: 'Delmas',
          region: 'Ouest',
          postalCode,
          country: 'HT',
        }),
      ).toBe('Rue Samba 1, HT6120 Delmas');
  });

  it('names the province in the language of the form, in text and in lists', () => {
    expect(regionIn('CA', 'Quebec', 'fr')).toBe('Québec');
    expect(regionIn('CA', 'Colombie-Britannique', 'en')).toBe('British Columbia');
    expect(regionIn('CA', 'QC', 'fr')).toBe('QC');
    expect(regionIn('CA', 'Bavaria', 'fr')).toBe('Bavaria');
    expect(regionIn('US', 'Quebec', 'fr')).toBe('Quebec');
    expect(provinceNames('BR', 'PE')).toEqual([]);
    expect(fill('Province', profileOf('CA'))).toBe('Québec');
    expect(fill('Province', profileOf('CA', 'en'))).toBe('Quebec');
    for (const options of [
      ['Ontario', 'Québec'],
      ['Ontario', 'Quebec'],
      ['ON', 'QC'],
      ['Ontario', 'Québec / Quebec'],
    ])
      for (const language of ['en', 'fr'] as const)
        expect(fill(select('Province/Territory', options), profileOf('CA', language))).toBe(
          options[1],
        );
    // A code of another country's region is no province.
    const brazil = {
      ...profileOf('CA', 'en'),
      items: [item('address', { street: 'Rua A, 1', city: 'Recife', region: 'PE', country: 'BR' })],
    };
    expect(fill(select('Province', ['Prince Edward Island', 'Ontario']), brazil)).toBe('ask');
  });

  it("fills a Canadian form in French, also under a posting in English, and asks what isn't kept", () => {
    for (const language of ['en', 'fr'] as const) {
      const on = profileOf('CA', language);
      expect(fill('Prénom', on)).toBe('Geneviève');
      expect(fill('Nom de famille', on)).toBe('Tremblay');
      expect(fill('First Name / Prénom', on)).toBe('Geneviève');
      expect(fill('Adresse', on)).toBe('45, rue Saint-Jean');
      expect(fill('Ville', on)).toBe('Québec');
      expect(fill('Municipalité', on)).toBe('Québec');
      expect(fill('Code postal', on)).toBe('G1R 1P7');
      for (const label of ['Numéro civique', 'Appartement', 'Unit #', 'Région administrative'])
        expect(fill(label, on), label).toBe('ask');
      for (const label of ['Département', 'Département souhaité', 'Department'])
        expect(fill(label, on), label).toBe('ask');
    }
    expect(mayPlace('Région administrative', 'fr', 'CA')).toBe(false);
  });

  it('fills a Haitian form, and asks the section communale', () => {
    const on = profileOf('HT');
    expect(fill('Adresse', on)).toBe('Rue Samba 1');
    expect(fill('Quartier', on)).toBe('Delmas 33');
    expect(fill('Commune', on)).toBe('Delmas');
    expect(fill('Département', on)).toBe('Ouest');
    expect(fill(select('Département *', ['Nord', 'Nord-Ouest', 'Ouest']), on)).toBe('Ouest');
    for (const label of [
      'Section communale',
      'Département souhaité',
      "Département de l'entreprise",
    ])
      expect(fill(label, on), label).toBe('ask');
    expect(mayPlace('Section communale', 'fr', 'HT')).toBe(false);
  });
});

describe('names and pay', () => {
  it('fill only with the name the person goes by now', () => {
    for (const code of ['CA', 'HT'] as const) {
      const on = profileOf(code);
      const [first, last] = code === 'CA' ? ['Geneviève', 'Tremblay'] : ['Wideline', 'Pierre'];
      expect(fill('Nom', on)).toBe(last);
      expect(fill('Nom et prénom', on)).toBe(`${last} ${first}`);
      for (const label of [
        // It may differ from the name Your details keep.
        "Nom d'usage",
        'Nom de naissance',
        'Nom de jeune fille',
        "Nom de l'employeur",
        'Nom du poste',
        "Nom d'utilisateur",
        'Nom de fichier',
      ]) {
        expect(fill(label, on), label).toBe('ask');
        expect(mayPlace(label, 'fr', code), label).toBe(false);
      }
    }
  });

  it('fill the pay wanted, and ask the pay now or before', () => {
    expect(fill('Attentes salariales', profileOf('CA'))).toBe('150000');
    expect(fill('Salary expectations', profileOf('CA', 'en'))).toBe('150000');
    for (const code of ['CA', 'HT'] as const) {
      expect(fill('Prétentions salariales', profileOf(code))).toBe('150000');
      for (const label of ['Salaire actuel', 'Dernier salaire', 'Salaire précédent'])
        expect(fill(label, profileOf(code)), label).toBe('ask');
    }
  });

  it('fills the Canadian words for a cell phone', () => {
    const on = profileOf('CA');
    for (const label of ['Cellulaire', 'Numéro de cellulaire', 'Téléphone cellulaire', 'Cell'])
      expect(fill(label, on), label).toBe(fill('Téléphone', on));
  });
});

describe('Haitian Creole', () => {
  it('is asked, never read as French', () => {
    for (const label of ['Siyati', 'Prenon', 'Adrès', 'Nimewo telefòn', 'Dat nesans'])
      expect(fill(label, profileOf('HT')), label).toBe('ask');
    for (const name of ['Voye', 'Voye aplikasyon an', 'Soumèt'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

describe('the submit blocker on their forms', () => {
  it('stops at the send buttons', () => {
    for (const name of [
      'Submit application',
      'Submit',
      'Soumettre',
      'Soumettre ma candidature',
      'Envoyer ma candidature',
      'Postuler',
    ])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

describe('the job country', () => {
  it('reads Canada by its towns, provinces, postal codes and name', () => {
    for (const place of [
      'Canada',
      'Remote - Canada',
      'Remote, Canada',
      'Toronto',
      'Toronto, ON',
      'Toronto (ON)',
      'Toronto, Ontario',
      'Toronto, ON, Canada',
      'Montréal, QC',
      'Montréal, Québec',
      'Ville de Québec, QC',
      'Québec',
      'Colombie-Britannique',
      'London, ON',
      'London, Ontario',
      'London, ON or Remote',
      'Remote, ON',
      'Hamilton ON',
      'Hamilton, ON L8P 1A1',
      'Kingston, ON',
      'Paris, ON',
      'Victoria, BC',
      'Vancouver, BC',
      'Sydney, NS',
      "St. John's, NL",
      'Saint John, NB',
      'Charlottetown, PE',
      'Regina, SK',
      'Whitehorse, YT',
      // The country's code, after a place of Canada.
      'Toronto, CA',
      'Toronto, ON, CA',
      'London, ON, CA',
      'Calgary, Alberta, CA',
      'Toronto, Ontario, CA',
    ])
      expect(at(place), place).toBe('CA');
  });

  it('leaves California, and the US towns of the same names, to the US', () => {
    for (const place of [
      'San Francisco, CA',
      'Los Angeles, CA, USA',
      'Remote, CA',
      'Fresno, CA',
      'La Cañada Flintridge, CA',
      'Ontario, California',
      'Vancouver, WA',
      'Vancouver, Washington',
      'Ottawa, IL',
      'Hamilton, OH',
      'Kingston, NY',
      'New Brunswick, NJ',
      'Alberta, VA',
      'Burlington, VT',
    ])
      expect(at(place), place).toBe('US');
  });

  it('says neither where the text fits both countries', () => {
    for (const place of [
      'Ontario, CA',
      'Ontario, CA 91761',
      // Towns of Canada written with the country's code, or towns of California.
      'London, CA',
      'Hamilton, CA',
      'Windsor, CA',
      'Richmond, CA',
      'Burlington, CA',
      'Vernon, CA',
      'London CA',
      'Remote, London, CA',
      'London, CA; New York, NY',
      'CA',
      'Remote - CA',
      'San Francisco (CA)',
      'Vancouver, WA 98660',
      'Toronto, ON or New York, NY',
      'New York, NY; Toronto, ON',
      'San Francisco, CA, Toronto, ON',
      'Remote - US or Canada',
      'Remote (US/Canada)',
      'Hamilton',
      'Laval',
    ])
      expect(at(place), place).toBeNull();
    // London alone is England's, but on a Canadian site or in a Canadian posting it may be Ontario's.
    expect(at('London')).toBe('GB');
    expect(at('London', { url: 'https://jobs.acme.ca/1' })).toBeNull();
    expect(at('London', { formLanguage: 'en-CA' })).toBeNull();
    // The site says which.
    expect(at('CA', { url: 'https://jobs.acme.ca/1' })).toBe('CA');
    expect(at('Remote - CA', { url: 'https://jobs.acme.ca/1' })).toBe('CA');
    expect(at('San Francisco, CA', { url: 'https://jobs.acme.ca/1' })).toBe('US');
    for (const place of [
      'London, CA',
      'Hamilton, CA',
      'Richmond, CA',
      'London CA',
      'Remote - CA',
    ]) {
      expect(at(place, { url: 'https://jobs.acme.ca/1' }), place).toBe('CA');
      expect(at(place, { formLanguage: 'en-CA' }), place).toBe('CA');
      expect(at(place, { formLanguage: 'fr-CA' }), place).toBe('CA');
    }
    expect(at('San Francisco, CA', { formLanguage: 'en-CA' })).toBe('US');
  });

  it("leaves other countries' places with the provinces' codes to them", () => {
    for (const [place, country] of [
      ['Amsterdam, NL', 'NL'],
      ['Eindhoven, NB', 'NL'],
      ['Monterrey, NL', 'MX'],
      ['Tijuana, BC', 'MX'],
      ['Ensenada, BC', 'MX'],
      ['Lima, PE', 'PE'],
      ['Recife, PE', 'BR'],
      ['Bratislava, SK', 'SK'],
      ['Makati, QC', 'PH'],
      ['Quezon City, QC, Philippines', 'PH'],
      ['Novi Sad, NS', null],
      ['Novi Sad, NS, Serbia', 'RS'],
      ['Canada Square, London', 'GB'],
      ['Avenue du Canada, Rennes', 'FR'],
    ] as const)
      expect(at(place), place).toBe(country);
  });

  it('reads a remote job by the site, then by a posting tagged Canadian', () => {
    expect(at('Remote', { url: 'https://acme.ca/1', home: 'US' })).toBe('CA');
    expect(at('Remote', { formLanguage: 'fr-CA', home: 'US' })).toBe('CA');
    expect(at('', { formLanguage: 'en-CA', home: 'US' })).toBe('CA');
    expect(at('Remote', { formLanguage: 'en', home: 'US' })).toBe('US');
    expect(at('Remote', { formLanguage: 'en', home: 'CA' })).toBe('CA');
    expect(at('Austin, TX', { formLanguage: 'en-CA' })).toBe('US');
  });

  it('reads Haiti by its towns and name', () => {
    for (const [place, country] of [
      ['Haiti', 'HT'],
      ['Haïti', 'HT'],
      ['Ayiti', 'HT'],
      ['Port-au-Prince', 'HT'],
      ['Port-au-Prince, Haïti', 'HT'],
      ['Port-au-Prince, HT', 'HT'],
      ['Pétion-Ville', 'HT'],
      ['Cap-Haïtien, Nord', 'HT'],
      ['Gonaïves, Artibonite', 'HT'],
      ['Les Cayes', 'HT'],
      ['Delmas, HT', 'HT'],
      ['Jérémie, HT', 'HT'],
      ['Delmas, Haiti', 'HT'],
      ['Remote, HT', 'HT'],
      ['Delmas', null],
      ['Delmas, South Africa', 'ZA'],
      ['Jérémie', null],
      ['Hà Tĩnh, HT', 'VN'],
      ['Vinh, HT', null],
      ['Ouest', null],
      ['Centre', null],
      ['Little Haiti, Miami', null],
      ['Little Haiti, Miami, FL', 'US'],
      ["Rue d'Haïti, Paris", 'FR'],
    ] as const)
      expect(at(place), place).toBe(country);
    expect(at('', { url: 'https://acme.ht/1' })).toBe('HT');
  });
});

/** The mock job site's forms, as the agent plans them: the end-to-end rows without a browser. */
describe('the forms of the mock job site', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], at) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${at}`,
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
  const planned = async (path: string, home: 'CA' | 'HT', language: 'en' | 'fr', phone: string) => {
    const site = await startMockAts();
    try {
      const fields = fieldsOf(await (await fetch(`${site.url}/${path}/apply`)).text());
      const items = [
        ...profileOf(home).items.filter(({ kind }) => kind !== 'phone'),
        item('phone', { number: phone, primary: true }),
      ];
      const result = planPage({
        page: {
          url: `${site.url}/${path}/apply`,
          title: 'Apply',
          outline: [],
          fields: fields as never,
          buttons: [],
        },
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
      const filled = result.plan.map(({ action: planned, check }) => {
        const action = planned as { ref: string; value?: string; option?: string };
        const name = fields.find(({ ref }) => ref === action.ref)!.field;
        // The guard agrees with every value planned.
        expect(
          check && checkFill(check, { items, answers: [], language, jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      return {
        filled: Object.fromEntries(filled) as Record<string, string>,
        yourself: result.yourself,
      };
    } finally {
      await site.close();
    }
  };

  it('a Canadian one in English', async () => {
    const { filled, yourself } = await planned('ca', 'CA', 'en', '+1 416 555 0142');
    expect(Object.keys(filled)).toEqual([
      'firstName',
      'lastName',
      'email',
      'phone',
      'street',
      'city',
      'province',
      'postalCode',
      'entitled',
      'salary',
    ]);
    expect(filled).toMatchObject({ province: 'Quebec', entitled: 'Yes' });
    expect(yourself).toEqual([
      'SIN',
      'Gender',
      'Do you identify as a woman?',
      'Do you identify as an Indigenous person?',
      'Are you a member of a visible minority?',
      'Do you identify as a person with a disability?',
      'Race/Ethnicity',
    ]);
  });

  it('a Canadian one in French, for a posting in French or English', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('cafr', 'CA', language, '+1 418 555 0142');
      expect(filled).toMatchObject({
        prenom: 'Geneviève',
        nom: 'Tremblay',
        cellulaire: '+1 418 555 0142',
        adresse: '45, rue Saint-Jean',
        ville: 'Québec',
        province: 'Québec',
        codePostal: 'G1R 1P7',
        salaire: '150000',
      });
      expect(filled).not.toHaveProperty('nomNaissance');
      expect(filled).not.toHaveProperty('salaireActuel');
      expect(yourself).toEqual([
        "Numéro d'assurance sociale (NAS)",
        'Langue maternelle',
        'Vous identifiez-vous comme une femme ?',
        'Vous identifiez-vous comme Autochtone ?',
        "Faites-vous partie d'une minorité visible ?",
        'Vous identifiez-vous comme une personne handicapée ?',
      ]);
    }
  });

  it('a Haitian one', async () => {
    const { filled, yourself } = await planned('ht', 'HT', 'fr', '+509 34 12 3456');
    expect(filled).toMatchObject({
      nom: 'Pierre',
      prenom: 'Wideline',
      telephone: '+509 34 12 3456',
      adresse: 'Rue Samba 1',
      quartier: 'Delmas 33',
      commune: 'Delmas',
      departement: 'Ouest',
      salaire: '150000',
    });
    expect(filled).not.toHaveProperty('section');
    expect(filled).not.toHaveProperty('dernier');
    expect(yourself).toEqual([
      'NIF',
      'NINU / CIN',
      'Date de naissance',
      'Sexe',
      'État civil',
      'Avez-vous déjà été arrêté(e) ?',
    ]);
  });
});
