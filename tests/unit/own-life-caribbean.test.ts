import { describe, expect, it } from 'vitest';
import { isPrivateTopic } from '../../src/main/personal/private-topics';

/** Personal questions of the Caribbean's forms put as sentences, and questions about work beside them. */
describe('what a Caribbean form asks of the person’s own life', () => {
  it.each([
    'Are you a CARICOM national?',
    'I am a Commonwealth citizen',
    'Are you an OECS citizen?',
    'Are you a belonger?',
    'Are you Garifuna?',
    'Are you a Maroon?',
    'I am a Rastafarian.',
    'Are you Kalinago?',
    'Your common-law partner',
    'I am in a common-law union',
    'I am in a visiting relationship',
    'Do you receive public assistance?',
    'What is your home parish?',
    'Which parish are you from?',
    'Which village is your family from?',
    'I was born in the parish of St. Ann',
    'Do you have a police record?',
    'A copy of my police report',
    'Police certificate of character',
    'My certificate of good character is attached',
    'Has a judgment ever been entered against you?',
    'Is there a judgment against you?',
    'Have you disobeyed an order of any court?',
    'Have you ever been discharged from any employment?',
    'Have you ever been deported?',
    'Do you have any summonses pending?',
    'Have you ever been bound over?',
    'Do you have demerit points on your permit?',
  ])('never drafts "%s"', (text) => expect(isPrivateTopic(text)).toBe(true));

  it.each([
    'Describe your experience advising on CSME rules',
    'Describe your experience as a common law lawyer',
    'Describe your experience with common law contracts',
    'How would you handle a police report?',
    'Describe your experience with police records systems',
    'Describe a parish program you ran',
    'Describe your experience working with Amerindian villages',
    'How do you respond when a judgment goes against your client?',
    'Describe a judgment call you made',
    'How would you handle a summons served at the office?',
    'Describe a program for families on public assistance',
    'Are you a single point of contact for vendors?',
    'How do you maintain good conduct in the classroom?',
    'Describe your experience working with deportees',
    'Describe a project you led in the Kalinago Territory',
    'How would you grow our business across the OECS?',
    'Tell us about your experience with hurricane recovery',
    'Are you a Commonwealth Bank customer service specialist?',
    'How would you market our island resorts?',
  ])('reads "%s" as ordinary', (text) => expect(isPrivateTopic(text)).toBe(false));
});
