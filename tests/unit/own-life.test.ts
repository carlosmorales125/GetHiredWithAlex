import { describe, expect, it } from 'vitest';
import { isPrivateTopic } from '../../src/main/personal/private-topics';

/** Personal questions of Zambia's to Malta's forms put as sentences, and questions about work beside them. */
describe('what a question asks of the person’s own life', () => {
  it.each([
    'Do you belong to any tribe?',
    'Are you a foreigner?',
    'Who is the chief of your village?',
    'Under which chief do you fall?',
    'Did you do your national service?',
    'Have you ever carried arms for any group?',
    'Have you been displaced by the conflict?',
    'When did you return to South Sudan?',
    'I received a suspended sentence in 2019',
    'My police conduct is attached',
    'Explain why you were interdicted',
    'I have a pending court case',
    'Are you an ex-combatant?',
    'Were you a child soldier?',
    'Tell us whether you survived Ebola',
    'Describe how the war affected you',
    'Tell us about your family in the war',
    'Have you been initiated into a society?',
    'Are you a member of the Poro?',
    'Tell us about your chiefdom',
    'I am from the Mende tribe',
    'My father is a paramount chief',
    'I am a third country national',
    'I hold subsidiary protection',
    'Are you registered with the CRPD?',
  ])('%s', (text) => expect(isPrivateTopic(text)).toBe(true));

  it.each([
    'Do you have experience with tribal communities?',
    'Describe a tribe you led',
    'Have you worked with foreigners?',
    'Are you comfortable with foreign travel?',
    'Describe your work with chiefs',
    'Did you report to the chief accountant?',
    'Describe your experience at the National Service Corps',
    'Describe your experience in disarmament programs',
    'Describe your work with displaced people',
    'Have you worked with returnees?',
    'Describe a sentence you would rewrite',
    'How would you investigate police conduct?',
    'How do you promote good conduct in the classroom?',
    'How many pending court cases do you handle?',
    'Describe your experience working with Ebola survivors',
    'Describe your experience working with former combatants',
    'Describe a program you initiated into a new market',
    'How would you work with paramount chiefs?',
    'Describe how the war affected your supply chain',
    'Tell us about your chiefdom outreach work',
    'Describe a project you were initiated on by a client',
    'When did you return to work in South Sudan?',
  ])('stays ordinary: %s', (text) => expect(isPrivateTopic(text)).toBe(false));
});
