import type { KnownValue } from '@shared/personal';
import { LANGUAGE_CODES } from '@shared/languages';
import { asciiDigits, fieldKey } from '../../fill/field-labels';
import { isBirthDateLabel, isIdLabel } from '../../fill/yourself';
/**
 * Keeps contact details and other private facts away from AI models, whichever model is used. The
 * model sees `{{phone_1}}`, and the real value is put back on this computer.
 */
export interface Details {
  name: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

/** People put these apart on one line: "Austin | jane@example.com | +1 512 555 0177". */
const SEPARATOR = /\s*(?:[|•·‧●▪◦]|\t)\s*/;

// ── Never stored and never sent ────────────────────────────────────────────

/** In the 18 languages of the app: birth, ID and tax numbers, family, religion, gender. */
const FORBIDDEN = [
  'date of birth|birth ?date|born|d\\.?o\\.?b\\.?|place of birth|age|social security|ssn|passport|national id|id card|marital status|gender|sex|religion|nationality|race|ethnicity',
  '出生日期|出生年月|生日|年龄|身份证|身份证号码?|护照|婚姻状况|性别|民族|宗教|政治面貌|国籍|籍贯',
  'जन्म ?तिथि|जन्म ?तारीख|जन्मतारीख|आयु|वय|लिंग|धर्म|जाति|जात|वैवाहिक स्थिति|राष्ट्रीयता|राष्ट्रीयत्व|आधार|पासपोर्ट|पिता का नाम|वडिलांचे नाव',
  'fecha de nacimiento|lugar de nacimiento|edad|estado civil|sexo|género|religión|nacionalidad|dni|nie|curp|rfc|cédula|pasaporte|número de seguridad social',
  'تاريخ الميلاد|محل الميلاد|العمر|السن|الحالة الاجتماعية|الجنس|النوع|الديانة|الجنسية|رقم الهوية|الرقم القومي|جواز السفر',
  'date de naissance|lieu de naissance|âge|état civil|situation familiale|sexe|genre|nationalité|numéro de sécurité sociale|passeport',
  'জন্ম ?তারিখ|বয়স|লিঙ্গ|ধর্ম|বৈবাহিক অবস্থা|জাতীয়তা|জাতীয় পরিচয়পত্র|পাসপোর্ট|পিতার নাম|মাতার নাম',
  'data de nascimento|idade|estado civil|nacionalidade|cpf|rg|nif|passaporte|cartão de cidadão|filhos',
  'tanggal lahir|tempat,? tanggal lahir|usia|umur|status pernikahan|status perkawinan|jenis kelamin|agama|kewarganegaraan|nik|no\\.? ktp',
  'تاریخ پیدائش|عمر|جنس|مذہب|ازدواجی حیثیت|قومیت|شناختی کارڈ|پاسپورٹ|والد کا نام',
  'дата рождения|место рождения|возраст|семейное положение|пол|гражданство|национальность|паспорт|инн|снилс',
  'geburtsdatum|geburtsort|geboren|alter|familienstand|geschlecht|konfession|staatsangehörigkeit|nationalität|steuer-?id|reisepass',
  '生年月日|年齢|性別|国籍|配偶者|扶養家族|マイナンバー|パスポート',
  'ngày sinh|nơi sinh|tuổi|giới tính|tình trạng hôn nhân|tôn giáo|dân tộc|quốc tịch|cccd|cmnd|hộ chiếu',
  'పుట్టిన ?తేదీ|వయస్సు|లింగం|మతం|వైవాహిక స్థితి|జాతీయత|ఆధార్|పాస్‌పోర్ట్|తండ్రి పేరు',
].join('|');
const FORBIDDEN_LABEL = new RegExp(
  `^[^\\p{L}]*(?:${FORBIDDEN})\\s*(?:no\\.?|nr\\.?|number|#|号码?|番号)?\\s*[:：]\\s*(.*)$`,
  'iu',
);
const BORN =
  /^(?:born|née?|geboren|nacid[oa]|nascid[oa]|родил(?:ся|ась)|lahir)(?:\s+\p{L}+)?\s+\d/iu;

/** Takes out facts that Alex never keeps, such as a date of birth. */
export function removeForbidden(text: string): string {
  /** Labels whose values haven't come yet. In a table, all labels can come before all values. */
  let waiting = 0;
  return text
    .split('\n')
    .flatMap((line) => {
      const segments = line.split(SEPARATOR);
      const kept = segments.filter((segment) => {
        const label = FORBIDDEN_LABEL.exec(segment);
        if (label) {
          if (label[1] === '') waiting += 1;
          return false;
        }
        if (waiting > 0 && segment) {
          waiting -= 1;
          return false;
        }
        return !BORN.test(segment);
      });
      if (kept.length === segments.length) return [line];
      return kept.some(Boolean) ? [kept.join(' | ')] : [];
    })
    .join('\n');
}

// ── Replaced before a model sees the text ──────────────────────────────────

/** Contact details are at the top, so only these lines are searched for a name and an address. */
const TOP_LINES = 10;
/** Lengths are limited so a file full of nonsense can't keep these busy for minutes. */
const EMAIL = /[\p{L}\p{Nd}._%+-]{1,64}@[\p{L}\p{Nd}-]{1,63}(?:\.[\p{L}\p{Nd}-]{1,63})+/gu;
const LINK =
  /\bhttps?:\/\/[^\s|<>()]+|\bwww\.[^\s|<>()]+|\b(?:[a-z\d-]{1,63}\.)+[a-z]{2,10}\/[^\s|<>(),]+/giu;
/** Only at the top, where "janedoe.com" is a website and not an employer. */
const BARE_DOMAIN =
  /\b[A-Za-z\d-]{3,63}\.(?:com|org|net|io|dev|me|co|app|info|site|design|tech|page|uk|de|fr|es|br|pt|in|jp|cn|ru|vn|id|pk|eg)\b/gu;
const PHONE = /(?:\+|\(\+?)?\p{Nd}[\p{Nd} ()./\u00a0\u2010-\u2015-]{6,}\p{Nd}/gu;
/** Where one number ends and the next begins. */
const NEXT_PHONE = /(?<=\p{Nd}\s*)(?=\s[(+])/u;
const TITLE =
  /^(?:r[ée]sum[ée]|curr[ií]cul(?:um|o)(?:\s+vit(?:ae|æ))?|c\.?v\.?|lebenslauf|hoja de vida|daftar riwayat hidup|sơ yếu lý lịch|резюме|履歴書|職務経歴書|(?:个人)?简历|(?:ال)?سيرة (?:ال)?ذاتية|बायोडाटा|जीवनवृत्त|জীবনবৃত্তান্ত|కరికులం విటే)$/iu;
const PARTICLE = /^(?:de|del|della|di|da|das|do|dos|la|le|van|von|der|den|bin|ibn|al|el|y|e)$/iu;
export const POSTAL =
  /〒|\b\d{5}(?:-\d{3,4})?\b|\b\d{3}-\d{4}\b|\b\d{6}\b|\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b|\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/;
export const STREET =
  /\b(?:street|st\.|avenue|ave\b|road|rd\b|lane|drive|boulevard|blvd|calle|avenida|av\.|rua|rue|jalan|jl\.|ул\.|улица)|stra(?:ß|ss)e|str\.|platz\b|weg\b|đường|شارع|सड़क|রোড|路|街|丁目|番地/iu;
const ADDRESS_LABEL =
  /^(?:address|adresse|anschrift|dirección|domicilio|endereço|morada|alamat|адрес|địa chỉ|地址|住所|現住所|العنوان|پتہ|पता|पत्ता|ঠিকানা|చిరునామా)\s*[:：]\s*/iu;
export const PLACE = /^[\p{L}\p{M} .'’-]{2,40},\s*[\p{L}\p{M} .'’-]{2,40}$/u;
export const PLACE_WITH_STATE = /^[\p{L}\p{M} .'’-]{2,40},\s*[A-Z]{2}$/u;

const toAsciiDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => {
    // Every set of digits in Unicode starts at a multiple of ten or sixteen.
    let zero = digit.codePointAt(0)!;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && digit.codePointAt(0)! - zero < 9)
      zero--;
    return String(digit.codePointAt(0)! - zero);
  });

/** Only years, with days and months next to them: "03.2015 - 11.2019", "2019-12-01". */
function isDates(digits: string): boolean {
  // Nobody writes a date like that, and some phone numbers look like two years.
  if (/[+()]/.test(digits)) return false;
  const parts = digits.split(/\D+/).filter(Boolean);
  const years = parts.filter((part) => /^(?:19|20)\d{2}$/.test(part)).length;
  const others = parts.filter((part) => /^\d{1,2}$/.test(part) && Number(part) <= 31).length;
  return years > 0 && years + others === parts.length && others <= years * 2;
}

/** More digits than a phone number has are still hidden: it may be two numbers, or an ID. */
function isPhone(text: string): boolean {
  const ascii = toAsciiDigits(text);
  return ascii.replace(/\D/g, '').length >= 8 && !isDates(ascii);
}

/** Hides every phone number in a run of digits, or all of it when it isn't clear where they end. */
function hidePhones(run: string, hide: (phone: string) => string): string {
  const parts = run.split(NEXT_PHONE);
  if (!parts.every((part) => isPhone(part))) return isPhone(run) ? hide(run) : run;
  return parts.map((part) => part.replace(part.trim(), () => hide(part.trim()))).join('');
}

/** A number without an area code, as in "555-0142". Too short to tell from others by itself. */
const SHORT_PHONE = /(?<![\p{Nd}.-])\p{Nd}{3}[-.]\p{Nd}{4}(?![\p{Nd}.-])/gu;

const NAME_LABEL =
  /^(?:full name|name|nombre(?: completo)?|nom|nome(?: completo)?|nama(?: lengkap)?|имя|фио|họ (?:và )?tên|姓名|氏名|名前|الاسم|نام|नाम|नाव|নাম|పేరు)\s*[:：]\s*/iu;
const CJK_NAME = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]{2,6}$/u;
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** How much of "maya.okafor" a text spells, from 0 to 1. */
function spells(text: string, mailbox: string): number {
  const found = fold(text)
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 3 && mailbox.includes(word));
  return found.join('').length / (mailbox.replace(/[^a-z]/g, '').length || 1);
}
/** "nurse.jobs" has a word of "Registered Nurse" too, but that isn't a name. */
const SPELLED = 0.6;

/**
 * Words that make a line a job title or a heading, and not a name. Only lines with one of these are shown to the
 * model, so a title that isn't listed is hidden too, and a name never depends on this list.
 */
const NOT_A_NAME =
  /\b(?:sales|manager|management|marketing|support|service|office|admin|administrator|assistant|director|engineer|engineering|developer|designer|analyst|consultant|coordinator|specialist|supervisor|technician|accountant|accounting|finance|nurse|nursing|teacher|teaching|driver|chef|recruit\w*|career\w*|jobs?|team|contact|info|help|hello|resume|gerente|ventas|vendas|director|ingenier\w*|engenheir\w*|desarrollador\w*|desenvolvedor\w*|enfermer\w*|profesor\w*|professor\w*|maestr\w*|contador\w*|asistente|assistente|administra\w*|responsable|directeur|directrice|ingenieur\w*|infirmi\w*|comptable|commercial\w*|vertrieb\w*|leiter\w*|entwickler\w*|pfleg\w*|lehrer\w*|buchhalt\w*|manajer|perawat|akuntan|experience|education|skills|summary|objective|employment|history|references|experiencia|educacion|formacion|habilidades|formacao|competencias|formation|competences|berufserfahrung|ausbildung|kenntnisse|pengalaman|pendidikan|keahlian)\b/;

/**
 * True when an address can only come from this name: "maya.okafor" and "mokafor" for Maya Okafor.
 * One word isn't enough, because "sales" is in "Sales Manager", which is nobody's name.
 */
function isPersonal(text: string, mailbox: string): boolean {
  const words = fold(text)
    .split(/[^a-z]+/)
    .filter(Boolean);
  const spelled = words.filter((word) => word.length >= 3 && mailbox.includes(word));
  if (spells(text, mailbox) < SPELLED) return false;
  if (spelled.length >= 2) return true;
  const rest = spelled.reduce((left, word) => left.replace(word, ''), mailbox);
  const initials = words.filter((word) => !spelled.includes(word)).map((word) => word[0]!);
  const letters = rest.replace(/[^a-z]/g, '');
  return letters !== '' && [...letters].every((letter) => initials.includes(letter));
}

/** Each word starts with a capital, or the writing has none. */
function looksLikeName(text: string): boolean {
  const words = text.split(/\s+/);
  if (CJK_NAME.test(words.join(''))) return true;
  const named = words.every((word) => /^[\p{Lu}\p{Lo}]/u.test(word) || PARTICLE.test(word));
  return named && words.length >= 2 && words.length <= 6;
}

/** Looks for the person's name in the first lines, and below them if the email address confirms it. */
function findNames(lines: string[]): string[] {
  const atTop = lines.slice(0, TOP_LINES).join('\n').match(EMAIL);
  const emails = atTop ?? lines.join('\n').match(EMAIL) ?? [];
  const mailboxes = emails.map((email) => fold(email.split('@')[0]!));
  const textsOf = (part: string[]) =>
    part
      .flatMap((line) => line.split(SEPARATOR))
      .map((segment) => {
        const value = segment.replace(NAME_LABEL, '');
        return { text: value.split(/[,，(]/)[0]!.trim(), labelled: value !== segment };
      })
      .filter(
        ({ text }) => text.length <= 50 && !TITLE.test(text) && /^[\p{L}\p{M} .'’-]+$/u.test(text),
      );
  const texts = textsOf(lines.slice(0, 5));
  const labelled = texts.filter((candidate) => candidate.labelled);
  if (labelled.length > 0) return labelled.map(({ text }) => text);

  const score = (text: string) => {
    const words = fold(text)
      .split(/[^a-z]+/)
      .filter((word) => word.length >= 3);
    const found = words.filter((word) => mailboxes.some((mailbox) => mailbox.includes(word)));
    return found.length / (words.length || 1);
  };
  const matching = texts
    .map(({ text }) => text)
    .filter((text) => score(text) > 0)
    .sort((a, b) => score(b) - score(a));
  const certain = matching.filter((text) => isPersonal(text, mailboxes[0]!));
  const isNoName = (text: string) => NOT_A_NAME.test(fold(text));
  const couldBeName = texts.map(({ text }) => text).filter(looksLikeName);
  const nameLike = couldBeName.filter((text) => !isNoName(text));
  // The other lines too, because the address can belong to a job ("product.owner@").
  if (certain.length > 0) {
    const first = certain.filter((text) => !isNoName(text));
    // People are called Driver and Lehrer too. A title is shown only once the name is known.
    const others = first.length > 0 ? [] : couldBeName;
    return [...new Set([...first, ...nameLike, ...matching, ...others])];
  }
  // Next to a sidebar, the name can come after all of it.
  const below = mailboxes[0]
    ? textsOf(lines.slice(5))
        .map(({ text }) => text)
        .filter((text) => spells(text, mailboxes[0]!) >= SPELLED)
    : [];

  // Nothing to go by but the look of it, so every line that could be a name counts as one.
  // An email address further down can be someone else's, such as a reference.
  const likely = matching.filter((text) => score(text) > 0.5 && !isNoName(text));
  const inOrder = [atTop ? below : [], likely, nameLike, matching, below, couldBeName];
  return [...new Set(inOrder.flat())];
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function hideDetails(original: string) {
  const values = new Map<string, string>();
  const details: Details = { name: '', email: '', phone: '', location: '', links: [] };
  const hide = (kind: string, value: string) => {
    for (const [token, known] of values) {
      if (known === value && token.startsWith(kind)) return `{{${token}}}`;
    }
    const count = [...values.keys()].filter((token) => token.startsWith(kind)).length;
    const token = `${kind}_${count + 1}`;
    values.set(token, value);
    return `{{${token}}}`;
  };
  const hideIn = (line: string, atTop: boolean) => {
    const hideLink = (link: string) => {
      const value = link.replace(/[.,;:]+$/, '');
      if (atTop && !details.links.includes(value)) details.links.push(value);
      return hide('link', value) + link.slice(value.length);
    };
    const hidden = line
      .replace(EMAIL, (email) => hide('email', email))
      .replace(LINK, hideLink)
      .replace(PHONE, (run) => hidePhones(run, (phone) => hide('phone', phone)));
    return atTop ? hidden.replace(BARE_DOMAIN, hideLink) : hidden;
  };

  const lines = original.split('\n');
  const emails = (part: string[]) => part.join('\n').match(EMAIL) ?? [];
  const names = findNames(lines);
  details.name = names[0] ?? '';
  /** The person's own details are at the top, or next to an email address with their name. */
  let contactLine = -Infinity;
  const isOwn = (index: number) => index < TOP_LINES || Math.abs(index - contactLine) <= 2;

  const result = lines.map((line, index) => {
    const atTop = index < TOP_LINES;
    const own = emails([line]).find(
      (email) => spells(details.name, fold(email.split('@')[0]!)) >= SPELLED,
    );
    if (own) contactLine = index;
    let hidden = hideIn(line, atTop);
    if (isOwn(index)) {
      const found = (kind: string) =>
        values.get(new RegExp(`\\{\\{(${kind}_\\d+)\\}\\}`).exec(hidden)?.[1] ?? '') ?? '';
      details.email ||= own ?? found('email');
      details.phone ||= found('phone');
    }
    if (atTop) {
      const hasContact = hidden !== line;
      // Placeholders already in the line separate what is left of it.
      const pieces = hidden.split(SEPARATOR).flatMap((segment) => segment.split(/\{\{\w+\}\}/));
      for (const piece of pieces) {
        const text = piece.replace(/^[\s,;]+|[\s,;]+$/g, '');
        const value = text.replace(ADDRESS_LABEL, '');
        const isName = details.name !== '' && text.startsWith(details.name);
        const isAddress =
          value !== text ||
          (text.length <= 100 && POSTAL.test(text) && /\p{L}{2}/u.test(text)) ||
          (text.length <= 60 && STREET.test(text) && /\p{Nd}/u.test(text)) ||
          // "Jane Doe, RN" looks like a city and a state.
          (!isName && (PLACE_WITH_STATE.test(text) || (hasContact && PLACE.test(text))));
        if (!value || !isAddress) continue;
        details.location ||= value;
        hidden = hidden.replace(value, () => hide('address', value));
      }
    }
    return hidden.replace(SHORT_PHONE, (phone) => hide('phone', phone));
  });

  let text = result.join('\n');
  if (details.name) values.set('name', details.name);
  for (const known of names) {
    const name = new RegExp(`(?<![\\p{L}\\p{M}])${escape(known)}(?![\\p{L}\\p{M}])`, 'giu');
    text = text.replace(name, (found) =>
      fold(found) === fold(details.name) ? '{{name}}' : hide('name', found),
    );
  }

  const restore = restorer(values);
  return { text, details, restore };
}

/** Puts the real values back, anywhere in an answer. Made-up placeholders become nothing. */
function restorer(values: Map<string, string>) {
  return function restore<T>(value: T): T {
    if (typeof value === 'string') {
      return value.replace(
        /\{{1,2}\s*(name(?:_\d+)?|(?:email|phone|link|address)_\d+)\s*\}{1,2}/g,
        (_, token: string) => values.get(token) ?? '',
      ) as T;
    }
    if (Array.isArray(value)) return value.map((item: unknown) => restore(item)) as T;
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, restore<unknown>(item)]),
      ) as T;
    }
    return value;
  };
}

/**
 * Hides contact details in a resume that is in parts already, such as the email address of a
 * reference. The person's own details aren't in the parts: they are kept apart from the start.
 */
export function hideContacts<T>(value: T) {
  const values = new Map<string, string>();
  const hide = (kind: string, found: string) => {
    for (const [token, known] of values) {
      if (known === found && token.startsWith(kind)) return `{{${token}}}`;
    }
    const token = `${kind}_${[...values.keys()].filter((key) => key.startsWith(kind)).length + 1}`;
    values.set(token, found);
    return `{{${token}}}`;
  };
  const hideIn = (text: string) =>
    text
      .replace(EMAIL, (email) => hide('email', email))
      .replace(LINK, (link) => {
        const kept = link.replace(/[.,;:]+$/, '');
        return hide('link', kept) + link.slice(kept.length);
      })
      .replace(PHONE, (run) => hidePhones(run, (phone) => hide('phone', phone)))
      .replace(SHORT_PHONE, (phone) => hide('phone', phone));
  const walk = <U>(item: U): U => {
    if (typeof item === 'string') return hideIn(item) as U;
    if (Array.isArray(item)) return item.map((inner: unknown) => walk(inner)) as U;
    if (item && typeof item === 'object') {
      return Object.fromEntries(
        Object.entries(item).map(([key, inner]) => [key, walk<unknown>(inner)]),
      ) as U;
    }
    return item;
  };
  return { value: walk(value), restore: restorer(values) };
}

const PHONE_LIKE = /^[\d\s().+-]+$/;

/** Finds one value however it is written: phones by their digits, links with or without https. */
function finderOf(value: string): RegExp {
  if (PHONE_LIKE.test(value)) {
    const digits = value.replace(/\D/g, '');
    // The number as it is dialled in its own country, without the country code.
    const forms = digits.length > 10 ? [digits, digits.slice(-10)] : [digits];
    const spread = (form: string) => [...form].join('[\\s().+-]*');
    return new RegExp(`[+(]?(?<!\\d)(?:${forms.map(spread).join('|')})(?!\\d)`, 'g');
  }
  const link = /^(?:https?:\/\/)?(?:www\.)?(.+?)\/?$/i.exec(value);
  const core = link && /[./]/.test(link[1]!) ? link[1]! : null;
  const body = core ? `(?:https?://)?(?:www\\.)?${escape(core)}/?` : escape(value);
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, 'giu');
}

/**
 * Hides the values kept in Your details, wherever they are in a request, behind placeholders
 * such as `{{email.primary}}`. The restore function puts them back in the answer.
 */
export function redactKnown<T>(value: T, known: readonly KnownValue[]) {
  const finders = [...known]
    .sort((a, b) => b.value.length - a.value.length)
    .map(({ key, value: text }) => ({ key, text, finder: finderOf(text) }));
  // Only what was hidden comes back, so a placeholder the model made up stays empty.
  const values = new Map<string, string>();
  const hideIn = (text: string) =>
    finders.reduce(
      (result, { key, text: real, finder }) =>
        result.replace(finder, () => {
          values.set(key, real);
          return `{{${key}}}`;
        }),
      text,
    );
  const walk = <U>(item: U): U => {
    if (typeof item === 'string') return hideIn(item) as U;
    if (Array.isArray(item)) return item.map((inner: unknown) => walk(inner)) as U;
    if (item && typeof item === 'object') {
      return Object.fromEntries(
        Object.entries(item).map(([key, inner]) => [key, walk<unknown>(inner)]),
      ) as U;
    }
    return item;
  };
  const restore = <U>(answer: U): U => {
    if (typeof answer === 'string') {
      return answer.replace(
        /\{{1,2}\s*((?:email|phone|address|link|job|name)(?:\.[A-Za-z0-9]+)+)\s*\}{1,2}/g,
        (_, key: string) => values.get(key) ?? '',
      ) as U;
    }
    if (Array.isArray(answer)) return answer.map((inner: unknown) => restore(inner)) as U;
    if (answer && typeof answer === 'object') {
      return Object.fromEntries(
        Object.entries(answer).map(([key, inner]) => [key, restore<unknown>(inner)]),
      ) as U;
    }
    return answer;
  };
  return { value: walk(value), restore };
}

/** Everything a request must not carry: the values in Your details, then any contact details. */
export function hideForModel<T>(value: T, known: readonly KnownValue[]) {
  const first = redactKnown(value, known);
  const second = hideContacts(first.value);
  return {
    value: second.value,
    restore: <U>(answer: U): U => first.restore(second.restore(answer)),
  };
}

/**
 * Questions about what Alex never keeps: government IDs, dates of birth, payment, passwords. A
 * secret PIN, but not a postal PIN code ("PIN code", "Pincode", "Postal PIN"). The country packs'
 * ID labels are checked too, in `isNeverKept`.
 */
const NEVER_KEPT_QUESTION =
  /social security|\bssn\b|national (?:id|insurance)|\bid (?:card|number)|passport|tax (?:id|number)|\b(?:tin|itin|nin)\b|date of birth|birth ?date|\bd\.?o\.?b\b|password|passcode|(?<!postal[\s-]?)\bpin\b(?![\s-]?code)|card number|credit card|debit card|\bcvv\b|\bcvc\b|bank account|account number|routing number|\biban\b|\bswift\b|fecha de nacimiento|contraseña|seguridad social|seguro social|date de naissance|mot de passe|geburtsdatum|passwort|data de nascimento|senha|出生日期|密码|身份证|生年月日|パスワード|マイナンバー|जन्म ?तिथि|पासवर्ड|आधार/iu;
const SSN = /\b\d{3}-\d{2}-\d{4}\b/;
const NINE_DIGITS = /(?<!\d)\d{3}[ ]?\d{2}[ ]?\d{4}(?!\d)/;
const SSN_QUESTION = /social security|seguro social|seguridad social|\bssn\b/iu;
const CARD = /\b(?:\d[ -]?){13,19}\b/g;

/** Card numbers pass the Luhn check. */
function luhn(digits: string): boolean {
  let sum = 0;
  for (let at = 0; at < digits.length; at++) {
    let digit = Number(digits[digits.length - 1 - at]);
    if (at % 2 === 1) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2;
    sum += digit;
  }
  return sum % 10 === 0;
}

/**
 * An Indian PAN: five letters, four digits and a letter, with or without spaces or dashes. The
 * fourth letter tells the holder type (P for a person). Read as one when it is the whole answer,
 * in capitals as one word, or otherwise with a holder-type fourth letter; never when it is both
 * spaced and in small letters, so "since 2019 I" is no PAN. Never inside a real email address or
 * link ("karan1995s@gmail.com", "linkedin.com/in/rohan1998p"), but next to anything else, such as
 * "PAN/ABCPE1234F" or "ABCPE1234F,me@x.com", it counts.
 */
const PAN = /(?<![\p{L}\p{N}])([A-Za-z]{5})([ -]*)\d{4}([ -]*)[A-Za-z](?![\p{L}\p{N}])/gu;
const HOLDER = /[ABCFGHJLPT]/i;

/**
 * An email address: a local part with no commas, colons or spaces, at a host with a top-level
 * domain.
 */
const PAN_FREE_EMAIL =
  /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}(?![A-Za-z0-9-])/g;
/** A host name: dotted labels ending in a top-level domain of letters. */
const PAN_FREE_HOST =
  '(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\\.)+[A-Za-z]{2,}(?![A-Za-z0-9-])';
/**
 * A link: with a scheme or "www.", or a host written in small letters ("rohan1998p.github.io"),
 * then an optional port and path up to a space, comma or semicolon. A host in capitals without a
 * scheme ("ABCPE1234F.Name") is no link.
 */
const PAN_FREE_LINK = new RegExp(
  `(?<![\\w.@-])(?:(?:https?://|www\\.)${PAN_FREE_HOST}|(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.)+[a-z]{2,}(?![A-Za-z0-9-]))(?::\\d+)?(?:/[^\\s,;]*)?`,
  'gu',
);

function holdsPan(answer: string): boolean {
  const value = answer.replace(PAN_FREE_EMAIL, ' ').replace(PAN_FREE_LINK, ' ');
  const whole = value.trim();
  return [...value.matchAll(PAN)].some(([found, letters, before, after]) => {
    if (found === whole) return true;
    const capitals = found === found.toUpperCase();
    const spaced = Boolean(before || after);
    if (capitals && !spaced) return true;
    return (capitals || !spaced) && HOLDER.test(letters![3]!);
  });
}

/**
 * An answer as the value checks read it: one width, no invisible characters, digits 0 to 9,
 * plain spaces and dashes.
 */
function plainValue(answer: string): string {
  return asciiDigits(answer.normalize('NFKC'))
    .replace(/\p{Default_Ignorable_Code_Point}/gu, '')
    .replace(/[\p{Zs}\t]/gu, ' ')
    .replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, '-');
}
/** Twelve digits, as one block or in groups of four. An Aadhaar number never starts with 0 or 1. */
const AADHAAR = /(?<!\d)[2-9]\d{3}([ -]?)\d{4}\1\d{4}(?!\d)/g;

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

/** Aadhaar numbers pass the Verhoeff check. */
function verhoeff(digits: string): boolean {
  let check = 0;
  [...digits].reverse().forEach((digit, at) => {
    check = VERHOEFF_D[check]![VERHOEFF_P[at % 8]![Number(digit)]!]!;
  });
  return check === 0;
}

const digitsOf = (text: string) => text.replace(/\D/g, '');

/** An Indian mobile number with its country code: 91 and ten digits starting with 6 to 9. */
const INDIAN_MOBILE = /^91[6-9]\d{9}$/;

/**
 * Whether one twelve-digit match is a phone number rather than an Aadhaar number: one of the
 * person's own phones, or an Indian mobile right after "+" or in a field for a phone. Each match
 * is judged on its own, so a "+" elsewhere in the answer exempts nothing.
 */
function phoneNotAadhaar(
  match: RegExpMatchArray,
  value: string,
  question: string,
  phones: readonly string[],
): boolean {
  const digits = digitsOf(match[0]);
  if (phones.some((phone) => digitsOf(phone) === digits)) return true;
  if (!INDIAN_MOBILE.test(digits)) return false;
  if (value[match.index! - 1] === '+') return true;
  return LANGUAGE_CODES.some((language) => fieldKey(question, language) === 'phone');
}

/** Whether a question or its answer is something Alex never keeps. */
export function isNeverKept(
  question: string,
  answer: string,
  options: {
    /** `false` when the caller checks the country packs' ID labels itself, with the field. */
    packIds?: boolean;
    /** The person's own phone numbers, which are never taken for an Aadhaar number. */
    phones?: readonly string[];
    /**
     * The person's own email addresses and links from Your details: an answer that is one of
     * them is never read as an ID number.
     */
    own?: readonly string[];
    /**
     * The field's only choices are yes and no ("Do you have a valid passport?"): the question
     * asks no number, so only the answer is checked, as in `yourselfReason`.
     */
    yesNo?: boolean;
  } = {},
): boolean {
  if (!options.yesNo && NEVER_KEPT_QUESTION.test(question)) return true;
  if ((options.packIds ?? true) && isIdLabel(question)) return true;
  if (isBirthDateLabel(question)) return true;
  const value = plainValue(answer);
  if (SSN.test(value)) return true;
  // A Social Security number written without dashes, answering a question about one.
  if (
    NINE_DIGITS.test(value) &&
    (SSN_QUESTION.test(question) || isIdLabel(question, undefined, 'ssn'))
  )
    return true;
  const mine = (options.own ?? []).some(
    (one) => one.trim() !== '' && one.trim().toLowerCase() === answer.trim().toLowerCase(),
  );
  if (mine) return false;
  if (holdsPan(value)) return true;
  const phones = options.phones ?? [];
  if (
    [...value.matchAll(AADHAAR)].some(
      (match) => verhoeff(digitsOf(match[0])) && !phoneNotAadhaar(match, value, question, phones),
    )
  )
    return true;
  return [...value.matchAll(CARD)].some(([found]) => luhn(found.replace(/\D/g, '')));
}
