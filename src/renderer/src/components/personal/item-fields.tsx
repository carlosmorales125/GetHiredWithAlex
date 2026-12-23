import { asciiDigits } from '@shared/digits';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { packFor } from '@shared/countries';
import { countryName } from '@shared/countries/home';
import { addressLayout } from '@shared/countries/address';
import { countryCodeOf } from '@shared/countries/names';
import { checkPhone } from '@shared/countries/phone';
import type { PersonalData, PersonalKind } from '@shared/personal';
import { CountryField } from '@/components/country-select';
import { fieldClass } from '@/components/settings/fields';
import { useAppearance } from '@/lib/appearance';
import { usePersonal } from '@/lib/queries';
import { FIELD_SPECS, NAME_READINGS, OPTIONAL_CHOICES, type FieldSpec } from './field-specs';

type Values = Record<string, unknown>;
const checkClass = 'size-5 shrink-0 accent-primary';

/** The fields of one item of Your details, as its kind lists them. */
export function ItemFields<K extends PersonalKind>(props: {
  kind: K;
  data: PersonalData<K>;
  onChange: (data: PersonalData<K>) => void;
  /** For an address: whether "This is the address on my ID card" may show. Default: yes. */
  registeredMark?: boolean;
}) {
  const values = props.data as Values;
  const { homeCountry } = useAppearance();
  // The name's readings (furigana): where the home country uses them, or when one was filled
  // as the editor opened, so that emptying one while typing doesn't take the fields away.
  const [filledBefore] = useState(() =>
    NAME_READINGS.some((key) => typeof values[key] === 'string' && values[key].trim() !== ''),
  );
  if (props.kind === 'address') {
    return (
      <AddressFields
        data={values}
        registeredMark={props.registeredMark ?? true}
        onChange={(next) => props.onChange(next as never)}
      />
    );
  }
  const readings =
    filledBefore || (homeCountry !== null && packFor(homeCountry)?.nameReading === true);
  const specs = FIELD_SPECS[props.kind].filter(
    (spec) => readings || !NAME_READINGS.includes(spec.key),
  );
  return (
    <div className="mt-3 grid gap-4 @xl:grid-cols-2">
      {specs.map((spec) => (
        <SpecField
          key={spec.key}
          kind={props.kind}
          spec={spec}
          value={values[spec.key]}
          onChange={(value) => props.onChange({ ...values, [spec.key]: value } as PersonalData<K>)}
        />
      ))}
    </div>
  );
}

/** The parts of an address only some countries ask for on their own. */
const ADDRESS_PARTS = ['number', 'unit'] as const;
const filledText = (value: unknown) => typeof value === 'string' && value.trim() !== '';

/**
 * An address as its country writes it: the fields and their order come from the country's own
 * layout. A field the layout leaves out keeps what was saved in it. The house number and the
 * complement show where the address's country asks for them apart from the street (Brazil), the
 * building (корпус, строение) where it asks for that too (Russia), and
 * "the address on my ID card" where the home country's forms ask for it; each also shows when it
 * held something as the editor opened, so emptying it while typing doesn't take it away.
 */
function AddressFields(props: {
  data: Values;
  registeredMark: boolean;
  onChange: (data: Values) => void;
}) {
  const { t } = useTranslation('personal');
  const { homeCountry } = useAppearance();
  const [filledBefore] = useState(() => ({
    parts: ADDRESS_PARTS.some((key) => filledText(props.data[key])),
    building: filledText(props.data.building),
    registered: props.data.registered === true,
  }));
  const country = typeof props.data.country === 'string' ? props.data.country : '';
  const code = countryCodeOf(country) ?? homeCountry ?? '';
  const layout = addressLayout(code);
  const parts = filledBefore.parts || packFor(code)?.address.splitNumber === true;
  const building = filledBefore.building || packFor(code)?.address.building === true;
  const registered =
    props.registeredMark &&
    (filledBefore.registered ||
      (homeCountry !== null && packFor(homeCountry)?.address.registered === true));
  const label = (field: string) => {
    // With the house number in a field of its own, the street field holds the street alone.
    if (field === 'street' && parts) return t('field.address.streetOnly');
    const types = layout.labels as Record<string, string>;
    return t(
      (field in types
        ? `field.address.${field}.${types[field]}`
        : `field.address.${field}`) as never,
    );
  };
  // The street's row gets the house number and the building, and the complement comes right
  // after it. A building saved before shows whatever the country.
  const extra = building ? ['building'] : [];
  const rows = layout.rows.flatMap((row): string[][] =>
    !row.includes('street')
      ? [row]
      : parts
        ? [[...row, 'number', ...extra], ['unit']]
        : [[...row, ...extra]],
  );
  return (
    <div className="mt-3 grid gap-4">
      <div className="max-w-md">
        <CountryField
          label={t('field.address.country')}
          notChosen={t('notChosen')}
          value={country}
          onChange={(value) => props.onChange({ ...props.data, country: value })}
        />
      </div>
      {rows.map((row) => (
        <div
          key={row.join()}
          className="grid gap-4 @xl:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]"
        >
          {row.map((field) => (
            <SpecField
              key={field}
              kind="address"
              spec={{ key: field, type: 'text' }}
              label={label(field)}
              value={props.data[field]}
              onChange={(value) => props.onChange({ ...props.data, [field]: value })}
            />
          ))}
        </div>
      ))}
      {registered && (
        <SpecField
          kind="address"
          spec={{ key: 'registered', type: 'check' }}
          value={props.data.registered}
          onChange={(value) => props.onChange({ ...props.data, registered: value })}
        />
      )}
    </div>
  );
}

function SpecField(props: {
  kind: PersonalKind;
  spec: FieldSpec;
  /** The label, where it doesn't come from the kind and key. */
  label?: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const { t } = useTranslation('personal');
  const id = useId();
  const { spec } = props;
  const label = props.label ?? t(`field.${props.kind}.${spec.key}` as never);
  const labelElement = (
    <label htmlFor={id} className="font-semibold">
      {label}
    </label>
  );
  switch (spec.type) {
    case 'text':
    case 'email':
    case 'tel':
    case 'url':
      return props.kind === 'phone' && spec.key === 'number' ? (
        <PhoneField
          id={id}
          label={labelElement}
          value={typeof props.value === 'string' ? props.value : ''}
          onChange={props.onChange}
        />
      ) : (
        <div>
          {labelElement}
          <input
            id={id}
            type={spec.type}
            dir="auto"
            maxLength={2_000}
            value={typeof props.value === 'string' ? props.value : ''}
            onChange={(event) => props.onChange(event.target.value)}
            className={`mt-1 ${fieldClass}`}
          />
        </div>
      );
    case 'long':
      return (
        <div className="@xl:col-span-2">
          {labelElement}
          <textarea
            id={id}
            dir="auto"
            rows={2}
            maxLength={10_000}
            value={typeof props.value === 'string' ? props.value : ''}
            onChange={(event) => props.onChange(event.target.value)}
            className={`mt-1 field-sizing-content ${fieldClass}`}
          />
        </div>
      );
    case 'number':
      return (
        <div>
          {labelElement}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={0}
            max={spec.max}
            value={typeof props.value === 'number' ? String(props.value) : ''}
            onChange={(event) => {
              const number = event.target.valueAsNumber;
              props.onChange(
                Number.isFinite(number) ? Math.min(spec.max, Math.max(0, number)) : null,
              );
            }}
            className={`mt-1 ${fieldClass}`}
          />
        </div>
      );
    case 'check':
      return (
        <div className="flex items-center gap-2 self-end">
          <input
            id={id}
            type="checkbox"
            checked={props.value === true}
            onChange={(event) => props.onChange(event.target.checked)}
            className={checkClass}
          />
          <label htmlFor={id} className="font-semibold">
            {label}
          </label>
        </div>
      );
    case 'choice':
      return (
        <div>
          {labelElement}
          <select
            id={id}
            value={typeof props.value === 'string' ? props.value : ''}
            onChange={(event) => props.onChange(event.target.value || null)}
            className={`mt-1 ${fieldClass}`}
          >
            {OPTIONAL_CHOICES.has(spec.key) && <option value="">{t('notChosen')}</option>}
            {spec.values.map((value) => (
              <option key={value} value={value}>
                {t(`option.${spec.options}.${value}` as never)}
              </option>
            ))}
          </select>
        </div>
      );
    case 'many': {
      const chosen = Array.isArray(props.value) ? (props.value as string[]) : [];
      return (
        <fieldset className="@xl:col-span-2">
          <legend className="font-semibold">{label}</legend>
          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            {spec.values.map((value) => (
              <label key={value} className="flex min-h-6 items-center gap-2">
                <input
                  type="checkbox"
                  checked={chosen.includes(value)}
                  onChange={(event) =>
                    props.onChange(
                      event.target.checked
                        ? spec.values.filter((one) => one === value || chosen.includes(one))
                        : chosen.filter((one) => one !== value),
                    )
                  }
                  className={checkClass}
                />
                {t(`option.${spec.options}.${value}` as never)}
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    case 'yesno':
      return (
        <fieldset>
          <legend className="font-semibold">{label}</legend>
          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            {(['yes', 'no', null] as const).map((value) => (
              <label key={String(value)} className="flex min-h-6 items-center gap-2">
                <input
                  type="radio"
                  name={id}
                  checked={(props.value ?? null) === value}
                  onChange={() => props.onChange(value)}
                  className={checkClass}
                />
                {t(value === null ? 'notAnswered' : value)}
              </label>
            ))}
          </div>
        </fieldset>
      );
    case 'month':
      return (
        <MonthField
          label={label}
          value={typeof props.value === 'string' ? props.value : ''}
          onChange={props.onChange}
        />
      );
  }
}

/** A year, and the month if the user knows it. Saved as "2021-03" or "2021". */
function MonthField(props: { label: string; value: string; onChange: (value: string) => void }) {
  const { t } = useTranslation('personal');
  const { language } = useAppearance();
  const id = useId();
  const [savedYear = '', savedMonth = ''] = props.value.split('-');
  // The year being typed, which is saved only once it has four digits.
  const [year, setYear] = useState(savedYear);
  // Kept while the year is typed again, when nothing is saved.
  const [month, setMonth] = useState(savedMonth);
  const names = new Intl.DateTimeFormat(language, { month: 'long', timeZone: 'UTC' });
  const save = (nextYear: string, month: string) => {
    if (nextYear === '') props.onChange('');
    else if (/^\d{4}$/.test(nextYear)) props.onChange(month ? `${nextYear}-${month}` : nextYear);
  };
  return (
    <fieldset>
      <legend className="font-semibold">{props.label}</legend>
      <div className="mt-1 flex gap-2">
        <div className="w-24">
          <label htmlFor={`${id}-year`} className="sr-only">
            {t('year')}
          </label>
          <input
            id={`${id}-year`}
            inputMode="numeric"
            maxLength={4}
            placeholder={t('year')}
            value={year}
            onChange={(event) => {
              const next = asciiDigits(event.target.value.normalize('NFKC')).replace(/\D/g, '');
              setYear(next);
              save(next, month);
            }}
            className={fieldClass}
          />
        </div>
        <div className="flex-1">
          <label htmlFor={`${id}-month`} className="sr-only">
            {t('month')}
          </label>
          <select
            id={`${id}-month`}
            value={month}
            disabled={!/^\d{4}$/.test(year)}
            onChange={(event) => {
              setMonth(event.target.value);
              save(year, event.target.value);
            }}
            className={fieldClass}
          >
            <option value="">{t('anyMonth')}</option>
            {Array.from({ length: 12 }, (_, index) => {
              const value = String(index + 1).padStart(2, '0');
              return (
                <option key={value} value={value}>
                  {names.format(new Date(Date.UTC(2000, index, 1)))}
                </option>
              );
            })}
          </select>
        </div>
      </div>
    </fieldset>
  );
}

/** The countries a phone number may belong to: those of the saved addresses (a code or a country's name), then the home country. */
function usePhoneCountries(): string[] {
  const { homeCountry } = useAppearance();
  const items = usePersonal().data ?? [];
  const found: string[] = [];
  for (const item of items) {
    if (item.kind !== 'address') continue;
    const raw = (item.data as Values).country;
    const country = typeof raw === 'string' ? countryCodeOf(raw) : null;
    if (country) found.push(country);
  }
  if (homeCountry) found.push(homeCountry);
  return [...new Set(found)];
}

/** A phone number with a hint, never a block, when it doesn't fit the country. */
function PhoneField(props: {
  id: string;
  label: React.ReactNode;
  value: string;
  onChange: (value: unknown) => void;
}) {
  const { t } = useTranslation('personal');
  const { language } = useAppearance();
  const countries = usePhoneCountries();
  const first = countries[0];
  const hint =
    props.value.trim() !== '' && first !== undefined && !checkPhone(props.value, countries).ok;
  return (
    <div>
      {props.label}
      <input
        id={props.id}
        type="tel"
        dir="auto"
        maxLength={2_000}
        value={props.value}
        aria-describedby={hint ? `${props.id}-hint` : undefined}
        onChange={(event) => props.onChange(event.target.value)}
        className={`mt-1 ${fieldClass}`}
      />
      {hint && (
        <p id={`${props.id}-hint`} className="mt-1" data-testid="phone-hint">
          {t('phone.check', { country: countryName(first, language) })}
        </p>
      )}
    </div>
  );
}
