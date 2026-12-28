import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import {
  HOME_LANGUAGE,
  only,
  orAnotherStatus,
  SOUTHERN_AFRICAN_QUESTIONS,
  SOUTHERN_BARE_NAMES,
  SOUTHERN_DOCUMENT_FIELDS,
} from './southern-africa';

type Labels = CountryPack['idFields'];

/** What Zambia, Zimbabwe, Malawi and Mauritius share; what each adds is in its own pack. */

const pick = (from: Labels, ids: readonly string[]): Labels =>
  from.filter(({ id }) => ids.includes(id));

/**
 * The person's own citizenship, whichever way it is asked. Which status gives leave to work ("Zambian citizen or
 * permanent resident?") is asked, never this.
 */
export const citizenship = (nationals: readonly string[], country: string): Labels => {
  const statuses = nationals.flatMap((one) => [`${one} citizen`, `${one} national`]);
  const all = [...statuses, `citizen of ${country}`, `national of ${country}`];
  return [
    only(
      'south-central-citizenship',
      [
        ...askedOfTraits([...nationals, ...all]),
        ...['Citizenship by', 'Citizenship(s)', 'Dual citizenship', 'Dual citizen'],
        ...['Citizen by birth', 'Citizen by descent', 'Citizen by registration'],
        ...['Citizen by naturalisation', 'Citizen by naturalization', 'If naturalised'],
        ...nationals.flatMap((one) => [`naturalised ${one}`, `naturalized ${one}`]),
        `Date of entry into ${country}`,
        `Period of residence in ${country}`,
        `Are you a permanent resident of ${country}`,
      ],
      {
        exact: [...nationals, ...all, 'Citizen', 'Citizen/Non-citizen', 'Non-citizen'],
        except: orAnotherStatus(all),
      },
    ),
  ];
};

/**
 * What the forms of the four ask beyond the shared English questions: those of the southern and eastern
 * neighbours' packs, whose laws and forms ask the same (race, tribe, HIV status, dismissals, the home village,
 * parents, police clearances).
 */
export const SOUTH_CENTRAL_QUESTIONS: Labels = joinLabels(
  ENGLISH_FORM_QUESTIONS,
  SOUTHERN_AFRICAN_QUESTIONS,
  HOME_LANGUAGE,
  pick(EAST_AFRICAN_FORM_QUESTIONS, [
    'home-origin',
    'living-with-disability',
    'record-of-offences',
    'parents-names',
    'person-to-contact',
    'honorific',
  ]),
);

/**
 * Village, chief and district name where a family is from: Malawi's citizenship form asks "Village, Traditional
 * Authority, District" of the applicant and of each parent, and Zambia's post writes the chief under the village.
 * They tell the tribe, a ground of Zambia's and Zimbabwe's labour laws, and are never the address.
 */
export const VILLAGE_AND_CHIEF: Labels = [
  only('village-and-chief', [
    ...[
      'Name of chief',
      'Name of your chief',
      'Who is your chief',
      'Name of headman',
      'Your headman',
    ],
    ...['Village headman', 'Village head', 'Group village headman', 'Chief/Headman'],
    ...[
      'Traditional Authority',
      'Village/T/A',
      'Village, T/A',
      'Village and T/A',
      'T/A and District',
    ],
    ...['Headman/Chief', 'Village/Chief', 'Village and chief'],
    ...['Chief and district', 'Chief/District', 'Your totem', 'Tribe or totem', 'Tribe/Totem'],
    'Tribal authority',
    ...['Do you belong to a tribe', 'Do you belong to any tribe', 'Which tribe do you belong to'],
  ]),
  // Ordinary words elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`): "TA" is a teaching assistant.
  only('village-and-chief-names', [], {
    exact: [
      ...['Chief', 'Your chief', 'Chiefdom', 'Headman', 'T/A', 'TA', 'Totem', 'Totems', 'Mutupo'],
      ...['Chieftaincy', 'Kraal', 'Kraal head'],
    ],
  }),
];

/**
 * The ways a form asks for a paper by its bare name: "What is your TPIN?", "Upload your NRC". Whole labels
 * only, since "your NRC project" is a refugee council's. An answer to one is never kept on any form.
 */
export const askedByName = (...names: readonly string[]): string[] =>
  names.flatMap((name) => [
    ...[`Your ${name}`, `What is your ${name}`, `Enter your ${name}`, `Please enter your ${name}`],
    ...[`Provide your ${name}`, `Please provide your ${name}`, `Do you have a ${name}`],
    ...[`Do you have an ${name}`, `Upload ${name}`, `Upload your ${name}`, `Attach ${name}`],
    ...[`Attach your ${name}`, `Please attach your ${name}`, `Attach a copy of your ${name}`],
    ...[`${name} front`, `${name} back`, `${name} expiry`, `${name} expiry date`],
    ...[
      `${name} issue date`,
      `Scan of ${name}`,
      `Scanned copy of ${name}`,
      `Certified copy of ${name}`,
    ],
  ]);

/** Papers and accounts the forms of all four may ask for. Labels that name the number are never kept anywhere. */
export const SOUTH_CENTRAL_ID_FIELDS: Labels = [
  ...SOUTHERN_DOCUMENT_FIELDS,
  ...pick(EAST_AFRICAN_ID_FIELDS, [
    'bare-names',
    'bank-account',
    'mobile-money',
    'payroll-and-exam-numbers',
  ]),
  // The number of an exam, by which its results are found: Alex's own call, as in Kenya.
  only(
    'exam-numbers',
    numbersOf(
      ...['Grade 12 examination', 'ECZ examination', 'ZIMSEC candidate', 'ZIMSEC centre'],
      ...['MSCE examination', 'MANEB examination'],
    ),
  ),
];

/** A country's bare names of papers, funds and banks, which are ordinary words elsewhere (`fill/yourself.ts`). */
export const bareNamesThere = (id: string, exact: readonly string[]): Labels => [
  only(id, SOUTHERN_BARE_NAMES.labels, { exact: [...SOUTHERN_BARE_NAMES.exact, ...exact] }),
];
