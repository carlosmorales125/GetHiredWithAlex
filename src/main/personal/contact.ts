import type { CountryCode, CountryPack } from '@shared/countries';
import { familyFirst, orderedName, PATRONYMIC_LANGUAGES } from '@shared/countries/person-name';
import type { LanguageCode } from '@shared/languages';
import type { PersonalData, PersonalItem, PersonalKind } from '@shared/personal';
import type { Resume } from '@shared/resume';
import type { Contact } from '../templates/blocks';

type Of<K extends PersonalKind> = PersonalItem & { data: PersonalData<K> };

const ofKind = <K extends PersonalKind>(items: readonly PersonalItem[], kind: K) =>
  items.filter((item) => item.kind === kind).sort((a, b) => a.position - b.position) as Of<K>[];

const filled = (text: string | undefined) => text?.trim() ?? '';

/**
 * The contact details at the top of the documents: from Your details, and for anything not
 * there, from the base resume. Only used on this computer. `used` lists the items it took. The
 * name is in the order the job's country writes it in the documents' language, with the patronymic
 * in Russian documents (ФИО).
 */
export function contactFor(
  items: readonly PersonalItem[],
  basics: Resume['basics'] | null,
  language: string,
  job: {
    jobCountry: CountryCode | null;
    packs?: Readonly<Record<CountryCode, CountryPack>>;
  } = { jobCountry: null },
): { contact: Contact; used: string[] } {
  const used: string[] = [];
  const take = <T extends PersonalItem | undefined>(item: T, text: string) => {
    if (item && text) used.push(item.id);
    return text;
  };

  const person = ofKind(items, 'person')[0];
  const name = take(
    person,
    orderedName(
      filled(person?.data.firstName),
      filled(person?.data.lastName),
      familyFirst(job.jobCountry, language as LanguageCode, job.packs),
      language as LanguageCode,
      PATRONYMIC_LANGUAGES.includes(language as LanguageCode)
        ? filled(person?.data.middleName)
        : '',
    ),
  );
  const primary = <T extends Of<'email'> | Of<'phone'>>(list: T[]) =>
    list.find(({ data }) => data.primary) ?? list[0];
  const email = primary(ofKind(items, 'email'));
  const emailText = take(email, filled(email?.data.address));
  const phone = primary(ofKind(items, 'phone'));
  const phoneText = take(phone, filled(phone?.data.number));
  // Where the person lives: the address not marked as the one on their ID card, else the only one.
  const addresses = ofKind(items, 'address');
  const address = addresses.find(({ data }) => !data.registered) ?? addresses[0];
  const place = [address?.data.city, address?.data.region].map(filled).filter(Boolean);
  const location = take(
    address,
    place.length > 0
      ? new Intl.ListFormat(language, { style: 'short', type: 'unit' }).format(place)
      : '',
  );
  const links = ofKind(items, 'link').filter((link) => take(link, filled(link.data.url)));

  return {
    contact: {
      name: name || basics?.name || '',
      email: emailText || basics?.email || '',
      phone: phoneText || basics?.phone || '',
      location: location || basics?.location || '',
      links: links.length > 0 ? links.map(({ data }) => data.url.trim()) : (basics?.links ?? []),
    },
    used,
  };
}
