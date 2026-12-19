import { describe, expect, it } from 'vitest';
import { personalKinds, type PersonalItem, type PersonalKind } from '@shared/personal';
import { redactKnown } from '../../src/main/harness/guards/private-details';
import { contactFor } from '../../src/main/personal/contact';
import { knownValues } from '../../src/main/personal/known';
import { draftDetails } from '../../src/main/personal/draft';
import { resumeBlocks, type DocumentWords } from '../../src/main/templates/blocks';
import { tailoredResumeSchema } from '@shared/application';
import { COUNTRY_PACKS, countryPackSchema } from '@shared/countries';

let position = 0;
function item<K extends PersonalKind>(kind: K, data: Record<string, unknown>): PersonalItem {
  return {
    id: crypto.randomUUID(),
    kind,
    data: personalKinds[kind].parse(data),
    source: 'typed',
    position: position++,
    createdAt: 0,
    updatedAt: 0,
    lastUsedAt: null,
  };
}

const profile = [
  item('person', { firstName: 'Maya', lastName: 'Okafor' }),
  item('email', { address: 'old@example.com', primary: false }),
  item('email', { address: 'maya.okafor@example.com', primary: true }),
  item('phone', { number: '+1 404 555 0142', primary: true }),
  item('address', {
    street: '18 Magnolia Lane',
    city: 'Roswell',
    region: 'GA',
    postalCode: '30075',
  }),
  item('link', { type: 'linkedin', url: 'https://www.linkedin.com/in/mayaokafor' }),
  item('job', {
    company: 'Peachtree Valley Medical Center',
    supervisorName: 'Linda Park',
    supervisorContact: 'linda.park@peachtree.example',
  }),
  item('eeo', { gender: 'female' }),
];

describe('known values', () => {
  it('names each value by what it is', () => {
    expect(knownValues(profile)).toEqual([
      { key: 'email.primary', value: 'maya.okafor@example.com' },
      { key: 'email.2', value: 'old@example.com' },
      { key: 'phone.primary', value: '+1 404 555 0142' },
      { key: 'address.street', value: '18 Magnolia Lane' },
      { key: 'address.postalCode', value: '30075' },
      { key: 'link.linkedin', value: 'https://www.linkedin.com/in/mayaokafor' },
      { key: 'job.1.supervisor', value: 'Linda Park' },
      { key: 'job.1.supervisorContact', value: 'linda.park@peachtree.example' },
    ]);
  });

  it('hides them anywhere, however they are written, and puts them back', () => {
    const resume = {
      summary: 'Reach me at MAYA.OKAFOR@example.com or (404) 555-0142.',
      work: [{ highlights: ['Reported to Linda Park at 18 Magnolia Lane, Roswell GA 30075.'] }],
      links: ['www.linkedin.com/in/mayaokafor'],
    };
    const { value, restore } = redactKnown(resume, knownValues(profile));
    const sent = JSON.stringify(value);
    for (const secret of [
      'okafor@',
      '555-0142',
      'Linda Park',
      'Magnolia',
      '30075',
      'linkedin.com/in/maya',
    ]) {
      expect(sent).not.toContain(secret);
    }
    expect(value.summary).toBe('Reach me at {{email.primary}} or {{phone.primary}}.');
    expect(value.work[0]!.highlights[0]).toBe(
      'Reported to {{job.1.supervisor}} at {{address.street}}, Roswell GA {{address.postalCode}}.',
    );
    // The job's own city stays: it is on the resume for everyone to read.
    expect(restore(value.work[0]!.highlights[0]!)).toBe(
      'Reported to Linda Park at 18 Magnolia Lane, Roswell GA 30075.',
    );
    expect(restore('Write to {{ email.primary }}, not {{email.work}}.')).toBe(
      'Write to maya.okafor@example.com, not .',
    );
  });

  it('puts back only what it hid, so a made-up placeholder stays empty', () => {
    const { restore } = redactKnown('No contact details here.', knownValues(profile));
    expect(restore('At {{address.street}}, {{ email.primary }}.')).toBe('At , .');
  });

  it('hides the apartment or building, and the street with its number, as the street', () => {
    const known = knownValues([
      item('address', { street: 'Rua das Flores', number: '123', unit: 'Apto 45', country: 'BR' }),
    ]);
    expect(known).toEqual([
      { key: 'address.street', value: 'Rua das Flores' },
      { key: 'address.line', value: 'Rua das Flores, 123' },
      { key: 'address.unit', value: 'Apto 45' },
    ]);
    const { value, restore } = redactKnown('Rua das Flores, 123, Apto 45', known);
    expect(value).not.toContain('Apto 45');
    // The street and number together are hidden as one: the number never shows beside it.
    expect(value).not.toContain('123');
    expect(restore(value)).toBe('Rua das Flores, 123, Apto 45');
    // The bare number is not hidden.
    expect(redactKnown('We served 123 stores.', known).value).toBe('We served 123 stores.');
  });

  it('leaves short values alone, so common words are not hidden', () => {
    const known = knownValues([item('address', { postalCode: '12' })]);
    expect(known).toEqual([]);
  });
});

describe('contact details for documents', () => {
  const basics = {
    name: 'Maya O.',
    label: '',
    email: 'resume@example.com',
    phone: '555 0100',
    location: 'Atlanta, GA',
    links: ['github.com/maya'],
    summary: '',
  };

  it('come from Your details first', () => {
    const { contact, used } = contactFor(profile, basics, 'en');
    // The second email and the job weren't used.
    expect(used).toEqual([0, 2, 3, 4, 5].map((index) => profile[index]!.id));
    expect(contact).toEqual({
      name: 'Maya Okafor',
      email: 'maya.okafor@example.com',
      phone: '+1 404 555 0142',
      location: 'Roswell, GA',
      links: ['https://www.linkedin.com/in/mayaokafor'],
    });
  });

  it('show where the person lives, not the address on the ID card', () => {
    const registered = item('address', { city: 'Bandung', region: 'Jawa Barat', registered: true });
    const lives = item('address', { city: 'Jakarta Selatan', region: 'DKI Jakarta' });
    expect(contactFor([registered, lives], null, 'en').contact.location).toBe(
      'Jakarta Selatan, DKI Jakarta',
    );
    expect(contactFor([registered], null, 'en').contact.location).toBe('Bandung, Jawa Barat');
  });

  it('fall back to the resume, one by one', () => {
    expect(
      contactFor([item('phone', { number: '770 555 0199', primary: true })], basics, 'en').contact,
    ).toEqual({
      name: 'Maya O.',
      email: 'resume@example.com',
      phone: '770 555 0199',
      location: 'Atlanta, GA',
      links: ['github.com/maya'],
    });
    expect(contactFor([], null, 'en').contact).toEqual({
      name: '',
      email: '',
      phone: '',
      location: '',
      links: [],
    });
  });
});

describe('the name at the top of the documents', () => {
  const jp = countryPackSchema.parse({
    ...COUNTRY_PACKS.US,
    code: 'JP',
    familyFirstLanguages: ['ja'],
    nameReading: true,
  });
  const packs = { JP: jp };
  const taro = [
    item('person', {
      firstName: '太郎',
      lastName: '山田',
      firstNameReading: 'タロウ',
      lastNameReading: 'ヤマダ',
    }),
  ];
  const titleOf = (language: string, jobCountry: string | null) => {
    const { contact } = contactFor(taro, null, language, { jobCountry, packs });
    const words = { section: (name: string) => name, spot: () => '' } as unknown as DocumentWords;
    return resumeBlocks(tailoredResumeSchema.parse({}), contact, words).find(
      ({ kind }) => kind === 'title',
    );
  };

  it('puts the family name first for a job in Japan in Japanese, and second in English', () => {
    expect(titleOf('ja', 'JP')).toEqual({ kind: 'title', text: '山田 太郎' });
    expect(titleOf('en', 'JP')).toEqual({ kind: 'title', text: '太郎 山田' });
    expect(titleOf('ja', null)).toEqual({ kind: 'title', text: '太郎 山田' });
  });

  it('signs the letter the same way', () => {
    const { contact } = contactFor(taro, null, 'ja', { jobCountry: 'JP', packs });
    expect(contact.name).toBe('山田 太郎');
  });

  it('never shows the readings to a model', () => {
    const known = knownValues(taro).map(({ value }) => value);
    expect(known).not.toContain('タロウ');
    expect(draftDetails(taro).join('\n')).not.toMatch(/タロウ|ヤマダ/);
  });
});

describe('a Russian address’s building', () => {
  it('is hidden as a Russian form writes it too', () => {
    const known = knownValues([
      item('address', { street: 'ул. Ленина', number: '12', building: '3', country: 'RU' }),
    ]);
    expect(known).toEqual(
      expect.arrayContaining([
        { key: 'address.line', value: 'ул. Ленина, 12, 3' },
        { key: 'address.line.named', value: 'ул. Ленина, 12, корп. 3' },
      ]),
    );
  });
});
