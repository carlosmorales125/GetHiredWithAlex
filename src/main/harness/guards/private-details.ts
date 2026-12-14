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
  let valueFollows = false;
  return text
    .split('\n')
    .flatMap((line) => {
      if (valueFollows) {
        valueFollows = false;
        return [];
      }
      const segments = line.split(SEPARATOR);
      const kept = segments.filter((segment) => {
        const label = FORBIDDEN_LABEL.exec(segment);
        // "Date of birth:" alone has its value on the next line.
        if (label?.[1] === '' && segments.length === 1) valueFollows = true;
        return !label && !BORN.test(segment);
      });
      if (kept.length === segments.length) return [line];
      return kept.some(Boolean) ? [kept.join(' | ')] : [];
    })
    .join('\n');
}

// ── Replaced before a model sees the text ──────────────────────────────────

/** Contact details are at the top, so only these lines are searched for a name and an address. */
const TOP_LINES = 10;
const EMAIL = /[\p{L}\p{Nd}._%+-]+@[\p{L}\p{Nd}-]+(?:\.[\p{L}\p{Nd}-]+)+/gu;
const LINK =
  /\bhttps?:\/\/[^\s|<>()]+|\bwww\.[^\s|<>()]+|\b(?:[a-z\d-]+\.)+[a-z]{2,10}\/[^\s|<>(),]+/giu;
/** Only at the top, where "janedoe.com" is a website and not an employer. */
const BARE_DOMAIN =
  /\b[A-Za-z\d-]{3,}\.(?:com|org|net|io|dev|me|co|app|info|site|design|tech|page|uk|de|fr|es|br|pt|in|jp|cn|ru|vn|id|pk|eg)\b/gu;
const PHONE = /(?:\+|\(\+?)?\p{Nd}[\p{Nd} (). -]{6,}\p{Nd}/gu;
const DATES =
  /^(?:\d{1,2}[.\s-]){0,2}(?:19|20)\d{2}(?:[\s.-]+(?:\d{1,2}[.\s-]){0,2}(?:19|20)\d{2})*$/;
const TITLE =
  /^(?:r[ée]sum[ée]|curr[ií]cul(?:um|o)(?:\s+vit(?:ae|æ))?|c\.?v\.?|lebenslauf|hoja de vida|daftar riwayat hidup|sơ yếu lý lịch|резюме|履歴書|職務経歴書|(?:个人)?简历|(?:ال)?سيرة (?:ال)?ذاتية|बायोडाटा|जीवनवृत्त|জীবনবৃত্তান্ত|కరికులం విటే)$/iu;
const PARTICLE = /^(?:de|del|della|di|da|das|do|dos|la|le|van|von|der|den|bin|ibn|al|el|y|e)$/iu;
const POSTAL =
  /〒|\b\d{5}(?:-\d{3,4})?\b|\b\d{3}-\d{4}\b|\b\d{6}\b|\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b|\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/;
const STREET =
  /\b(?:street|st\.|avenue|ave\b|road|rd\b|lane|drive|boulevard|blvd|calle|avenida|av\.|rua|rue|jalan|jl\.|ул\.|улица)|stra(?:ß|ss)e|str\.|platz\b|weg\b|đường|شارع|सड़क|রোড|路|街|丁目|番地/iu;
const ADDRESS_LABEL =
  /^(?:address|adresse|anschrift|dirección|domicilio|endereço|morada|alamat|адрес|địa chỉ|地址|住所|現住所|العنوان|پتہ|पता|पत्ता|ঠিকানা|చిరునామా)\s*[:：]\s*/iu;
const PLACE = /^[\p{L}\p{M} .'’-]{2,40},\s*[\p{L}\p{M} .'’-]{2,40}$/u;
const PLACE_WITH_STATE = /^[\p{L}\p{M} .'’-]{2,40},\s*[A-Z]{2}$/u;

const toAsciiDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => {
    // Every set of digits in Unicode starts at a multiple of ten or sixteen.
    let zero = digit.codePointAt(0)!;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && digit.codePointAt(0)! - zero < 9)
      zero--;
    return String(digit.codePointAt(0)! - zero);
  });

function isPhone(text: string): boolean {
  const ascii = toAsciiDigits(text);
  const digits = ascii.replace(/\D/g, '').length;
  return digits >= 8 && digits <= 15 && !DATES.test(ascii.replace(/[–—]/g, '-').trim());
}

/** The part of a line that can be a person's name, or null. */
function nameIn(line: string): string | null {
  const text = line
    .split(SEPARATOR)[0]!
    .split(/[,，(]/)[0]!
    .trim();
  if (text.length > 50 || TITLE.test(text) || !/^[\p{L}\p{M} .'’-]+$/u.test(text)) return null;
  const words = text.split(/\s+/);
  if (/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]{2,6}$/u.test(words.join(''))) {
    return text;
  }
  const named = words.every((word) => /^[\p{Lu}\p{Lo}]/u.test(word) || PARTICLE.test(word));
  return named && words.length >= 2 && words.length <= 6 ? text : null;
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
      .replace(PHONE, (phone) => (isPhone(phone) ? hide('phone', phone) : phone));
    return atTop ? hidden.replace(BARE_DOMAIN, hideLink) : hidden;
  };

  const lines = original.split('\n');
  const top = lines.slice(0, TOP_LINES);
  details.name = top.slice(0, 5).map(nameIn).find(Boolean) ?? '';

  const result = lines.map((line, index) => {
    const atTop = index < TOP_LINES;
    let hidden = hideIn(line, atTop);
    if (atTop) {
      const hasContact = hidden !== line;
      for (const segment of hidden.split(SEPARATOR)) {
        const value = segment.replace(ADDRESS_LABEL, '');
        const isAddress =
          value !== segment ||
          (segment.length <= 100 && POSTAL.test(segment) && /\p{L}{2}/u.test(segment)) ||
          (segment.length <= 60 && STREET.test(segment) && /\p{Nd}/u.test(segment)) ||
          PLACE_WITH_STATE.test(segment) ||
          (hasContact && PLACE.test(segment));
        if (!value || !isAddress || value.includes('{{')) continue;
        details.location ||= value;
        hidden = hidden.replace(value, () => hide('address', value));
      }
    }
    return hidden;
  });

  let text = result.join('\n');
  if (details.name) {
    const name = new RegExp(`(?<![\\p{L}\\p{M}])${escape(details.name)}(?![\\p{L}\\p{M}])`, 'giu');
    text = text.replace(name, (found) => {
      if (found === details.name) return '{{name}}';
      return hide('name', found);
    });
    values.set('name', details.name);
  }
  const valuesOf = (kind: string) =>
    [...values].filter(([token]) => token.startsWith(`${kind}_`)).map(([, value]) => value);
  details.email = valuesOf('email')[0] ?? '';
  details.phone = valuesOf('phone')[0] ?? '';

  /** Puts the real values back, anywhere in an answer. Made-up placeholders become nothing. */
  function restore<T>(value: T): T {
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
  }
  return { text, details, restore };
}
