import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

/** "Are you living with any disabilities?", as Lesotho's revenue service asks it, for all four countries. */
export const ANY_DISABILITIES = only('living-with-disability', [
  ...['Living with any disabilities', 'Living with disabilities', 'Living with any disability'],
  ...['Living with an impairment', 'Any disabilities'],
]);

/** Parts of South Sudan and Sudan, from the largest to the smallest, in English. */
const PLACES = [
  ...['State', 'County', 'Payam', 'Boma', 'Locality', 'Administrative unit', 'Village', 'Town'],
];

/** What forms in South Sudan and Sudan ask beyond East Africa's questions (`EAST_AFRICAN_FORM_QUESTIONS`). */
export const SUDANS_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ANY_DISABILITIES,
  // The tribe and the place a family is from: South Sudan's Labour Act (s. 6) names "tribe or place of origin",
  // Sudan's constitutional document of 2019 the ethnic and regional affiliation.
  only(
    'sudans-origin',
    [
      ...PLACES.flatMap((place) => [
        `${place} of origin`,
        `${place} of birth`,
        `Home ${place}`,
        `Ancestral ${place}`,
        `Native ${place}`,
        `${place} do you come from`,
        `${place} are you from`,
      ]),
      ...['Tribal affiliation', 'Ethnic affiliation', 'Regional affiliation', 'Section/Clan'],
      ...['Your ethnic group', 'Name of chief', 'Paramount chief', 'Name of your chief'],
      ...askedOfTraits(['internally displaced person', 'IDP', 'returnee']),
    ],
    { exact: ['Ethnic group', 'Chief', 'IDP', 'Returnee', 'Displacement status', 'Section'] },
  ),
  only(
    'armed-forces-service',
    [
      ...['Have you served in the army', 'Have you ever served in the army'],
      ...['Have you ever served in the armed forces', 'Have you served in the armed forces'],
      ...['Were you a member of any armed group', 'Member of an armed group'],
      ...['Member of any armed group', 'Military service status', 'Your military service'],
      ...['Have you completed military service', 'Exempted from military service'],
      ...['Military rank', 'Military number'],
    ],
    { exact: ['Military service', 'Organized forces', 'Organised forces'] },
  ),
];
