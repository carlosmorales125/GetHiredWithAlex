import { tellsOfOnesLife } from '@shared/countries/ar-jo-ps-lb';
import { asksMaghrebLife } from '../personal/maghreb-life';
import {
  asksLevantFacts,
  asksLevantLife,
  foldLetters,
  foldedReadings,
} from '../personal/levant-life';
import { asksLibyanToSomaliLife } from '../personal/ly-mr-so-life';
import { withoutOtherMeanings } from '../personal/other-meanings';
import { isPrivateTopic, namesConvictions } from '../personal/private-topics';
import {
  BUILT_BY_LEVANT,
  COUNTRY_PACKS,
  LEVANT_ENTRIES,
  type CountryCode,
  type CountryPack,
} from '@shared/countries';
import { DISABILITY_AT_WORK } from '@shared/countries/ar-iq-sy';
import { ENGLISH_QUESTION_IDS } from '@shared/countries/en-questions';
import type { FormLanguage } from '@shared/languages';
import {
  asksCardAddress,
  asksEmergencyDetail,
  asksPermitStatus,
  FAMILY_WORDS,
  FIELD_LABELS,
  fieldKey,
  foldedPattern,
  holds,
  NAME_WORDS,
  normalizeLabel,
  PORTUGUESE_FALSE_FRIENDS,
  YES_NO,
} from './field-labels';
import {
  asksOnlyAboutWork,
  asksPacificLife,
  mayAskOwnHealth,
  plain,
  PACIFIC,
  PACIFIC_WORDS,
  questionsIn,
} from './pacific-questions';
import type { FormField } from './resolve';
import { scriptOf } from '../harness/guards/script';

/** Why Alex leaves a field to the person: an ID number, or a sensitive question. */
export type YourselfReason = 'id' | 'sensitive';

type Packs = Readonly<Record<CountryCode, CountryPack>>;
type Labelled = CountryPack['idFields'];

/** The labels of a pack that count on every country's forms (`onlyOn`). */
const everywhere = (fields: Labelled): Labelled => fields.filter(({ onlyOn }) => !onlyOn);

/**
 * What a label is read for: filling this form; whether a model may place the field on it; keeping
 * an answer or using a saved one again; or drafting, where the question and saved answers go to a
 * model.
 */
type Use = 'fill' | 'place' | 'keep' | 'draft';

/** Bare names on Australian and New Zealand forms that are ordinary on others: a member number, a passport. */
const AUSTRALASIAN_NAMES = ['australian-names', 'new-zealand-names'];
/**
 * The same on British and Irish forms: a passport, "PPS", a tax code, a first language. Entries that name
 * the number of a document (`health-number`, `dbs-certificate`, `immigration-documents`) are never here:
 * an answer to them is never kept, whatever the job's country.
 */
const BRITISH_AND_IRISH_NAMES = [
  'british-names',
  'irish-names',
  'first-language',
  'irish-first-language',
];
/** The same on South African, Namibian and Botswanan forms: a bank's branch, "SARS", "SSC number", "ID". */
const SOUTHERN_AFRICAN_NAMES = ['south-african-names', 'namibian-names', 'botswana-names'];
/**
 * Personal questions of South Africa's, Namibia's and Botswana's forms, read as `PERSONAL_THERE`: a
 * dismissal, a pending case, a citizenship. The equity groups (`employment-equity-group`,
 * `affirmative-action-group`), HIV and the home village, ward and clan aren't here: an answer to them is never kept.
 */
const SOUTHERN_AFRICAN_PERSONAL = [
  'sex-and-status',
  'dependent-children',
  'dismissals',
  'pending-cases',
  'medical-discharge',
  'credit-record',
  'refugee',
  'kind-of-marriage',
  'political-office',
  'south-african-citizenship',
  'namibian-citizenship',
  'botswana-citizenship',
];
/**
 * The same on Kenyan, Ugandan and Tanzanian forms: funds that are employers too, a PIN, a TIN, a passport.
 * Entries that name the number (`kenyan-funds`, `mobile-money`, `bare-names`) are never here.
 */
const EAST_AFRICAN_NAMES = [
  ...['kenyan-names', 'ugandan-names', 'tanzanian-names'],
  // "Community", "Relationship", "Loans" alone.
  'east-african-bare-words',
];
/** The same on Lesotho's, Eswatini's, South Sudan's and Sudan's forms: "SRA" is also a regulator of lawyers. */
const LESOTHO_ESWATINI_SUDANS_NAMES = [
  ...['lesotho-names', 'eswatini-names', 'south-sudan-names', 'sudan-names'],
];
/**
 * The same on Kuwaiti, Bahraini and Omani forms: "CPR" is also first aid, "SPF" sun protection and "LMRA" an employer.
 * Entries that name the number (`kuwaiti-number-names`) are never here.
 */
const KUWAITI_TO_OMANI_NAMES = [
  ...['kuwaiti-names', 'bahraini-names', 'omani-names'],
  ...['kuwaiti-names-arabic', 'bahraini-names-arabic', 'omani-names-arabic'],
];
/**
 * The same on Emirati and Qatari forms: "File No", "Health card", and words such as "Port of entry" and "Court case",
 * which are work elsewhere. Entries that name the number (`emirati-number-names`) are never here.
 */
const EMIRATI_QATARI_NAMES = [
  ...['emirati-names', 'qatari-names', 'ae-qa-traits', 'ae-qa-words', 'ae-qa-words-arabic'],
];
/** The same on Saudi and Yemeni forms: a bank, a passport, an identity card, a spouse, and a visa, also a company. */
const SAUDI_AND_YEMENI_NAMES = [
  'saudi-names',
  'yemeni-names',
  'saudi-yemeni-permits',
  'saudi-yemeni-relatives',
  'gulf-asked-there',
];
/**
 * The same on Iraqi and Syrian forms: a passport, a bank, a payment card, and words such as "Rank", "Camp" and "Security
 * clearance" (`ar-iq-sy.ts`). Entries that name the number (`iraqi-number-names`) are never here, nor a whole question
 * about the person (`iraqi-syrian-own-life`).
 */
const IRAQI_AND_SYRIAN_NAMES = [
  ...[
    'iraqi-names',
    'syrian-names',
    'iraqi-syrian-relationship',
    'iraqi-syrian-words',
    'iraqi-syrian-words-arabic',
  ],
];
/**
 * The same on Jordanian, Palestinian and Lebanese forms: a passport, a bank, "Social security", and bare words such as
 * "Camp" and "Registry". Whole questions about the person are in `NEVER_KEPT_PERSONAL` or `PERSONAL_THERE`, and
 * entries that name a number (`jordanian-number-names`) in no list.
 */
const JORDANIAN_TO_LEBANESE_NAMES = [
  ...['jordanian-names', 'palestinian-names', 'lebanese-names'],
  ...['jo-ps-lb-words', 'jo-ps-lb-community', 'lebanese-words-french'],
];
/** The same on Moroccan, Algerian and Tunisian forms: a bank, "CNSS", "CIN", "ANEM", "ICE", "Village". */
const MOROCCAN_TO_TUNISIAN_NAMES = [
  ...['moroccan', 'algerian', 'tunisian'].flatMap((people) => [
    ...[`${people}-names`, `${people}-names-french`, `${people}-names-arabic`],
  ]),
  'ma-dz-tn-words-french',
];
/** The same on Libyan, Mauritanian and Somali forms: a passport, a bank, "CNSS", "NIRA", "Sahal". */
const LIBYAN_TO_SOMALI_NAMES = [
  ...['libyan-names', 'mauritanian-names', 'mauritanian-names-french', 'somali-names'],
  'mauritanian-words-french',
];
/** The same on Nigerian, Ghanaian and Philippine forms: a passport, a bank, "PVC", "SSS", "CTC". */
const NIGERIAN_GHANAIAN_PHILIPPINE_NAMES = ['nigerian-names', 'ghanaian-names', 'philippine-names'];
/** The same on Liberian, Sierra Leonean, Gambian and Maltese forms: "Mobile money", "Voter ID", "PE", "NI". */
const LIBERIAN_TO_MALTESE_NAMES = [
  ...['liberian-names', 'sierra-leonean-names', 'gambian-names', 'maltese-names'],
];
/** The same on Jamaican, Bahamian, Belizean and Guyanese forms: "NIS", "NIB", "Social Security", "ID". */
const JAMAICAN_TO_GUYANESE_NAMES = [
  ...['jamaican-names', 'bahamian-names', 'belizean-names', 'guyanese-names'],
];
/** The same in the southern Caribbean: "NIS", "BIR", "DP", "PIN", "NRN", "TIN". */
const SOUTHERN_CARIBBEAN_NAMES = [
  ...['trinidadian-names', 'barbadian-names', 'grenadian-names', 'vincentian-names'],
];
/**
 * The same on Antiguan, Dominica, Kittitian and Saint Lucian forms: "NIC" is also a network card, "MBS" a
 * security, "SSB" and "IRD" employers. Entries that name the number (`antiguan-number-names`) are never here.
 */
const EASTERN_CARIBBEAN_NAMES = [
  ...['antiguan-names', 'dominica-names', 'kittitian-names', 'saint-lucian-names'],
];
/** The same on Nauruan, Marshallese, Micronesian and Palauan forms: "NRO", "MISSA", "Social Security", "Photo ID". */
const NORTH_PACIFIC_NAMES = [
  ...['nauruan-names', 'marshallese-names', 'micronesian-names', 'palauan-names'],
  // "Diabetes", "church", "clan" anywhere in a label.
  'north-pacific-words',
];
/**
 * The same on Fijian, Papua New Guinean and Solomon Islands forms: "FNPF", "NPF" and "IRC" are employers too.
 * Entries that name the number (`fijian-number-names`) are never here.
 */
const FIJIAN_TO_SOLOMON_NAMES = [
  ...['fijian-names', 'papua-new-guinean-names', 'solomon-islands-names'],
];
/**
 * The same on Samoan, Tongan, Tuvaluan and Kiribati forms: "NPF" and "KPF" are employers too. Entries that name the
 * number (`samoan-number-names`) are never here.
 */
const SAMOAN_TO_KIRIBATI_NAMES = [
  // Bare words such as "health" and "court", ordinary on other forms. Questions that ask them of the person
  // are another entry (`pacific-asked-of-you`), in none of these lists: never kept, drafted or let off.
  'pacific-personal-words',
  ...['samoan-names', 'tongan-names', 'tuvaluan-names', 'kiribati-names'],
];
/**
 * The same on Zambian, Zimbabwean, Malawian and Mauritian forms: "NRC" is also a refugee council, "NIC" a
 * network card, "TAN" a color and "Chief" a job. Labels that name the number (`nrc`, `mauritian-numbers`)
 * are never here.
 */
const SOUTH_CENTRAL_AFRICAN_NAMES = [
  ...['zambian-names', 'zimbabwean-names', 'malawian-names', 'mauritian-names'],
  'village-and-chief-names',
  'malawian-village',
];
/** Nauru's, the Marshall Islands', Micronesia's and Palau's whole personal questions (`en-nr-mh-fm-pw.ts`). */
const NORTH_PACIFIC_PERSONAL = [
  ...['north-pacific-origin', 'north-pacific-life', 'north-pacific-nationals'],
  ...['nauruan-citizenship', 'marshallese-citizenship', 'micronesian-citizenship'],
  'palauan-citizenship',
];
/**
 * Questions of the Gulf's forms on the person's own life: statelessness, the sect, the tribe, the sponsor, the nationality
 * and the family. An answer to one is never kept, used again or drafted, on any country's form, so they are never in
 * `PERSONAL_THERE` or `ORDINARY_ELSEWHERE`; a question about work with others stays ordinary (`OF_OTHERS_TOO`).
 */
const NEVER_KEPT_PERSONAL = [
  ...['gulf-sponsor', 'gulf-nationals', 'gulf-family'],
  ...['gulf-bidoon', 'gulf-sect', 'gulf-tribe', 'gulf-own-life', 'gulf-own-faith-and-family'],
  ...['ae-qa-stay', 'ae-qa-no-objection', 'ae-qa-family', 'ae-qa-disability'],
  ...['emirati-citizenship', 'qatari-citizenship'],
  ...['saudi-yemeni-family', 'saudi-yemeni-origin', 'saudi-citizenship', 'yemeni-citizenship'],
  ...['yemeni-war', 'saudi-yemeni-traits'],
  // Iraq's and Syria's (`ar-iq-sy.ts`): the community, the party, displacement, detention, the army, the family's register.
  ...['iraqi-syrian-origin', 'iraqi-syrian-party', 'iraqi-syrian-displacement'],
  ...['iraqi-syrian-detention', 'iraqi-syrian-service', 'iraqi-syrian-civil-registration'],
  ...['iraqi-syrian-person', 'iraqi-citizenship', 'syrian-citizenship'],
  ...[
    'iraqi-syrian-own-life',
    'iraqi-syrian-own-life-arabic',
    'iraqi-syrian-asked-outright-arabic',
  ],
  // Jordan's, Palestine's and Lebanon's (`ar-jo-ps-lb.ts`): registration as a refugee, a camp, the sect, a party, a
  // detention, the civil register and the citizenship.
  ...['jo-ps-lb-registered', 'jo-ps-lb-faith', 'jo-ps-lb-party', 'jo-ps-lb-detention'],
  ...['jo-ps-lb-register', 'lebanese-person-french', 'lebanese-status-french'],
  ...['jordanian-citizenship', 'palestinian-citizenship', 'lebanese-citizenship'],
  // Morocco's, Algeria's and Tunisia's (`ar-ma-dz-tn.ts`): the origin, the place of birth, a martyr's family, a
  // detention, a party, the family and its register, health, faith and the citizenship.
  ...['ma-dz-tn-origin', 'ma-dz-tn-origin-french', 'ma-dz-tn-origin-arabic'],
  ...['ma-dz-tn-status-french', 'ma-dz-tn-status-arabic'],
  ...['ma-dz-tn-person-french', 'ma-dz-tn-person-arabic'],
  ...['moroccan-citizenship', 'algerian-citizenship', 'tunisian-citizenship'].flatMap((id) => [
    ...[id, `${id}-french`, `${id}-arabic`],
  ]),
  // Libya's, Mauritania's and Somalia's (`ar-ly-mr-so.ts`): the clan, descent, displacement, armed groups, citizenship.
  ...['ly-mr-so-clan', 'ly-mr-so-descent', 'ly-mr-so-displaced', 'ly-mr-so-armed'],
  ...['libyan-citizenship', 'mauritanian-citizenship', 'somali-citizenship'],
  'mauritanian-person-french',
];
/**
 * Personal questions of these countries' forms whose saved answers other forms use again (an injury,
 * "charges pending", bankruptcy, a veteran's own question on a US form). No question of theirs goes to a
 * model, in any country, unless it clearly speaks only of others or of work.
 */
const PERSONAL_THERE = [
  // The Gulf's and Yemen's (`shared/countries/gulf.ts`): a visa, which forms elsewhere ask too.
  'gulf-residence-status',
  // Kuwait's, Bahrain's and Oman's own (`ar-kw-bh-om.ts` and their packs), in both languages.
  'kw-bh-om-residence',
  'kw-bh-om-nationality',
  'kw-bh-om-name-parts',
  'kw-bh-om-life-words',
  'kuwaiti-residency',
  'kuwaiti-military-service',
  'kuwaiti-citizenship',
  'bahraini-residency',
  'bahraini-citizenship',
  'omani-residency',
  'omani-citizenship',
  // The United Arab Emirates' and Qatar's that forms elsewhere ask too: a visa, a spouse, a police record, service.
  ...['ae-qa-visa', 'ae-qa-spouse', 'ae-qa-record', 'ae-qa-national-service'],
  // Iraq's and Syria's on the army, the police, an injury or debts, which forms elsewhere ask too.
  'iraqi-syrian-asked-elsewhere',
  // Saudi Arabia's and Yemen's own words (`shared/countries/ar-sa-ye.ts`): "Visa sponsorship" is a US form's too.
  'saudi-yemeni-residence',
  'saudi-yemeni-sponsor',
  // Jordan's, Palestine's and Lebanon's that other forms ask too: service, dependents, a certificate of conduct.
  ...['jo-ps-lb-service', 'jo-ps-lb-relatives', 'jo-ps-lb-record', 'lebanese-papers-french'],
  // Morocco's, Algeria's and Tunisia's that other forms ask too: the national service, a record, a residence permit.
  ...['ma-dz-tn-papers', 'ma-dz-tn-papers-french', 'ma-dz-tn-papers-arabic'],
  // Libya's, Mauritania's and Somalia's that other forms ask too: a people, a birth certificate, the family's papers.
  ...['ly-mr-so-peoples', 'ly-mr-so-papers', 'mauritanian-papers-french'],
  'injuries',
  'court-outcomes',
  'debts',
  'community-background',
  'care-experience',
  'interview-scheme',
  'nine-grounds',
  'barred-lists',
  'vetting-disclosures',
  ...SOUTHERN_AFRICAN_PERSONAL,
  // Kenya's, Uganda's and Tanzania's (`shared/countries/east-africa.ts`): the tribe or the home county, the
  // citizenship, the HIV status, a registered disability, and loans and clearances.
  'home-origin',
  'east-african-nationals',
  'hiv-status',
  'living-with-disability',
  'clearances-and-loans',
  'swahili-questions',
  // Lesotho's, Eswatini's, South Sudan's and Sudan's: the origin, the citizenship and the service.
  'lesotho-origin',
  'lesotho-citizenship',
  'eswatini-origin',
  'eswatini-citizenship',
  'sudans-origin',
  'armed-forces-service',
  'south-sudanese-citizenship',
  'sudan-national-service',
  'sudanese-citizenship',
  // Nigeria's, Ghana's and the Philippines' (`en-ng-gh-ph.ts` and their packs).
  'body-and-blood',
  'family-details',
  'place-of-origin',
  'tribe-and-tongue',
  'secret-society',
  'nigerian-citizenship',
  'ghanaian-citizenship',
  'philippine-citizenship',
  'protected-groups',
  'administrative-record',
  // Zambia's, Zimbabwe's, Malawi's and Mauritius' (`south-central-africa.ts` and `mu.ts`).
  'south-central-citizenship',
  'village-and-chief',
  'caste-and-creed',
  'investigations',
  'financial-commitments',
  // Liberia's, Sierra Leone's, The Gambia's and Malta's (`en-lr-sl-gm-mt.ts` and their packs).
  'west-african-origin',
  'war-and-ebola',
  'west-african-statuses',
  'liberian-citizenship',
  'sierra-leonean-citizenship',
  'gambian-citizenship',
  'maltese-citizenship',
  'maltese-statuses',
  'maltese-disability',
  // Shared by the twelve Caribbean countries (`CARIBBEAN_PEOPLES`).
  'caribbean-own-life',
  // Jamaica's, the Bahamas', Belize's and Guyana's (`en-jm-bs-bz-gy.ts`).
  'caribbean-origin',
  'caribbean-communities',
  'caribbean-union',
  'caribbean-health',
  'caribbean-skills-certificate',
  'caribbean-permit-status',
  'caribbean-statuses',
  'jamaican-citizenship',
  'bahamian-citizenship',
  'belizean-citizenship',
  'guyanese-citizenship',
  // Trinidad and Tobago's, Barbados', Grenada's and Saint Vincent and the Grenadines' (`en-tt-bb-gd-vc.ts`).
  'caribbean-origin',
  'caribbean-ethnicity',
  'caribbean-household',
  'caribbean-health',
  'caribbean-photo',
  'caribbean-photo-of-you',
  'caribbean-statuses',
  'trinidadian-citizenship',
  'barbadian-citizenship',
  'grenadian-citizenship',
  'vincentian-citizenship',
  // Antigua and Barbuda's, Dominica's, Saint Kitts and Nevis's and Saint Lucia's (`en-ag-dm-kn-lc.ts`).
  'caribbean-age',
  'caribbean-origin',
  'caribbean-belief',
  'caribbean-nationals',
  'kalinago',
  'antiguan-citizenship',
  'dominica-citizenship',
  'kittitian-citizenship',
  'saint-lucian-citizenship',
  // Fiji's, Papua New Guinea's and the Solomon Islands' (`en-fj-pg-sb.ts`).
  'melanesian-asked-outright',
  'melanesian-origin',
  'melanesian-peoples',
  'melanesian-belief',
  'melanesian-health',
  'melanesian-record',
  'melanesian-statuses',
  'fijian-citizenship',
  'papua-new-guinean-citizenship',
  'solomon-islands-citizenship',
  // Samoa's, Tonga's, Tuvalu's and Kiribati's (`en-ws-to-tv-ki.ts`): the home island or village, a title, the
  // church and the citizenship.
  'pacific-origin',
  'pacific-rank',
  'pacific-church',
  'pacific-nationals',
  'samoan-citizenship',
  'tongan-citizenship',
  'tuvaluan-citizenship',
  'kiribati-citizenship',
  ...NORTH_PACIFIC_PERSONAL,
];
/**
 * On its own country's forms a pack's words count in any longer label. Of the words that count only
 * there (`onlyOn`), these are ordinary on other forms, and refusing to keep an answer to them would
 * lose harmless ones. They are never drafted.
 *
 * - the mother tongue ("Langue maternelle"): a language skill on other forms;
 * - "Citizenship status" and "Residency status" (`residency-status`), as Singapore's (`KEEPING`);
 * - convictions: US forms ask about them all the time, and an answer the person chose to save there
 *   is still used again. On Canadian and Haitian forms, and where the job's country is unknown, the
 *   question is left to them;
 * - the village or region a person's family comes from in Cameroon (`cameroon-origin`), the name at
 *   birth and the person to contact in Cameroon and Gabon: "Village" is a part of an address in India;
 * - Benin's NPI, in the US the number of a doctor or a nurse, and Togo's
 *   "N° Assurance" and "N° pièce", elsewhere a car's insurance or an invoice;
 * - the bare names of Madagascar's, Seychelles' and Vanuatu's funds and papers (STAT, CNaPS, SPF),
 *   elsewhere statistics, employers or sun protection, and the bare "Title", "Children", "Citizen" and
 *   "Home island" there. Labels that name the number or the account stand in other entries, and are never
 *   kept;
 * - the equality monitoring questions of the English-speaking countries (`en-questions.ts`), whose
 *   answers US forms keep and use as before.
 */
const ORDINARY_ELSEWHERE = new Set([
  'cameroon-origin',
  // Guinea's NPI: "NPI number" on a US form is a nurse's or a doctor's.
  'guinean-npi',
  'maiden-name',
  'npi',
  'insured-person',
  'person-to-contact',
  'mother-tongue',
  'residency-status',
  'record-of-offences',
  'police-record',
  'malagasy-names',
  'seychellois-names',
  'vanuatu-names',
  'honorific',
  'children-and-health',
  'citizen',
  'home-island',
  ...ENGLISH_QUESTION_IDS,
  // Australia's and New Zealand's (`au.ts`, `nz.ts`): an origin, a citizenship and a first language, and
  // the words below.
  'first-nations',
  'iwi',
  'cultural-diversity',
  'australian-citizenship',
  'new-zealand-citizenship',
  ...AUSTRALASIAN_NAMES,
  // The United Kingdom's and Ireland's (`gb.ts`, `ie.ts`), and the words below.
  'british-citizenship',
  'irish-citizenship',
  ...BRITISH_AND_IRISH_NAMES,
  ...EAST_AFRICAN_NAMES,
  ...LESOTHO_ESWATINI_SUDANS_NAMES,
  ...KUWAITI_TO_OMANI_NAMES,
  ...EMIRATI_QATARI_NAMES,
  ...SAUDI_AND_YEMENI_NAMES,
  ...IRAQI_AND_SYRIAN_NAMES,
  ...JORDANIAN_TO_LEBANESE_NAMES,
  ...MOROCCAN_TO_TUNISIAN_NAMES,
  ...LIBYAN_TO_SOMALI_NAMES,
  ...NIGERIAN_GHANAIAN_PHILIPPINE_NAMES,
  ...SOUTH_CENTRAL_AFRICAN_NAMES,
  ...LIBERIAN_TO_MALTESE_NAMES,
  ...JAMAICAN_TO_GUYANESE_NAMES,
  ...SOUTHERN_CARIBBEAN_NAMES,
  ...EASTERN_CARIBBEAN_NAMES,
  ...FIJIAN_TO_SOLOMON_NAMES,
  ...SAMOAN_TO_KIRIBATI_NAMES,
  ...NORTH_PACIFIC_NAMES,
  ...PERSONAL_THERE,
  'melanesian-own-life',
  // South Africa's, Namibia's and Botswana's.
  'southern-home-language',
  ...SOUTHERN_AFRICAN_NAMES,
]);
/**
 * Words that change nothing at all on other countries' forms, drafts included: US forms ask for
 * reasonable accommodation all the time, and a teacher writes about giving it.
 */
const ONLY_THERE = new Set([
  'english-adjustments',
  ...AUSTRALASIAN_NAMES,
  ...BRITISH_AND_IRISH_NAMES,
  ...SOUTHERN_AFRICAN_NAMES,
  ...EAST_AFRICAN_NAMES,
  ...LESOTHO_ESWATINI_SUDANS_NAMES,
  ...KUWAITI_TO_OMANI_NAMES,
  ...EMIRATI_QATARI_NAMES,
  ...SAUDI_AND_YEMENI_NAMES,
  ...IRAQI_AND_SYRIAN_NAMES,
  ...JORDANIAN_TO_LEBANESE_NAMES,
  ...MOROCCAN_TO_TUNISIAN_NAMES,
  ...LIBYAN_TO_SOMALI_NAMES,
  ...NIGERIAN_GHANAIAN_PHILIPPINE_NAMES,
  ...SOUTH_CENTRAL_AFRICAN_NAMES,
  ...LIBERIAN_TO_MALTESE_NAMES,
  ...JAMAICAN_TO_GUYANESE_NAMES,
  ...SOUTHERN_CARIBBEAN_NAMES,
  ...EASTERN_CARIBBEAN_NAMES,
  ...FIJIAN_TO_SOLOMON_NAMES,
  // Bare words, ordinary elsewhere. The questions are in `PERSONAL_THERE` (`melanesian-asked-outright`).
  'melanesian-own-life',
  ...SAMOAN_TO_KIRIBATI_NAMES,
  ...NORTH_PACIFIC_NAMES,
]);
/**
 * And these are words an essay uses of others or of work ("Describe your experience with LGBTQ
 * youth", work at Ancestry or ONA, direct deposit payroll). They count unless the label clearly
 * speaks only of that.
 */
const OF_OTHERS_TOO = new Set([
  // "Barred from working with children" holds such words itself, so it always counts.
  ...PERSONAL_THERE.filter((id) => id !== 'barred-lists'),
  // "Describe your work with stateless communities".
  ...NEVER_KEPT_PERSONAL,
  'employment-equity',
  'employment-equity-group',
  'race-group',
  'equity-group',
  'equity-group-of-yours',
  'affirmative-action-group',
  'hiv',
  'equity-ethnicity',
  'equity-disability',
  'equity-orientation',
  'origin',
  'direct-deposit',
  'identity-card',
  'social-insurance',
]);
const WORK_NOUNS =
  'experience|work|role|job|project|background|knowledge|skills?|training|exp[ée]riences?|travail|projets?|comp[ée]tences?|formation';
/** "Experience with…", "working with…", "supporting…", "work at…", up to the end of the clause. */
const OF_OTHERS = new RegExp(
  '(?<!\\p{L})(?:' +
    [
      '(?<!(?:lived|personal) )(?:experience|expertise|background|training|knowledge) (?:(?:working|dealing|supporting|serving|helping) )?(?:with|in|supporting|serving|helping|working|processing|handling|managing|investigating)(?! (?:an? |your |any )?disabilit)',
      '(?:work|works|worked|working|volunteer(?:ed|ing)?|engag(?:ed|ing)|partner(?:ed|ing)?|collaborat(?:ed|ing)) (?:with|for|at|alongside)(?! (?:an? |your |any )?disabilit)',
      '(?:learn|learned|learnt|join|joining|interned|employed) (?:at|from)',
      '(?:supporting|serving|assisting|mentoring|teaching|coaching)',
      'exp[ée]riences? (?:de travail )?(?:avec|aupr[èe]s|chez)',
      'travail\\p{L}* (?:avec|aupr[èe]s|chez)',
      "(?:accompagnement|accompagner|accompagn[ée]|soutenir|soutien) (?:de |d'|des |une? |aux? |à )",
    ].join('|') +
    ')(?!\\p{L})[^.,;:?!()\\n]*',
  'giu',
);
/** "Le groupe visé par votre projet": the words come first. */
const TARGET_GROUP =
  /groupes? (?:vis|d[ée]sign)[ée]s? par (?:le|la|les|ce|cette|votre|vos|notre|nos) (?:projets?|programmes?|[ée]tudes?|recherches?|interventions?|services?|produits?)(?!\p{L})/giu;
/** What asks about the person, so that the label is no longer only of others. */
const OF_SELF = new RegExp(
  "(?<!\\p{L})(?:(?:are|were) you|you(?:'re| are| belong| identify| consider| have an?(?! (?:experience|background)))|yourself|whether you|identif|member of|as an?(?!\\p{L})|i(?:'m| am)|" +
    '(?:faites|fais|faire|fait)[- ](?:vous )?partie|part of|appartenance|[- ]vous(?!\\p{L})|[êe]tes[- ]vous|vous [êe]tes|je suis|(?:identifiez|consid[ée]rez|appartenez|appartiens)|en tant que|besoin|membres? d|' +
    'numbers?|num[ée]ros?|accounts?|comptes?|' +
    `(?:your|votre|vos) (?!(?:\\p{L}+ )?(?:${WORK_NOUNS})(?!\\p{L})))`,
  'iu',
);

/** "While working for an employer, did you make a compensation claim?": what happened to the person. */
const ASKS_WHAT_HAPPENED =
  /(?<!\p{L})(?:(?:have|had|did|were|was) (?:you|i)|(?:you|i)(?:'ve| have| had|'d) (?:ever |previously )?(?:been|made|had|received|lodged)|(?:you|i) (?:was|were|made|received|lodged))(?!\p{L})/iu;

/** Whether an entry's words in a label clearly speak only of others, or of work. */
function speaksOnlyOfOthers(label: string, field: Labelled[number]): boolean {
  const text = label.normalize('NFKC').replace(/[’`´]/g, "'").replace(/\s+/g, ' ');
  if (
    (PERSONAL_THERE.includes(field.id) || NEVER_KEPT_PERSONAL.includes(field.id)) &&
    ASKS_WHAT_HAPPENED.test(text)
  )
    return false;
  const rest = text.replace(TARGET_GROUP, ' ').replace(OF_OTHERS, ' ');
  return rest !== text && !OF_SELF.test(text) && !names(rest, [field]);
}

/**
 * Entries that hold every mention of a community, read this way on forms for a job in their own country
 * and where the country is unknown too: "Describe your experience supporting members of the Traveller
 * community" is a question about work.
 */
const COMMUNITIES_OF_OTHERS = new Set([
  ...['english-communities', 'ae-qa-traits', 'ae-qa-words', 'ae-qa-disability'],
  ...['gulf-bidoon', 'gulf-sect', 'gulf-tribe', 'saudi-yemeni-traits'],
  ...['iraqi-syrian-origin', 'iraqi-syrian-displacement', 'iraqi-syrian-detention'],
  'iraqi-syrian-words',
]);
/** "Supporting…", "you supported…", "your work with…", up to the end of the clause. */
const WORK_WITH_OTHERS =
  /(?<!\p{L})(?:(?:support|help|assist|teach|mentor|coach|serv|advis|represent|visit)(?:e|ed|ing)?|taught|meet(?:ing)? the needs of|know about|(?:work|working|worked|engage|engaged|engaging|engagement|partner|partnered|partnering|liais(?:e|ed|ing)|volunteer|volunteered|volunteering|consult|consulted|consulting) (?:with|for|in|alongside)|(?:experience|expertise|knowledge|training|understanding|awareness) (?:with|in|of|about))(?! (?:from|you|your|for|needs?|required)(?!\p{L}))(?!\p{L})[^.,;:?!()\n]*(?:, [^.,;:?!()\n]*(?:roma|gypsy|gypsies|travellers?)[^.;:?!()\n]*)?/giu;
/** What makes a clause ask about the person after all: "your work with us as a Traveller". */
const AS_ONESELF =
  /(?<!\p{L})(?:as|being|yourself|myself|self|(?:are|were) you|you(?:'re| are)|i(?:'m| am)|identif\p{L}*|belong\p{L}*|your own|liv(?:e|ed|ing)|grew up|grow\p{L}* up|raised|born|family)(?!\p{L})/iu;

/** Whether a label that names a community clearly asks only about work with its people. */
function isWorkWithOthers(label: string, field: Labelled[number]): boolean {
  const text = label.normalize('NFKC').replace(/[’`´]/g, "'").replace(/\s+/g, ' ');
  if (AS_ONESELF.test(text)) return false;
  const rest = text.replace(WORK_WITH_OTHERS, ' ');
  return rest !== text && !names(rest, [field]);
}

/** The sensitive questions of a pack that a label asks, on a form where they count. */
const asksOne = (label: string, fields: Labelled): boolean => {
  const asked = fields.filter((field) => names(label, [field]));
  return asked.some(
    (field) =>
      !(COMMUNITIES_OF_OTHERS.has(field.id) && isWorkWithOthers(label, field)) &&
      !(
        (PACIFIC_WORDS.has(field.id) || field.id === 'pacific-asked-of-you') &&
        asksOnlyAboutWork(label)
      ),
  );
};

/** The entries of the seven Gulf countries' lists and of Iraq's and Syria's, but for the names of numbers. */
const GULF_ENTRIES =
  /^(?:gulf|kw-bh-om|ae-qa|saudi-yemeni)-(?!asked-outright)|^(?:saudi|yemeni|emirati|qatari|kuwaiti|bahraini|omani)-(?!num)/;
export const isGulfEntry = (id: string): boolean =>
  GULF_ENTRIES.test(id) || (LEVANT_ENTRIES.has(id) && !/asked-outright|-num/.test(id));
/** What a person has or is, after "your": "Describe your sponsor". */
const OWN_THING =
  '(?:visa|resid|iqama|sponsor(?! (?:outreach|relations|strategy|pitch|bank))|kafeel|permit|immigra|national|citizen|passport|relig|faith|belie|sect|trib|clan|origin(?! story)|descent|famil|spouse|husband|wife|child|guardian|marital|marri|health|disab|illness|pregnan|hijab|legal|police|criminal|convic|loan|debt|status|father|mother|parent|hair|pray|deport|ban(?!k|d)|fast(?!er)|background|kids?(?!\\p{L})|sons?(?!\\p{L})|daughter|birth|age(?!n)|body|height|weight|race|racial|ethnic|colou?r|skin|(?:mother |native )?tongue|politic|relative|sexual|veil|accent)';
/** An essay question about work, wherever its words are also a person's: "How would you market a product during Ramadan?". */
const WORK_ESSAY =
  /^\s*(?:please )?(?:(?:describe|summari[sz]e|outline|share|tell us about)|explain how you|how (?:do|did|would|will|can|have) you(?! (?:pray(?! for)|fast|worship|practi[sc]e|feel|cope|live|identify|observe|spend|celebrate|balance|dress)(?!\p{L}))|give (?:us )?an example|walk us through|what do you know about|what (?:single|would you))(?!\p{L})/iu;
const ABOUT_ONESELF = new RegExp(
  `(?<!\\p{L})(?:(?:your|my|any|own)(?: (?!experience|work|role|approach|research|process)[\\p{L}-]+){0,2} ${OWN_THING}|being|yourself|myself|while (?:fasting|praying|pregnant)(?!\\p{L})|(?:are|were) you|you(?:'re| are| were)|i am|belong|born|raised|against you|on you(?!\\p{L}))`,
  'iu',
);
const ARABIC_WORK_ESSAY =
  /^\s*(?:صف|كيف|اشرح كيف|حدثنا عن|اذكر مثال|أعط مثال|ما (?:هي )?خبرتك|هل عملت مع|هل لديك خبرة)(?!\p{L}| (?:تصلي|تصوم|تتعبد))/u;
/**
 * "Your" is written on to the word ("قبيلتك", "أطفالكم"): any such word is about the person, but for these, which are
 * work ("خبرتك") or only end in the same letter ("بنك", "ذلك").
 */
const ARABIC_ABOUT_ONESELF = new RegExp(
  `(?<!\\p{L})(?![وفبل]{0,2}(?:${[
    ...['خبرتك', 'خبراتك', 'عملك', 'أعمالك', 'فريقك', 'دورك', 'أسلوبك', 'اسلوبك', 'نهجك', 'طريقتك'],
    ...['مشروعك', 'مشاريعك', 'مهاراتك', 'منصبك', 'وظيفتك', 'إنجازك', 'إنجازاتك', 'شركتك'],
    ...[
      'خبرتكم',
      'عملكم',
      'فريقكم',
      '(?:ال)?شريك',
      '(?:ال)?بنك',
      '(?:ال)?بنوك',
      'ذلك',
      'تلك',
      'هناك',
    ],
    ...[
      '(?:ال)?اشتراك',
      '(?:ال)?مشترك',
      '(?:ال)?إدراك',
      '(?:ال)?تحكم',
      '(?:ال)?حكم',
      '(?:ال)?استهلاك',
    ],
  ].join('|')})(?!\\p{L}))\\p{L}{2,}كم?(?!\\p{L})`,
  'u',
);
/** The company, a doctor's training, a newspaper: words of a permit or a relative that name neither. */
const NO_PERMIT =
  /(?<!\p{L})(?:(?:draws|attracts|attracted) you to|(?:work|working|worked|role|job|career) (?:at|for)|join|joining|why) visa(?=[?.!]?$)|(?<!\p{L})visa(?='s| direct| as a company)|(?<!\p{L})(?:medical|clinical|surgical|p(?:a)?ediatric|dental|pharmacy|hospital|\p{L}+ology|psychiatry) residency|(?<!\p{L})residency (?:in (?:\p{L}+ )?(?:medicine|surgery|p(?:a)?ediatrics|psychiatry|an(?:a)?esthesia|\p{L}+ology)|rotation|you (?:completed|did|finished))|(?<=(?:complete|completed|finish|finished) (?:your|a) )residency|guardian ad litem|squads? (?:and|or) tribes?/giu;
const isWorkEssay = (written: string): boolean => {
  const label = written.replace(/[’`´]/gu, "'").replace(NO_PERMIT, ' ');
  // Vowel marks and stretched letters don't hide a word.
  const arabic = label.replace(/[\u064B-\u0652\u0670\u0640]/gu, '');
  return (
    (WORK_ESSAY.test(label) && !ABOUT_ONESELF.test(label)) ||
    (ARABIC_WORK_ESSAY.test(arabic) && !ARABIC_ABOUT_ONESELF.test(arabic))
  );
};
/** Where one question of a label ends: also at "and what", "and are you", "وما", "وهل". */
const NEXT_QUESTION =
  /[.?!:;,()[\]\n\r؟،؛]+|\s[-\u2013\u2014]+\s|\s(?:and|or|also|then|plus)\s(?=(?:also |then )?(?:state|say|list|tell|give|include|mention|specify|what|which|who|whose|when|where|whether|if|is|are|do|does|did|have|has|will|would|can)(?!\p{L}))|\s(?=[وأ]?(?:هل|ما|ماهي|متى|أين|كم|اذكر|حدد)\s|ومن\s)/iu;
/** The questions of a label, or null when it is too long or holds too many to be sure of them. */
const eachQuestion = (label: string): string[] | null => {
  if (label.length > 2_000) return null;
  const questions = label
    .split(NEXT_QUESTION)
    .flatMap((part) => (part?.trim() ? [part.trim()] : []));
  return questions.length > 40 ? null : questions;
};
/**
 * Whether these entries' words are only about work in a label: every question of it that holds one is a work essay by
 * itself. "Describe your release process. What is your tribe?" isn't; in doubt it asks about the person.
 */
const holdsOnlyWork = (label: string, fields: Labelled): boolean => {
  // The whole label too, so a heading before the prompt ("Personal details: describe …") leaves it to the person.
  if (!isWorkEssay(label)) return false;
  const holding = eachQuestion(label)?.filter((question) => names(question, fields));
  return holding !== undefined && holding.length > 0 && holding.every(isWorkEssay);
};
/** The entries of the countries after Iraq and Syria (`LEVANT_ENTRIES`), read with `tellsOfOnesLife` too. */
export const isLevantEntry = (id: string): boolean =>
  LEVANT_ENTRIES.has(id) && !/^(?:iraqi|syrian)-/.test(id);
/** Whether a word of the Gulf's lists is about work in a question that names none of these countries' forms. */
const isGulfWordAtWork = (label: string, field: Labelled[number]): boolean => {
  if (isLevantEntry(field.id) && (tellsOfOnesLife(label) || asksMaghrebLife(label))) return false;
  if (holdsOnlyWork(label, [field])) return true;
  const rest = label.replace(/[’`´]/gu, "'").replace(NO_PERMIT, ' ');
  return rest !== label && !names(rest, [field]);
};

/** Work with what those forms ask of the person: experience with it, ending in a word only a job gives it. */
const WORK_WITH_IT =
  /^\s*(?:(?:please )?(?:describe|tell us about) your experience|do you have (?:any )?experience|what (?:is your experience|experience do you have)|have you (?:ever )?worked) (?:with|in|on) (?:(?!(?:you|your|my|own|personal|as|and|or|while|when|being|from|a|an)(?!\p{L}))[\p{L}\p{N}/'-]+ ){1,5}(?:systems?|software|levels?|management|applications?|processing|program(?:me)?s?|databases?|data|research|policy|policies|projects?|digiti[sz]ation|coverage|platforms?|tools?|regulations?)\s*[?.!]?\s*$/iu;
const ARABIC_WORK_WITH_IT =
  /^\s*(?:(?:صف|ما|ما هي|اشرح|تحدث عن) خبر(?:ا)?تك (?:في|مع)|كيف (?:تتعامل|تعاملت|تدير|أدرت|تغطي|غطيت|تستخرج|تنظم|تدقق|تطور|تعالج)) [^\s؟?.!،؛:,;]+ [^؟?.!،؛:,;\n]+[؟?.!]?\s*$/u;
/** What one went through, which such a sentence may still ask about: "خبرتك في سجون النظام". */
const WENT_THROUGH = new RegExp(
  foldLetters(
    String.raw`(?<!\p{L})[وبل]?(?:ال)?(?:سجن|سجون|اعتقال|معتقل|معتقلات|أسر|احتجاز|نزوح|لجوء|تعذيب|إعاقة|مرض|بعث|نظام السابق|جيش|عسكري(?:ة|ا)?|تجنيد|ميليشيا|ميليشيات|مليشيا|مليشيات|فصيل|فصائل|أحزاب|حشد|بيشمركة|البشمركة|مقاومة|ثورة|حرب|قصف|حزب(?! المستخدمين))(?!\p{L})`,
  ),
  'u',
);
const CASES_OF_OTHERS = /(?<!\p{L})(?:حالات|طلبات|ملفات|قضايا) (?:اللجوء|النزوح)(?!\p{L})/gu;
const asksWorkWithIt = (written: string): boolean => {
  // Longer than the readings below go: in doubt it is the person's.
  if (written.length > 2_000 || written.normalize('NFKC').length > 2_000) return false;
  if (asksLevantLife(written) || asksLevantFacts(written)) return false;
  const plain = written
    .normalize('NFKC')
    .replace(/\p{Default_Ignorable_Code_Point}/gu, '')
    .replace(/[’`´]/gu, "'")
    .replace(/[\u064B-\u0652\u0670\u0640]/gu, '');
  // Every way of reading the label must be about work.
  if (
    foldedReadings(plain.replace(CASES_OF_OTHERS, ' ')).some((reading) =>
      WENT_THROUGH.test(reading),
    )
  )
    return false;
  return [plain, plain.replace(/[-_/]+/gu, ' ')].every(
    (label) =>
      !tellsOfOnesLife(label) &&
      (WORK_WITH_IT.test(label) ||
        (ARABIC_WORK_WITH_IT.test(label) && !ARABIC_ABOUT_ONESELF.test(label))),
  );
};
/** The entries of the Gulf's and these countries' lists. */
export const isArabEntry = (id: string): boolean =>
  /^(?:gulf|kw-bh-om|ae-qa|saudi-yemeni)-/.test(id) || LEVANT_ENTRIES.has(id);
/** A pack's personal questions a label may ask on its forms: in the countries `levant` builds, not where it asks about work with them. */
const questionsThere = (label: string, pack: CountryPack): Labelled =>
  BUILT_BY_LEVANT.has(pack.code) && asksWorkWithIt(label)
    ? pack.sensitiveQuestions.filter(({ id }) => !isArabEntry(id) || /asked-outright/.test(id))
    : pack.sensitiveQuestions;

/** The entries of a pack that count for this use, on a form or for a question of any country. */
const countingFor = (use: Use, label: string, fields: Labelled): Labelled =>
  use === 'fill' || use === 'place'
    ? everywhere(fields)
    : fields.filter(
        (field) =>
          !field.onlyOn ||
          ((use === 'draft' ? !ONLY_THERE.has(field.id) : !ORDINARY_ELSEWHERE.has(field.id)) &&
            !(OF_OTHERS_TOO.has(field.id) && speaksOnlyOfOthers(label, field)) &&
            !(COMMUNITIES_OF_OTHERS.has(field.id) && isWorkWithOthers(label, field)) &&
            !(isGulfEntry(field.id) && isGulfWordAtWork(label, field)) &&
            !(LEVANT_ENTRIES.has(field.id) && names(label, [field]) && asksWorkWithIt(label))),
      );

/** The entries on convictions of the countries whose forms leave them to the person. */
const RECORD_IDS = new Set(['record-of-offences', 'police-record']);

/** The US equal-opportunity questions, answered from the US answers on US forms only. */
const US_EQUAL_OPPORTUNITY = new Set(['gender', 'ethnicity', 'disability', 'veteran']);

/** Accents on Latin letters, which forms often leave out ("Religiao", "Titulo de eleitor"). */
const LATIN_MARKS = /(\p{Script=Latin})\p{M}+/gu;
/** A Latin letter with an accent, precomposed or not: only these texts need folding. */
const ACCENTED_LATIN = /[\u00C0-\u024F\u1E00-\u1EFF]|\p{Script=Latin}\p{M}/u;

/**
 * A normalized text without the accents on its Latin letters; other scripts keep their marks. The
 * Vietnamese đ, a letter of its own that no mark can be taken from, is read as d too, as forms
 * written without accents spell it ("Dang vien" for "Đảng viên").
 */
function withoutLatinAccents(text: string): string {
  if (!ACCENTED_LATIN.test(text)) return text;
  return text.normalize('NFD').replace(LATIN_MARKS, '$1').normalize('NFC').replace(/đ/gu, 'd');
}

/** Characters that are never seen (soft hyphens, zero-width spaces, joiners, direction marks). */
const IGNORABLE = /\p{Default_Ignorable_Code_Point}/gu;
/** Hyphens between letters, read as spaces too: "Date-of-Birth" is "Date of Birth". */
const JOINED = /(?<=\p{L})[-\u2010\u2011](?=\p{L})/gu;
/**
 * An ordinal list mark at any word start, after a colon too ("1º ", "2ª ", "1° ", "1.º ",
 * "Dados pessoais: 1º "), or a number abbreviation: "N" and an ordinal sign or a degree sign
 * written for it ("Nº", "N°", "N.º", "n.°"). Before the "N", a symbol that is no letter of its
 * own (º ª ¹ ʳ) doesn't count as a letter ("ºNº do CPF").
 */
const ORDINAL_OR_NUMBER =
  /(?<![\p{L}\p{M}\p{N}])\d+\s{0,20}\.?\s{0,20}[ºª°]\.?|(?<!(?![ºª])[\p{Lu}\p{Ll}\p{Lt}\p{Lo}\p{M}\p{Nd}])(n)\.?[°º]/giu;
/** Characters that might be one NFKC turns into Latin letters or digits. */
const MAYBE_COMPAT = /[^\p{Lu}\p{Ll}\p{Lt}\p{Nd}\p{M}\p{Z}\p{Cc}\p{ASCII}]/gu;
/** The same, and every character that might be one NFKC turns into Latin letters or digits. */
const ORDINAL_NUMBER_OR_SYMBOL = new RegExp(
  `${ORDINAL_OR_NUMBER.source}|${MAYBE_COMPAT.source}`,
  'giu',
);
const turnsIntoLetters = new Map<string, boolean>();

/**
 * Whether NFKC turns a character that is not itself a letter or digit into Latin letters or
 * digits: ordinal indicators (º ª), superscripts and subscripts, modifier letters, circled letters
 * and numerals, roman numerals, and letterlike symbols (™ ℠ ℃ ℉). Letters of every script stay,
 * fullwidth Latin and halfwidth katakana included, which NFKC reads as the same letters.
 */
function compatSymbol(char: string): boolean {
  let known = turnsIntoLetters.get(char);
  if (known === undefined) {
    const folded = char.normalize('NFKC');
    known = folded !== char && /[\p{Script=Latin}\p{N}]/u.test(folded);
    turnsIntoLetters.set(char, known);
  }
  return known;
}

/** An ordinal list mark becomes a space, and a number abbreviation is read as "Nº". */
function ordinalOrNumber(letter: string | undefined): string {
  return letter === undefined ? ' ' : `${letter}º`;
}

/**
 * A symbol that NFKC turns into one Latin letter and that is written as a letter ("Ⓡ", "ʳ",
 * "ᴿ"); not the ordinal signs "º" and "ª", which are glued to labels as marks.
 */
function letterLike(char: string): boolean {
  return char !== 'º' && char !== 'ª' && /^\p{Script=Latin}$/u.test(char.normalize('NFKC'));
}

/** Symbols written as letters ("Ⓡ", "ʳ"), read as those letters. */
function lettersAsLetters(text: string): string {
  return text.replace(MAYBE_COMPAT, (char) =>
    compatSymbol(char) && letterLike(char) ? char.normalize('NFKC') : char,
  );
}

/**
 * The ways a label is read before NFKC, which would make "º" the letter "o", "¹" the digit 1,
 * "™" the letters "TM" and "Ⓡ" the letter "R". A label counts when any reading names it, so
 * each only ever makes a label easier to find. Invisible characters are read both deleted
 * ("Reli\u00ADgion") and as a space ("Date\u200Bof\u200Bbirth"). In every reading an ordinal
 * list mark ("1º ", "2.ª ") is a space and a number abbreviation is read as "Nº". Every other
 * symbol NFKC turns into Latin letters or digits is read:
 * - left to NFKC, so a label written in such letters ("Ⓡⓔⓛⓘⓖⓘⓞⓝ", "ʳeligion") reads as itself;
 * - as a space, so one glued to a label ("Religionº", "ºReligião", "Religion™") doesn't hide it;
 * - deleted, so one inside a word ("Reli¹gion", "CºPF") doesn't split it;
 * - as a letter when written as one, and as a space or deleted when not ("Ⓡeligion™",
 *   "ʳeligionº", "Ⓡeli¹gion", "Ⓝº do CPF").
 * Readings that come out the same are read once: text without such characters has one.
 * Any other "°" stays punctuation, which `normalizeLabel` makes a space.
 */
export function readSymbols(label: string): string[] {
  // One field's label is read by many rules in a row.
  if (lastRead?.label !== label) lastRead = { label, readings: allReadings(label) };
  return [...lastRead.readings];
}
let lastRead: { label: string; readings: string[] } | undefined;

/** A "#" after a name, with nothing or a mark after it. */
const NUMBER_SIGN = /(?<=[\p{L}.)]) ?#(?=\s*(?:$|[:*/,)]))/gu;
function allReadings(label: string): string[] {
  const readings = symbolReadings(label);
  // Hyphens between letters: "Date-of-Birth" is also read "Date of Birth".
  for (const reading of [...readings]) readings.add(reading.replace(JOINED, ' '));
  // "NIS#" and "ID #:" ask for a number, and `normalizeLabel` would leave only the name.
  for (const reading of [...readings]) readings.add(reading.replace(NUMBER_SIGN, ' number'));
  return [...readings];
}

function symbolReadings(label: string): Set<string> {
  if (/^\p{ASCII}*$/u.test(label)) return new Set([label]);
  const readings = new Set<string>();
  for (const visible of new Set([label.replace(IGNORABLE, ''), label.replace(IGNORABLE, ' ')])) {
    readings.add(
      visible.replace(ORDINAL_OR_NUMBER, (_match, letter?: string) => ordinalOrNumber(letter)),
    );
    for (const base of new Set([visible, lettersAsLetters(visible)]))
      for (const symbol of [' ', ''])
        readings.add(
          base.replace(ORDINAL_NUMBER_OR_SYMBOL, (match, letter?: string) =>
            letter !== undefined || /^\d/.test(match)
              ? ordinalOrNumber(letter)
              : compatSymbol(match)
                ? symbol
                : match,
          ),
        );
  }
  return readings;
}

/**
 * A label as pack labels are compared, in each of its readings (`readSymbols`): normalized
 * (`normalizeLabel`), and the accents on Latin letters left out, so "Religiao" is "Religião".
 * Devanagari, Japanese, Arabic and other scripts keep their marks.
 */
function foldLabel(label: string): string[] {
  return [...new Set(readSymbols(label).map((one) => withoutLatinAccents(normalizeLabel(one))))];
}

const foldCache = new Map<string, string[]>();
/** A pack's label in each of its readings (`foldLabel`), made once: labels are read on every field. */
function foldedLabel(label: string): string[] {
  let folded = foldCache.get(label);
  if (!folded) {
    folded = foldLabel(label);
    foldCache.set(label, folded);
  }
  return folded;
}

const listCache = new WeakMap<readonly string[], ReadonlySet<string>>();
/** A pack's whole list of labels in each of their readings, made once: some hold thousands. */
function foldedList(list: readonly string[]): ReadonlySet<string> {
  let folded = listCache.get(list);
  if (!folded) {
    folded = new Set(list.flatMap(foldedLabel).filter(Boolean));
    listCache.set(list, folded);
  }
  return folded;
}

/** Which exact labels count: all of them, or those an entry's id and language pass. */
type ExactRule = boolean | ((id: string, language: string) => boolean);

const LONGEST_LABEL = 5_000;

/**
 * A label without its notes in brackets ("Số con (nếu có)" → "Số con"), so a whole label still
 * counts with a note after it. Only ever adds a reading: matching gets stricter, never looser.
 */
function withoutNotes(label: string): string {
  // Bounded: a label of nothing but opening brackets took a minute.
  if (label.length > LONGEST_LABEL) return label;
  return label.replace(/[([（【][^)\]）】]{0,300}[)\]）】]/gu, ' ');
}

/** The pattern of a normalized stem: a word that starts with it (`stems`). */
function stemPattern(stem: string): RegExp {
  const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${escaped}`, 'u');
}

/** Whether a normalized label has a word that starts with a normalized stem (`stems`). */
function begins(text: string, stem: string): boolean {
  return stemPattern(stem).test(text);
}

const stemCache = new Map<string, RegExp[]>();
/** A pack's stem in each of its readings, as patterns, made once: labels are read on every field. */
function stemPatterns(stem: string): RegExp[] {
  let patterns = stemCache.get(stem);
  if (!patterns) {
    patterns = foldLabel(stem).filter(Boolean).map(stemPattern);
    stemCache.set(stem, patterns);
  }
  return patterns;
}

/** Spanish words that make "personas a cargo" the people someone managed, and those that don't. */
const MANAGING =
  /(?<!\p{L})(?:experiencia|equipos?|liderazgo|liderar|liderado|gestion|gestionar|supervision|supervisar|supervisado)(?!\p{L})/u;
const DEPENDANTS = /(?<!\p{L})(?:famil|hij|depend|econom|convive|viv)/u;

/**
 * A folded label without "personas a cargo" where it clearly means the people someone managed
 * ("Experiencia con personas a cargo"). Unclear ones keep it, so they are left to the person.
 */
function withoutManaged(text: string): string {
  if (!text.includes('cargo') || !MANAGING.test(text) || DEPENDANTS.test(text)) return text;
  return text
    .replace(/personas a (?:su |tu )?cargo/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * "Adresse du domicile", "Téléphone domicile": the home, in French. Alone, "Domicile" is the
 * certificate that decides quotas in India and Pakistan.
 */
const FRENCH_HOME =
  /(?<!\p{L})((?:adresse|telephone|tel|code postal|ville|commune|quartier|rue|pays)(?: (?:complete|exacte|actuelle|personnelle|fixe))?) (?:(?:du|de|de votre|a) )?domicile(?!\p{L})/gu;
const withoutFrenchHome = (text: string): string =>
  text.includes('domicile') ? text.replace(FRENCH_HOME, '$1') : text;

/**
 * The readings `names` compares. The same text is asked about for every country and list in turn, and a
 * line's pieces are often the same, so the last few short ones are kept: only in memory, since they
 * may be a person's own.
 */
const RECENT = 32;
const LONGEST_RECENT = 200;
const recent = new Map<string, readonly string[]>();
/** The last long label, which every pack asks about in a row. */
let lastLong: { label: string; texts: readonly string[] } | undefined;
function readingsOf(label: string): readonly string[] {
  const known = lastLong?.label === label ? lastLong.texts : recent.get(label);
  if (known) return known;
  const texts = [
    ...new Set(
      [...foldLabel(label), ...foldLabel(withoutNotes(label))].map((text) =>
        // A "Christian name" is a first name, no belief.
        withoutFrenchHome(withoutManaged(text)).replace(
          /(?<!\p{L})christian (?=names?(?!\p{L}))/gu,
          'first ',
        ),
      ),
    ),
  ].filter(Boolean);
  if (label.length <= LONGEST_RECENT) {
    if (recent.size >= RECENT) recent.delete(recent.keys().next().value!);
    recent.set(label, texts);
  } else lastLong = { label, texts };
  return texts;
}

/**
 * Whether a label holds one of these labels, in any of their languages: whole words, or anywhere
 * in scripts without spaces, or a word starting with one of their stems. Exact labels must be
 * the whole label, and count only as `exact` says.
 */
function names(label: string, fields: Labelled, exact: ExactRule = true): boolean {
  const texts = readingsOf(label);
  if (texts.length === 0) return false;
  return fields.some((field) => namesOneOnce(texts, field, exact));
}

/**
 * `namesOne`, asked once for a text and an entry: many packs share their entries, so one question is asked about the
 * same ones again for every country. Kept only as long as `readingsOf` keeps the text.
 */
const answered = new WeakMap<readonly string[], Map<Labelled[number], Map<ExactRule, boolean>>>();
function namesOneOnce(texts: readonly string[], field: Labelled[number], exact: ExactRule) {
  const byField = answered.get(texts) ?? new Map<Labelled[number], Map<ExactRule, boolean>>();
  answered.set(texts, byField);
  const byRule = byField.get(field) ?? new Map<ExactRule, boolean>();
  byField.set(field, byRule);
  let known = byRule.get(exact);
  if (known === undefined) byRule.set(exact, (known = namesOne(texts, field, exact)));
  return known;
}

/** A list's phrases by their first word, each with its place in the list: they are taken out in that order. */
const phraseCache = new WeakMap<readonly string[], Map<string, { at: number; phrase: string }[]>>();
function phrasesByFirstWord(list: readonly string[]) {
  let known = phraseCache.get(list);
  if (!known) {
    known = new Map();
    let at = 0;
    for (const phrase of foldedList(list)) {
      const [first = ''] = phrase.split(' ', 1);
      known.set(first, [...(known.get(first) ?? []), { at: at++, phrase }]);
    }
    phraseCache.set(list, known);
  }
  return known;
}
/** What a text holds once a list's phrases are out. Only phrases whose first word it holds are looked for. */
function withoutPhrases(text: string, list: readonly string[]): string {
  const byWord = phrasesByFirstWord(list);
  const found = [...new Set(text.split(' '))].flatMap((word) => byWord.get(word) ?? []);
  let left = text;
  for (const { phrase } of found.sort((one, other) => one.at - other.at))
    if (left.includes(phrase)) left = withoutPhrase(left, phrase);
  return left;
}

/** The same for one entry, over a label's readings. */
function namesOne(
  readings: readonly string[],
  { id, labels, exact: whole, words, stems, except }: Labelled[number],
  exact: ExactRule,
): boolean {
  const texts = except
    ? readings.map((text) => {
        let left = text;
        for (const list of Object.values(except)) if (list) left = withoutPhrases(left, list);
        return left;
      })
    : readings;
  const holdsAny = (list: readonly string[]) => {
    for (const synonym of foldedList(list))
      if (texts.some((text) => holds(text, synonym))) return true;
    return false;
  };
  return (
    Object.values(labels).some((list) => list && holdsAny(list)) ||
    Object.values(stems ?? {}).some((list) =>
      (list ?? []).some((stem) =>
        stemPatterns(stem).some((pattern) => texts.some((text) => pattern.test(text))),
      ),
    ) ||
    Object.entries(whole ?? {}).some(
      ([language, list]) =>
        (typeof exact === 'function' ? exact(id, language) : exact) &&
        list !== undefined &&
        texts.some((text) => foldedList(list).has(text)),
    ) ||
    Object.values(words ?? {}).some((sets) =>
      (sets ?? []).some((set) =>
        texts.some((text) =>
          set.every((word) => foldedLabel(word).some((one) => holds(text, one))),
        ),
      ),
    )
  );
}

/** A normalized text without a normalized phrase, as whole words. */
const withoutPhrase = (text: string, phrase: string): string =>
  ` ${text} `.split(` ${phrase} `).join(' ').trim();

/**
 * Whether a label asks for an ID number of any country Alex has a pack for, or only this one. For
 * keeping (the default) a country's own words (`onlyOn`) count too; for filling another country's
 * form they don't.
 */
export function isIdLabel(
  label: string,
  packs: Packs = COUNTRY_PACKS,
  id?: string,
  use: Use = 'keep',
): boolean {
  return Object.values(packs).some((pack) =>
    names(
      label,
      countingFor(use, label, pack.idFields).filter((field) => id === undefined || field.id === id),
    ),
  );
}

/**
 * Exact labels that count on any form when filling: all but the English "Category", which is a
 * reservation category only on that country's forms ("Category" elsewhere is a job's), and the
 * English "Visa status", Japan's status of residence only on Japanese forms (elsewhere Alex leaves
 * it to the user's answer), and Singapore's "Citizenship status" and "Residency status" only on
 * Singapore's forms. Whole-label words in other languages, such as Urdu ذات or Marathi जात,
 * always count.
 */
const ANYWHERE: ExactRule = (id, language) =>
  !((id === 'category' || id === 'residence-status' || id === 'sg-residency') && language === 'en');
/**
 * Exact labels that count on any form when keeping or drafting: all but the English "Category"
 * and Singapore's "Citizenship status" and "Residency status", which on US forms ask about work
 * authorization (Singapore's own words, "Singapore PR", "Work Pass Type", count everywhere). A
 * bare "Visa status" is never kept or sent to a model, whatever the form's country.
 */
const KEEPING: ExactRule = (id, language) =>
  !((id === 'category' || id === 'sg-residency') && language === 'en');

/**
 * Whether a label holds one of the sensitive questions of any country Alex has a pack for, such
 * as India's religion or father's name, however long the label and in any language: a question
 * can hide inside an essay prompt ("Tell us about a time you faced bias. What religion are
 * you?"). A pack's whole-label words count too, except the English "Category", which counts only
 * on that country's forms, in `yourselfReason`. Used where the job's country doesn't matter: what
 * is kept and drafted (`'keep'`, the default), and what is filled (`'fill'`), where the English
 * "Visa status" also counts only on Japanese forms. `'place'`: whether a model may place the field
 * on this form, as `'keep'` but without the words that count only on another country's forms
 * (`onlyOn`), which `'fill'` leaves out too.
 */
export function isSensitiveLabel(
  label: string,
  packs: Packs = COUNTRY_PACKS,
  use: Use = 'keep',
): boolean {
  const rule = use === 'fill' ? ANYWHERE : KEEPING;
  // "Have you ever worked with deported migrants?" asks about work, on any form.
  const onlyWork = asksOnlyAboutWork(label);
  return (
    namesFamilyMember(label) ||
    namesEmergencyContact(label) ||
    asksBirth(label) ||
    listsFormsOfAddress(label) ||
    Object.values(packs).some((pack) =>
      names(
        label,
        countingFor(use, label, pack.sensitiveQuestions).filter(
          ({ id }) => !(onlyWork && id === 'pacific-asked-of-you'),
        ),
        rule,
      ),
    )
  );
}

/** The Pacific countries' personal questions, which no form drafts: not their bare words or names of numbers. */
const PACIFIC_QUESTIONS = [...PACIFIC].map((code) =>
  COUNTRY_PACKS[code]!.sensitiveQuestions.filter(
    ({ id }) => PERSONAL_THERE.includes(id) || id === 'pacific-asked-of-you',
  ),
);
const ESSAY =
  /^\s*(?:please )?(?:describe|tell us|explain|outline|summari[sz]e|what|how|which|give an example)(?!\p{L})/iu;
const OF_YOU = /(?<!\p{L})(?:you|your|yours)(?!\p{L})/iu;
/** One of them with other words around it ("Do you have TB? If yes, please explain"). */
const holdsPacificQuestion = (label: string): boolean => {
  const questions = questionsIn(label);
  // Too long to read whole: it may hold one.
  if (questions === null) return true;
  // A list in an essay question is no question: "Describe a dashboard you built (KPIs, status, alerts)".
  const essay = ESSAY.test(label);
  return questions.some(
    (question) =>
      (!essay || OF_YOU.test(question)) &&
      PACIFIC_QUESTIONS.some((fields) => asksOne(question, fields)),
  );
};
/** What the forms of one of these countries leave to the person, each question of the label by itself. */
const asksPacificPerson = (written: string, fields: Labelled): boolean => {
  // "100 TB of data" is no illness.
  const label = plain(written);
  const questions = questionsIn(label);
  return (
    questions === null ||
    asksPacificLife(label) ||
    [label, ...questions].some((question) => asksOne(question, fields))
  );
};

/** Papers, relatives and what the forms of the Gulf, Iraq and Syria ask as bare words, which are the person's own unless a phrase says they are about work. */
const BARE_PAPERS = new Set([
  ...['saudi-yemeni-permits', 'saudi-yemeni-relatives', 'gulf-asked-there'],
  ...['iraqi-syrian-words', 'iraqi-syrian-words-arabic'],
  ...['jo-ps-lb-words', 'lebanese-words-french'],
]);
const PAPERS_ASKED = [COUNTRY_PACKS.SA!, COUNTRY_PACKS.IQ!, COUNTRY_PACKS.LB!].flatMap((pack) =>
  pack.sensitiveQuestions.filter(({ id }) => BARE_PAPERS.has(id)),
);
/** Whether it may ask about a permit or a relative, where no job's country says which forms' words count. */
const mayAskOwnPapers = (question: string): boolean => {
  const rest = question.trim().replace(/[’`´]/gu, "'").replace(NO_PERMIT, ' ');
  return (
    PAPERS_ASKED.some(
      (field) =>
        names(rest, [field]) &&
        !(COMMUNITIES_OF_OTHERS.has(field.id) && isWorkWithOthers(rest, field)),
    ) &&
    (tellsOfOnesLife(rest) || !holdsOnlyWork(rest, PAPERS_ASKED))
  );
};

/** Where the everyday words of `ly-mr-so-life.ts` count bare. */
const LIBYA_TO_SOMALIA: ReadonlySet<CountryCode> = new Set(['LY', 'MR', 'SO']);
/** The countries whose own lists already tell their work questions apart (`gulf-all.ts`). */
export const GULF: ReadonlySet<CountryCode> = new Set([
  ...['SA', 'YE', 'AE', 'QA', 'KW', 'BH', 'OM'],
  ...BUILT_BY_LEVANT,
]);
/**
 * Whether the job country's own forms leave the question to the person ("Explain any visa refusals" in Saudi
 * Arabia, "Do you need any reasonable adjustments?" in the United Kingdom). A question about work with others is
 * still drafted. The Pacific countries have a rule of their own (`asksPacificPerson`).
 */
const leavesToPersonThere = (question: string, jobCountry: CountryCode | null): boolean => {
  const pack = jobCountry === null ? undefined : COUNTRY_PACKS[jobCountry];
  if (!pack || jobCountry === null || PACIFIC.has(jobCountry)) return false;
  if (LIBYA_TO_SOMALIA.has(jobCountry) && asksLibyanToSomaliLife(question, true)) return true;
  const fields = [...questionsThere(question, pack), ...pack.idFields];
  // A clan in a game and an agile tribe are set phrases, with no person's life in them.
  if (!names(question, fields) || !names(withoutOtherMeanings(question), fields)) return false;
  if (asksOnlyAboutWork(question) && !GULF.has(jobCountry)) return false;
  return fields.some(
    (field) =>
      names(question, [field]) &&
      !(
        (!GULF.has(jobCountry) || COMMUNITIES_OF_OTHERS.has(field.id)) &&
        isWorkWithOthers(question, field)
      ),
  );
};

/**
 * Whether a question is never drafted, nor its saved answer read by a model: any sensitive question
 * of any country, with no exception for words that are ordinary elsewhere, a citizenship, residency
 * or work pass status, and convictions and arrests, which may still be kept and used again
 * (`isSensitiveLabel`).
 */
export const isNeverDrafted = (question: string, jobCountry: CountryCode | null = null): boolean =>
  isSensitiveLabel(withoutOtherMeanings(question), undefined, 'draft') ||
  holdsPacificQuestion(question) ||
  (jobCountry === null && (mayAskOwnHealth(question) || mayAskOwnPapers(question))) ||
  leavesToPersonThere(question, jobCountry) ||
  (jobCountry !== null &&
    PACIFIC.has(jobCountry) &&
    asksPacificPerson(question, COUNTRY_PACKS[jobCountry]!.sensitiveQuestions)) ||
  asksPermitStatus(question) ||
  isPrivateTopic(question);

let familyWords: { name: string[]; family: string[] } | null = null;

/**
 * Words as written, and without their accents only when that leaves four letters or more: a
 * short word without accents is often another word ("mẹ", mother, would be the English "me").
 */
function wordsWithoutAccents(words: readonly string[]): string[] {
  const out = new Set<string>();
  for (const word of words) {
    const text = normalizeLabel(word);
    out.add(text);
    const bare = withoutLatinAccents(text);
    if ([...bare].length >= 4) out.add(bare);
  }
  return [...out].filter(Boolean);
}

/**
 * Whether a label asks for a family member's name, in any language: a word for "name" and a word
 * for a parent, spouse, guardian or child ("Nama suami/istri", 父の氏名, "Fathers name"). Such a
 * name is never the person's own, never kept and never sent to a model, on any form.
 */
export function namesFamilyMember(label: string): boolean {
  familyWords ??= {
    name: wordsWithoutAccents(NAME_WORDS),
    family: wordsWithoutAccents(FAMILY_WORDS),
  };
  const { name, family } = familyWords;
  const texts = [label, withoutNotes(label)].flatMap((one) => [
    ...readSymbols(one).map(normalizeLabel),
    ...foldLabel(one),
  ]);
  // Most labels hold no word for "name" at all. A word a text holds is always in it, so this
  // quick look at the same readings never skips a label the full check below would catch.
  const named = texts.filter((text) => name.some((word) => text.includes(word)));
  return named.some(
    (text) => name.some((word) => holds(text, word)) && family.some((word) => holds(text, word)),
  );
}

/**
 * Words for an emergency contact, in the languages Alex speaks: someone else's name, phone,
 * address and relationship, never the person's own, so never filled from Your details, kept or
 * drafted, on any form.
 */
const EMERGENCY_WORDS: readonly string[] = [
  'emergency contact',
  'emergency contacts',
  'emergency phone',
  'emergency number',
  'in case of emergency',
  'in an emergency',
  'contacto de emergencia',
  'contacto en caso de emergencia',
  "contact d'urgence",
  "contact en cas d'urgence",
  'personne à prévenir',
  'notfallkontakt',
  'contato de emergência',
  'contacto de emergência',
  'kontak darurat',
  'liên hệ khẩn cấp',
  'liên lạc khẩn cấp',
  'экстренный контакт',
  'контакт для экстренной связи',
  'جهة اتصال الطوارئ',
  'جهة الاتصال في حالات الطوارئ',
  'رقم الطوارئ',
  'رقم للطوارئ',
  'आपातकालीन संपर्क',
  'আপৎকালীন যোগাযোগ',
  'জরুরি যোগাযোগ',
  'ہنگامی رابطہ',
  '緊急連絡先',
  '紧急联系',
  '紧急联络',
];
let emergencyWords: string[] | null = null;

/** Whether a label asks about an emergency contact ("Emergency contact phone", 紧急联系人电话). */
export function namesEmergencyContact(label: string): boolean {
  emergencyWords ??= wordsWithoutAccents(EMERGENCY_WORDS);
  const words = emergencyWords;
  return (
    [label, withoutNotes(label)]
      .flatMap((one) => [...readSymbols(one).map(normalizeLabel), ...foldLabel(one)])
      .some((text) => words.some((word) => holds(text, word))) || asksEmergencyDetail(label)
  );
}

/** Scripts written without spaces, where a label counts anywhere in a longer one. */
const UNSPACED =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
/**
 * A breakdown in a script without spaces: 層 or 別 and more of the same word after them
 * (年齢層別売上, 国籍別の営業担当), never the question itself. A label that ends in 層 or 別
 * (年齢層, 国籍別) still asks it.
 */
const BREAKDOWN = /^[層別]+([^\s/-]?)/u;
/**
 * Pack labels that are no ID on a resume: a nurse's "License number: RN-12345" is a
 * professional license, not a driver's license, and an "Issue date" a certification's. Forms still hand them over (`isIdLabel`).
 */
const NOT_ON_A_RESUME = new Set(
  [
    'License number',
    'Licence number',
    'Número de licencia',
    // A certification's "Issue date: 2020"; on forms, the passport's (ru.ts and others).
    'Date of issue',
    'Issue date',
    'Дата выдачи',
  ].flatMap(foldLabel),
);

/** A bracketed part of a label, read apart from it: "Religion (if any)", "本籍（フリガナ）". */
const BRACKETS = /[([【「『]([^)\]】」』]*)[)\]】」』]?/gu;
/**
 * A list mark after any leading numbers and marks: one to three letters or digits of any script
 * ("a", "A", "Q1", "IV", "الف", "क", "ア") or a roman numeral, then . ) ] ． : or -; or "No 1"
 * ("№1" after NFKC).
 */
const LIST_MARK =
  /^(?:no\.?\s*\d+\s*[.):-]?|(?:(?:\p{L}\p{M}*|\p{N}){1,3}|[ivx]{1,4})\s*[.)\]．:–-])[^\p{L}]*/iu;
/** Where a label holds several: "Religion & Caste", "Religion/Caste", "国籍・在留資格". */
const JOINS = /[&,、;+/・]|\s[-–—]\s|-/u;
/** Words for "and" and "or" between two labels, in the app's languages. */
const CONJUNCTIONS = foldedPattern(
  /\s(?:and|or|y|e|o|u|ou|et|und|oder|и|или|dan|atau|và|hoặc|و|أو|او|और|या|एवं|व|आणि|किंवा|اور|یا|এবং|ও|বা|మరియు|లేదా)\s/u,
);
/** A possessive or qualifier before a label: "Your religion", "My caste", "आपका धर्म". */
const QUALIFIER = foldedPattern(
  /^(?:your|my|the|his|her|their|applicant'?s?|candidate'?s?|current|present|tu|su|mi|sus|votre|ton|ta|mon|ma|ihr|ihre|dein|deine|mein|meine|seu|sua|meu|minha|ваш|ваша|ваше|мой|моя|моё|आपका|आपकी|आपके|मेरा|मेरी|तुमचा|तुमची|మీ|తమ|আপনার|আমার|آپ کا|آپ کی|میرا|میری)\s+/u,
);
/** A qualifier after a label: "agama anda", "giới tính của bạn". */
const AFTER_QUALIFIER = /\s+(?:anda|kamu|saya|của bạn|của tôi)$/u;
/** What a label may end with after an ID's name: "Aadhaar Card No.", "Passport details", "番号". */
const SUFFIX = /\s*(?:no|nr|num|number|card|id|details|info|#|№|नंबर|番号|号码|号)$/u;

/** A text, its leading marks and numbers taken away, and each list mark after them in turn. */
function unmarked(text: string): string[] {
  const out: string[] = [];
  let rest = text.replace(/^[^\p{L}]*/u, '');
  for (let round = 0; round < 3 && rest; round++) {
    out.push(rest);
    const next = rest.replace(LIST_MARK, '');
    if (next === rest) break;
    rest = next;
  }
  if (rest) out.push(rest);
  return out;
}

/** A normalized part, with and without a qualifier before or after it and a suffix after it. */
function trimmed(part: string): string[] {
  const out = new Set<string>([part]);
  let text = part;
  for (let round = 0; round < 2; round++) {
    const next = text.replace(QUALIFIER, '').replace(AFTER_QUALIFIER, '').trim();
    if (next === text) break;
    out.add((text = next));
  }
  for (const one of [...out]) {
    let rest = one;
    for (let round = 0; round < 3; round++) {
      const next = rest.replace(SUFFIX, '').trim();
      if (next === rest || !next) break;
      out.add((rest = next));
    }
  }
  return [...out].filter(Boolean);
}

/**
 * The ways a line's label may be read, in each of its readings (`readSymbols`), folded
 * (`foldLabel`: widths, apostrophes, case, Latin accents):
 * `texts`, the label as a whole, and `parts`, every label it may hold. It is read with and
 * without brackets (their contents read apart), with and without leading marks and list marks
 * ("1. ", "(a)", "Q1.", "IV)", "الف)", "ア）", "№1"), with and without dots ("P.A.N."), and split
 * into parts at & , / - "and" "or"; each part also without a qualifier ("Your") or a suffix
 * ("Card No."). Read every way, so a label that really starts with a letter and a dot still
 * counts as itself.
 */
function labelReadings(head: string): { texts: Set<string>; parts: Set<string> } {
  const pieces = readSymbols(head).flatMap((reading) => {
    const folded = reading.normalize('NFKC').replace(/[’`´]/g, "'");
    const inside = [...folded.matchAll(BRACKETS)].map((match) => match[1] ?? '');
    return [folded, folded.replace(BRACKETS, ' '), ...inside];
  });
  const texts = new Set<string>();
  const parts = new Set<string>();
  for (const piece of pieces)
    for (const reading of unmarked(piece))
      for (const variant of new Set([reading, reading.replace(/\./g, '')])) {
        const text = normalizeLabel(variant)
          .replace(/[\s/#№-]+$/u, '')
          .trim();
        if (!text) continue;
        texts.add(withoutLatinAccents(text));
        const split = [variant, ...variant.split(JOINS)]
          .map((one) => normalizeLabel(one))
          .flatMap((one) => [one, ...one.split(CONJUNCTIONS)])
          .flatMap((one) => unmarked(one.trim()))
          .map((one) => one.replace(/[\s/#№-]+$/u, '').trim());
        for (const part of split)
          for (const one of trimmed(part)) parts.add(withoutLatinAccents(one));
      }
  return { texts, parts };
}

/** Whether a normalized label holds a label in a script without spaces, as more than a breakdown. */
function holdsUnspaced(text: string, label: string): boolean {
  for (let at = text.indexOf(label); at !== -1; at = text.indexOf(label, at + 1))
    if (!BREAKDOWN.exec(text.slice(at + label.length))?.[1]) return true;
  return false;
}

interface LabelIndex {
  /** Labels that count as a whole label, or a whole part of one. */
  whole: Set<string>;
  /** Labels in a script without spaces, which count anywhere in a label. */
  unspaced: string[];
  /**
   * Sets of words that count together anywhere in a label ("father" and "name"), each word in
   * each of its readings.
   */
  words: string[][][];
  /** Beginnings of words (`stems`). */
  stems: string[];
}

const indexes = new WeakMap<Packs, Map<readonly string[], LabelIndex>>();

function labelIndex(packs: Packs, more: readonly string[]): LabelIndex {
  let byMore = indexes.get(packs);
  if (!byMore) indexes.set(packs, (byMore = new Map<readonly string[], LabelIndex>()));
  const known = byMore.get(more);
  if (known) return known;
  const index: LabelIndex = { whole: new Set(), unspaced: [], words: [], stems: [] };
  const add = (label: string, anywhere: boolean) => {
    for (const one of foldLabel(label)) {
      if (!one || NOT_ON_A_RESUME.has(one)) continue;
      index.whole.add(one);
      if (anywhere && UNSPACED.test(one)) index.unspaced.push(one);
    }
  };
  for (const pack of Object.values(packs))
    for (const { labels, exact, words, stems, formOnly, onlyOn } of [
      ...pack.idFields,
      ...pack.sensitiveQuestions,
    ]) {
      // A form-only question's words are ordinary resume entries (`formOnly`).
      if (formOnly || onlyOn) continue;
      for (const list of Object.values(stems ?? {}))
        for (const one of list ?? []) index.stems.push(...foldLabel(one).filter(Boolean));
      for (const list of Object.values(labels)) for (const one of list ?? []) add(one, true);
      for (const list of Object.values(exact ?? {})) for (const one of list ?? []) add(one, false);
      for (const sets of Object.values(words ?? {}))
        for (const set of sets ?? []) index.words.push(set.map(foldLabel));
    }
  for (const one of more) add(one, true);
  byMore.set(more, index);
  return index;
}

/**
 * Whether the label of a "label: value" line in a text names an ID number or a sensitive
 * question of any pack, or one of `more` labels: one of the label's readings (`labelReadings`)
 * is such a label or a whole part of one, a label in a script without spaces is anywhere in it
 * (本籍 in 本籍地都道府県 or 現在の在留資格, but never as a breakdown: 年齢層別売上), it holds
 * a pack's set of words ("father" and "name"), or a word starting with a pack's stem. Used to take such lines out of text before a model
 * reads it, so when in doubt it counts.
 */
export function namesPackLabel(
  head: string,
  packs: Packs = COUNTRY_PACKS,
  more: readonly string[] = [],
): boolean {
  const index = labelIndex(packs, more);
  const { texts, parts } = labelReadings(head);
  for (const part of parts) if (index.whole.has(part)) return true;
  for (const text of texts) {
    if (index.unspaced.some((label) => holdsUnspaced(text, label))) return true;
    if (index.stems.some((stem) => begins(text, stem))) return true;
    if (index.words.some((set) => set.every((word) => word.some((one) => holds(text, one)))))
      return true;
  }
  return false;
}

/** Packs' sensitive questions that are the US equal-opportunity ones, answered on US forms. */
const EQUAL_OPPORTUNITY_IDS = new Set(['gender', 'ethnicity', 'race', 'disability', 'veteran']);

/**
 * Whether a label holds a sensitive question other than the US equal-opportunity ones
 * ("Gender / Religion"), so it is never answered from the US answers.
 */
export function holdsOtherSensitive(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return Object.values(packs).some((pack) =>
    names(
      label,
      everywhere(pack.sensitiveQuestions).filter(({ id }) => !EQUAL_OPPORTUNITY_IDS.has(id)),
      ANYWHERE,
    ),
  );
}

/**
 * Words that ask when or where the person was born with a verb or another form than a pack's
 * label ("When were you born?", "Когда вы родились?", "¿Dónde nació?"), in each language Alex has
 * label lists for. Whole words; accents count (the French "né", not "ne"). Kazakh, Kyrgyz and
 * Belarusian have their packs' stems.
 */
const BORN_WORDS = [
  // English
  'born',
  'birth',
  'birthplace',
  'birthdate',
  // Russian
  'родились',
  'родился',
  'родилась',
  'рождены',
  'рождён',
  'рожден',
  'рождена',
  // Spanish
  'naci',
  'nací',
  'nació',
  'naciste',
  'nacido',
  'nacida',
  'nacimiento',
  // French
  'né',
  'née',
  'nés',
  'nées',
  'naissance',
  // German, and Dutch ("Waar bent u geboren?", "Geboren te")
  'geboren',
  // Portuguese
  'nasceu',
  'nasceste',
  'nasci',
  'nascido',
  'nascida',
  'nascimento',
  // Hindi, Marathi, Telugu, Bengali, Urdu
  'पैदा',
  'जन्म',
  'పుట్టారు',
  'పుట్టింది',
  'పుట్టిన',
  'జన్మ',
  'জন্ম',
  'জন্মগ্রহণ',
  'پیدا',
  'پیدائش',
  // Arabic, Egyptian Arabic
  'ولدت',
  'ولد',
  'اتولدت',
  'اتولد',
  'الميلاد',
  'ميلاد',
  'مواليد',
  'الولادة',
  // Indonesian
  'lahir',
  'kelahiran',
  // Vietnamese, only beside a word that makes it birth (sinh viên is a student)
  'ngày sinh',
  'nơi sinh',
  'năm sinh',
  'sinh năm',
  'sinh ngày',
  'sinh ra',
  'sinh tại',
  // Short forms: Fecha de nac., Date de naiss., Data de nasc., Geb.-Datum, D.O.B., Дата рожд., Д/р
  'nac',
  'naiss',
  'nasc',
  'geb',
  'dob',
  'd o b',
  'рожд',
  'д/р',
  // Japanese and Chinese, anywhere
  '生まれ',
  '生年月日',
  '誕生',
  '出生',
  '生日',
].map(normalizeLabel);
/** Scripts written without spaces between words, as `holds` reads them. */
const UNSPACED_WORD = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
/**
 * Beginnings of words that ask about birth: Geburtsort, Geburtsdatum; Dutch geboortedatum,
 * geboorteplaats and "Plaats van geboorte"; рождения.
 */
const BORN_STEMS = ['geburt', 'geboorte', 'рождени', 'рождён', 'рожден'].map(normalizeLabel);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * BORN_WORDS as whole words (as `holds` reads them; words in scripts without spaces anywhere) and
 * BORN_STEMS at the start of a word, in one pattern: it is read for every field of every form.
 */
const BORN_PATTERN = new RegExp(
  [
    ...BORN_WORDS.filter((word) => UNSPACED_WORD.test(word)).map(escape),
    ...BORN_WORDS.filter((word) => !UNSPACED_WORD.test(word)).map(
      (word) => `(?<![\\p{L}\\p{M}\\p{N}])${escape(word)}(?![\\p{L}\\p{M}\\p{N}])`,
    ),
    ...BORN_STEMS.map((stem) => `(?<![\\p{L}\\p{M}\\p{N}])${escape(stem)}`),
  ].join('|'),
  'u',
);
/** 生年 (year of birth), but not in 学生年数 or 先生年齢. */
const BIRTH_YEAR_JA = /(?<![学先])生年/u;
/**
 * A name at birth ("Nom de naissance", "Birth name"): a name field Alex fills from Your details,
 * not a date or place, unless the rest of the label asks about the birth too ("Name and date of
 * birth", "Birth name and DOB"). Global, so every one is taken out.
 */
const NAME_AT_BIRTH =
  /birth name|name at birth|(?:nom|nombre|apellidos?|nome|sobrenome) de (?:naissance|nacimiento|nascimento)|фамилия при рождении|geboortenaam|naam bij (?:de )?geboorte/gu;
const DATE_OR_PLACE =
  /(?<![\p{L}])(?:date|fecha|datum|data|дата|lieu|place|lugar|local|ort|место|year|año|année|jahr|ano|год|plaats|jaar|land|stad)(?![\p{L}])/u;

/** Whether a label asks when or where the person was born, in any language Alex reads. */
export function asksBirth(label: string): boolean {
  const text = normalizeLabel(label);
  // Without its name at birth, the label must ask nothing else about the birth ("Birth name and
  // DOB", "Nom de naissance / né le" still count).
  const rest = text.replace(NAME_AT_BIRTH, ' ');
  if (
    rest !== text &&
    !DATE_OR_PLACE.test(rest) &&
    !BIRTH_YEAR_JA.test(rest) &&
    !BORN_PATTERN.test(rest)
  )
    return false;
  return BIRTH_YEAR_JA.test(text) || BORN_PATTERN.test(text);
}

/** Whether a label asks for a date of birth, in any pack's words. Alex never keeps one. */
export const isBirthDateLabel = (label: string, packs: Packs = COUNTRY_PACKS): boolean =>
  asksBirth(label) || namesBirthDate(label, packs);

/** Whether a text holds a pack's words for a date of birth. */
export function namesBirthDate(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return Object.values(packs).some((pack) =>
    names(
      label,
      pack.sensitiveQuestions.filter(({ id }) => id === 'date-of-birth'),
    ),
  );
}

/** Words for a category in the questions forms ask about it. */
const CATEGORY_WORDS = [
  'category',
  'श्रेणी',
  'वर्ग',
  'प्रवर्ग',
  'కేటగిరీ',
  'వర్గం',
  'শ্রেণি',
  'শ্রেণী',
  'ক্যাটাগরি',
  'زمرہ',
  'کیٹیگری',
].map(normalizeLabel);
/** India's reservation categories, as an answer names them. */
const RESERVATION_ANSWERS = [
  // English, with plurals and dotted forms ("O.B.C." reads as "o b c").
  'obc',
  'obcs',
  'o b c',
  'sc',
  'scs',
  's c',
  'st',
  'sts',
  's t',
  'ews',
  'e w s',
  'scheduled caste',
  'scheduled castes',
  'scheduled tribe',
  'scheduled tribes',
  'other backward class',
  'other backward classes',
  'economically weaker section',
  'economically weaker sections',
  // Hindi
  'ओबीसी',
  'एससी',
  'एसटी',
  'ईडब्ल्यूएस',
  'अनुसूचित जाति',
  'अनुसूचित जनजाति',
  'अन्य पिछड़ा वर्ग',
  'आर्थिक रूप से कमजोर वर्ग',
  // Marathi
  'इतर मागास वर्ग',
  'अनुसूचित जाती',
  'अनुसूचित जमाती',
  'आर्थिकदृष्ट्या दुर्बल घटक',
  // Telugu
  'ఓబీసీ',
  'ఎస్సీ',
  'ఎస్టీ',
  'బీసీ',
  'షెడ్యూల్డ్ కులం',
  'షెడ్యూల్డ్ కులాలు',
  'షెడ్యూల్డ్ తెగ',
  'షెడ్యూల్డ్ తెగలు',
  'వెనుకబడిన తరగతులు',
  // Bengali
  'ওবিসি',
  'এসসি',
  'এসটি',
  'তফসিলি জাতি',
  'তফসিলি উপজাতি',
  'অনগ্রসর শ্রেণি',
  'অনগ্রসর শ্রেণী',
  // Urdu
  'او بی سی',
  'ایس سی',
  'ایس ٹی',
  'درج فہرست ذات',
  'درج فہرست ذاتیں',
  'درج فہرست قبائل',
  'دیگر پسماندہ طبقات',
].map(normalizeLabel);

/**
 * The words of a text as reservation codes are spelled: split on anything but letters and digits,
 * with dotted or spaced single letters joined ("O.B.C.", "o b c", "S.C." read as obc and sc).
 */
function codeWords(text: string): string[] {
  const words: string[] = [];
  let joining = false;
  for (const piece of text
    .normalize('NFKC')
    .toLowerCase()
    .split(/[^\p{L}\p{N}.]+/u)) {
    const word = piece.replace(/\./g, '');
    if (!word) continue;
    const letter = [...word].length === 1 && /\p{L}/u.test(word);
    if (letter && joining) {
      words[words.length - 1] += word;
      continue;
    }
    words.push(word);
    joining = letter;
  }
  return words;
}

const CODES = new Set(['obc', 'sc', 'st', 'ews']);
/** Words a bare reservation answer may hold besides the codes ("OBC-NCL", "Scheduled Tribe"). */
const CODE_EXTRAS = new Set([
  'ncl',
  'non',
  'creamy',
  'layer',
  'scheduled',
  'caste',
  'castes',
  'tribe',
  'tribes',
  'other',
  'backward',
  'class',
  'classes',
  'economically',
  'weaker',
  'section',
  'sections',
  'obcs',
  'scs',
  'sts',
]);

/** Whether a whole answer is a reservation category and nothing else ("OBC", "O.B.C.", "ओबीसी"). */
function bareReservation(answer: string): boolean {
  const text = normalizeLabel(answer);
  if (RESERVATION_ANSWERS.includes(text)) return true;
  const words = codeWords(answer);
  return (
    words.length > 0 &&
    words.every((word) => CODES.has(word) || CODE_EXTRAS.has(word)) &&
    words.some(
      (word) => CODES.has(word) || ['scheduled', 'backward', 'obcs', 'scs', 'sts'].includes(word),
    )
  );
}

/** Labels that are a question for a state or region as a whole, in any language ("State *"). */
const REGION_LABELS = new Set(
  Object.values(FIELD_LABELS).flatMap((labels) => labels.region.map(normalizeLabel)),
);

/**
 * Whether an answer gives a reservation category: to a question about a category ("Job
 * category: OBC"), or as the whole answer to any question ("Which group?": "OBC"), except
 * exactly "SC" (or "S.C.") as the answer to a question that is only a state's, where it is South
 * Carolina. Such an answer is never kept.
 */
export function namesReservation(question: string, answer: string): boolean {
  const asked = normalizeLabel(question);
  const given = normalizeLabel(answer);
  if (
    CATEGORY_WORDS.some((word) => holds(asked, word)) &&
    RESERVATION_ANSWERS.some((word) => holds(given, word))
  )
    return true;
  const southCarolina =
    /^s\.?\s?c\.?$/iu.test(answer.trim()) && REGION_LABELS.has(normalizeLabel(question));
  return bareReservation(answer) && !southCarolina;
}

/** India's reservation categories, as a form's choices spell them out. */
const RESERVED = ['scheduled caste', 'scheduled tribe', 'other backward'];

/**
 * "Charleston, SC": a place, whose last two letters are a state code, not a category. "SC, ST"
 * is no place: the part before the comma is itself a code.
 */
function isPlace(option: string): boolean {
  const place = /^(.*),\s*[a-z]{2}\s*$/iu.exec(option);
  return place !== null && !codeWords(place[1]!).some((word) => CODES.has(word));
}

/**
 * A list or radio buttons that asks for an Indian reservation category, on any form, by the words
 * of its choices (`codeWords`): a choice spells out a scheduled caste or tribe or other backward
 * class, a choice holds the word OBC or EWS ("OBC-NCL", "OBC_NCL", "O.B.C."), a choice holds both
 * SC and ST ("SC/ST", "SC, ST") and is no place, or two choices are just SC and ST. Places
 * ("Charleston, SC", "St. Louis, MO") never count.
 */
function asksReservation(field: Pick<FormField, 'type' | 'options'>): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const options = field.options ?? [];
  if (options.some((option) => RESERVED.some((word) => holds(normalizeLabel(option), word))))
    return true;
  const words = options.map(codeWords);
  if (words.some((list) => list.includes('obc') || list.includes('ews'))) return true;
  if (
    options.some(
      (option, at) => !isPlace(option) && words[at]!.includes('sc') && words[at]!.includes('st'),
    )
  )
    return true;
  const just = new Set(words.filter((list) => list.length === 1).map((list) => list[0]));
  return just.has('sc') && just.has('st');
}

/** A list or radio buttons whose only choices are yes and no, in the form's language or English. */
export function onlyYesNo(
  field: Pick<FormField, 'type' | 'options'>,
  language: FormLanguage,
): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const options = field.options ?? [];
  const words = new Set(
    [YES_NO[language], YES_NO.en].flatMap(({ yes, no }) => [...yes, ...no]).map(normalizeLabel),
  );
  return options.length > 0 && options.every((option) => words.has(normalizeLabel(option)));
}

/**
 * The forms of address a salutation field offers, as its whole label ("Herr / Frau / Divers",
 * "Monsieur / Madame", "M. / Mme", "Dhr. / Mevr.", "De heer / Mevrouw", "Sr. / Sra. / Dr. /
 * Dra.", "Exmo. / Exma."). Portuguese forms of address include "Dr." and "Dra." for anyone with a
 * degree; "Dr." alone is still an academic title (`isFormOfAddress`).
 */
const FORMS_OF_ADDRESS = new Set([
  'herr',
  'frau',
  'divers',
  'mr',
  'mrs',
  'ms',
  'miss',
  'mx',
  'monsieur',
  'madame',
  'mademoiselle',
  'm',
  'mme',
  'mlle',
  'meneer',
  'mevrouw',
  'dhr',
  'mevr',
  'heer',
  'juffrouw',
  'sr',
  'sra',
  'senhor',
  'senhora',
  'exmo',
  'exma',
  'dr',
  'dra',
  // Spanish: "Señor/Señora", "D./D.ª", "Don/Doña", "Srta.".
  'señor',
  'señora',
  'señorita',
  'srta',
  'don',
  'doña',
  'd',
  'ª',
  'dña',
]);

/** "Dr." alone: an academic title, a form of address only beside the others. */
const TITLE_TOO = new Set(['dr']);

/**
 * Whether a label is only forms of address, two or more ("Herr/Frau", "Frau / Herr / Divers",
 * "Mr/Ms", "M. / Mme"), maybe after the field's name ("Anrede (Herr/Frau)", "Salutation (Mr/Ms)",
 * "Civilité (Monsieur/Madame)", "Aanspreking (Dhr./Mevr.)"). "De heer" is read word by word.
 */
function listsFormsOfAddress(label: string): boolean {
  const words = label
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter(
      (word) =>
        word &&
        !['anrede', 'salutation', 'civilité', 'aanspreking', 'aanhef', 'tratamento', 'de'].includes(
          word,
        ),
    );
  return (
    new Set(words).size >= 2 &&
    words.every((word) => FORMS_OF_ADDRESS.has(word)) &&
    words.some((word) => !TITLE_TOO.has(word))
  );
}

/**
 * Whether a text is one form of address ("Mr.", "Frau", "Mevr.", "Sra."), never a bare "M" or
 * "Dr." (an academic title too).
 */
export function isFormOfAddress(text: string): boolean {
  const words = text
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((word) => word && word !== 'de');
  return (
    words.length > 0 &&
    words.join(' ') !== 'm' &&
    !words.every((word) => TITLE_TOO.has(word)) &&
    words.length <= 2 &&
    words.every((word) => FORMS_OF_ADDRESS.has(word))
  );
}

/**
 * A list or radio buttons whose choices are all forms of address, two or more, maybe with an empty
 * or "please choose" first choice: the salutation, whatever its label ("Title", "Prefix").
 */
export function offersOnlyFormsOfAddress(field: Pick<FormField, 'type' | 'options'>): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const choices = (field.options ?? []).filter(
    (option, at) =>
      /[\p{L}]/u.test(option) &&
      !(
        at === 0 &&
        /^\W*(?:please |bitte |veuillez )?(?:select|choose|wählen|auswählen|choisir|sélectionner|kies|selecteer|selecione|seleccione|escolha|seleccionar|selecciona)(?![\p{L}\p{N}])/iu.test(
          option,
        )
      ),
  );
  // "Dr." counts beside a form of address that is no title too ("Sr. / Sra. / Dr. / Dra.").
  const titleToo = (option: string) => {
    const words = option
      .toLowerCase()
      .split(/[^\p{L}]+/u)
      .filter(Boolean);
    return words.length > 0 && words.every((word) => TITLE_TOO.has(word));
  };
  return (
    choices.length >= 2 &&
    choices.every((option) => isFormOfAddress(option) || titleToo(option)) &&
    choices.some(isFormOfAddress)
  );
}

/**
 * Whether a label asks for a salutation of any pack ("Anrede", "Titel/Anrede", "Salutation"), or
 * lists forms of address ("Herr / Frau").
 */
export function namesSalutation(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return (
    listsFormsOfAddress(label) ||
    Object.values(packs).some((pack) =>
      names(
        label,
        pack.sensitiveQuestions.filter(({ id }) => id === 'salutation'),
      ),
    )
  );
}

/**
 * Whether the person fills this field in themselves, and why. Alex never fills, plans or asks
 * for it: ID numbers of every country (unless the field's only choices are yes and no), the
 * salutation on every form, the job country's sensitive questions, and the US
 * equal-opportunity questions on any form that is not for a US job. An unknown country
 * (`null`) is not the US.
 */
export function yourselfReason(
  label: string,
  language: FormLanguage,
  jobCountry: CountryCode | null,
  more: {
    /** The field's kind and choices: a yes or no choice asks no ID number. */
    field?: Pick<FormField, 'type' | 'options'>;
    packs?: Packs;
  } = {},
): YourselfReason | null {
  const packs = more.packs ?? COUNTRY_PACKS;
  const yesNo = more.field ? onlyYesNo(more.field, language) : false;
  // The address on the card ("Address as per NID") is an address, not the card's number.
  const pack = jobCountry !== null && Object.hasOwn(packs, jobCountry) ? packs[jobCountry] : null;
  // With the job's country unknown, an ID by a country's own words counts too ("Transit number").
  const isId =
    isIdLabel(label, packs, undefined, 'fill') ||
    (pack
      ? names(label, pack.idFields)
      : jobCountry === null &&
        Object.values(packs).some((one) =>
          names(
            label,
            countingFor('keep', label, one.idFields).filter(({ onlyOn }) => onlyOn),
          ),
        ));
  if (!yesNo && isId && !asksCardAddress(label, language)) return 'id';
  if (more.field && asksReservation(more.field)) return 'sensitive';
  // The salutation ("Anrede", "Herr/Frau") is the gender by another name: left to the person on
  // every form, never answered from the US answers either.
  if (namesSalutation(label, packs)) return 'sensitive';
  if (more.field && offersOnlyFormsOfAddress(more.field)) return 'sensitive';
  if (pack && asksOne(label, questionsThere(label, pack))) return 'sensitive';
  if (
    pack &&
    BUILT_BY_LEVANT.has(pack.code) &&
    (asksLevantLife(label) ||
      asksLevantFacts(label) ||
      asksLibyanToSomaliLife(label, LIBYA_TO_SOMALIA.has(pack.code)))
  )
    return 'sensitive';
  // "Citizen? If yes, please explain": each question by itself, on the forms of the Pacific.
  if (pack && PACIFIC.has(pack.code)) {
    if (asksPacificLife(label)) return 'sensitive';
    const questions = questionsIn(label);
    if (questions === null) return 'sensitive';
    for (const question of questions) {
      if (asksOne(question, pack.sensitiveQuestions)) return 'sensitive';
      if (!yesNo && names(question, pack.idFields) && !asksCardAddress(label, language))
        return 'id';
    }
  }
  // Convictions and arrests, in any words, where an answer to them is never used again.
  if (
    (jobCountry === null || pack?.sensitiveQuestions.some(({ id }) => RECORD_IDS.has(id))) &&
    namesConvictions(label)
  )
    return 'sensitive';
  // Questions a pack counts where the job's country is unknown too (Canada's employment equity).
  if (
    jobCountry === null &&
    Object.values(packs).some((one) =>
      asksOne(
        label,
        one.sensitiveQuestions.filter(({ onlyOn }) => onlyOn === 'country-or-unknown'),
      ),
    )
  )
    return 'sensitive';
  // "When were you born?": the date or place of birth, where the country leaves it to the person.
  if (
    pack &&
    asksBirth(label) &&
    pack.sensitiveQuestions.some(({ id }) => id === 'date-of-birth' || id === 'birthplace')
  )
    return 'sensitive';
  if (jobCountry !== 'US') {
    // In Iraq and Syria the words for one's work with people with disabilities are read apart first, as their lists do:
    // in a field to write in. A list of choices is no essay, so it stays the person's.
    const written = !more.field || more.field.type === 'text' || more.field.type === 'textarea';
    const read =
      written && (jobCountry === 'IQ' || jobCountry === 'SY')
        ? withoutPhrases(normalizeLabel(label), DISABILITY_AT_WORK)
        : label;
    const key = fieldKey(read, language);
    if (key && US_EQUAL_OPPORTUNITY.has(key)) return 'sensitive';
  }
  return null;
}

/**
 * The language a form field's label is written in: the posting's, unless the label is in a script
 * that language doesn't use and one of the job country's form languages does, such as a Japanese
 * form (姓, セイ) for a job posted in English. A label in Latin letters only, on a job posted in a
 * language with its own script, is read in the job country's form language without one, such as
 * an English form ("Full name") for a job posted in Japanese, so the name is given name first.
 * Between two languages in Latin letters, a label only the other one knows is read in it.
 * By script only: a posting in Chinese for a Japanese job would read kanji labels as Chinese.
 * A Portuguese false friend (`PORTUGUESE_FALSE_FRIENDS`) with the country unknown is read in
 * English, which knows no meaning for it, so it is asked.
 */
export function labelLanguage(
  label: string,
  language: FormLanguage,
  jobCountry: CountryCode | null,
  packs: Packs = COUNTRY_PACKS,
): FormLanguage {
  // "Apelido", "Distrito": a family name or region in Portugal, a nickname or district in Brazil.
  // With the country unknown, neither reading is safe: read in English, which knows neither, so the
  // field is asked.
  if (jobCountry === null && (language === 'pt-BR' || language === 'pt-PT')) {
    const text = normalizeLabel(label);
    if (PORTUGUESE_FALSE_FRIENDS.some((word) => holds(text, word))) return 'en';
  }
  const inScript = (code: FormLanguage) => scriptOf(code)?.test(label) ?? false;
  if (inScript(language)) return language;
  const pack = jobCountry !== null && Object.hasOwn(packs, jobCountry) ? packs[jobCountry] : null;
  const scripted = pack?.formLanguages.find((code) => code !== language && inScript(code));
  if (scripted) return scripted;
  // Latin letters and nothing in another script Alex knows.
  const latinOnly =
    /\p{Script=Latin}/u.test(label) && !/[^\p{Script=Latin}\p{Script=Common}\p{M}]/u.test(label);
  if (scriptOf(language) && latinOnly) {
    return pack?.formLanguages.find((code) => scriptOf(code) === null) ?? language;
  }
  // Both in Latin letters: the posting's language unless only another form language knows the
  // label, such as a Portuguese form (Nome completo, Logradouro) for a job in Brazil posted in
  // English.
  if (latinOnly && fieldKey(label, language) === null) {
    const known = pack?.formLanguages.find(
      (code) => code !== language && scriptOf(code) === null && fieldKey(label, code) !== null,
    );
    if (known) return known;
  }
  return language;
}
