import { intlLocale, type UiLanguage } from './languages';

/** Number, date and list formatting for one interface language. */
export function createFormatters(language: UiLanguage) {
  const locale = intlLocale(language);
  const number = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: 'percent' });
  const list = new Intl.ListFormat(locale, { type: 'conjunction' });
  const size = new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'gigabyte',
    maximumFractionDigits: 1,
  });
  const megabytes = new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'megabyte',
    maximumFractionDigits: 0,
  });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  const moment = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' });

  return {
    number: (value: number) => number.format(value),
    /** 1.5 becomes 150%. */
    percent: (value: number) => percent.format(value),
    /** Keeps up to four decimals, because AI calls often cost less than a cent. */
    currency: (value: number, currency: string) =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      }).format(value),
    /** For downloads and disk space. */
    gigabytes: (bytes: number) => size.format(bytes / 1e9),
    /** Megabytes under a gigabyte, else gigabytes. */
    fileSize: (bytes: number) =>
      bytes < 1e9
        ? megabytes.format(Math.max(1, Math.round(bytes / 1e6)))
        : size.format(bytes / 1e9),
    /** "5 minutes", "1 hour", in the language's own words. */
    minutes: (value: number) =>
      new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: value % 60 === 0 ? 'hour' : 'minute',
        unitDisplay: 'long',
      }).format(value % 60 === 0 ? value / 60 : value),
    list: (items: readonly string[]) => list.format(items),
    date: (value: Date) => date.format(value),
    /** A date with the time of day. */
    dateTime: (value: Date) => moment.format(value),
  };
}
