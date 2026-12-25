import type { KnownValue } from '@shared/personal';
import { FORM_LANGUAGE_CODES } from '@shared/languages';
import { asciiDigits, fieldKey } from '../../fill/field-labels';
import {
  asksBirth,
  isBirthDateLabel,
  isIdLabel,
  namesBirthDate,
  namesFamilyMember,
  namesPackLabel,
  readSymbols,
} from '../../fill/yourself';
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
// The first way starts only where the spaces do, so a long run of them is read once.
const SEPARATOR = /(?<!\s)\s*[|•·‧●▪◦\t]\s*|[|•·‧●▪◦\t]\s*/;

// ── Never stored and never sent ────────────────────────────────────────────

/**
 * In the 18 languages of the app: birth, ID and tax numbers, family, religion, gender. Read as
 * the country packs' labels are (`namesPackLabel`): the whole label or a whole part of it, after
 * any list mark, or anywhere in a label in a script without spaces.
 */
const FORBIDDEN: readonly string[] = [
  // English
  'date of birth',
  'birthdate',
  'birth date',
  'born',
  'dob',
  'd o b',
  'birthday',
  'blood group',
  'height',
  'weight',
  'place of birth',
  'age',
  'social security',
  'social security number',
  'ssn',
  'passport',
  'national id',
  'id card',
  'marital status',
  'gender',
  'sex',
  'religion',
  'nationality',
  'race',
  'ethnicity',
  // Chinese
  '出生日期',
  '出生年月',
  '生日',
  '年龄',
  '身份证',
  '护照',
  '婚姻状况',
  '性别',
  '民族',
  '宗教',
  '政治面貌',
  '国籍',
  '籍贯',
  // Hindi and Marathi
  'जन्म तिथि',
  'जन्मतिथि',
  'जन्म तारीख',
  'जन्मतारीख',
  'आयु',
  'वय',
  'लिंग',
  'धर्म',
  'जाति',
  'जात',
  'वैवाहिक स्थिति',
  'राष्ट्रीयता',
  'राष्ट्रीयत्व',
  'आधार',
  'पासपोर्ट',
  'पिता का नाम',
  'वडिलांचे नाव',
  // Spanish
  'fecha de nacimiento',
  'lugar de nacimiento',
  'edad',
  'estado civil',
  'sexo',
  'género',
  'religión',
  'nacionalidad',
  'dni',
  'nie',
  'curp',
  'rfc',
  'cédula',
  'pasaporte',
  'número de seguridad social',
  // Arabic
  'تاريخ الميلاد',
  'محل الميلاد',
  'العمر',
  'السن',
  'الحالة الاجتماعية',
  'الجنس',
  'النوع',
  'الديانة',
  'الجنسية',
  'رقم الهوية',
  'الرقم القومي',
  'جواز السفر',
  // French
  'date de naissance',
  'lieu de naissance',
  'âge',
  'état civil',
  'situation familiale',
  'sexe',
  'genre',
  'nationalité',
  'numéro de sécurité sociale',
  'passeport',
  // Bengali
  'জন্ম তারিখ',
  'জন্মতারিখ',
  'বয়স',
  'লিঙ্গ',
  'ধর্ম',
  'বৈবাহিক অবস্থা',
  'জাতীয়তা',
  'জাতীয় পরিচয়পত্র',
  'পাসপোর্ট',
  'পিতার নাম',
  'মাতার নাম',
  // Portuguese
  'data de nascimento',
  'idade',
  'nacionalidade',
  'cpf',
  'rg',
  'nif',
  'passaporte',
  'cartão de cidadão',
  'filhos',
  // Indonesian
  'tanggal lahir',
  'tempat tanggal lahir',
  'usia',
  'umur',
  'status pernikahan',
  'status perkawinan',
  'jenis kelamin',
  'agama',
  'kewarganegaraan',
  'nik',
  'ktp',
  'no ktp',
  // Urdu
  'تاریخ پیدائش',
  'عمر',
  'جنس',
  'مذہب',
  'ازدواجی حیثیت',
  'قومیت',
  'شناختی کارڈ',
  'پاسپورٹ',
  'والد کا نام',
  // Russian
  'дата рождения',
  'место рождения',
  'возраст',
  'семейное положение',
  'пол',
  'гражданство',
  'национальность',
  'паспорт',
  'инн',
  'снилс',
  // German
  'geburtsdatum',
  'geburtsort',
  'geboren',
  'alter',
  'familienstand',
  'geschlecht',
  'konfession',
  'staatsangehörigkeit',
  'nationalität',
  'steuer-id',
  'steuerid',
  'steuer id',
  'reisepass',
  // Japanese
  '生年月日',
  '年齢',
  '性別',
  '国籍',
  '配偶者',
  '扶養家族',
  'マイナンバー',
  'パスポート',
  // Vietnamese
  'ngày sinh',
  'nơi sinh',
  'tuổi',
  'giới tính',
  'tình trạng hôn nhân',
  'tôn giáo',
  'dân tộc',
  'quốc tịch',
  'cccd',
  'cmnd',
  'hộ chiếu',
  // Telugu
  'పుట్టిన తేదీ',
  'పుట్టినతేదీ',
  'వయస్సు',
  'లింగం',
  'మతం',
  'వైవాహిక స్థితి',
  'జాతీయత',
  'ఆధార్',
  'పాస్‌పోర్ట్',
  'తండ్రి పేరు',
];
const BORN =
  /^(?:born|née?|geboren|nacid[oa]|nascid[oa]|родил(?:ся|ась)|lahir)(?:\s+\p{L}+)?\s+\d/iu;
/** A date of birth without a colon: "DOB 01/01/1990", "D.O.B. 01-01-1990", "Date of birth 1 May". */
const BIRTH_DATE =
  /^(?:d\.?\s?o\.?\s?b\.?|date\s+of\s+birth|birth\s*date|birthday)\s*[-–—=]?\s*\p{Nd}/iu;
/** A label, then a dash before its value: "Father's name - Ramesh". */
const DASH_LABEL = /^\s*([^\s–—:-][^–—:-]{0,59}?)\s+[-–—]\s+\S/u;
/** The most words read as a label before a colon after other text on a segment. */
const TAIL_WORDS = 4;

/**
 * Whether a label names what Alex never keeps or sends on, in any of its 18 languages: a birth
 * date, an ID number, gender, religion, a family member's name ("Дата рождения", 生年月日).
 */
export function namesForbidden(label: string): boolean {
  return (
    namesPackLabel(label, undefined, FORBIDDEN) || namesFamilyMember(label) || asksBirth(label)
  );
}

/** Whether a label is one Alex never sends on: the labels above, the packs', a family member's name. */
function forbiddenLabel(label: string): boolean {
  const known = seen?.get(label);
  if (known !== undefined) return known;
  const forbidden = namesForbidden(label);
  seen?.set(label, forbidden);
  return forbidden;
}
/**
 * Labels already read in this `removeForbidden` call, and whether each is never sent on. A label
 * is read the same way every time, so a long text reads each one once.
 */
let seen: Map<string, boolean> | null = null;
/**
 * The most characters read as a label before a colon, besides the segment's start and the colon
 * before (whose label is read only up to its first bracket when longer).
 */
const LONGEST_LABEL = 100;
/** Labels tried in one segment. A segment that needs more is dropped, never sent on unread. */
const MOST_TRIES = 2000;

/** The part of a long label Alex reads: up to its first bracket, or its first characters. */
function labelHead(text: string): string {
  if (text.length <= LONGEST_LABEL) return text;
  const bracket = text.search(/[(（[]/);
  return bracket > 0 && bracket <= LONGEST_LABEL
    ? text.slice(0, bracket)
    : text.slice(0, LONGEST_LABEL);
}

/**
 * The value of a "label: value" segment whose label Alex never sends on, or null: the labels
 * above, or any country pack's ID and sensitive labels (`namesPackLabel`). Every colon may end
 * the label, and the label may start at the segment's start, after the colon before, or after
 * any colon in the `LONGEST_LABEL` characters before it, so "Q1: Religion: …", "Personal details:
 * Aadhaar: …" and "Religion (10:30): …" all count. A segment too costly to read comes back whole,
 * so it is dropped.
 */
function forbiddenValue(segment: string): string | null {
  // Each reading of its symbols, before NFKC makes "1º " "1o" or "Religionº" "religiono"
  // (`readSymbols`). Any reading may name a label. The `MOST_TRIES` budget is for all of them.
  const tried = new Set<string>();
  for (const reading of readSymbols(segment)) {
    const value = forbiddenIn(segment, reading, tried);
    if (value !== null) return value;
  }
  return null;
}

/**
 * Colons, and characters written for one that NFKC keeps as they are: ratio, modifier letter
 * colons, the Armenian, Hebrew and Ethiopic colons, Lisu and two-dot punctuation.
 */
const COLON = /[:：∶꞉ː։׃፡ꓽ⁚]/g;

/**
 * A segment that holds a label Alex never sends on after a "label: value", before a colon ("Name:
 * Priya Sharma Religion: Hindu"): the text before that label, or null. The label is read as the
 * last one to `TAIL_WORDS` words before the colon, after the value.
 */
function beforeForbiddenTail(segment: string): string | null {
  const folded = segment.normalize('NFKC').replace(/[’`´]/g, "'").replace(/\s+/g, ' ');
  const colons = [...folded.matchAll(COLON)].map(({ index }) => index);
  const tried = new Set<string>();
  // Only after a "label: value" before it: "Estudos de gênero: disciplina" is no label.
  for (const [at, colon] of colons.entries()) {
    if (at === 0) continue;
    const start = Math.max(colons[at - 1]! + 1, colon - LONGEST_LABEL);
    const before = folded.slice(start, colon);
    const words = [...before.matchAll(/\S+/g)];
    for (let count = 1; count <= TAIL_WORDS && count < words.length; count++) {
      const first = words[words.length - count]!;
      const label = before.slice(first.index);
      if (tried.has(label) || !/\p{L}/u.test(label)) continue;
      // Too costly to read: nothing of it stays.
      if (tried.size >= MOST_TRIES) return '';
      tried.add(label);
      if (!forbiddenLabel(label)) continue;
      return folded.slice(0, start + first.index).trim();
    }
  }
  return null;
}

/**
 * The short names of an ID that are also ordinary words or abbreviations ("CC" a copy, "BI"
 * business intelligence, "DIP", "CNI"): as a label, a value of two words or more and no digit
 * stays ("CC: Maria Silva"); any other value is taken out, as for every ID label.
 */
const SHORT_ID_NAME = /^\s*(?:CC|BI|CC\s*\/\s*BI|BI\s*\/\s*CC|DIP|CNI)\s*$/iu;
const WORDS_ONLY = /^(?!.*\p{Nd})\p{L}[^\n]*?\p{L}[\s,;&/]+\p{L}/u;

/** `forbiddenValue` in one reading of a segment, counting tries in `tried`. */
function forbiddenIn(segment: string, reading: string, tried: Set<string>): string | null {
  const folded = reading
    .normalize('NFKC')
    .replace(/[’`´]/g, "'")
    .replace(/[^\S\n]+/g, ' ');
  const colons = [...folded.matchAll(COLON)].map(({ index }) => index);
  for (const [end, colon] of colons.entries()) {
    const earliest = Math.max(0, colon - LONGEST_LABEL);
    const starts = new Set([0, end > 0 ? colons[end - 1]! + 1 : 0, earliest]);
    for (let before = end - 1; before >= 0 && colons[before]! + 1 >= earliest; before--)
      starts.add(colons[before]! + 1);
    for (const start of starts) {
      const label = labelHead(folded.slice(start, colon));
      if (tried.has(label) || !/\p{L}/u.test(label)) continue;
      if (tried.size >= MOST_TRIES) return segment;
      tried.add(label);
      if (!forbiddenLabel(label)) continue;
      const value = folded.slice(colon + 1).trim();
      // "CC: Maria Silva" (a copy) or "BI: Power BI, Tableau" is no ID number: words, no digit.
      if (SHORT_ID_NAME.test(label) && WORDS_ONLY.test(value)) continue;
      return value;
    }
  }
  return null;
}

/** Takes out facts that Alex never keeps, such as a date of birth. */
export function removeForbidden(text: string): string {
  seen = new Map();
  try {
    return removeForbiddenLines(text);
  } finally {
    seen = null;
  }
}

function removeForbiddenLines(text: string): string {
  /** Labels whose values haven't come yet. In a table, all labels can come before all values. */
  let waiting = 0;
  /** How many of them are an ID's of `ID_NAMES`. */
  let waitingIds = 0;
  const ids = idLines(text);
  return text
    .split('\n')
    .flatMap((line, at) => {
      const written = line.split(SEPARATOR);
      // A label Alex never sends on, later on a segment: only the text before it stays. A
      // segment whose own label is never sent on goes whole.
      const segments = written.map((segment) => {
        const value = forbiddenValue(segment);
        if (value !== null) return { segment, value };
        let rest = segment;
        for (let round = 0; round < TAIL_WORDS; round++) {
          const before = beforeForbiddenTail(rest);
          if (before === null) break;
          rest = before;
        }
        return { segment: rest, value: rest === segment ? null : forbiddenValue(rest) };
      });
      const changed = segments.some(({ segment }, index) => segment !== written[index]);
      const kept = segments.flatMap(({ segment, value }) => {
        if (value !== null) {
          if (value === '') {
            waiting += 1;
            if (idNamesIn(plainValue(segment)).length > 0) waitingIds += 1;
          }
          return [];
        }
        // An ID's name or number is the value of no label but its own.
        const cell = plainValue(segment);
        const number = ids[at] && digitsOf(cell).length >= 6 && !ONLY_DATES.test(cell);
        if (number || (ids[at] && idNamesIn(cell).length > 0)) {
          if (number && waitingIds > 0) {
            waitingIds -= 1;
            waiting -= 1;
          }
          return [];
        }
        if (waiting > 0 && segment) {
          waiting -= 1;
          waitingIds = Math.min(waitingIds, waiting);
          return [];
        }
        // The segment as written too: the readings take out ordinals, and "1º de janeiro" is a day.
        const visible = segment.replace(/\p{Default_Ignorable_Code_Point}/gu, '');
        const dash = DASH_LABEL.exec(segment);
        if (dash && forbiddenLabel(dash[1]!)) return [];
        // An NRIC, a FIN, a Chinese ID number, an Angolan BI or a Portuguese Cartão de Cidadão,
        // by its strong shape, with or without a label; or a number right after the name of a
        // Portuguese-speaking country's ID or a passport or driving licence ("B.I. n.º 12345678").
        const plain = plainValue(segment);
        if (
          holdsNric(plain) ||
          holdsChineseId(plain) ||
          AO_BI.test(plain) ||
          holdsCitizenCard(plain) ||
          NAMED_LUSOPHONE_ID.test(plain) ||
          holdsRut(plain) ||
          // Eleven bare digits with no name may be a phone, so they stay.
          holdsCuil(plain, () => true) ||
          holdsCbu(plain) ||
          holdsIban(plain)
        )
          return [];
        return [visible, ...readSymbols(segment)].some(
          (reading) =>
            BORN.test(reading) || BIRTH_DATE.test(reading.trim()) || holdsBirthDate(reading),
        )
          ? []
          : [segment];
      });
      // Only now: the line's labels and values had to be read, for the lines after it.
      if (ids[at]) return [];
      if (kept.length === segments.length && !changed) return [line];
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
/**
 * Every placeholder a model may write: one or two braces, spaces or line breaks inside allowed,
 * such as `{{email.primary}}`, `{ phone_1 }` or `{{\nname\n}}`. The restorers and the edit guard
 * read placeholders only with this, so nothing one of them takes can slip past the other.
 */
export const PLACEHOLDER_GRAMMAR = /\{{1,2}\s*([^{}]{0,200}?)\s*\}{1,2}/g;

/** Replaces each placeholder whose key `value` knows; the others stay as they are. */
export function replacePlaceholders(
  text: string,
  value: (key: string) => string | undefined,
): string {
  return text.replace(PLACEHOLDER_GRAMMAR, (found, key: string) => value(key) ?? found);
}

/** The keys of the placeholders in a text, as `replacePlaceholders` reads them. */
export function placeholderKeys(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER_GRAMMAR)].map(([, key]) => key!);
}

const CONTACT_TOKEN = /^(?:name(?:_\d+)?|(?:email|phone|link|address)_\d+)$/;
const KNOWN_KEY = /^(?:email|phone|address|link|job|name)(?:\.[A-Za-z0-9]+)+$/;

function restorer(values: Map<string, string>) {
  return function restore<T>(value: T): T {
    if (typeof value === 'string') {
      return replacePlaceholders(value, (token) =>
        CONTACT_TOKEN.test(token) ? (values.get(token) ?? '') : undefined,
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
      return replacePlaceholders(answer, (key) =>
        KNOWN_KEY.test(key) ? (values.get(key) ?? '') : undefined,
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
  /\bbirthday\b|social security|\bssn\b|national (?:id|insurance)|\bid (?:card|number)|passport|tax (?:id|number)|\b(?:tin|itin|nin)\b|date of birth|birth ?date|\bd\.?o\.?b\b|password|passcode|(?<!postal[\s-]?)\bpin\b(?![\s-]?code)|card number|credit card|debit card|\bcvv\b|\bcvc\b|bank account|account number|routing number|\biban\b|\bswift\b|fecha de nacimiento|contraseña|seguridad social|seguro social|date de naissance|mot de passe|geburtsdatum|passwort|data de nascimento|senha|出生日期|密码|身份证|生年月日|パスワード|マイナンバー|जन्म ?तिथि|पासवर्ड|आधार/iu;
/** Labels about the body, only as the whole label, so "lift a weight of 50 lbs" isn't one. */
const BODY_LABEL =
  /^\s*(?:your\s+)?(?:height|weight|blood (?:group|type))\s*(?:\([^)]*\))?\s*[:?*]?\s*$/iu;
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
 * link ("karan1995s@example.com", "linkedin.com/in/rohan1998p"), but next to anything else, such as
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

/** Aadhaar numbers: twelve digits, never starting with 0 or 1, passing the Verhoeff check. */
function aadhaar(digits: string): boolean {
  if (!/^[2-9]/.test(digits)) return false;
  let check = 0;
  [...digits].reverse().forEach((digit, at) => {
    check = VERHOEFF_D[check]![VERHOEFF_P[at % 8]![Number(digit)]!]!;
  });
  return check === 0;
}

const digitsOf = (text: string) => text.replace(/\D/g, '');

/**
 * Phone numbers, as digits only, by country: with the country code first, then in the country's
 * own form (with its trunk 0 where it has one). Only lengths an ID number can share matter.
 */
const PHONE_SHAPES = {
  in: [/^91[6-9]\d{9}$/, /^0?[6-9]\d{9}$/],
  jp: [/^81[1-9]\d{8,9}$/, /^0[1-9]\d{8,9}$/],
  br: [/^55[1-9]{2}9?\d{8}$/, /^0?[1-9]{2}9?\d{8}$/],
  eg: [/^201[0125]\d{8}$/, /^01[0125]\d{8}$/],
  id: [/^628[1-9]\d{7,10}$/, /^08[1-9]\d{7,10}$/],
  vn: [/^84[35789]\d{8}$/, /^0[35789]\d{8}$/],
  pk: [/^923\d{9}$/, /^03\d{9}$/],
  // With 880 a Bangladeshi mobile has 13 digits and starts with 8, as an Azad Kashmir CNIC does.
  bd: [/^8801[3-9]\d{8}$/, /^01[3-9]\d{8}$/],
  cn: [/^861[3-9]\d{9}$/, /^1[3-9]\d{9}$/],
  // Russia: +7 and ten digits, or 8 and ten digits, the area code starting 3, 4, 8 or 9
  // (mobiles 9). Eleven digits, as a СНИЛС has.
  ru: [/^7[3489]\d{9}$/, /^8[3489]\d{9}$/],
  us: [/^1[2-9]\d{9}$/],
} satisfies Record<string, [RegExp, ...RegExp[]]>;
/** Every country's phones, in a phone field. */
const ANY_PHONE = Object.values(PHONE_SHAPES).flat();
/**
 * Austria's, Switzerland's, Liechtenstein's, Belgium's and Luxembourg's mobiles, apart from every
 * other country's, like
 * Germany's (`DE_SHAPES`): they let a number off only in a phone field for a job (or a person) in
 * their own country, and never when the question names an ID too (`COUNTRY_PHONES`), and after "+"
 * in their international form (`AFTER_PLUS`). Their landlines aren't read: a number Alex reads as
 * an ID stays one there.
 * - Austria: +43 or the trunk 0, a mobile code (650, 660, 664, 665, 667, 670, 676, 677, 680, 681,
 *   688, 690, 699) and six to ten more digits, since subscriber numbers have no standard length.
 * - Switzerland: +41 or 0, then 75 to 79 and seven digits.
 * - Liechtenstein: +423, then 7 and six digits (seven digits in all, no trunk prefix).
 * - Belgium: +32 or 0, then 4, 5 to 9 and eight more digits (04xx xx xx xx).
 * - Luxembourg: +352, then 621, 651, 661, 671 or 691 and six digits (no trunk prefix).
 * Sources in `at.ts`, `ch.ts`, `li.ts`, `be.ts` and `lu.ts`.
 */
const NEIGHBOUR_SHAPES = {
  at: [
    /^43(?:650|66[0457]|67[067]|68[018]|69[09])\d{6,10}$/,
    /^0(?:650|66[0457]|67[067]|68[018]|69[09])\d{6,10}$/,
  ],
  ch: [/^417[5-9]\d{7}$/, /^07[5-9]\d{7}$/],
  li: [/^4237\d{6}$/, /^7\d{6}$/],
  be: [/^324[5-9]\d{7}$/, /^04[5-9]\d{7}$/],
  lu: [/^3526[25679]1\d{6}$/, /^6[25679]1\d{6}$/],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * Portugal's phones, apart from every other country's, like Germany's: they let a number off only
 * in a phone field for a job (or a person) in Portugal (`COUNTRY_PHONES`), and after "+" in their
 * international form (`AFTER_PLUS`). Nine digits and no trunk prefix: mobiles 91, 92, 93 and 96,
 * landlines 2 (Lisbon 21); +351 before them. A landline has a NIF's nine digits, and about one in
 * eleven passes its check (sources in `pt.ts`).
 */
const PT_SHAPES = {
  // At home also dialled with 00351, the international prefix.
  pt: [/^351(?:9[1236]\d{7}|2\d{8})$/, /^(?:00351)?(?:9[1236]\d{7}|2\d{8})$/],
} satisfies Record<string, [RegExp, RegExp]>;
/**
 * Whether a run in a Portuguese phone field is no Portuguese phone, whatever its shape:
 * - 351 and nine digits with neither "+" nor "00" before it: twelve digits that may be another
 *   country's ID (an Aadhaar or ИИН starting 3519), so the prefix must show it is a phone;
 * - a run that is whole another pack's ID, written its way (an ИИН, a CCCD);
 * - nine digits run together that pass the NIF check, as likely a person's NIF as a landline.
 *   Written like a phone (in groups, "213 456 702", "21 345 6702", or after +351 or 00351) it
 *   is the phone. Mobiles are never NIFs.
 */
function ptNotPhone(run: Run, value: string): boolean {
  if (value[run.start - 1] === '+') return false;
  if (run.digits.startsWith('351')) return true;
  if (wholeIdOfAnotherPack(run, value)) return true;
  return /^\d{9}$/.test(run.text) && !PT_MOBILE.test(run.digits) && nif(run.digits);
}

/** A Portuguese mobile, with or without 351. */
const PT_MOBILE = /^(?:00351|351)?9[1236]\d{7}$/;

/**
 * The phones of the other countries where Portuguese is official (Angola, Mozambique, Cape Verde,
 * Guinea-Bissau, São Tomé and Príncipe, Timor-Leste and Equatorial Guinea), apart from every other
 * country's, like Portugal's: they let a number off only in a phone field for a job (or a person)
 * in their own country (`COUNTRY_PHONES`), and after "+" in their international form
 * (`AFTER_PLUS`). No trunk prefix; at home also dialled with 00 and the country code.
 * - Angola: +244, then 9 and eight digits.
 * - Mozambique: +258, then 82 to 87 and seven digits.
 * - Cape Verde: +238, then 5 or 9 and six digits.
 * - Guinea-Bissau: +245, then 95 or 96 and seven digits.
 * - São Tomé and Príncipe: +239, then 9 and six digits.
 * - Timor-Leste: +670, then 72 to 78 and six digits (mobiles).
 * - Equatorial Guinea: +240, then 222, 551 or 555 (mobiles) or 333 or 335 (landlines) and six
 *   digits. A landline there may pass Portugal's NIF check, so written whole without "+" or "00"
 *   it stays a NIF (`countryCodeNotPhone`).
 * Other landlines aren't read: a number Alex reads as an ID stays one there (sources in `ao.ts`,
 * `mz.ts`, `cv.ts`, `gw.ts`, `st.ts`, `tl.ts` and `gq.ts`).
 */
const LUSOPHONE_SHAPES = {
  ao: [/^2449\d{8}$/, /^(?:00244)?9\d{8}$/],
  mz: [/^2588[2-7]\d{7}$/, /^(?:00258)?8[2-7]\d{7}$/],
  cv: [/^238[59]\d{6}$/, /^(?:00238)?[59]\d{6}$/],
  gw: [/^2459[56]\d{7}$/, /^(?:00245)?9[56]\d{7}$/],
  st: [/^2399\d{6}$/, /^(?:00239)?9\d{6}$/],
  tl: [/^6707[2-8]\d{6}$/, /^(?:00670)?7[2-8]\d{6}$/],
  gq: [/^240(?:222|55[15]|33[35])\d{6}$/, /^(?:00240)?(?:222|55[15]|33[35])\d{6}$/],
} satisfies Record<string, [RegExp, RegExp]>;
/**
 * Argentina's and Chile's phones, apart from every other country's, like Portugal's: they let a
 * number off only in a phone field for a job (or a person) in their own country
 * (`COUNTRY_PHONES`), and after "+" in their international form (`AFTER_PLUS`).
 * - Argentina: +54, for a mobile 9, then the ten national digits, the area code first (11, or
 *   three or four digits from 2 or 3). At home with or without the trunk 0, a mobile with 15 after
 *   the area code ("011 15 1234-5678"); also dialled with 0054.
 * - Chile: +56 and nine digits, 2 to 9 first (mobiles 9), no trunk prefix; also with 0056.
 * - Uruguay: +598 and eight digits: mobiles 9 (at home 09), landlines 2 or 4; also with 00598.
 * Sources in `ar.ts`, `cl.ts` and `uy.ts`.
 */
const SOUTHERN_CONE_SHAPES = {
  ar: [
    /^549?(?:11|[23]\d)\d{8}$/,
    /^(?:00549?|0)?(?:11|[23]\d)\d{8}$/,
    /^0?(?=\d{12}$)(?:11|[23]\d{1,3})15\d{6,8}$/,
  ],
  cl: [/^56[2-9]\d{8}$/, /^(?:0056)?[2-9]\d{8}$/],
  // Its mobile's 0 is often kept after the code ("+598 099 123 456").
  uy: [/^598(?:0?9|[24])\d{7}$/, /^(?:00598)?(?:0?9|[24])\d{7}$/],
} satisfies Record<string, [RegExp, ...RegExp[]]>;
/** Argentina's, Chile's and Uruguay's codes, by their shapes in `COUNTRY_PHONES`. */
const SOUTHERN_CONE_CODES: ReadonlyMap<readonly RegExp[], string> = new Map<
  readonly RegExp[],
  string
>([
  [SOUTHERN_CONE_SHAPES.ar, '54'],
  [SOUTHERN_CONE_SHAPES.cl, '56'],
  [SOUTHERN_CONE_SHAPES.uy, '598'],
]);
/**
 * Spain's and Mexico's phones, apart from every other country's, like Portugal's: they let a number
 * off only in a phone field for a job (or a person) in their own country (`COUNTRY_PHONES`), and
 * after "+" in their international form (`AFTER_PLUS`). Sources in `es.ts` and `mx.ts`.
 * - Spain: +34 and nine digits, no trunk prefix: mobiles 6 and 7, landlines 8 and 9.
 * - Mexico: +52 and ten digits, the first 2 to 9, with the 1 once written before a mobile's
 *   ("+52 1 55 …"); at home also after the old 01, 044 and 045.
 */
const ES_MX_SHAPES = {
  es: [/^34[6-9]\d{8}$/, /^(?:0034)?[6-9]\d{8}$/],
  mx: [/^521?[2-9]\d{9}$/, /^(?:0052|01|04[45])?[2-9]\d{9}$/],
} satisfies Record<string, [RegExp, RegExp]>;
/**
 * The country code written apart, as in a phone ("34 612 34 56 78", "52 1 55 1234 5678"): no ID
 * number is grouped so (the NUSS is 2-8-2, an Aadhaar 4-4-4).
 */
const ES_MX_CODE_APART = /^(?:34|52(?:[ .-]1)?)[ .-]\d{2,3}[ .-]/;

/**
 * Whether a run in a Spanish or Mexican phone field is no phone, whatever its shape: the country
 * code run together with the number and no "+" or "00" before it, or a run after a prefix, when it
 * is whole another pack's ID. Nine digits (Spain) or ten (Mexico) alone are the phone the field
 * asks for, though a Mexican one may be shaped like an Austrian SV-Nummer.
 */
function esMxNotPhone(run: Run, value: string): boolean {
  if (value[run.start - 1] === '+' || /^[6-9]\d{8}$|^[2-9]\d{9}$/.test(run.digits)) return false;
  return !ES_MX_CODE_APART.test(run.text) && wholeIdOfAnotherPack(run, value);
}

/** Each of those countries' codes, by its shapes in `COUNTRY_PHONES`. */
const LUSOPHONE_CODES: ReadonlyMap<readonly RegExp[], string> = new Map(
  Object.entries({
    ao: '244',
    mz: '258',
    cv: '238',
    gw: '245',
    st: '239',
    tl: '670',
    gq: '240',
  }).map(([code, prefix]) => [LUSOPHONE_SHAPES[code as keyof typeof LUSOPHONE_SHAPES], prefix]),
);

/**
 * Whether a run in a phone field of one of those countries is no phone of theirs, whatever its
 * shape (ruling):
 * - the country code with neither "+" nor "00" before it: digits that may be another country's ID
 *   (an Aadhaar or ИИН starting 2449, 2588 or 2459);
 * - a run that is whole another pack's ID, written its way. "00" and the country code with a space,
 *   dot or dash after them ("00238 991 12 34") is written as a phone, though its twelve digits
 *   may pass a My Number's check. Run together ("002389911234") it is a phone too, unless the
 *   whole run is another pack's ID;
 * - nine digits run together that pass Portugal's NIF check (an Equatorial Guinean landline
 *   "333000005"): as likely a NIF as a phone. Written like a phone ("333 000 005") it is the phone.
 */
function countryCodeNotPhone(run: Run, value: string, prefix: string): boolean {
  if (value[run.start - 1] === '+') return false;
  if (new RegExp(`^00${prefix}[ .-]`).test(run.text)) return false;
  if (run.digits.startsWith(prefix)) return true;
  if (/^\d{9}$/.test(run.text) && nif(run.digits)) return true;
  return wholeIdOfAnotherPack(run, value);
}

/**
 * Colombia's and Peru's phones, apart from every other country's, like Portugal's: they let a
 * number off only in a phone field for a job (or a person) in their own country
 * (`COUNTRY_PHONES`), and after "+" in their international form (`AFTER_PLUS`). No trunk prefix;
 * at home also written with 00 and the country code.
 * - Colombia: +57 and ten digits: mobiles 3, landlines 60, the region's digit (1, 2, 4 to 8) and
 *   seven more (since September 2021). A cédula of ten digits starts with 1.
 * - Peru: +51, then 9 and eight digits (mobiles). Landlines aren't read.
 * - Bolivia: +591 and eight digits, from 6 or 7 (mobiles) or 2 to 4 (landlines), no trunk prefix.
 * - Ecuador: +593, then 9 and eight digits (mobiles) or the region's digit (2 to 7) and seven
 *   (landlines); at home after a 0.
 * Sources in `co.ts`, `pe.ts`, `bo.ts` and `ec.ts`.
 */
const ANDEAN_SHAPES = {
  co: [/^57(?:3\d{9}|60[124-8]\d{7})$/, /^(?:0057)?(?:3\d{9}|60[124-8]\d{7})$/],
  pe: [/^519\d{8}$/, /^(?:0051)?9\d{8}$/],
  bo: [/^591[2-467]\d{7}$/, /^(?:00591)?[2-467]\d{7}$/],
  ec: [/^5930?(?:9\d{8}|[2-7]\d{7})$/, /^(?:00593)?0?(?:9\d{8}|[2-7]\d{7})$/],
} satisfies Record<string, [RegExp, RegExp]>;
/** Each of those countries' codes, by its shapes in `COUNTRY_PHONES`. */
const ANDEAN_CODES: ReadonlyMap<readonly RegExp[], string> = new Map<readonly RegExp[], string>([
  [ANDEAN_SHAPES.co, '57'],
  [ANDEAN_SHAPES.pe, '51'],
  [ANDEAN_SHAPES.bo, '591'],
  [ANDEAN_SHAPES.ec, '593'],
]);
/**
 * The Dominican Republic's phones: North American ones, +1 and 809, 829 or 849, with or without the
 * 1. Only in a phone field for a job (or a person) there; after "+" they are `PHONE_SHAPES.us`.
 * Sources in `do.ts`.
 */
const DO_SHAPES = {
  do: [/^18[024]9[2-9]\d{6}$/, /^1?8[024]9[2-9]\d{6}$/],
} satisfies Record<string, [RegExp, RegExp]>;
/**
 * Whether a run in a Colombian or Peruvian phone field starts with the country code with neither
 * "+" nor "00" before it: digits that may be another country's ID (an Aadhaar starting 573), so it
 * is no phone. A number in its home form is always the phone the field asks for: no other ID of
 * its length starts as it does but by chance (an Austrian SV-Nummer from 300 on).
 */
const andeanCodeAlone = (run: Run, value: string, prefix: string) =>
  value[run.start - 1] !== '+' && run.digits.startsWith(prefix);

/**
 * Guatemala's and Costa Rica's phones, as Colombia's and Peru's: eight digits and no trunk prefix.
 * - Guatemala: +502, then 2 to 7 and seven digits.
 * - Costa Rica: +506, then 2 (landlines), 4 (internet phones) or 5 to 8 (mobiles) and seven digits.
 * Sources in `gt.ts` and `cr.ts`.
 */
const CENTRAL_AMERICAN_SHAPES = {
  gt: [/^502[2-7]\d{7}$/, /^(?:00502)?[2-7]\d{7}$/],
  cr: [/^506[24-8]\d{7}$/, /^(?:00506)?[24-8]\d{7}$/],
} satisfies Record<string, [RegExp, RegExp]>;
/** Each of those countries' codes, by its shapes in `COUNTRY_PHONES`. */
const CENTRAL_AMERICAN_CODES: ReadonlyMap<readonly RegExp[], string> = new Map<
  readonly RegExp[],
  string
>([
  [CENTRAL_AMERICAN_SHAPES.gt, '502'],
  [CENTRAL_AMERICAN_SHAPES.cr, '506'],
]);
/** As `andeanCodeAlone`, but a number grouped as a phone is ("502 5123 4567") is one. */
const centralAmericanCodeAlone = (run: Run, value: string, prefix: string) =>
  andeanCodeAlone(run, value, prefix) && !/^\d{3}[ .-]\d{4}[ .-]?\d{4}$/.test(run.text);

/**
 * The phones a number right after "+" may be: each country's international form only. A form with
 * a trunk prefix ("0…", Russia's "8…") is dialled only at home, never after "+".
 */
const AFTER_PLUS = [
  ...Object.values(PHONE_SHAPES).map(([international]) => international),
  // Germany's mobiles only: 49, then 15x and eight more digits, or 16x or 17x and seven or eight
  // more. Twelve or thirteen digits, never a card's sixteen.
  /^491(?:5\d{9}|[67]\d{8,9})$/,
  // Austria's, Switzerland's, Liechtenstein's, Belgium's and Luxembourg's mobiles
  // (`NEIGHBOUR_SHAPES`), the only phones of theirs Alex reads.
  ...Object.values(NEIGHBOUR_SHAPES).map(([international]) => international),
  // Portugal's mobiles and landlines (`PT_SHAPES`).
  PT_SHAPES.pt[0],
  // The phones of Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe,
  // Timor-Leste and Equatorial Guinea (`LUSOPHONE_SHAPES`).
  ...Object.values(LUSOPHONE_SHAPES).map(([international]) => international),
  // Argentina's and Chile's phones (`SOUTHERN_CONE_SHAPES`).
  ...Object.values(SOUTHERN_CONE_SHAPES).map(([international]) => international),
  // Colombia's, Peru's and Bolivia's (`ANDEAN_SHAPES`).
  ...Object.values(ANDEAN_SHAPES).map(([international]) => international),
  // Guatemala's and Costa Rica's (`CENTRAL_AMERICAN_SHAPES`).
  ...Object.values(CENTRAL_AMERICAN_SHAPES).map(([international]) => international),
  // Spain's and Mexico's (`ES_MX_SHAPES`).
  ...Object.values(ES_MX_SHAPES).map(([international]) => international),
];

/**
 * Germany's phones, apart from every other country's: they let a number off only in a phone field
 * for a job (or a person) in Germany (`COUNTRY_PHONES`), and after "+" only as a mobile
 * (`AFTER_PLUS`). +49 or the trunk 0, then a mobile (15x and eight digits, 16x or 17x and seven or
 * eight; Bundesnetzagentur's plan for 015, 016 and 017) or an area code and number
 * (six to eleven digits in all). With its 0 a mobile has eleven or twelve digits, as a Steuer-ID
 * has eleven, and a CCCD or ИИН twelve.
 */
const DE_SHAPES = {
  de: [/^49(?:15\d{9}|1[67]\d{8,9}|[2-9]\d{5,10})$/, /^0(?:15\d{9}|1[67]\d{8,9}|[2-9]\d{5,10})$/],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * Kazakhstan, Belarus and Kyrgyzstan's phones, whose lengths an ИИН, ИНН, СНИЛС or ПИН shares,
 * apart from every other country's: they let a number off only as one of those IDs, or in a phone
 * field for a job (or a person) in their own country (`COUNTRY_PHONES`). After "+" only their
 * international form counts.
 * - Kazakhstan shares +7: every number of its own starts 7 after it (mobiles 70x and 77x, Almaty
 *   727), or 8 7 at home. Eleven digits.
 * - Belarus: +375 and nine digits, its area or operator code first (mobiles 25, 29, 33, 44; towns
 *   15 to 23), twelve digits; or 8 0 and the same at home.
 * - Kyrgyzstan: +996 and nine digits (twelve), or 0 and the same at home.
 */
const CIS_SHAPES = {
  kz: [/^77\d{9}$/, /^87\d{9}$/],
  by: [/^375(?:1[5-7]|2[1-35-9]|33|44)\d{7}$/, /^80(?:1[5-7]|2[1-35-9]|33|44)\d{7}$/],
  kg: [/^996[2-9]\d{8}$/, /^0[2-9]\d{8}$/],
} satisfies Record<string, [RegExp, RegExp]>;
const CIS_INTERNATIONAL = Object.values(CIS_SHAPES).map(([international]) => international);
const CIS_HOME = Object.values(CIS_SHAPES).map(([, home]) => home);

/**
 * Each country's phones by its code, international form first: in a field for a phone whose
 * whole answer is one phone, those of the job's country and of the person's own count, whatever
 * ID number its digits look like ("+375 29…" can pass Aadhaar's check, "8 912…" CPF's).
 */
const COUNTRY_PHONES: Readonly<Record<string, readonly RegExp[]>> = Object.fromEntries(
  Object.entries({
    ...PHONE_SHAPES,
    ...CIS_SHAPES,
    ...DE_SHAPES,
    ...NEIGHBOUR_SHAPES,
    ...PT_SHAPES,
    ...LUSOPHONE_SHAPES,
    ...SOUTHERN_CONE_SHAPES,
    ...ANDEAN_SHAPES,
    ...CENTRAL_AMERICAN_SHAPES,
    ...DO_SHAPES,
    ...ES_MX_SHAPES,
  }).map(([code, shapes]) => [code.toUpperCase(), shapes]),
);

/** The phones of the ИИН, ИНН, СНИЛС and ПИН entries, in a phone field. */
const CIS_PHONES = [...ANY_PHONE, ...CIS_INTERNATIONAL, ...CIS_HOME];

/**
 * Digits with at most one space, dot or dash between two of them: "384.915.726-19",
 * "2 950315 01 2345 6", "+55 11 91234 0020" (from the 55).
 */
const DIGIT_RUN = /\d(?:[ .-]?\d)*/g;

interface Run {
  /** The run as written, its digits, and where it starts in the answer. */
  text: string;
  digits: string;
  start: number;
}

/**
 * The windows of `length` digits of every run in the answer, with the run each is in. An ID number
 * with a check digit is looked for at every start, so a year or another group before or after it
 * ("2024 4827 1905 3615", "4827 1905 3615 0000") hides nothing. One without (CCCD, Egypt's ID,
 * NIK, CNIC) only in `grouped` windows, which start and end where the run's groups do: inside a longer
 * run its structure alone matches too often ("3201 0132 0598 0001" holds "010132059800", a
 * CCCD-shaped window). So a longer number of another kind, such as a tracking number, is refused
 * when a window of it passes a check-digit ID (security first), never for a chance structure.
 */
function* windows(
  value: string,
  length: number,
  grouped: boolean,
): Generator<{ digits: string; run: Run }> {
  for (const match of value.matchAll(DIGIT_RUN)) {
    const run = { text: match[0], digits: digitsOf(match[0]), start: match.index };
    // Where each group of digits starts and ends, counted in digits.
    const starts = new Set([0]);
    const ends = new Set([run.digits.length]);
    let count = 0;
    for (const char of run.text) {
      if (/\d/.test(char)) count++;
      else {
        starts.add(count);
        ends.add(count);
      }
    }
    for (let at = 0; at + length <= run.digits.length; at++)
      if (!grouped || (starts.has(at) && ends.has(at + length)))
        yield { digits: run.digits.slice(at, at + length), run };
  }
}

/** A CPF written out: never a phone number. */
const CPF_PUNCTUATION = /\d{3}\.\d{3}\.\d{3}-\d{2}/;

/**
 * Bangladesh's tax number, "TIN" or "e-TIN", in capitals only: the Vietnamese "tin" (thông tin,
 * information; tin học, computing) is an ordinary word.
 */
const TIN = '(?<![\\p{L}\\p{N}])[eE]?-?TIN(?![\\p{L}\\p{N}])';
/**
 * "tin" in any case with a number word or mark after it ("Tin:", "tin no."), but never after
 * "thông" or "thong": "Thông tin: …" is "Information: …".
 */
const ANY_CASE_TIN =
  '(?<!th[oô]ng\\s+)(?<![\\p{L}\\p{N}])e?-?tin(?=\\s*(?:no\\.?(?![\\p{L}\\p{N}])|number|n[º°]|#|:))';
const TIN_CAPS = new RegExp(TIN, 'u');
const TIN_ANY_CASE = new RegExp(ANY_CASE_TIN, 'iu');
/** Whether a text names the tax number. */
const namesTin = (text: string) => TIN_CAPS.test(text) || TIN_ANY_CASE.test(text);
/** The tax number's name right before the number ("TIN:", "Tin no."): never a phone. */
const TIN_BEFORE = [
  new RegExp(`${TIN}(?:\\s*(?:[Nn]o\\.?|NO\\.?|[Nn]umber|নম্বর|নং))?\\s*[:：#.-]?\\s*$`, 'u'),
  new RegExp(`${ANY_CASE_TIN}(?:\\s*(?:no\\.?|number|n[º°]))?\\s*[:：#.-]?\\s*$`, 'iu'),
];

/** An ID number's name right before the number ("CPF:", "NIK", "マイナンバー"): never a phone. */
const ID_LABEL_BEFORE =
  /(?:(?<![\p{L}\p{N}])(?:cpf|rg|nik|ktp|npwp|cccd|cmnd|cnic|nicop|nic|nid|brn|e-tin|ntn|b-?form|aadhaa?r|uidai|pan|my ?number|national id(?:entification)?|tax(?:payer)? identification|tax id|id(?: card)?|căn cước|định danh|снилс|инн|snils|паспорт|иин|iin|пин|rijksregister\p{L}*|insz|niss|matricule|nif|contribuinte|utente)|マイナンバー|個人番号|الرقم القومي|رقم الهوية|شناختی کارڈ|आधार|এনআইডি|জাতীয় পরিচয়পত্র|জন্ম নিবন্ধন|টিআইএন)(?:\s*(?:no\.?|n\.?\s?[º°o]|number|nomor|số|номер|№|番号|نمبر|নম্বর|নং))?\s*[:：#.-]?\s*$/iu;

/**
 * Russia's tax number in Latin letters, "INN", only in capitals: "inn" and "Inn" are ordinary
 * words ("Holiday Inn"). ИНН counts in any case, in the names above.
 */
const INN = '(?<![\\p{L}\\p{N}])INN(?![\\p{L}\\p{N}])';
const INN_WORD = new RegExp(INN, 'u');
const INN_BEFORE = new RegExp(
  `${INN}(?:\\s*(?:[Nn]o\\.?|NO\\.?|[Nn]umber))?\\s*[:：#.-]?\\s*$`,
  'u',
);

/** Whether a question asks for a phone, in any language ("Телефон", "Phone", "WhatsApp"). */
const asksPhone = (question: string) =>
  FORM_LANGUAGE_CODES.some((language) => fieldKey(question, language) === 'phone');

/**
 * Whether the whole answer to a phone question is one phone of the job's or the person's own
 * country (`COUNTRY_PHONES`): after "+" in its international form, else in its home form or bare
 * international digits. Brackets and spaces may group it ("8 (029) 123-45-67").
 */
function ownCountryPhone(
  run: Run,
  value: string,
  question: string,
  countries: readonly (string | null | undefined)[],
): boolean {
  const text = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(text) || digitsOf(text) !== run.digits) return false;
  const shapes = countries.flatMap((code) =>
    code && Object.hasOwn(COUNTRY_PHONES, code) ? [COUNTRY_PHONES[code]!] : [],
  );
  if (shapes.length === 0 || !asksPhone(question)) return false;
  const plus = text.startsWith('+');
  return shapes.some(
    (country) =>
      (plus ? country.slice(0, 1) : country).some((shape) => shape.test(run.digits)) &&
      // Germany's area codes and numbers are so many lengths that another country's whole ID
      // number can look like one ("050312 500008", an ИИН; "079203 012345", a CCCD): those stay
      // IDs. A German mobile (015x, 016x, 017x) is the phone the field asks for, though every
      // one of twelve digits is also shaped like a CCCD (province 015 to 017). Never when the
      // question names an ID too ("Telefon oder Ausweisnummer").
      !(
        country === COUNTRY_PHONES.DE &&
        (namesAnId(question) || (!DE_MOBILE.test(run.digits) && wholeIdOfAnotherPack(run, value)))
      ) &&
      // Austria's, Switzerland's, Liechtenstein's, Belgium's and Luxembourg's mobiles as
      // Germany's: the phone the field asks for, though some are shaped like a CCCD or a Belgian
      // national number, but never when the question names an ID too.
      !(NEIGHBOUR_PHONES.has(country) && namesAnId(question)) &&
      // Portugal's as Germany's: a mobile, or a landline written like a phone, is the phone the
      // field asks for (`ptNotPhone`). Never when the question names an ID too ("Telefone ou
      // NIF").
      !(country === COUNTRY_PHONES.PT && (namesAnId(question) || ptNotPhone(run, value))) &&
      // Those of Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe,
      // Timor-Leste and Equatorial Guinea as Portugal's: never their country code without "+"
      // or "00" (`countryCodeNotPhone`), nor when the question names an ID too.
      !(
        LUSOPHONE_CODES.has(country) &&
        (namesAnId(question) || countryCodeNotPhone(run, value, LUSOPHONE_CODES.get(country)!))
      ) &&
      // Argentina's and Chile's in the same way ("Teléfono o RUT"; a Santiago landline run
      // together that passes the NIF check).
      !(
        SOUTHERN_CONE_CODES.has(country) &&
        (namesAnId(question) || countryCodeNotPhone(run, value, SOUTHERN_CONE_CODES.get(country)!))
      ) &&
      // Colombia's, Peru's and Bolivia's: never the country code without "+" or "00", nor when the question
      // names an ID too ("Celular o cédula").
      !(
        ANDEAN_CODES.has(country) &&
        (namesAnId(question) || andeanCodeAlone(run, value, ANDEAN_CODES.get(country)!))
      ) &&
      // Guatemala's and Costa Rica's in the same way ("Teléfono o DPI").
      !(
        CENTRAL_AMERICAN_CODES.has(country) &&
        (namesAnId(question) ||
          centralAmericanCodeAlone(run, value, CENTRAL_AMERICAN_CODES.get(country)!))
      ) &&
      // The Dominican Republic's never when the question names an ID too ("Teléfono o cédula").
      !(country === COUNTRY_PHONES.DO && namesAnId(question)) &&
      // Spain's and Mexico's (`esMxNotPhone`), never when the question names an ID too ("Teléfono
      // o DNI").
      !(
        (country === COUNTRY_PHONES.ES || country === COUNTRY_PHONES.MX) &&
        (namesAnId(question) || esMxNotPhone(run, value))
      ),
  );
}

/** The phone shapes of `NEIGHBOUR_SHAPES` (Austria to Luxembourg), in `COUNTRY_PHONES`. */
const NEIGHBOUR_PHONES: ReadonlySet<readonly RegExp[]> = new Set(
  Object.keys(NEIGHBOUR_SHAPES).map((code) => COUNTRY_PHONES[code.toUpperCase()]!),
);

/**
 * Whether a text names an ID number of any pack ("ИИН", "CCCD", "Ausweis", "Steuer-ID",
 * "Rijksregisternummer", "NISS", "Matricule").
 */
const GERMAN_ID_WORD =
  /(?<![\p{L}\p{N}])(?:steuer\p{L}*|\p{L}*identifikationsnummer|\p{L}*versicherungsnummer|sv-nr|idnr|ahv\p{L}*|avs|peid|\p{L}*versichertennummer|rijksregister\p{L}*|insz(?:-nummer)?|niss|matricule|registre national|nationalregister\p{L}*|identiteitskaart\p{L}*|kaartnummer|paspoort\p{L}*)(?![\p{L}\p{N}])/iu;
/** Portugal's ID numbers by name ("NIF", "Contribuinte", "NISS", "Utente", "Cartão de Cidadão"). */
const PORTUGUESE_ID_WORD =
  /(?<![\p{L}\p{N}])(?:nif|niss|contribuinte|utente|identifica[çc][ãa]o fiscal|seguran[çc]a social)(?![\p{L}\p{N}])/iu;
/**
 * Mozambique's tax number (NUIT) and a foreigner's residence document (DIRE), in capitals only:
 * "nuit" is the French night and "dire" an English word.
 */
const MZ_ID_CAPS = /(?<![\p{L}\p{N}])(?:NUIT|DIRE)(?![\p{L}\p{N}])/u;
/**
 * Their names right before the number ("NUIT:", "DIRE n.º"): never a phone. "n.º" reaches here
 * as "n.o" (NFKC, `plainValue`).
 */
const MZ_ID_BEFORE =
  /(?<![\p{L}\p{N}])(?:NUIT|DIRE)(?:\s*(?:[Nn]\.?\s?[º°o]|[Nn]o\.?|[Nn]úmero|[Nn]umber))?\s*[:：#.-]?\s*$/u;
/**
 * Equatorial Guinea's DIP in capitals ("dip" is an ordinary word), and Timor-Leste's voter card
 * ("eleitor", "cartão eleitoral").
 */
const GQ_TL_ID_WORD = (text: string) =>
  /(?<![\p{L}\p{N}])DIP(?![\p{L}\p{N}])/u.test(text) ||
  /(?<![\p{L}\p{N}])(?:eleitor|cart[ãa]o eleitoral|documento de identidad personal)(?![\p{L}\p{N}])/iu.test(
    text,
  );
/** Argentina's, Chile's and Uruguay's ID numbers by name; "RUN" and "CI" in capitals only: words. */
const SOUTHERN_CONE_ID_WORD = (text: string) =>
  /(?<![\p{L}\p{N}])(?:dni|cui[lt]|cbu|cvu|rut|c\.\s?i|credencial c[íi]vica)(?![\p{L}\p{N}])/iu.test(
    text,
  ) || /(?<![\p{L}\p{N}])(?:RUN|CI)(?![\p{L}\p{N}])/u.test(text);
/** Those of Colombia, Peru, Ecuador, Bolivia and the Dominican Republic ("Cédula", "NIT", "DNI", "C.I."). */
const ANDEAN_ID_WORD =
  /(?<![\p{L}\p{N}])(?:c[ée]dula|nuip|nit|rut|dni|ruc|cuspp|pasaporte|tarjeta de identidad|documento de (?:identidad|identificaci[óo]n)|carn[ée]t? de (?:identidad|extranjer[íi]a)|c\.\s?i\.|rnc)(?![\p{L}\p{N}])/iu;
/** Guatemala's and Costa Rica's by name ("DPI", "DIMEX"), beside those the others share. */
const CENTRAL_AMERICAN_ID_WORD =
  /(?<![\p{L}\p{N}])(?:dpi|dimex|igss|irtra|asegurad[oa]|documento personal de identificaci[óo]n|c[óo]digo [úu]nico de identificaci[óo]n)(?![\p{L}\p{N}])/iu;
/** "CUI" and "NITE" in capitals only: "cui" is an Italian word and "nite" an English one. */
const CENTRAL_AMERICAN_ID_CAPS = /(?<![\p{L}\p{N}])(?:CUI|NITE)(?![\p{L}\p{N}])/u;
/** Spain's and Mexico's ID numbers by name. */
const ES_MX_ID_WORD =
  /(?<![\p{L}\p{N}])(?:dni|nuss|nss|curp|clabe|clave de elector|documento nacional de identidad|segur(?:idad|o) social|pasaporte|cartilla)(?![\p{L}\p{N}])/iu;
/** "NIE", "NAF", "RFC" and "INE" in capitals only: "nie" is German, "ine" part of other text. */
const ES_MX_ID_CAPS = /(?<![\p{L}\p{N}])(?:NIE|NAF|RFC|INE)(?![\p{L}\p{N}])/u;
const namesAnId = (text: string) =>
  SOUTHERN_CONE_ID_WORD(text) ||
  ANDEAN_ID_WORD.test(text) ||
  CENTRAL_AMERICAN_ID_WORD.test(text) ||
  CENTRAL_AMERICAN_ID_CAPS.test(text) ||
  ES_MX_ID_WORD.test(text) ||
  ES_MX_ID_CAPS.test(text) ||
  MZ_ID_CAPS.test(text) ||
  GQ_TL_ID_WORD(text) ||
  PT_DOCUMENT_CAPS.test(text) ||
  ID_WORD.test(text) ||
  DOCUMENT_LABEL.test(text) ||
  GERMAN_ID_WORD.test(text) ||
  PORTUGUESE_ID_WORD.test(text);

/** A German mobile, with its trunk 0 or after 49. */
const DE_MOBILE = /^(?:49|0)1(?:5\d{9}|[67]\d{8,9})$/;

/**
 * A German area code apart from the number, as Germans write it: 030, 040, 069 or 089 (the only
 * two-digit codes), or 0 and three or four digits ("0221 12345678", "06221 1234567").
 */
const GERMAN_AREA_APART = /^(?:030|040|069|089|0[2-9]\d{2,3})[ /-]\d/;

/**
 * Whether a run is, whole, an ID number of a pack other than Germany's, written as that ID may be
 * (Bangladesh's ten to thirteen digits only next to their names). A number written with a German
 * area code apart, the way no other pack's ID is grouped, is the phone: twelve digits are often
 * shaped like a CCCD (provinces 001 to 096), and one in eleven passes an ИИН's check
 * ("06221 1234567").
 */
const wholeIdOfAnotherPack = (run: Run, value: string) =>
  !GERMAN_AREA_APART.test(run.text) &&
  ID_NUMBERS.some(
    ({ length, check, written }) =>
      check !== steuerId &&
      check !== nif &&
      length === run.digits.length &&
      check(run.digits) &&
      (written?.(run.digits, run, value) ?? true),
  );

/**
 * Whether a window that passes an ID number's check is a phone number instead, judged on its whole
 * run, so a window inside a phone ("+55 11 91234 0020") is let off with it. Never a run in CPF
 * punctuation or right after an ID number's name. Otherwise one of the person's own phones, any
 * country's phone in its international form right after "+" (`AFTER_PLUS`, and the ID entry's own
 * `plus` shapes), or, in a field for a phone, a phone of the ID's own country that is the whole
 * answer. A longer run of another kind (a tracking or order number) is no
 * phone, so an ID number in it counts: security first.
 */
function phoneNotId(
  run: Run,
  value: string,
  question: string,
  phones: readonly string[],
  shapes: readonly RegExp[],
  plus: readonly RegExp[] = [],
  countries: readonly (string | null | undefined)[] = [],
): boolean {
  if (CPF_PUNCTUATION.test(run.text)) return false;
  const before = value.slice(0, run.start);
  if (
    ID_LABEL_BEFORE.test(before) ||
    MZ_ID_BEFORE.test(before) ||
    INN_BEFORE.test(before) ||
    TIN_BEFORE.some((tin) => tin.test(before))
  )
    return false;
  const { digits } = run;
  // The same number with or without its country code and trunk 0: "+62 821…" and "0821…".
  const national = digits.replace(/^0/, '');
  if (
    phones.some((phone) => {
      const own = digitsOf(phone);
      return own === digits || (own.endsWith(national) && own.length - national.length <= 3);
    })
  )
    return true;
  if (ownCountryPhone(run, value, question, countries)) return true;
  if (value[run.start - 1] === '+')
    return [...AFTER_PLUS, ...plus].some((shape) => shape.test(digits));
  if (value.trim() !== run.text || !shapes.some((shape) => shape.test(digits))) return false;
  return asksPhone(question);
}

// ── ID numbers of the country packs, by their shape ────────────────────────

/**
 * Brazil's CPF: eleven digits, written in any way, whose last two are mod-11 check digits
 * (weights 10 to 2, then 11 to 2; a remainder under 2 gives 0). Never all one digit. Receita
 * Federal publishes no page on the algorithm itself; it is the one described in
 * https://homepages.dcc.ufmg.br/~rodolfo/aedsi-1-12/Digitos%20verificadores%20de%20CPF.pdf and
 * used by every validator, such as https://wiki.postgresql.org/wiki/CPF.
 */
function cpf(digits: string): boolean {
  if (/^(\d)\1+$/.test(digits)) return false;
  const check = (length: number) => {
    let sum = 0;
    for (let at = 0; at < length; at++) sum += Number(digits[at]) * (length + 1 - at);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  return check(9) === Number(digits[9]) && check(10) === Number(digits[10]);
}

/**
 * Japan's My Number (個人番号): the twelfth digit checks the other eleven. Counted from the right,
 * digit n weighs n + 1 for n 1 to 6 and n − 5 for n 7 to 11; a remainder of the sum by 11 under 2
 * gives 0, any other 11 minus it. 平成二十六年総務省令第八十五号 第五条:
 * https://laws.e-gov.go.jp/law/426M60000008085
 */
function myNumber(digits: string): boolean {
  let sum = 0;
  for (let n = 1; n <= 11; n++) sum += Number(digits[11 - n]) * (n <= 6 ? n + 1 : n - 5);
  const rest = sum % 11;
  return Number(digits[11]) === (rest <= 1 ? 0 : 11 - rest);
}

/** Whether day, month and year make a date that was. */
function realDate(year: number, month: number, day: number): boolean {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getTime() <= Date.now()
  );
}

/**
 * Vietnam's province codes, the first three digits of a personal ID number (CCCD), from Appendix
 * 1 of Circular 07/2016/TT-BCA (Article 7), kept by Circular 59/2021/TT-BCA:
 * https://luatvietnam.vn/tin-phap-luat/y-nghia-12-chu-so-tren-the-can-cuoc-cong-dan-230-17670-article.html
 * The 2025 merger into 34 provinces changes no number already given, and each new province kept
 * one of these codes.
 */
const VN_PROVINCES = new Set(
  [
    1, 2, 4, 6, 8, 10, 11, 12, 14, 15, 17, 19, 20, 22, 24, 25, 26, 27, 30, 31, 33, 34, 35, 36, 37,
    38, 40, 42, 44, 45, 46, 48, 49, 51, 52, 54, 56, 58, 60, 62, 64, 66, 67, 68, 70, 72, 74, 75, 77,
    79, 80, 82, 83, 84, 86, 87, 89, 91, 92, 93, 94, 95, 96,
  ].map((code) => String(code).padStart(3, '0')),
);

/**
 * Vietnam's CCCD has no check digit, so its structure decides: a province code, then the century
 * and sex (0 or 1 for 1900–1999, 2 or 3 for 2000–2099; higher digits are for centuries to come),
 * then the year's last two digits, which can't be later than this year. Same sources.
 */
function cccd(digits: string): boolean {
  if (!VN_PROVINCES.has(digits.slice(0, 3))) return false;
  const century = Number(digits[3]);
  if (century > 3) return false;
  const year = (century < 2 ? 1900 : 2000) + Number(digits.slice(4, 6));
  return year <= new Date().getUTCFullYear();
}

/**
 * Egypt's governorate codes (digits 8 and 9; 88 for born abroad). The Civil Status Organization
 * publishes no specification; the structure and codes are those in
 * https://en.wikipedia.org/wiki/Egyptian_National_Identity_Card and validators such as
 * https://django-localflavor.readthedocs.io/en/stable/_modules/localflavor/eg/forms/
 */
const EG_GOVERNORATES = new Set([
  '01',
  '02',
  '03',
  '04',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '21',
  '22',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
  '29',
  '31',
  '32',
  '33',
  '34',
  '35',
  '88',
]);

/**
 * Egypt's national ID (الرقم القومي): the century, a real birth date YYMMDD, the governorate,
 * then a serial and a check digit whose algorithm isn't public. Same sources.
 */
function egyptId(digits: string): boolean {
  if (digits[0] !== '2' && digits[0] !== '3') return false;
  const year = (digits[0] === '2' ? 1900 : 2000) + Number(digits.slice(1, 3));
  const month = Number(digits.slice(3, 5));
  const day = Number(digits.slice(5, 7));
  return realDate(year, month, day) && EG_GOVERNORATES.has(digits.slice(7, 9));
}

/**
 * Indonesia's province codes, the first two digits of an NIK: Permendagri 72/2019 on area codes,
 * with the Papua provinces of 2022 (93 to 96, Kepmendagri 100.1.1-6117/2022).
 */
const ID_PROVINCES = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 31, 32, 33, 34, 35, 36, 51, 52, 53, 61, 62, 63, 64, 65,
  71, 72, 73, 74, 75, 76, 81, 82, 91, 92, 93, 94, 95, 96,
]);

/**
 * Indonesia's NIK: six digits of area (province first), the birth date DDMMYY with 40 added to a
 * woman's day, then a four-digit serial. Dukcapil, as quoted in
 * https://news.detik.com/berita/d-8191210/mengenal-struktur-nik-ktp-dan-arti-di-balik-16-digit-kodenya
 */
function nik(digits: string): boolean {
  if (!ID_PROVINCES.has(Number(digits.slice(0, 2)))) return false;
  let day = Number(digits.slice(6, 8));
  if (day > 40) day -= 40;
  const month = Number(digits.slice(8, 10));
  const year = Number(digits.slice(10, 12));
  return realDate(1900 + year, month, day) || realDate(2000 + year, month, day);
}

/**
 * Pakistan's CNIC (and the NICOP and B-Form, which share its number): thirteen digits, written
 * xxxxx-xxxxxxx-x, with no check digit, so its structure decides. The first digit is the
 * province: 1 to 7 (Khyber Pakhtunkhwa, FATA, Punjab, Sindh, Balochistan, Islamabad,
 * Gilgit-Baltistan; Geo News, The Express Tribune and python-stdnum's validator, see `pk.ts`),
 * and 8 for Azad Kashmir (search results only; kept, security first). The last digit is odd for
 * men and even for women, so any digit counts.
 */
function cnic(digits: string): boolean {
  return /^[1-8]/.test(digits);
}

/**
 * A CNIC written in its own groups, 5-7-1, with any spaces or punctuation between them
 * ("35202-1234567-1", "35202.1234567.1", "35202 / 1234567 / 1"). Never after "+".
 */
const CNIC_GROUPS = /(?<![\d+])(\d{5})[\s\p{P}]{1,3}(\d{7})[\s\p{P}]{1,3}(\d)(?!\d)/gu;

/** The name of a CNIC or of the cards that share its number, anywhere on the same line. */
const CNIC_LABEL =
  /(?<![\p{L}\p{N}])(?:cnic|nicop|nic|b-?form|ntn|(?:national )?identity card|id card)(?![\p{L}\p{N}])|شناختی کارڈ|نائیکوپ/iu;

/**
 * A word that names another kind of number: order, reference and invoice numbers, tracking and
 * transaction numbers, timestamps, barcodes (EAN, GTIN, ISBN), SKUs and serial numbers. In Urdu,
 * آرڈر (order) and انوائس (invoice), loanwords Urdu forms write as in English.
 */
const OTHER_NUMBER_WORD =
  /(?:(?<![\p{L}\p{N}])(?:order|ref|reference|invoice|tracking|transaction|txn|timestamp|ean|barcode|gtin|isbn|sku|serial)(?![\p{L}\p{N}])|آرڈر|انوائس)/giu;
/** Such a word with at most two more words between it and the number ("Order no. "). */
const OTHER_NUMBER_BEFORE = new RegExp(
  `${OTHER_NUMBER_WORD.source}(?:[\\s\\p{P}]+[\\p{L}\\p{N}]+){0,2}[\\s\\p{P}]*$`,
  'iu',
);
/**
 * A word for an ID number, of any country: the names `ID_LABEL_BEFORE` knows, and "ID",
 * "identity", "identification", شناخت and পরিচয়পত্র on their own.
 */
const ID_WORD =
  /(?<![\p{L}\p{N}])(?:nif|niss|utente|cpf|rg|nik|ktp|npwp|cccd|cmnd|cnic|nicop|nic|nid|brn|e-tin|ntn|b-?form|aadhaa?r|uidai|pan|my ?number|id|identity|identification|căn cước|định danh|снилс|инн|snils|паспорт|passport|иин|iin|пин)(?![\p{L}\p{N}])|マイナンバー|個人番号|الرقم القومي|رقم الهوية|شناخت|आधार|এনআইডি|পরিচয়পত্র|জন্ম নিবন্ধন|টিআইএন/iu;

/**
 * Whether the text right before a number names another kind of number, and that word is the
 * nearest label before it: an ID word after it ("Reference: my ID ", "Txn ID ") wins.
 */
function namesOtherNumber(before: string): boolean {
  if (!OTHER_NUMBER_BEFORE.test(before)) return false;
  const last = [...before.matchAll(OTHER_NUMBER_WORD)].at(-1);
  if (!last) return false;
  const after = before.slice(last.index + last[0].length);
  return !ID_WORD.test(after) && !INN_WORD.test(after) && !namesTin(after);
}

/** Whether a CNIC written in its own groups is anywhere in the answer. */
function holdsCnicGroups(value: string): boolean {
  return [...value.matchAll(CNIC_GROUPS)].some(([, a, b, c]) => cnic(`${a}${b}${c}`));
}

/**
 * Whether a lone 13-digit run is a CNIC: by default it is (security first). It is let off only
 * when it is clearly something else: right after "+" (a CNIC is never written with one), part of a
 * longer run of digits, or right after a word that names another kind of number ("Order no.",
 * "Timestamp", "EAN") with no ID word between them, unless a CNIC's name is on the same line.
 */
const loneCnic = loneId(13, (line) => CNIC_LABEL.test(line), true);

/**
 * The line of the answer a run of digits is on, and the few words before it on that line. A run
 * that starts its line is named by the line before too, whose end is often its label ("NID:"
 * above the number); only its own line's words count as a word for another number, so a run
 * under "Order no." is read as before.
 */
function lineOf(run: Run, value: string): { line: string; before: string } {
  const lineStart = value.lastIndexOf('\n', run.start - 1) + 1;
  const startsLine = lineStart > 0 && value.slice(lineStart, run.start).trim() === '';
  const namedFrom = startsLine ? value.lastIndexOf('\n', lineStart - 2) + 1 : lineStart;
  const lineEnd = value.indexOf('\n', run.start);
  return {
    line: value.slice(namedFrom, lineEnd === -1 ? undefined : lineEnd),
    // The last 60 characters are plenty, and keep a long line cheap.
    before: value.slice(Math.max(lineStart, run.start - 60), run.start),
  };
}

/**
 * Bangladesh's NID (10 digits on the smart card, 13 or 17 on older cards), the 17-digit birth
 * registration number, and the e-TIN (12 digits, 10 for the old TIN): Election Commission, the
 * Registrar General and NBR, as quoted in `bd.ts`. None has a check digit that is public.
 */
const BD_LABEL =
  /(?<![\p{L}\p{N}])(?:nid|brn|e-tin|national id(?:entity|entification)?(?: card)?|tax(?:payer)? identification|tax id|smart card|birth registration|birth certificate)(?![\p{L}\p{N}])|এনআইডি|জাতীয় পরিচয়|জন্ম নিবন্ধন|জন্ম সনদ|টিআইএন|স্মার্ট কার্ড/iu;

/**
 * The 17-digit NID or birth registration number starts with the year of birth: 1900 to this
 * year.
 */
function birthYearFirst(digits: string): boolean {
  const year = Number(digits.slice(0, 4));
  return year >= 1900 && year <= new Date().getUTCFullYear();
}

/**
 * Whether a lone run of exactly `length` digits counts as an ID number, as `loneCnic` reads a
 * CNIC: never right after "+" or inside a longer run. When `bare`, it counts when its line is
 * `named` (holds the number's name), and otherwise unless a word for another number is the
 * nearest label before it. When not `bare`, it counts only on a `named` line, and not when a word
 * for another number is nearer.
 */
function loneId(
  length: number,
  named: (line: string) => boolean,
  bare: boolean,
): (digits: string, run: Run, value: string) => boolean {
  return (_digits, run, value) => {
    if (value[run.start - 1] === '+') return false;
    if (run.digits.length !== length) return false;
    const { line, before } = lineOf(run, value);
    const known = named(line);
    if (bare && known) return true;
    if (!bare && !known) return false;
    return !namesOtherNumber(before);
  };
}

/** Whether a line names one of Bangladesh's numbers. */
const namesBdNumber = (line: string) => BD_LABEL.test(line) || namesTin(line);
/**
 * Bangladesh's 10-, 12- and 13-digit numbers: refused only with their name on the line (bare
 * ones are too common), unless a word for another number is nearer. A bare 13-digit one starting
 * 1 to 8 is already refused as a CNIC.
 */
const labelledBd = (length: number) => loneId(length, namesBdNumber, false);

/**
 * Russia's СНИЛС (страховой номер индивидуального лицевого счёта): nine digits, then a two-digit
 * check number. The first nine are weighed 9 to 1 from the left; the sum modulo 101 is the check
 * number, 100 written 00. Numbers up to 001-001-998 have none, so they are never read as one.
 * The Social Fund publishes no page on the algorithm; it is the one quoted by the PFR's 2011
 * information message as cited by Wikipedia (sources in `ru.ts`).
 */
function snils(digits: string): boolean {
  if (Number(digits.slice(0, 9)) <= 1001998) return false;
  let sum = 0;
  for (let at = 0; at < 9; at++) sum += Number(digits[at]) * (9 - at);
  const rest = sum % 101;
  return (rest === 100 ? 0 : rest) === Number(digits.slice(9));
}

/**
 * A run written as a phone is ("8 912 345 67 89", "8-912-345-67-89"): its first group a lone
 * digit. A СНИЛС is written in groups of three ("112-233-445 95"), or whole.
 */
const phoneGrouped = (_digits: string, run: Run) => !/^\d[ .-]\d/.test(run.text);

/**
 * Russia's personal ИНН (идентификационный номер налогоплательщика), twelve digits: the eleventh
 * checks the first ten (weights 7 2 4 10 3 5 9 4 6 8), the twelfth the first eleven (3 7 2 4 10 3 5
 * 9 4 6 8), each the weighted sum modulo 11, then modulo 10. The FNS order defining the number
 * says the check number follows its own algorithm without printing it; the weights are those every
 * validator uses (sources in `ru.ts`). Never all one digit.
 */
function inn(digits: string): boolean {
  if (/^(\d)\1+$/.test(digits)) return false;
  const check = (weights: readonly number[]) =>
    (weights.reduce((sum, weight, at) => sum + weight * Number(digits[at]), 0) % 11) % 10;
  return (
    check([7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) === Number(digits[10]) &&
    check([3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) === Number(digits[11])
  );
}

/**
 * Germany's tax ID (Steuer-ID, steuerliche Identifikationsnummer), eleven digits: the first never
 * 0; among the first ten one digit appears twice or (since 2016) three times, never all three side
 * by side, and every other digit at most once; the eleventh checks the first ten by ISO/IEC 7064
 * MOD 11,10. Wikipedia "Steuerliche Identifikationsnummer", citing AO § 139b and StIdV § 4, and
 * python-stdnum's validator (sources in `de.ts`).
 */
function steuerId(digits: string): boolean {
  if (digits[0] === '0') return false;
  const ten = digits.slice(0, 10);
  const counts = new Map<string, number>();
  for (const digit of ten) counts.set(digit, (counts.get(digit) ?? 0) + 1);
  const repeated = [...counts.entries()].filter(([, count]) => count > 1);
  if (repeated.length !== 1) return false;
  const [digit, count] = repeated[0]!;
  if (count > 3 || (count === 3 && ten.includes(digit.repeat(3)))) return false;
  let product = 10;
  for (const one of ten) {
    let sum = (Number(one) + product) % 10;
    if (sum === 0) sum = 10;
    product = (sum * 2) % 11;
  }
  const check = 11 - product;
  return (check === 10 ? 0 : check) === Number(digits[10]);
}

/**
 * Germany's social insurance number (Versicherungsnummer, the pension insurance number): the area
 * number (two digits), the birth date DDMMYY, the first letter of the birth name, a two-digit
 * serial and a check digit, written whole or with a space, dot, slash or dash between the parts
 * and inside the date ("65 120585 M 52 3", "65-120585-M-52-3", "65 12 05 85 M 523"). A day
 * past 31 is an offset given when a day's serials run out, so only the month is read. The check digit: the letter
 * as its place in the alphabet (two digits), the twelve digits weighed 2 1 2 5 7 1 2 1 2 1 2 1, the
 * digit sums of the products added, modulo 10 (§ 2 VKVV; sources in `de.ts`). Its letter makes it
 * unlike any phone.
 */
const SV_NUMBER =
  /(?<![\p{L}\p{N}])(\d{2})[ ./-]?(\d{2})[ ./-]?(\d{2})[ ./-]?(\d{2})[ ./-]?([A-Za-z])[ ./-]?(\d{2})[ ./-]?(\d)(?![\p{L}\p{N}])/gu;
const SV_WEIGHTS = [2, 1, 2, 5, 7, 1, 2, 1, 2, 1, 2, 1];

/** Whether a German social insurance number, with a right check digit, is in a text. */
function holdsSvNumber(value: string): boolean {
  return [...value.matchAll(SV_NUMBER)].some(
    ([, area, day, month, year, letter, serial, check]) => {
      if (Number(day) === 0 || Number(month) < 1 || Number(month) > 12) return false;
      const place = String(letter!.toUpperCase().charCodeAt(0) - 64).padStart(2, '0');
      const digits = `${area}${day}${month}${year}${place}${serial}`;
      const sum = [...digits].reduce((total, one, at) => {
        const product = Number(one) * SV_WEIGHTS[at]!;
        return total + Math.floor(product / 10) + (product % 10);
      }, 0);
      return sum % 10 === Number(check);
    },
  );
}

/**
 * Austria's social insurance number (Sozialversicherungsnummer, VSNR): a three-digit serial from
 * 100, a check digit and the birth date DDMMYY. The check digit is the sum of the serial's digits
 * weighed 3 7 9 and the date's 5 8 4 2 1 6, modulo 11; a serial giving 10 is never issued
 * (de.wikipedia "Sozialversicherungsnummer", sources in `at.ts`).
 */
function atSvNumber(digits: string): boolean {
  if (digits[0] === '0') return false;
  const weights = [3, 7, 9, 0, 5, 8, 4, 2, 1, 6];
  const sum = [...digits].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0);
  return sum % 11 === Number(digits[3]);
}

/** The name of Austria's social insurance number on the line. */
const AT_SV_LABEL =
  /(?<![\p{L}\p{N}])(?:sozialversicherungs\p{L}*|versicherungsnummer|sv-?n(?:umme)?r\.?|sv-?nummer|svnr|vsnr)(?![\p{L}\p{N}])/iu;

/**
 * Whether a run of ten digits is written as an Austrian SV-Nummer is: whole, or the serial and
 * check digit apart from the date ("1237 010180", "1237 01 01 80"), never right after "+" or inside
 * a longer run. Bare, it counts only when its date is one of the calendar's; a day past 31 or a
 * month past 12, given when a day's numbers run out, only next to the number's name. Ten digits
 * grouped as a phone is ("512 555 0177", "079 123 45 67") never count.
 */
function atSvWritten(_digits: string, run: Run, value: string): boolean {
  if (value[run.start - 1] === '+' || run.digits.length !== 10) return false;
  if (!/^\d{10}$|^\d{4}[ ./-]\d{6}$|^\d{4}[ ./-]\d{2}[ ./-]?\d{2}[ ./-]?\d{2}$/.test(run.text))
    return false;
  const day = Number(run.digits.slice(4, 6));
  const month = Number(run.digits.slice(6, 8));
  if (day >= 1 && day <= 31 && month >= 1 && month <= 12) return true;
  return AT_SV_LABEL.test(lineOf(run, value).line);
}

/**
 * The Swiss AHV number (AVS, AHVN13): 756, then nine random digits and a check digit by EAN-13
 * (weights 1 and 3 from the left), whole or in its groups ("756.1234.5678.97"). Sources in
 * `ch.ts`. Its 756 and check digit make it unlike any phone.
 */
const AHV_NUMBER = /(?<![\p{L}\p{N}])756[ .-]?(\d{4})[ .-]?(\d{4})[ .-]?(\d{2})(?![\p{L}\p{N}])/gu;

/** Whether a Swiss AHV number, with a right check digit, is in a text. */
function holdsAhv(value: string): boolean {
  return [...value.matchAll(AHV_NUMBER)].some(([, a, b, c]) => {
    const digits = `756${a}${b}${c}`;
    const sum = [...digits.slice(0, 12)].reduce(
      (total, digit, at) => total + Number(digit) * (at % 2 ? 3 : 1),
      0,
    );
    return (10 - (sum % 10)) % 10 === Number(digits[12]);
  });
}

/**
 * The name of an AHV number or Liechtenstein's PEID on the line ("AHV-Nr.", "Numéro AVS",
 * "Versicherten-Nummer", "PEID").
 */
const AHV_LABEL = /(?<![\p{L}\p{N}])(?:ahv|avs|ahvn13|peid|versicherten-?nummer)(?![\p{L}\p{N}])/iu;

/**
 * Whether a line names an AHV number or a PEID and holds a run of five to thirteen digits:
 * Liechtenstein's insured person's number (the PEID, at most twelve digits) has no published
 * check, so only a named one counts (sources in `li.ts`).
 */
function holdsNamedAhv(value: string): boolean {
  return value.split('\n').some(
    (line) =>
      AHV_LABEL.test(line) &&
      [...line.matchAll(DIGIT_RUN)].some(({ 0: run, index }) => {
        const length = digitsOf(run).length;
        return line[index - 1] !== '+' && length >= 5 && length <= 13;
      }),
  );
}

/**
 * The name of a Russian passport's series and number on the line ("Паспорт", "Серия и номер",
 * "Passport"). The number, four digits of series and six of number ("45 08 123456"), has no
 * check digit, and ten bare digits are a Russian phone without its 8, so only a named one counts.
 */
const RU_PASSPORT_LABEL = /(?<![\p{L}\p{N}])(?:паспорт\p{L}*|серия|passport)(?![\p{L}\p{N}])/iu;

/**
 * Kazakhstan's ИИН (индивидуальный идентификационный номер), twelve digits: the birth date YYMMDD
 * (not bound to it since 2013), the century and sex (0 to 6), four digits of serial and a check
 * digit. The first eleven are weighed 1 to 11 and the sum taken modulo 11; a 10 is weighed again 3
 * to 11, 1, 2; a second 10 means the number is never given. The fifth digit, 0 to 3, tells an ИИН
 * from a company's БИН (4 to 6). ru.wikipedia "Индивидуальный идентификационный номер", citing the
 * Law of 12 January 2007 and Government Decree No. 406 of 2007 (sources in `kz.ts`); the decree's
 * own text wasn't read.
 */
function iin(digits: string): boolean {
  if (/^(\d)\1+$/.test(digits) || !/^[0-3]$/.test(digits[4]!) || !/^[0-6]$/.test(digits[6]!))
    return false;
  const sum = (weights: readonly number[]) =>
    weights.reduce((total, weight, at) => total + weight * Number(digits[at]), 0) % 11;
  let check = sum([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  if (check === 10) check = sum([3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2]);
  return check !== 10 && check === Number(digits[11]);
}

/**
 * Kyrgyzstan's ПИН (персональный идентификационный номер), fourteen digits ПЧЧММГГГГРНННК: sex (1
 * a woman, 2 a man; 3 and 4 for foreigners, 4 alone since Decree No. 598 of 2025), the birth date
 * DDMMYYYY, the registration mark (0, 1 or 5), three digits of serial and a check digit whose
 * algorithm isn't public, so the structure decides. The Ministry of Digital Development as quoted
 * by Kaktus.media (sources in `kg.ts`).
 */
function kgPin(digits: string): boolean {
  if (!/^[1-4]$/.test(digits[0]!) || !/^[015]$/.test(digits[9]!)) return false;
  const year = Number(digits.slice(5, 9));
  return year >= 1900 && realDate(year, Number(digits.slice(3, 5)), Number(digits.slice(1, 3)));
}

/**
 * Belarus's identification number (идентификационный, личный номер), fourteen characters: seven
 * digits, a letter (the region before 2012), three digits, two letters (PB for a citizen, BA, BI)
 * and a check digit, such as 3010190A001PB1. Numbers given since 2012 no longer hold the birth
 * date, and no algorithm for the check digit is public, so the shape decides; its letters make it
 * unlike any phone or ordinary number. Written in Latin letters, or in the Cyrillic ones that look
 * the same, in any case. Myfin.by (sources in `by.ts`) describes the layout before 2012 only and
 * says the new formula isn't described: that numbers given since keep the same seven digits,
 * letter, three digits, two letters and digit is an assumption (unverified).
 */
const BY_ID = /(?<![\p{L}\p{N}])\d{7}[A-ZАВЕКМНОРСТХ]\d{3}[A-ZАВЕКМНОРСТХ]{2}\d(?![\p{L}\p{N}])/iu;

/**
 * The name of a passport or an identity card on the line: Russian, Belarusian, Kazakh and Kyrgyz
 * forms ("Паспорт", "Удостоверение личности", "ID-карта", "Passport", "ID card"), German ones
 * ("Personalausweis", "Ausweisnummer", "Reisepass", "Passnummer"), Swiss ones in German and
 * French ("Pass", "Identitätskarte", "Passeport", "Carte d'identité"), and Belgian ones in Dutch
 * ("Identiteitskaart", "Kaartnummer", "Paspoort") and French ("Carte eID").
 */
const DOCUMENT_LABEL =
  /(?<![\p{L}\p{N}])(?:паспорт\p{L}*|passport|удостоверени\p{L}* личности|уд\.\s*личности|id[ -]?card|identity card|id-карт\p{L}*|personalausweis\p{L}*|ausweis\p{L}*|reisepass\p{L}*|passnummer|pass-nr|pass nr|identitätskarte\p{L}*|passeport|carte d['’]identité|carte eid|identiteitskaart\p{L}*|kaartnummer|paspoort\p{L}*|eid-nummer|cart[ãa]o de cidad[ãa]o|bilhete de identidade|passaporte|documento de identifica[çc][ãa]o|cart[ãa]o de resid[êe]n(?:te|cia))(?![\p{L}\p{N}])/iu;
/**
 * Portugal's "CC" (Cartão de Cidadão) and "BI" (Bilhete de Identidade), also the BI of Angola,
 * Mozambique, Guinea-Bissau, and São Tomé and Príncipe, Cape Verde's "CNI" (Cartão Nacional de
 * Identificação) and Mozambique's "DIRE" (a foreigner's residence document), in capitals only:
 * "cc" and "bi" are parts of ordinary text (a copy, "bi-weekly"), "dire" an English word. The
 * abbreviations may be written with dots, as they usually are in Portugal and its former colonies
 * ("B.I.", "C.C.", "C.N.I."), but not inside a longer dotted one ("M.B.I.").
 */
const CAPS_NAME = (letters: string) => `${[...letters].join('(?:\\.\\s?)?')}\\.?`;
const NOT_AFTER_LETTER = '(?<![\\p{L}\\p{N}])(?<![\\p{L}\\p{N}]\\.)';
const PT_DOCUMENT_CAPS = new RegExp(
  `${NOT_AFTER_LETTER}(?:${['CC', 'BI', 'CNI'].map(CAPS_NAME).join('|')}|DIRE)(?![\\p{L}\\p{N}])`,
  'u',
);
/** "CNI" and "DIRE", which are no ordinary words: a line naming one refuses any such number. */
const LINE_DOCUMENT_CAPS = new RegExp(
  `${NOT_AFTER_LETTER}(?:${CAPS_NAME('CNI')}|DIRE)(?![\\p{L}\\p{N}])`,
  'u',
);
/** "BI" or "CC" with only signs or a number word between it and the number. */
const SHORT_NAME_RIGHT_BEFORE = new RegExp(
  `${NOT_AFTER_LETTER}(?:${['CC', 'BI'].map(CAPS_NAME).join('|')})(?![\\p{L}\\p{N}])` +
    `[^\\p{L}\\p{N}]*(?:(?:[Nn][º°o]?|N[OR]|[Nn]ro?|[Nn][úu]m(?:ero)?|N[ÚU]M(?:ERO)?|[Nn]umber)[^\\p{L}\\p{N}]*){0,2}$`,
  'u',
);
/**
 * A noun of things counted right after a number ("12000000 records", "12000000 de registros"):
 * the one clear sign, on a line with "BI" (business intelligence) or "CC" (a copy), that the
 * number is no document's. Any other number there is refused: when unsure, privacy wins.
 */
const COUNTED_AFTER =
  /^\s*(?:de\s+)?(?:records?|rows|users|people|customers|clients|transactions|events|messages|emails|registros|registos|filas|usuarios|usu[áa]rios|utilizadores|personas|pessoas|clientes|transacciones|transa[çc][õo]es|eventos|mensajes|mensagens|correos)(?![\p{L}\p{N}])/iu;

/**
 * A passport or ID card number next to its name: two capital letters and seven digits (Belarus'
 * passport MP1234567; Kyrgyzstan's ID card ID1234567 and passport AN1234567), N and eight digits
 * (Kazakhstan's passport) or nine digits (Kazakhstan's ID card). None has a public check, and
 * nine digits or letters and digits are common in other numbers, so only a named one counts. The
 * Kazakh and Kyrgyz shapes are unverified (sources in `kz.ts` and `kg.ts`). Germany's ID card
 * number is nine letters and digits, with a check digit after it in the machine-readable zone
 * (sources in `de.ts`); the letters it uses and the passport's shape weren't found in a reputable
 * source, so any capital letter and eight letters or digits, one a digit, count. Nor were the
 * Austrian, Swiss and Liechtenstein passport and ID card numbers, so eight digits, or a capital
 * letter and seven letters or digits, one a digit ("X1234567", "S0A12B34"), count too. Belgium's
 * eID card number is twelve digits, xxx-xxxxxxx-yy (sources in `be.ts`). Mozambique's BI is
 * taken as twelve digits and a capital letter (no official source was found: unverified, `mz.ts`).
 */
const DOCUMENT_NUMBER =
  /(?<![\p{L}\p{N}])(?:\d{8}[ -]?\d[ -]?[A-Z0-9]{2}\d|\d{3}[ -]?\d{7}[ -]?\d{2}|[A-ZА-Я]{2}[ -]?\d{7}|N[ -]?\d{8}|\d{8,9}|\d{12}[A-Z]|[A-Z](?=[A-Z0-9]{0,7}\d)[A-Z0-9]{8}\d?|[A-Z](?=[A-Z0-9]{0,6}\d)[A-Z0-9]{7})(?![\p{L}\p{N}])/u;
const DOCUMENT_NUMBERS = new RegExp(DOCUMENT_NUMBER.source, 'gu');

/**
 * Eight digits that are a date, YYYYMMDD or DDMMYYYY: after date wording ("valid until 20271231",
 * `DATE_WORDING_BEFORE`) no document's number, though it stands next to one's name.
 */
function eightDigitDate(found: string): boolean {
  if (!/^\d{8}$/.test(found)) return false;
  // A day of the calendar, past or to come (a passport's expiry is to come).
  const read = (year: string, month: string, day: string) => {
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    return (
      Number(year) >= 1900 &&
      Number(year) <= 2100 &&
      date.getUTCMonth() === Number(month) - 1 &&
      date.getUTCDate() === Number(day)
    );
  };
  return (
    read(found.slice(0, 4), found.slice(4, 6), found.slice(6)) ||
    read(found.slice(4), found.slice(2, 4), found.slice(0, 2))
  );
}

/**
 * The German word for a passport, "Pass", capitalised as a noun, with a colon right after it
 * ("Pass: C01X00T47", "Mein Pass: …"): then it names the document. In small letters, or without
 * the colon in a sentence ("Ski Pass A1234567", "boarding pass 12345678", "Pass rate …"), it is an
 * ordinary word.
 */
const PASS_COLON = /(?<![\p{L}\p{N}])Pass\s*[:：]/u;
/**
 * "Pass" starting the line or after punctuation, with a passport-shaped number right after it: a
 * capital letter and seven or eight letters or digits, one a digit ("Pass X1234567"), as the German
 * passport's serial is C and eight characters.
 */
const PASS_NUMBER = /(?:^|[\p{P}]\s*)Pass\s+[A-Z](?=[A-Z0-9]{0,7}\d)[A-Z0-9]{7,8}(?![\p{L}\p{N}])/u;

/**
 * Date wording right before a number ("valid until", "gültig bis", "ausgestellt am", "valable
 * jusqu'au", "délivré le", "Datum:"): then eight digits that are a date are that date, not the
 * document's number. Anywhere else on a document's line they are refused.
 */
const DATE_WORDING_BEFORE =
  /(?<![\p{L}\p{N}])(?:valid until|valid till|expires(?: on)?|expiry(?: date)?|expiration(?: date)?|gültig bis|ablauf(?:datum)?|ausgestellt(?: am)?|issued(?: on)?|date|datum|valable jusqu['’]au|délivré le)\s*[:：.-]?\s*$/iu;

/**
 * A foreigner's residence document next to its name: Mozambique's DIRE and Angola's cartão de
 * residente, whose numbers' shapes no source gives. On a line naming one, any code of six to
 * fifteen capital letters and digits, six of them digits at least, counts.
 */
const RESIDENCE_NAME =
  /(?<![\p{L}\p{N}])(?:cart[ãa]o de resid[êe]n(?:te|cia)|documento de identifica[çc][ãa]o e resid[êe]ncia)(?![\p{L}\p{N}])/iu;
const RESIDENCE_CAPS = /(?<![\p{L}\p{N}])DIRE(?![\p{L}\p{N}])/u;
const RESIDENCE_NUMBER = /(?<![\p{L}\p{N}])(?=(?:[A-Z]*\d){6})[A-Z0-9]{6,15}(?![\p{L}\p{N}])/u;
/** A number right after an ID's name: as RESIDENCE_NUMBER, but parts may be joined by hyphens ("L-1234567"). */
const NAMED_ID_NUMBER =
  /(?<![\p{L}\p{N}])(?=(?:[A-Z-]*\d){6})[A-Z0-9]+(?:-[A-Z0-9]+)*(?![\p{L}\p{N}-])/u;
const holdsNamedResidence = (value: string) =>
  value
    .split('\n')
    .some(
      (line) =>
        (RESIDENCE_CAPS.test(line) || RESIDENCE_NAME.test(line)) && RESIDENCE_NUMBER.test(line),
    );

/**
 * An ID number whose shape no source gives, right after its name (ruling): Cape Verde's CNI, the
 * BI and NIF of Cape Verde, Guinea-Bissau, São Tomé and Príncipe and Timor-Leste, Timor-Leste's
 * voter card, Equatorial Guinea's DIP, and their passports.
 * - The name: "CNI", "BI", "CC", "DIP", "NUIT" and "DIRE" in capitals only, with or without
 *   dots ("B.I.", "C.C.", "C.N.I.", "D.I.P."); "NIF", "Contribuinte", "NISS", "Utente",
 *   "Bilhete de Identidade", "Cartão de Cidadão", "Cartão Nacional de Identificação",
 *   "Passaporte", "Pasaporte", "Passeport", "Passport", "Documento de Identidad Personal",
 *   "Cartão eleitoral", "Cartão de eleitor", "N.º de eleitor", "Voter ID", "Voter card",
 *   "Electoral card", and a driving licence ("Carta de condução", "Licença de condução",
 *   "Licencia", "Permiso" or "Carné de conducir", "Permis de conduire", "Driving licence",
 *   "Driver's license").
 * - Then maybe a number word: "n.º", "nº", "n°" (read as "n.o" and "no", `plainValue`),
 *   "número", "numéro", "number".
 * - Then maybe ":", "#", "-" or ".", and maybe "é", "es" or "est" (is), with "o", "a", "el" or
 *   "le" ("O meu B.I. é o 12345678").
 * - Then a code of six to fifteen capital letters and digits, six of them digits at least ("BI
 *   n.º 123456", "O meu BI é 1234567", "Mon DIP est 1234567", "CNI-1234567", "Passeport n°
 *   12AB34567").
 * Only right after the name: "BI dashboards for 250000 users" is no ID. A separator between them
 * counts, so some ordinary lines are refused too ("BI - 2000000 euros", "Migrated BI #4500000"):
 * refusing too much is the safe direction (security fix).
 */
const NUMBER_WORD =
  '(?:[Nn]\\.?\\s?[º°o]\\.?|N[OR]\\.?|[Nn]ro?\\.?|[Nn][úu]mero|N[ÚU]MERO|[Nn]um[ée]ro|[Nn]umber)';
const DRIVING_LICENCE =
  "[Cc]arta de condu[çc][ãa]o|[Ll]icen[çc]a de condu[çc][ãa]o|[Ll]icencia de conducir|[Pp]ermiso de conducir|[Cc]arn[eé] de conducir|[Pp]ermis de conduire|[Dd]riving [Ll]icen[cs]e|[Dd]river(?:['’]?s)? [Ll]icen[cs]e";
const NAMED_LUSOPHONE_ID = new RegExp(
  `(?:${NOT_AFTER_LETTER}(?:${['CNI', 'BI', 'CC', 'DIP'].map(CAPS_NAME).join('|')}|NUIT|DIRE)|(?<![\\p{L}\\p{N}])(?:[Nn][Ii][Ff]|[Cc]ontribuinte|[Nn][Ii][Ss][Ss]|[Uu]tente|[Bb]ilhete de [Ii]dentidade|[Cc]art[ãa]o de [Cc]idad[ãa]o|[Cc]art[ãa]o [Nn]acional de [Ii]dentifica[çc][ãa]o|[Pp]assaporte|[Pp]asaporte|[Pp]asseport|[Pp]assport|[Vv]oter (?:ID|[Cc]ard)|[Ee]lectoral [Cc]ard|[Dd]ocumento de [Ii]dentidad [Pp]ersonal|[Cc]art[ãa]o (?:de )?[Ee]leitor(?:al)?|${NUMBER_WORD} de [Ee]leitor|${DRIVING_LICENCE}))(?![\\p{L}\\p{N}])\\s*(?:${NUMBER_WORD}\\s*)?[:：#.-]?\\s*(?:(?:é|es|est)\\s+(?:(?:o|a|el|le)\\s+)?)?${NAMED_ID_NUMBER.source}`,
  'u',
);

/**
 * The check digit of Colombia's NIT: the digits weighed 3, 7, 13, 17, 19, 23, 29, 37, 41, 43 from the
 * right, the sum modulo 11, 11 less it when over 1 (DIAN, Orden Administrativa 0004 de 1989, for
 * nine digits; the tenth weight is python-stdnum's. Sources in `co.ts`).
 */
function nitCheck(digits: string): number {
  const weights = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43];
  const sum = [...digits]
    .reverse()
    .reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0);
  const rest = sum % 11;
  return rest < 2 ? rest : 11 - rest;
}
/**
 * Whether a number with its check digit after a dash is written as an ID is: dotted, with a K, or
 * all there is between commas or brackets, after "my number is" or not, in a text that names no other
 * kind of number before it. "License 1079017-4" passes the check by chance as often.
 */
function isWrittenAsId(text: string, value: string, index: number): boolean {
  if (/[.Kk]/.test(text)) return true;
  const before = value.slice(Math.max(0, index - 100), index);
  const after = value.slice(index + text.length, index + text.length + 100);
  return (
    !OTHER_CODE_WORD.test(before) &&
    /(?:^|[,;()]|(?<!\p{L})(?:es|is|é))[^\p{L}\p{N},;()]*$/iu.test(before) &&
    /^[^\p{L}\p{N},;()]*(?:$|[,;()])/u.test(after)
  );
}
/**
 * A NIT written with its check digit after a dash ("1.023.456.789-3"): seven to ten digits, whole or
 * in threes. Without the dash, or in a sentence without dots, it is refused only near its name.
 */
const NIT =
  /(?<![\p{L}\p{N}+])(?<!\d[.-])(\d{1,3}(?:[. /]\d{3}){2,3}|\d{7,10})-(\d)(?![\p{L}\p{N}]|[-.]\d)/gu;
/** Whether a NIT with a right check digit is in a text, but for a date ("20261224-1") or an order number. */
const holdsNit = (value: string) =>
  [...value.matchAll(NIT)].some(({ 0: text, 1: body, 2: check, index }) => {
    if (eightDigitDate(body!) || !isWrittenAsId(text, value, index)) return false;
    const { before } = lineOf({ text, digits: digitsOf(text), start: index }, value);
    return !namesOtherNumber(before) && nitCheck(digitsOf(body!)) === Number(check);
  });

/**
 * Peru's RUC of a person: 10, the DNI's eight digits and a check digit (weights 5 4 3 2 7 6 5 4 3 2,
 * 11 less the sum modulo 11, its last digit; python-stdnum, sources in `pe.ts`). Those starting 15
 * and 17 are shaped like North American and Chinese phones, and 20 is a company's: those only next
 * to the name.
 */
function personRuc(digits: string): boolean {
  if (!digits.startsWith('10')) return false;
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((total, weight, at) => total + weight * Number(digits[at]), 0);
  return (11 - (sum % 11)) % 10 === Number(digits[10]);
}
/** Eleven digits starting 10, whole or with the DNI apart, with other digits near them or not. */
const RUC = /(?<![\p{L}\p{N}+])(?<!\d[.-])10[ ./-]?\d{8}[ ./-]?\d(?![\p{L}\p{N}]|[.-]\d)/gu;
/** Whether a person's RUC is in a text, but for an order number. */
const holdsRuc = (value: string) =>
  [...value.matchAll(RUC)].some(({ 0: text, index }) => {
    const digits = digitsOf(text);
    return (
      personRuc(digits) && !namesOtherNumber(lineOf({ text, digits, start: index }, value).before)
    );
  });
/**
 * Ecuador's cédula: ten digits, the province (01 to 24, or 30 for those registered abroad), a third
 * digit up to 6 and a mod-10 check digit (the digits doubled and not, in turn; python-stdnum, sources
 * in `ec.ts`). Phones of many countries have ten digits and one in ten passes, so the check alone
 * refuses only a cédula with its last digit after a dash, or a person's RUC (`holdsEcuadorId`).
 */
const ecuadorCedula = (digits: string) =>
  /^(?:0[1-9]|1\d|2[0-4]|30)[0-6]\d{7}$/.test(digits) &&
  [...digits].reduce((sum, digit, at) => {
    const weighed = Number(digit) * (at % 2 ? 1 : 2);
    return sum + (weighed > 9 ? weighed - 9 : weighed);
  }, 0) %
    10 ===
    0;
/** Not from 30, as Colombia's mobiles start, for a number only near a name. */
const cedulaNearName = (digits: string) => !digits.startsWith('30') && ecuadorCedula(digits);
const EC_CEDULA = /(?<![\p{L}\p{N}+]|\d[.-])(\d{9})-(\d)(?![\p{L}\p{N}]|[-.]\d)/gu;
/** A person's RUC: the cédula and 001. */
const EC_RUC = /(?<![\p{L}\p{N}+]|\d[.-])(\d{10})-?001(?![\p{L}\p{N}]|[-.]\d)/gu;
const holdsEcuadorId = (value: string) =>
  [...value.matchAll(EC_CEDULA)].some(
    ({ 0: text, 1: nine, 2: check, index }) =>
      isWrittenAsId(text, value, index) && ecuadorCedula(nine! + check!),
  ) ||
  [...value.matchAll(EC_RUC)].some(
    ({ 1: cedula, index }) => ecuadorCedula(cedula!) && !namesOtherNumber(value.slice(0, index)),
  );

/**
 * Uruguay's cédula de identidad: seven digits (six in old ones) and a mod-10 check digit (weights 8 1
 * 2 3 4 7 6; the decree gives only "modulus ten", the weights are a library's: sources in `uy.ts`).
 */
const uruguayCi = (digits: string) =>
  /^\d{7,8}$/.test(digits) &&
  [...digits.padStart(8, '0').slice(0, 7)].reduce(
    (sum, digit, at) => sum + Number(digit) * [8, 1, 2, 3, 4, 7, 6][at]!,
    0,
  ) %
    10 ===
    Number(digits.at(-1));
/** Written as Uruguayans do, "1.234.567-2": as Chile's old RUTs, whose check digit is another. */
const UY_CI = /(?<![\p{L}\p{N}+]|\d[ .-])(\d(?:[ .]\d{3}){2}|\d{7})-(\d)(?![\p{L}\p{N}]|[-.]\d)/gu;
const holdsUruguayCi = (value: string) =>
  [...value.matchAll(UY_CI)].some(
    ({ 0: text, index }) =>
      isWrittenAsId(text, value, index) &&
      !inAddress(value, index, text.length) &&
      uruguayCi(digitsOf(text)),
  );

/**
 * Angola's BI number (Bilhete de Identidade, also a national's NIF): fourteen characters, the
 * sequential number, two alphanumerics, two for the card's version and a check digit (Lei n.º
 * 3/21, art. 9), written as nine digits, two capital letters and three digits ("004512345LA042"),
 * whole or with a space or dash between the parts. The law publishes no check, so the shape
 * decides; its letters make it unlike any phone. Sources in `ao.ts`.
 */
const AO_BI = /(?<![\p{L}\p{N}])\d{9}[ -]?[A-Z]{2}[ -]?\d{3}(?![\p{L}\p{N}])/u;

/**
 * Whether a number on a line naming "BI" or "CC" counts as a document's: always, but for a count
 * of things ("Led a BI migration of 12000000 records") that doesn't stand right after the name.
 */
function besideShortName(line: string, start: number, end: number): boolean {
  if (!PT_DOCUMENT_CAPS.test(line)) return false;
  // The last 80 characters are plenty, and keep a long line cheap.
  return (
    // A code with letters or parts ("12345678 9 ZZ4") counts nothing.
    !/^\d+$/.test(line.slice(start, end)) ||
    !COUNTED_AFTER.test(line.slice(end)) ||
    SHORT_NAME_RIGHT_BEFORE.test(line.slice(Math.max(0, start - 80), start))
  );
}

/**
 * Whether a line of the answer names a passport or ID card and holds such a number, other than a
 * date after date wording.
 */
const holdsNamedDocument = (value: string) =>
  value
    .split('\n')
    .some(
      (line) =>
        PASS_NUMBER.test(line) ||
        [...line.matchAll(DOCUMENT_NUMBERS)].some(
          ({ 0: found, index }) =>
            (DOCUMENT_LABEL.test(line) ||
              PASS_COLON.test(line) ||
              LINE_DOCUMENT_CAPS.test(line) ||
              besideShortName(line, index, index + found.length)) &&
            !(eightDigitDate(found) && DATE_WORDING_BEFORE.test(line.slice(0, index))),
        ),
    );

/**
 * Belgium's national register number (rijksregisternummer, numéro de registre national, INSZ or
 * NISS): the birth date YYMMDD, a three-digit order number (001 to 998) and two check digits, 97
 * less the nine digits modulo 97; for a birth from 2000 on, a 2 goes before the nine. A month or
 * day not known is 00, and a bis number (Crossroads Bank) adds 20 or 40 to the month. Registre
 * national TI 000 and python-stdnum (sources in `be.ts`).
 */
function beNationalNumber(digits: string): boolean {
  const month = Number(digits.slice(2, 4));
  const day = Number(digits.slice(4, 6));
  const order = Number(digits.slice(6, 9));
  if (month >= 60 || month % 20 > 12 || day > 31 || order === 0 || order === 999) return false;
  const nine = Number(digits.slice(0, 9));
  const check = Number(digits.slice(9));
  return 97 - (nine % 97) === check || 97 - ((2_000_000_000 + nine) % 97) === check;
}

/** A Belgian national number as it is written, whole or in its parts. */
const BE_NUMBER_SHAPE = /\d{2}[ .]?\d{2}[ .]?\d{2}[ .-]?\d{3}[ .-]?\d{2}/y;

/**
 * Whether eleven digits of a run are written as a Belgian national number is: whole, or in its
 * parts with a space, dot or dash ("85.07.30-033.28", "85 07 30 033 28", "850730-033-28"), where a
 * group of the run starts, and ending where a group does, so more groups before or after it hide
 * nothing ("01.12.31-123.51 12", "12 85.07.30-033.28"); or as the run's first eleven digits, with
 * more glued on ("011231123512024"). Never right after "+" (a phone: "+32 470 12 34 56" is grouped
 * otherwise too).
 */
function beNumberWritten(digits: string, run: Run, value: string): boolean {
  if (value[run.start - 1] === '+') return false;
  const at = (from: number, whole: boolean) => {
    BE_NUMBER_SHAPE.lastIndex = from;
    const found = BE_NUMBER_SHAPE.exec(run.text);
    return (
      found !== null &&
      digitsOf(found[0]) === digits &&
      (!whole || !/\d/.test(run.text[from + found[0].length] ?? ''))
    );
  };
  if (run.digits.startsWith(digits) && at(0, false)) return true;
  return [...run.text].some(
    (char, from) => /\d/.test(char) && !/\d/.test(run.text[from - 1] ?? '') && at(from, true),
  );
}

/** The name of a Belgian national number on the line. */
const BE_NUMBER_LABEL =
  /(?<![\p{L}\p{N}])(?:rijksregister\p{L}*|insz(?:-nummer)?|niss|num[ée]ro (?:du |de )?registre national|registre national|num[ée]ro national|nationalregister\p{L}*|nationalnummer|nationaal (?:register)?nummer|national regist(?:er|ry) number)(?![\p{L}\p{N}])/iu;

/**
 * Belgium's eID card number: twelve digits, xxx-xxxxxxx-yy, the last two the first ten modulo 97
 * (97 for 0). python-stdnum be.eid (sources in `be.ts`).
 */
function beCardNumber(digits: string): boolean {
  let rest = 0;
  for (const digit of digits.slice(0, 10)) rest = (rest * 10 + Number(digit)) % 97;
  return (rest === 0 ? 97 : rest) === Number(digits.slice(10));
}

/** Whether a run of twelve digits is written whole or as xxx-xxxxxxx-yy, never after "+". */
function beCardWritten(_digits: string, run: Run, value: string): boolean {
  return value[run.start - 1] !== '+' && /^\d{12}$|^\d{3}[ .-]\d{7}[ .-]\d{2}$/.test(run.text);
}

/** Whether a Verhoeff check digit closes the digits (the last one checks the others). */
function verhoeff(digits: string): boolean {
  let check = 0;
  [...digits].reverse().forEach((digit, at) => {
    check = VERHOEFF_D[check]![VERHOEFF_P[at % 8]![Number(digit)]!]!;
  });
  return check === 0;
}

/**
 * Luxembourg's national identification number (matricule), thirteen digits: the birth date
 * YYYYMMDD (a month or day not known is 00), three digits unique per birth date, a Luhn check digit
 * over the first eleven and a Verhoeff check digit over the same eleven. ACD and OECD's TIN sheet
 * (sources in `lu.ts`).
 */
function luMatricule(digits: string): boolean {
  const year = Number(digits.slice(0, 4));
  const month = Number(digits.slice(4, 6));
  const day = Number(digits.slice(6, 8));
  if (year < 1850 || year > new Date().getUTCFullYear() || month > 12 || day > 31) return false;
  const eleven = digits.slice(0, 11);
  return luhn(eleven + digits[11]) && verhoeff(eleven + digits[12]);
}

/**
 * Whether a run of thirteen digits is written as a matricule is: whole, the date apart from the
 * rest ("19830812 46795"), or in its parts ("1983 08 12 467 95"), never right after "+".
 */
function luMatriculeWritten(_digits: string, run: Run, value: string): boolean {
  return (
    value[run.start - 1] !== '+' &&
    /^\d{4}[ .-]?\d{2}[ .-]?\d{2}[ .-]?\d{3}[ .-]?\d{2}$|^\d{8}[ .-]\d{5}$|^\d{13}$/.test(run.text)
  );
}

/** The name of Luxembourg's matricule on the line, in French, German or English. */
const LU_NUMBER_LABEL =
  /(?<![\p{L}\p{N}])(?:matricule|num[ée]ro d['’]identification(?: national\p{L}*)?|\p{L}*identifikationsnummer|sozialversicherungsnummer|num[ée]ro de s[ée]curit[ée] sociale|ccss|national identification number)(?![\p{L}\p{N}])/iu;

/**
 * Whether a line names a Belgian national number (with eleven digits on it) or a Luxembourg
 * matricule (thirteen, or the eleven of the old one before 2014), whatever its check digits: a
 * number next to its name is that number, though mistyped.
 */
function holdsNamedBeLuNumber(value: string): boolean {
  return value.split('\n').some((line) => {
    const lengths = [...line.matchAll(DIGIT_RUN)]
      .filter(({ index }) => line[index - 1] !== '+')
      .map(({ 0: run }) => digitsOf(run).length);
    return (
      (BE_NUMBER_LABEL.test(line) && lengths.includes(11)) ||
      (LU_NUMBER_LABEL.test(line) && (lengths.includes(13) || lengths.includes(11)))
    );
  });
}

/**
 * Portugal's NIF (número de identificação fiscal) of an individual: nine digits, the first 1, 2 or
 * 3, or 45 (non-residents); the ninth checks the first eight, weighed 9 to 2, 11 less the sum
 * modulo 11, 10 and 11 written 0. The AT says the ninth is a check digit without printing how; the
 * formula is python-stdnum's (sources in `pt.ts`). Companies (5), public bodies (6) and the rest
 * are no person's number.
 */
function nif(digits: string): boolean {
  if (!/^(?:[123]|45)/.test(digits)) return false;
  let sum = 0;
  for (let at = 0; at < 8; at++) sum += Number(digits[at]) * (9 - at);
  const check = 11 - (sum % 11);
  return (check >= 10 ? 0 : check) === Number(digits[8]);
}

/**
 * Whether a run is a NIF as it is written: the nine digits whole or in groups of three
 * ("123 456 789"), and nothing more, never right after "+". A US ZIP+4 ("30303-0003") or an
 * amount with dots isn't one.
 */
function nifWritten(_digits: string, run: Run, value: string): boolean {
  return value[run.start - 1] !== '+' && /^\d{9}$|^\d{3} \d{3} \d{3}$/.test(run.text);
}

/** The names of Portugal's NIF and Utente number (nine digits) on the line. */
const PT_NINE_LABEL =
  /(?<![\p{L}\p{N}])(?:nif|contribuinte|identifica[çc][ãa]o fiscal|utente)(?![\p{L}\p{N}])/iu;
/**
 * The name of Mozambique's tax number (NUIT, nine digits) on the line: "NUIT" in capitals only
 * ("nuit" is the French night), or written out.
 */
const NUIT_LABEL = (line: string) =>
  /(?<![\p{L}\p{N}])NUIT(?![\p{L}\p{N}])/u.test(line) ||
  /n[úu]mero [úu]nico de identifica[çc][ãa]o tribut[áa]ria/iu.test(line);
/** The name of Portugal's social security number (NISS, eleven digits) on the line. */
const NISS_LABEL = /(?<![\p{L}\p{N}])(?:niss|seguran[çc]a social)(?![\p{L}\p{N}])/iu;

/**
 * Portugal's Cartão de Cidadão document number: the civil ID number (eight digits), its check
 * digit, a two-character version and a check digit ("00000000 0 ZZ4"). AMA's published check runs
 * over all twelve: letters as 10 to 35, every second value from the right doubled (less 9 from 10
 * up), the sum modulo 10 is 0 (sources in `pt.ts`). Only with a letter in the version, so twelve
 * bare digits aren't read as one; those count next to the card's name (`holdsNamedDocument`).
 */
const CITIZEN_CARD =
  /(?<![\p{L}\p{N}])\d{8}[ -]?\d[ -]?(?:[A-Z][A-Z0-9]|\d[A-Z])\d(?![\p{L}\p{N}])/giu;

function holdsCitizenCard(value: string): boolean {
  return [...value.matchAll(CITIZEN_CARD)].some(({ 0: found }) => {
    let sum = 0;
    [...found.replace(/[ -]/g, '').toUpperCase()].reverse().forEach((char, at) => {
      let digit = parseInt(char, 36);
      if (at % 2 === 1) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
    });
    return sum % 10 === 0;
  });
}

// Spain and Mexico (sources in `es.ts` and `mx.ts`). Every check reads both an answer
// (`isNeverKept`) and an imported resume's line (`removeForbiddenLines`).

/** Digits with up to three spaces, dots, slashes or dashes between two of them ("28 / 12345678 / 40"). */
const SPACED_RUN = /\d(?:[ ./-]{0,3}\d)*/g;

/**
 * Every window of `length` digits that starts and ends where a group of digits does, wherever it is
 * in a run, so other digits beside a number ("2020 54362315K", "+34 612 345 678 54362315K") hide
 * nothing. `plus`: it starts right after "+".
 */
function* groupWindows(value: string, length: number) {
  for (const { 0: run, index } of value.matchAll(SPACED_RUN)) {
    const groups = [...run.matchAll(/\d+/g)];
    for (let from = 0; from < groups.length; from++) {
      let digits = '';
      for (let to = from; to < groups.length && digits.length < length; to++) {
        digits += groups[to]![0];
        if (digits.length !== length) continue;
        const start = index + groups[from]!.index;
        const end = index + groups[to]!.index + groups[to]![0].length;
        const plus = value[start - 1] === '+';
        yield { digits, text: value.slice(start, end), start, end, plus };
      }
    }
  }
}

/**
 * Spain's DNI (eight digits and a letter), NIE (X, Y or Z, seven digits and a letter) and the NIFs
 * starting K, L or M: the letter is the number modulo 23 in this list, X, Y and Z read as 0, 1 and
 * 2, and K, L and M not read. In any groups ("12.345.678-Z"); a letter apart from the digits only in
 * capitals or after a dash ("trained 12345678 a year" is no DNI). Never part of a link, nor right
 * after a word for another kind of number ("Certificate 13491658L": one letter in 23 fits by chance).
 */
const OTHER_CODE_NAME =
  '(?<!\\p{L})(?:certificat(?:e|ion)|certificado|certifica[çc][ãa]o|zertifikat|licen[cs]e|credential|registration|membership|order|invoice|part|serial|model|patent|ref(?:erence)?|ticket)';
const OTHER_CODE_WORD = new RegExp(`${OTHER_CODE_NAME}(?!\\p{L})`, 'iu');
const OTHER_CODE = new RegExp(
  `${OTHER_CODE_NAME}(?: (?:id|code|no|number|nr|n[ºo°]))?[ .:#º°-]{0,3}$`,
  'iu',
);
const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
function holdsDni(value: string): boolean {
  const letterAfter = (end: number) => {
    const match = /^([ ./-]{0,3})([A-Za-z])(?![\p{L}\p{N}])/u.exec(value.slice(end, end + 5));
    return match && (/^-?$/.test(match[1]!) || /[A-Z]/.test(match[2]!))
      ? match[2]!.toUpperCase()
      : null;
  };
  for (const { digits, text, start, end } of groupWindows(value, 8))
    if (
      !ONLY_DATES.test(text) &&
      !/\p{L}/u.test(value[start - 1] ?? '') &&
      !OTHER_CODE.test(value.slice(Math.max(0, start - 40), start)) &&
      letterAfter(end) === DNI_LETTERS[Number(digits) % 23] &&
      !inAddress(value, start, text.length)
    )
      return true;
  for (const { digits, text, start, end } of groupWindows(value, 7)) {
    const first = /(?<![\p{L}\p{N}])([XYZKLMxyzklm])([ ./-]{0,3})$/u.exec(
      value.slice(Math.max(0, start - 5), start),
    );
    if (!first || (first[2] !== '' && !/[A-Z]/.test(first[1]!))) continue;
    const at = 'XYZ'.indexOf(first[1]!.toUpperCase());
    if (
      letterAfter(end) === DNI_LETTERS[Number(`${Math.max(at, 0)}${digits}`) % 23] &&
      !inAddress(value, start, text.length)
    )
      return true;
  }
  return false;
}

/**
 * Spain's Social Security number (NUSS, NAF): the province (01 to 53, or 66), eight digits and two
 * check digits, the ten before them modulo 97; with a number under 10,000,000 the province goes
 * right before it without the leading zero. Unverified (`es.ts`).
 */
function nuss(digits: string): boolean {
  const province = Number(digits.slice(0, 2));
  if (!((province >= 1 && province <= 53) || province === 66)) return false;
  const number = Number(digits.slice(2, 10));
  if (number === 0) return false;
  const read = number < 10_000_000 ? province * 10_000_000 + number : Number(digits.slice(0, 10));
  return read % 97 === Number(digits.slice(10));
}

/** Whether digits are written in groups of these lengths, with the same sign between all of them. */
const inGroups = (text: string, ...lengths: number[]) => {
  const groups = lengths.map((length) => `\\d{${length}}`).join('\\k<sign>');
  return new RegExp(`^${groups.replace('\\k<sign>', '(?<sign>\\D{1,3})')}$`).test(text);
};

/**
 * The NUSS with its province apart ("28/12345678/40", "28 1234567840"), or its twelve digits together
 * but right after "+"; the rest is in `ID_NUMBERS`, which lets phones off.
 */
const holdsNuss = (value: string) =>
  [...groupWindows(value, 12)].some(
    ({ digits, text, start, plus }) =>
      (inGroups(text, 2, 8, 2) ||
        inGroups(text, 2, 10) ||
        (/^\d{12}$/.test(text) &&
          !plus &&
          /\+[\d ./-]*$/.test(value.slice(0, start).slice(-40)))) &&
      nuss(digits),
  );

/**
 * Spain's old account number (CCC): bank and branch, two check digits and the account, twenty
 * digits. Payment details, as its IBAN is.
 */
const CCC_WEIGHTS = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6];
function ccc(digits: string): boolean {
  const check = (ten: string) => {
    const sum = [...ten].reduce((total, digit, at) => total + Number(digit) * CCC_WEIGHTS[at]!, 0);
    const left = 11 - (sum % 11);
    return left === 11 ? '0' : left === 10 ? '1' : String(left);
  };
  const account = digits.slice(10);
  return (
    Number(account) !== 0 &&
    check(`00${digits.slice(0, 8)}`) + check(account) === digits.slice(8, 10)
  );
}

/**
 * Mexico's CLABE: bank, branch and account (seventeen digits), weighed 3, 7, 1, and a check digit
 * that brings the sum of the products' last digits to a multiple of ten. Payment details.
 */
function clabe(digits: string): boolean {
  let sum = 0;
  for (let at = 0; at < 17; at++) sum += (Number(digits[at]) * [3, 7, 1][at % 3]!) % 10;
  return Number(digits) !== 0 && (10 - (sum % 10)) % 10 === Number(digits[17]);
}

/** Five years in a row, written as a CCC is. */
const YEARS = /^(?:(?:19|20)\d{2}\D*)+$/;
/**
 * Whether a text holds a CCC or a CLABE, together or in its usual groups: in any others, two phones
 * pass the check now and then. A CLABE in threes needs its name (`ID_NAMES`).
 */
const holdsSpanishAccount = (value: string) =>
  [...groupWindows(value, 20)].some(
    ({ digits, text }) =>
      (text === digits || inGroups(text, 4, 4, 2, 10) || inGroups(text, 4, 4, 4, 4, 4)) &&
      !YEARS.test(text) &&
      ccc(digits),
  ) ||
  [...groupWindows(value, 18)].some(
    ({ digits, text }) =>
      (text === digits ||
        inGroups(text, 3, 3, 11, 1) ||
        inGroups(text, 3, 3, 4, 4, 4) ||
        inGroups(text, 4, 4, 4, 4, 2)) &&
      clabe(digits),
  );

/**
 * The Dominican cédula in its own groups: with dashes whatever its Luhn check digit, since known
 * valid ones fail it; with spaces, dots or slashes only with the right one. Sources in `do.ts`.
 */
const DO_CEDULA =
  /(?<![\p{L}\p{N}+]|\d[ ./-])\d{3}([ ./-]| - )\d{7}\1\d(?![\p{L}\p{N}]|[ ./-]\d)/gu;
/** Other numbers written so ("Grant No. 001-1234567-8"): after these only the right check digit counts. */
const GRANT_OR_CASE =
  /(?<!\p{L})(?:grant|award|licen[cs]e|permit|case|policy|part|patent|certificate|contract|project|docket|claim|cert|certificado|badge|member(?:ship)?|lading|waybill|awb|expediente|contrato|p[óo]liza|proyecto)(?!\p{L})[^\p{L}\p{N}]*(?:(?:no|n[úu]m(?:ber|ero)?|n)(?!\p{L})[^\p{L}\p{N}]*)?$/iu;
const holdsDoCedula = (value: string) =>
  [...value.matchAll(DO_CEDULA)].some(
    ({ 0: text, 1: sign, index }) =>
      ((sign!.includes('-') && !GRANT_OR_CASE.test(value.slice(Math.max(0, index - 60), index))) ||
        luhn(digitsOf(text))) &&
      !namesOtherNumber(value.slice(0, index)) &&
      !inAddress(value, index, text.length),
  );

/** Whether six digits are a day of the calendar, YYMMDD, in either century. */
const shortDate = (digits: string) => {
  const [year, month, day] = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].map(Number);
  const last = new Date(Date.UTC(2000 + year!, month, 0)).getUTCDate();
  return month! >= 1 && month! <= 12 && day! >= 1 && day! <= last;
};

/**
 * Mexico's CURP (four letters, the birth date, sex, five letters, a letter or digit and a digit),
 * clave de elector (six letters, the birth date, two digits for the state, sex and three digits) and
 * a person's RFC (four letters, the birth date and a homoclave of three letters or digits), by their
 * shapes with a calendar date in them, in any case. Their parts may be apart, then in capitals, and
 * the RFC's with a digit in the homoclave ("VACE 460910 SX6", not "SEPT 201015 PDF"). The RFC's check
 * digit is wrong in some issued numbers and the CURP's proves nothing more, so neither is asked for.
 */
const CURP_OR_KEY = [
  /(?<![\p{L}\p{N}])[A-Z]{4}(\d{6})[HMX][A-Z]{5}[A-Z0-9]\d(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}])[A-Z]{4}[ ./-]?(\d{6})[ ./-]?[HMX][ ./-]?[A-Z]{2}[ ./-]?[A-Z]{3}[ ./-]?[A-Z0-9][ ./-]?\d(?![\p{L}\p{N}])/gu,
  /(?<![\p{L}\p{N}])[A-Z]{6}(\d{6})\d{2}[HM]\d{3}(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}])[A-Z]{6}[ ./-]?(\d{6})[ ./-]?\d{2}[ ./-]?[HM][ ./-]?\d{3}(?![\p{L}\p{N}])/gu,
];
const RFC_SHAPES = [
  /(?<![\p{L}\p{N}&])[A-ZÑ&]{4}(\d{6})[A-Z0-9]{3}(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}&])[A-ZÑ&]{4}[ ./-]?(\d{6})[ ./-]?(?=[A-Z0-9]{0,2}\d)[A-Z0-9]{3}(?![\p{L}\p{N}])/gu,
];
/** The word around a match is an email address or link ("juan800101abc@example.com"): no RFC. */
const ADDRESS_LIKE = /@|:\/\/|^www\.|[a-z\d]\.[a-z]{2,10}\//iu;
function inAddress(value: string, start: number, length: number): boolean {
  const before = /[^\s,;|<>()]*$/u.exec(value.slice(Math.max(0, start - 100), start))![0];
  const after = /^[^\s,;|<>()]*/u.exec(value.slice(start + length, start + length + 100))![0];
  // "ana@example.com/12345678Z": the address ended before the slash.
  if (/@[\w.-]+\.[a-z]{2,}\/$/iu.test(before)) return false;
  return ADDRESS_LIKE.test(before + value.slice(start, start + length) + after);
}

function holdsMexicanId(value: string): boolean {
  const dated = (shapes: RegExp[], counts: (index: number, length: number) => boolean) =>
    shapes.some((shape) =>
      [...value.matchAll(shape)].some(
        ({ 0: found, 1: date, index }) => shortDate(date!) && counts(index, found.length),
      ),
    );
  return (
    dated(CURP_OR_KEY, () => true) ||
    dated(RFC_SHAPES, (index, length) => !inAddress(value, index, length))
  );
}

/**
 * Argentina's CUIL (employees) and CUIT (taxpayers) of a person: 20, 23, 24, 25, 26 or 27, the
 * eight digits of the DNI and a check digit, 11 less the first ten weighed 5 4 3 2 7 6 5 4 3 2
 * modulo 11, 11 written 0 (a 10 is never issued: the first two digits change instead). A company's
 * CUIT (30, 33, 34) is no person's number, so it counts only next to its name. Sources in `ar.ts`.
 */
function cuil(digits: string): boolean {
  // 27 and then 6 to 8 is a South African mobile: no grown-up has a DNI from 60 to 89 million.
  if (!/^2[034567]/.test(digits) || /^27[6-8]/.test(digits)) return false;
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((total, weight, at) => total + weight * Number(digits[at]), 0);
  return (11 - (sum % 11)) % 11 === Number(digits[10]);
}

/** What may stand between the parts of a CUIL: a space, dot, slash or dash, with spaces around it. */
const ID_GAP = '(?: ?[./-] ?| )?';
/**
 * A CUIL's shape anywhere in a line, other digits beside it or not: two digits, eight (dotted as a
 * DNI or not) and one. Eleven bare digits right after "+" are a phone (`cuilShapes`). Looked for at every start, so nothing hides one.
 */
const CUIL_SHAPE = new RegExp(
  `(?<!\\d)(?=(\\d{2}(?:${ID_GAP}\\d{8}${ID_GAP}|${ID_GAP}(?<!\\d)\\d{2}[ .]\\d{3}[ .]\\d{3}(?!\\d)${ID_GAP})\\d)(?!\\d))`,
  'g',
);
/** Every number of a CUIL's shape in a text, but eleven bare digits right after "+". */
const cuilShapes = (value: string) =>
  [...value.matchAll(CUIL_SHAPE)]
    .map(({ 1: text, index }) => ({ text: text!, digits: digitsOf(text!), index }))
    .filter(({ text, digits, index }) => text !== digits || value[index - 1] !== '+');

/**
 * Whether a text holds a person's CUIL or CUIT, by its check digit. One in eleven bare digits may be a
 * phone, so `mayBePhone` decides on it, with the whole run it is in; parts written apart are never
 * a phone's. Next to its name, whatever its check digit: `idLines`.
 */
function holdsCuil(value: string, mayBePhone: (run: Run) => boolean): boolean {
  return cuilShapes(value).some(({ text, digits, index }) => {
    if (!cuil(digits)) return false;
    if (text !== digits) return true;
    // Judged on its whole run, so the end of "+55 24 91234 5678" is let off with the phone.
    const whole = [...value.matchAll(DIGIT_RUN)].find(
      (run) => run.index <= index && index < run.index + run[0].length,
    )!;
    return !mayBePhone({ text: whole[0], digits: digitsOf(whole[0]), start: whole.index });
  });
}

/**
 * Argentina's CBU (a bank account) and CVU (an account of a payment provider): 22 digits in blocks
 * of eight and fourteen, the last of each its check digit: 10 less the others weighed 3, 1, 7, 9
 * from the right, modulo 10. That a CVU's are made the same way was seen only in search results, so
 * any 22 digits next to its name count too. Payment details, never kept. Sources in `ar.ts`.
 */
function cbu(digits: string): boolean {
  const checks = (block: string) => {
    const sum = [...block.slice(0, -1)]
      .reverse()
      .reduce((total, digit, at) => total + Number(digit) * [3, 1, 7, 9][at % 4]!, 0);
    return (10 - (sum % 10)) % 10 === Number(block.at(-1));
  };
  return checks(digits.slice(0, 8)) && checks(digits.slice(8));
}

/** Whether a text holds a CBU or CVU, by its check digits, together or in its usual groups. */
const holdsCbu = (value: string) =>
  [...groupWindows(value, 22)].some(
    ({ digits, text }) =>
      (text === digits ||
        inGroups(text, 8, 14) ||
        inGroups(text, 3, 4, 1, 13, 1) ||
        inGroups(text, 4, 4, 4, 4, 4, 2)) &&
      cbu(digits),
  );

/**
 * Chile's RUN, which is also a person's RUT, written with its check digit: seven or eight digits,
 * dotted or not, a dash and the check digit ("12.345.678-5", "12345678-5"), or a K run on
 * ("7654321K"). The digits from the right are weighed 2 to 7 and again; 11 less the sum modulo 11,
 * 10 written K and 11 written 0. Without the dash or a K a number is a phone or an amount as often
 * ("912345678", "1.200.000"), so it counts only near its name (`idLines`), as one without dots or a
 * K in a sentence does. A company's
 * RUT is written the same way and is refused too. Sources in `cl.ts`.
 */
const RUT =
  /(?<![\p{L}\p{N}+]|\d[.-])(\d{1,2}(?:\.\d{3}){2}|\d{1,2}(?: \d{3}){2}|\d{7,8})(?:-([\dKk])|([Kk]))(?![\p{L}\p{N}]|[.-]\d)/gu;
const holdsRut = (value: string) =>
  [...value.matchAll(RUT)].some(({ 0: text, 1: body, 2: dashed, 3: runOn, index }) => {
    if (!isWrittenAsId(text, value, index) || inAddress(value, index, text.length)) return false;
    const sum = [...digitsOf(body!)]
      .reverse()
      .reduce((total, digit, at) => total + Number(digit) * (2 + (at % 6)), 0);
    return '0K987654321'[sum % 11] === (dashed ?? runOn)!.toUpperCase();
  });

/**
 * Guatemala's CUI, the number of its DPI: eight digits, a check digit (the eight weighed 2 to 9, modulo
 * 11; a 10 is never given), the department of birth (01 to 22) and its municipality (01 to 40 here: no
 * list of them was read). Only an open-source library gives the check, so a CUI next to its name counts
 * whatever its digits (`idLines`).
 */
function cui(digits: string): boolean {
  const department = Number(digits.slice(9, 11));
  const municipality = Number(digits.slice(11));
  if (department < 1 || department > 22 || municipality < 1 || municipality > 40) return false;
  const sum = [...digits.slice(0, 8)].reduce((all, digit, at) => all + Number(digit) * (at + 2), 0);
  return sum % 11 === Number(digits[8]);
}

/**
 * Whether a text holds a CUI with no name: its digits together or 4-5-4 ("1234 56789 0101"), and no
 * phone, link, part of a longer code, or number of another kind ("ISBN", "Order no.").
 */
const holdsCui = (value: string) =>
  [...groupWindows(value, 13)].some(({ digits, text, start, end, plus }) => {
    if (!cui(digits) || !(text === digits || inGroups(text, 4, 5, 4))) return false;
    const before = value.slice(Math.max(0, start - 60), start);
    return (
      !plus &&
      !/[\p{L}\p{N}][-_.]?$/u.test(before) &&
      !/^[\p{L}]/u.test(value.slice(end)) &&
      !(text === digits && AFTER_PLUS.some((shape) => shape.test(digits.replace(/^00/, '')))) &&
      !namesOtherNumber(before) &&
      !OTHER_CODE.test(before) &&
      !inAddress(value, start, text.length)
    );
  });

/**
 * The names of the IDs and accounts of Spain, Mexico, Argentina, Chile, Colombia, Peru, Ecuador,
 * Uruguay, Guatemala, Costa Rica, Bolivia and the Dominican Republic (sources in their packs). Names that
 * are words elsewhere (the German "nie", "run") are read in capitals only.
 * "Cédula profesional" is Mexico's licence to practise.
 * - `digits`: what a number near the name has, on its line or up to three lines below.
 * - `beside`: what one right beside it has, seven digits or more unless said, for one mistyped.
 * - `letters`: the codes with letters it may be ("PAB 123456", "GODE561231"): six digits are enough.
 * - `short`: its code has two to six digits ("BLB 44387"), which no other name takes.
 * - `account`: an amount beside it may be the account, so no currency lets a number off.
 * - `word`: also a word or a name elsewhere (PowerPoint, a copy, Ceará, India's NIT colleges), so away
 *   from it only a number together or in threes counts (`WRITTEN_WHOLE`), never part of a phone, and one
 *   in the lines below only when the name is alone in its line or cell.
 * - `heading`: a word so common that on its own line only a number right beside it counts.
 * - `written`: the ID's own way of writing, which counts near the name though a phone may be grouped so.
 * - `joined`: in the lines below, `digits` counts only run together, since phones there are in groups.
 * - `value`: what a number is when it is plainly the name's own value (`isOwnValue`).
 * - `notPhone`: also a place's short name before a phone, so beside it a part of a phone is let off.
 * - `alone`: below its name, only a number alone in its line or cell counts.
 * - `onLine`: `digits` for a number on the name's own line, where a phone is less likely.
 * - `form`: how the number must be written, wherever it is ("95% CI 1.12-1.88" is none).
 * - `bare`: in the lines below, only a number run together or dotted, never one written as a phone
 *   is; with 'cell', one alone in its cell.
 */
type Shape = Pick<RegExp, 'test'>;
type IdNaming = {
  name: string;
  flags: 'gu' | 'giu';
  digits?: Shape;
  onLine?: Shape;
  beside?: Shape;
  letters?: RegExp;
  short?: true;
  account?: true;
  word?: true;
  heading?: true;
  written?: RegExp;
  joined?: true;
  value?: RegExp;
  alone?: true;
  notPhone?: true;
  form?: RegExp;
  bare?: 'cell' | 'written';
};
const SEVEN_OR_MORE = /^\d{7,}$/;
const SIX_OR_MORE = /^\d{6,}$/;
const ANY_CODE = /./;
/**
 * Costa Rica's cédula as people write it: province, volume and entry ("1-1234-0567", "01 1234 0567").
 * Not "2-2345-6789", as Santiago's landlines are written, nor "1-613-584" without its zeros, as
 * Bogotá's and Quito's were and are ("1 234 5678", "02 234 5678"): those count right beside the name.
 */
const CR_CEDULA = /^0?(?:[13-8][ -]\d{4}|2[ -][01]\d{3})[ -]\d{4}$/;
/**
 * And run together, where phones stand too: "Cédula" and a phone below it start most resumes in
 * Colombia, Chile and Ecuador. So nine digits from 1 to 5 that are no landline of Portugal (2x) or
 * Chile (22 and 23, 32 to 35, 41 to 45, 51 to 58), or ten from 0 with a volume below 2000. Those
 * from 6 to 9 are mobiles in Spain, Chile and Peru, and count only right beside the name, or as its
 * own value (`CR_VALUE`).
 */
const CR_RUN_TOGETHER =
  /^(?:(?!2[1-9]|3[2-5]|4[1-35]|5[1-35-8])[1-5]\d{8}|0(?:[1-5][01]|80)\d{7})$/;
const CR_VALUE = /^0?[1-9]\d{8}$/;
/** Those digits, or an Ecuadorian cédula with its check digit. */
const orCedula = (digits: RegExp): Shape => ({
  test: (text) => digits.test(text) || cedulaNearName(text),
});
/** How a C.I. is written: together, in threes, or with its check digit apart. */
const CI_FORM = /^(?:\d{6,11}|\d{1,2}([. ])\d{3}\1\d{3}(?:[ .-]?\d)?|\d{7}-\d|\d{9}[ -]\d)$/;
const CI_DOTTED_FORM = new RegExp(`^\\d{5}$|^0?[1-9]-\\d{4}-\\d{4}$|${CI_FORM.source}`);
const ID_NAMES: readonly IdNaming[] = (() => {
  const number = '(?:n[úu]m(?:ero|\\.)?|n\\.?\\s?[º°o]\\.?|nro\\.?)';
  const caps = (...names: string[]) => names.map(CAPS_NAME).join('|');
  const licence =
    '(?:licencia|lic\\.?|permiso|carn[ée]t?|registro|pase|libreta)(?: nacional| federal)?(?: de)? (?:conducir|conducci[óo]n|manejo|manejar|chofer|conductor)|licencia tipo [A-G]\\d?|brevete|breve te';
  const tools =
    '[Gg]it\\p{L}*|[Dd]ocker|[Jj]enkins|[Kk]ubernetes|AWS|Azure|GCP|[Tt]erraform|[Aa]nsible|[Ll]inux|[Bb]ash|[Pp]ython|[Jj]ava\\p{L}*|[Aa]gile|[Ss]crum|[Tt]esting|[Dd]ev[Oo]ps|QA|SQL|CD';
  // "CI 250000 tests", "CI (1234567 builds)": counts, said of continuous integration.
  const notJobs =
    '(?!CI[\\s\\p{P}]{1,3}[\\d.,]+ (?:builds?|tests?|jobs?|pipelines?|runs?|deploy\\p{L}*|commits?)(?!\\p{L}))';
  const ivorian =
    '(?:Abidjan|Yamoussoukro|Bouak[ée]|Cocody|Plateau|Ivoire|Daloa|Korhogo|San[- ]P[ée]dro)(?: \\d\\d)? ?[,(|-]? ?';
  return [
    {
      name: `d ?\\.?\\s?n ?\\.?\\s?i\\.?(?:(?:\\/| o )ce)?|n\\.?\\s?i\\.?\\s?f\\.?|${number} de identificaci[óo]n fiscal`,
      flags: 'giu',
      digits: /^\d{7,8}$/,
      letters: /^[A-Z]?\d{7,8}[A-Z]?$/,
    },
    // Its first letter makes it one, so the German "nie" is no name of any number.
    {
      name: 'n\\.?\\s?i\\.?\\s?e\\.?',
      flags: 'giu',
      beside: /(?!)/,
      letters: /^[XYZ]\d{7}[A-Z]?$/,
    },
    {
      name: `documento (?:nacional )?de (?:identidad|identificaci[óo]n)|${number} (?:de )?(?:documento|identificaci[óo]n(?: tributaria)?|identi(?:dad|ficaci[óo]n) de extranjero)|pasaporte|carn[ée]t? de (?:identidad|extranjer[íi]a)|tarjeta de identidad|permiso (?:(?:por|de) protecci[óo]n temporal|(?:especial|temporal) de permanencia)|c\\.?u\\.?s\\.?p\\.?p\\.?|c[óo]digo de afiliado|clave de elector`,
      flags: 'giu',
      // Nine digits from 6 or 9 below it are a Spanish, Chilean or Peruvian mobile.
      digits: orCedula(/^(?:\d{7,8}|00\d{7}|[1-5]\d{8}|1\d{9}|\d{12})$/),
      onLine: orCedula(/^(?:\d{7,9}|1\d{9}|\d{12})$/),
      beside: SEVEN_OR_MORE,
      value: /^(?:\d{7,9}|1\d{9}|\d{11,12})$/,
      letters: ANY_CODE,
    },
    // With its class ("B1", "A-I"). Its number is a DNI or a cédula.
    {
      name: `(?:${licence})(?: (?:clase )?[A-E](?:-?(?:\\d|I{1,3}))?[a-c]?(?![\\p{L}\\p{N}]))?`,
      flags: 'giu',
      digits: orCedula(/^\d{8}$/),
      value: /^(?:[1-5]\d{8}|1\d{9}|\d{11}|\d{13})$/,
      letters: /^[A-Z]{1,4}\d{7,10}$/,
    },
    { name: 'cartilla', flags: 'giu', digits: /^\d{7}$/, letters: /^[A-Z]\d{7}$/ },
    {
      name: 'libreta (?:de servicio )?militar',
      flags: 'giu',
      digits: /^\d{7,11}$/,
      beside: SIX_OR_MORE,
    },
    {
      name: '(?:documento|doc\\.?)(?: (?:de )?identidad)?|identificaci[óo]n',
      flags: 'giu',
      digits: orCedula(/^(?:\d{7,8}|1\d{9})$/),
      beside: /^\d{7,10}$/,
      heading: true,
    },
    {
      name: 'c[ée]dula(?! prof)|c\\s?\\.\\s?c\\s?\\.(?!\\s?\\p{L})',
      flags: 'giu',
      digits: orCedula(/^(?:\d{6,8}|1\d{9})$/),
      beside: SIX_OR_MORE,
      letters: /^[A-Z]\d{9}$/,
    },
    // A Dominican one, of eleven digits. A US phone may start with 1, a British one 07, a Philippine
    // one 09, a Brazilian mobile has a 9 third and 591 is Bolivia's code: those only right below it.
    {
      name: 'c[ée]dula(?! prof)',
      flags: 'giu',
      digits: /^(?!0[79]|1|[2-9]\d9|591)\d{11}$/,
      beside: SIX_OR_MORE,
    },
    {
      name: 'c[ée]dula(?! prof)',
      flags: 'giu',
      digits: /^\d{11}$/,
      beside: SIX_OR_MORE,
      word: true,
      heading: true,
      alone: true,
    },
    // Bolivia's may have five digits.
    {
      name: '(?:c[ée]dula|carn[ée]t?) de identidad',
      flags: 'giu',
      digits: /^\d{6,8}$/,
      beside: /^\d{5,}$/,
    },
    {
      name: '[Cc]\\.\\s?[Ii]\\.?',
      flags: 'gu',
      digits: /^\d{6,8}$/,
      // Also Costa Rica's nine digits and the Dominican Republic's eleven.
      beside: /^(?:\d{5,9}|\d{11})$/,
      form: CI_DOTTED_FORM,
      word: true,
      alone: true,
    },
    // Also continuous integration and Côte d'Ivoire: never "CI/CD", in a table of tools, nor
    // before a word in small letters ("500000 CI jobs").
    {
      name: `(?<!(?:${tools}) ?[|,] ?)(?<!${ivorian})${notJobs}${caps('CI')}(?!:?,? [\\d.,]+${COUNTED_AFTER.source.slice(1)})(?! ?\\| ?(?:${tools})(?!\\p{L})|\\s?[/&-]\\s?\\p{L}|\\s(?!(?:es|el|n[úu]m|nro|n[.º°o]|de|del|expedid[oa]|emitid[oa]|ext)(?!\\p{L}))\\p{Ll})`,
      flags: 'gu',
      digits: /^\d{6,8}$/,
      beside: /^\d{6,8}$/,
      form: CI_FORM,
      letters: /^(?:E|[A-Z]{2})\d{6,8}$/,
      word: true,
      heading: true,
      alone: true,
      notPhone: true,
    },
    // In small letters also an Italian and a French word: seven digits only, the usual length.
    { name: '[Cc]i', flags: 'gu', beside: /^\d{7}$/, form: CI_FORM, notPhone: true },
    {
      name: 'carn[ée]t?',
      flags: 'giu',
      digits: /^\d{6,8}$/,
      beside: /^\d{5,8}$/,
      word: true,
      heading: true,
      alone: true,
    },
    { name: '[Cc][ée]d\\.?|C[EÉ]D\\.?', flags: 'gu', beside: /^\d{11}$/ },
    { name: 'registro nacional de contribuyentes', flags: 'giu', beside: /^(?:\d{9}|\d{11})$/ },
    // Ecuador's papers that carry the cédula's number.
    {
      name: `${caps('IESS')}|[Cc]arn[ée]t? (?:de discapacidad|del? (?:CONADIS|conadis))|[Cc]ertificado de votaci[óo]n|[Ll]icencia(?: no)?(?: profesional)? tipo [A-G]\\d?`,
      flags: 'gu',
      digits: { test: cedulaNearName },
      beside: { test: cedulaNearName },
    },
    {
      name: `${number} (?:de )?afiliad[oa] (?:al? |del? )?(?:bps|igss|iess)`,
      flags: 'giu',
      beside: /^\d{6,13}$/,
    },
    { name: caps('BPS'), flags: 'gu', beside: { test: uruguayCi } },
    // With its class, a licence has the number of the ID card.
    {
      name: 'licencia(?: de (?:conducir|manejo))? (?:(?:clase|categor[íi]a|tipo) )?[A-G]\\d?',
      flags: 'giu',
      // Nine digits from 6 are mobiles: "Licencia B | 612 345 678".
      beside: /^(?:\d{7}|[1-5]\d{8}|\d{11}|\d{13})$/,
      written: CR_CEDULA,
      heading: true,
    },
    // The Dominican tax number: a company's nine digits, or a person's cédula.
    {
      name: `${caps('RNC')}|registro nacional de contribuyentes`,
      flags: 'gu',
      digits: /^[1-5]\d{8}$/,
      beside: /^(?:\d{9}|\d{11})$/,
      word: true,
      heading: true,
      alone: true,
    },
    // Bolivia's pension number: eight digits in the only example.
    {
      name: `${caps('NUA', 'CUA')}|[Cc][óo]digo [ÚúUu]nico de [Aa]segurado|(?:[Nn][úu]mero|[Mm]atr[íi]cula) (?:[ÚúUu]nico )?de(?:l)? [Aa]segurado`,
      flags: 'gu',
      digits: /^\d{8}$/,
      word: true,
      heading: true,
      alone: true,
    },
    // Ecuador's and Uruguay's "cédula de identidad". "CI" is also continuous integration and the
    // Ivory Coast ("Abidjan, CI | 07 …"), so away from it only a right check digit counts.
    {
      name: '[Cc]\\.\\s?[Ii]\\.?',
      flags: 'gu',
      digits: { test: (text) => uruguayCi(text) || cedulaNearName(text) },
      beside: {
        test: (text) =>
          /^(?:\d{7,8}|(?:0[1-9]|1\d|2[0-4])[0-6]\d{7})$/.test(text) || ecuadorCedula(text),
      },
      form: CI_FORM,
      bare: 'written',
    },
    {
      name: `(?<!(?:${tools}) ?[|,] ?)(?<!${ivorian})${notJobs}(?:(?<!, )CI|(?<=, )CI(?! \\|))(?! ?\\| ?(?:${tools})(?!\\p{L}))(?! ?[/&-] ?CD)(?!:?,? [\\d.,]+${COUNTED_AFTER.source.slice(1)})`,
      flags: 'gu',
      digits: { test: (text) => uruguayCi(text) || cedulaNearName(text) },
      beside: orCedula(/^\d{7,8}$/),
      word: true,
      form: CI_FORM,
      bare: 'cell',
    },
    {
      name: `[Cc]i(?!:?,? [\\d.,]+${COUNTED_AFTER.source.slice(1)})`,
      flags: 'gu',
      beside: { test: (text) => uruguayCi(text) || cedulaNearName(text) },
    },
    // Uruguay's voting card: its series of three letters and a number.
    {
      name: 'cred(?:encial|\\.) c[íi]vica',
      flags: 'giu',
      beside: /(?!)/,
      letters: /^[A-Z]{3}(?:N\p{L}{0,6})?\d{2,6}$/u,
      short: true,
    },
    {
      name: `${caps('CC')}|[Cc]\\.\\s?[Cc]\\.(?=\\s?\\p{L})`,
      flags: 'gu',
      digits: /^(?:\d{7,8}|1\d{9})$/,
      beside: orCedula(/^(?:\d{6,8}|1\d{9})$/),
      word: true,
    },
    { name: caps('NUIP'), flags: 'gu', digits: /^(?:\d{6,8}|1\d{9})$/, word: true },
    // Ceará is "CE" too, and its engineers' council "CREA-CE".
    {
      name: `(?<!-)${caps('CE')}|[Cc]\\.\\s?[Ee]\\.`,
      flags: 'gu',
      digits: /^(?:\d{6,7}|\d{9})$/,
      beside: /^(?:\d{6,7}|\d{9})$/,
      word: true,
    },
    { name: caps('PPT', 'PTP', 'PEP'), flags: 'gu', digits: /^(?:\d{7,9}|\d{15})$/, word: true },
    // Also information technology: ten digits from 1, or a birth date (YYMMDD) and five more.
    {
      name: caps('TI'),
      flags: 'gu',
      digits: /^(?:1\d{9}|\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{5})$/,
      beside: /(?!)/,
      word: true,
    },
    {
      // Ten digits only from 1, a cédula's: an Indian mobile starts with 6 to 9.
      name: 'n\\.?i\\.?t\\.?',
      flags: 'giu',
      digits: /^(?:\d{7,9}|1\d{9,10})$/,
      word: true,
    },
    // A person's in Bolivia: the C.I. (seven or eight digits here), 01 and a digit from 1 to 9.
    {
      name: 'n\\.?i\\.?t\\.?',
      flags: 'giu',
      digits: /^\d{7,8}01[1-9]$/,
      word: true,
      heading: true,
    },
    {
      name: 'r ?\\.?u ?\\.?t\\.?|registro [úu]nico tributario|rol [úu]nico (?:nacional|tributario)|mi run',
      flags: 'giu',
      // Uruguay's has twelve digits: a number, 001 and a check digit.
      digits: /^(?:\d{7,9}|1\d{9,10}|\d{8}001\d)$/,
      word: true,
    },
    { name: caps('RUN'), flags: 'gu', digits: /^\d{7,9}$/, word: true },
    {
      name: 'r\\.?u\\.?c\\.?|registro [úu]nico de contribuyentes|c\\.?u\\.?i\\.?[lt]\\.?',
      flags: 'giu',
      // Ecuador's has thirteen digits: ten and the branch, 001 on.
      digits: /^(?:(?:1[0567]|2[0-7]|3[034])\d{9}|(?:[01]\d|2[0-4]|30)\d{8}00[1-9])$/,
    },
    // Only with their letters: "RFC 7231" is an internet standard.
    {
      name: 'r\\.?\\s?f\\.?\\s?c\\.?|registro federal de contribuyentes|curp|clave [úu]nica de registro de poblaci[óo]n',
      flags: 'giu',
      beside: /(?!)/,
      letters: ANY_CODE,
    },
    // The Social Security and the IMSS are employers too: twelve digits below them may be a phone.
    {
      name: `(?:${number} (?:de )?(?:la )?)?segur(?:idad|o) social|imss`,
      flags: 'giu',
      digits: /^\d{11}$/,
      beside: /^\d{10,12}$/,
    },
    // The Dominican one has nine digits.
    {
      name: 'nss',
      flags: 'giu',
      digits: /^\d{11}$/,
      beside: /^(?:\d{9}|\d{11,12})$/,
      value: /^[0-5]\d{8}$/,
      word: true,
    },
    {
      name: `${number} (?:de )?(?:la )?seguridad social`,
      flags: 'giu',
      beside: /^\d{9}$/,
    },
    // The bare name is an employer too, and nine digits from 6 on are mobiles.
    { name: 'segur(?:idad|o) social', flags: 'giu', beside: /^[1-5]\d{8}$/ },
    { name: `nuss|${number} de afiliaci[óo]n`, flags: 'giu', digits: /^\d{12}$/ },
    { name: caps('NAF'), flags: 'gu', digits: /^\d{12}$/ },
    {
      name: `n\\.\\s?s\\.\\s?s\\.|s\\.\\s?s\\.|${number} ss|seg\\. ?soc(?:ial|\\.)?`,
      flags: 'giu',
      beside: /^\d{11,12}$/,
    },
    { name: caps('SS'), flags: 'gu', beside: /^\d{11,12}$/ },
    {
      name: caps('INE', 'IFE'),
      flags: 'gu',
      digits: /^(?:\d{9}|\d{13})$/,
      letters: ANY_CODE,
      word: true,
    },
    {
      name: 'credencial (?:de elector|para votar)',
      flags: 'giu',
      digits: /^(?:\d{9}|\d{13})$/,
      letters: ANY_CODE,
    },
    { name: caps('IDMEX', 'OCR'), flags: 'gu', beside: /^(?:\d{9,10}|\d{13})$/ },
    // Their lengths tell them from phones: universities and chambers of commerce have these names too.
    {
      name: 'c\\.?b\\.?u\\.?|c\\.?v\\.?u\\.?|clave (?:bancaria|virtual) uniforme',
      flags: 'giu',
      digits: /^\d{22}$/,
      beside: /^\d{20,24}$/,
      account: true,
    },
    {
      name: `c\\.?c\\.?i\\.?|cuenta interbancari[oa]|c[óo]digo interbancario`,
      flags: 'giu',
      digits: /^\d{20}$/,
      beside: /^\d{18,22}$/,
      account: true,
    },
    {
      name: 'clabe|clave bancaria estandarizada',
      flags: 'giu',
      digits: /^\d{18}$/,
      beside: /^\d{10,20}$/,
      account: true,
    },
    {
      name: `${number} (?:de )?cuenta|cuenta (?:bancaria|corriente|sueldo|rut|de ahorros?|de n[óo]mina)|cuentarut|cuenta vista|cta\\.?(?: ?(?:cte|corriente|ahorros?|bancaria)\\.?)?|cajas? de ahorros?`,
      flags: 'giu',
      digits: /^\d{9,22}$/,
      account: true,
    },
    // A customer's too, and "cuenta con" is "has".
    {
      name: '(?:cuenta(?: ahorros?)?|ahorros?)(?: (?:bbva|banamex|banorte|bancolombia|bcp|interbank|santander|scotiabank|pichincha|produbanco|brou))?',
      flags: 'giu',
      beside: /^\d{7,22}$/,
      account: true,
    },
    {
      name: 'account n(?:umber|o\\.?)',
      flags: 'giu',
      digits: /^\d{9,22}$/,
      account: true,
      heading: true,
    },
    // Only right beside it: short, or common elsewhere.
    {
      name: `[Cc][Cc]\\.?(?! [\\d.,]+${COUNTED_AFTER.source.slice(1)})|[Cc][ée]d\\.?|C[EÉ]D\\.`,
      flags: 'gu',
      beside: orCedula(/^(?:\d{7,8}|1\d{9})$/),
    },
    {
      name: `identificad[oa] con|identidad|carn[ée]t?(?: ext\\.?| [A-E]\\d?| (?:del? )?conadis)?|${number} (?:de )?afiliado|libreta (?:de enrolamiento|c[íi]vica)|${caps('CPP')}`,
      flags: 'giu',
    },
    {
      name: `L\\.\\s?[EC]\\.|C\\.\\s?I\\.(?: Polic[íi]a Federal)?|${caps('LE', 'LC')}`,
      flags: 'gu',
      beside: /^\d{7,8}$/,
    },
    {
      name: 'licencia(?: clase [A-E])?(?: federal)?(?: [A-E])?',
      flags: 'giu',
      beside: /^\d{8}$/,
      letters: /^[A-Z]{1,3}\d{8}$/,
      heading: true,
    },
    {
      name: `${number} de soporte|tie|tarjeta (?:de residencia|sanitaria)|essalud|autogenerado|afp(?: \\p{L}+)?`,
      flags: 'giu',
      beside: /(?!)/,
      letters: ANY_CODE,
      heading: true,
    },
    {
      name: 'tarjeta(?: de (?:d[ée]bito|cr[ée]dito))?',
      flags: 'giu',
      beside: /^\d{15,16}$/,
    },
    // Guatemala. "600 dpi" is a resolution, and "cui" an Italian word, so only their thirteen digits.
    {
      name: `(?<!(?:^|[^\\d ] ?)\\d{2,4} ?)dpi|d\\.\\s?p\\.\\s?i\\.?|cui|c\\.\\s?u\\.\\s?i\\.?`,
      flags: 'giu',
      digits: /^\d{13}$/,
      beside: /^\d{12,14}$/,
      word: true,
    },
    {
      name: `documento personal de identificaci[óo]n|c[óo]digo [úu]nico de identificaci[óo]n|c[ée]dula de vecindad|${licence}`,
      flags: 'giu',
      digits: /^\d{13}$/,
      written: CR_CEDULA,
    },
    { name: 'pasaporte', flags: 'giu', digits: /^\d{15}$/ },
    { name: 'n\\.?i\\.?t\\.?', flags: 'giu', letters: /^\d{6,11}K$/, word: true },
    // Employers too, so eight digits beside a bare name, or eleven with +502, are a phone.
    {
      name: 'igss|i\\.g\\.s\\.s\\.|irtra',
      flags: 'giu',
      digits: /^\d{13}$/,
      beside: /^(?:\d{9}|\d{12,13})$/,
      value: /^\d{9}$/,
      word: true,
    },
    {
      name: `${number} (?:de )?(?:afiliaci[óo]n )?(?:al? |del? )?(?:igss|irtra)|(?:igss|irtra) ${number}|(?:afiliaci[óo]n|carn[ée]t?) (?:al? |del? )?(?:igss|irtra)`,
      flags: 'giu',
      digits: /^(?:\d{9}|\d{13})$/,
      beside: SIX_OR_MORE,
    },
    // Costa Rica.
    // "Cédula vigente 0112340567", but not "Cédula vigente | 612 345 678", which may be a phone.
    {
      name: 'c[ée]dula(?! prof)(?:(?: (?:de identidad|costarricense|tica|f[íi]sica|nacional|personal|vigente|actual)){1,4}(?!\\s*[,;|–—-]))?',
      flags: 'giu',
      digits: CR_RUN_TOGETHER,
      beside: /^\d{6,10}$/,
      written: CR_CEDULA,
      joined: true,
      value: CR_VALUE,
    },
    // Run together, a company's number looks like a Colombian mobile ("3101234567").
    {
      name: 'c[ée]d(?:ula|\\.?) jur[íi]dica',
      flags: 'giu',
      beside: /^[2-5]\d{9}$/,
      written: /^[2-5][ -]\d{3}[ -]\d{6}$/,
    },
    {
      name: 'c[ée]d\\.?(?: (?:f[íi]s|jur|res)\\.?)?',
      flags: 'giu',
      beside: /^(?:0?[1-8]\d{8}|3\d{9}|1\d{10,11})$/,
      written: CR_CEDULA,
      value: CR_VALUE,
    },
    {
      name: 'documento|identificaci[óo]n|identidad|segur(?:idad|o) social',
      flags: 'giu',
      beside: /(?!)/,
      written: CR_CEDULA,
      value: /^(?:0?[1-9]\d{8}|\d{11}|\d{13})$/,
    },
    {
      name: `dimex|c[ée]dula de residen(?:cia|te)|documento (?:de (?:identidad|identificaci[óo]n) )?migratorio|${number} de residencia`,
      flags: 'giu',
      digits: /^1\d{10,11}$/,
    },
    {
      name: `${caps('NITE')}|[Ii]dentificaci[óo]n [Tt]ributari[oa] [Ee]special`,
      flags: 'gu',
      digits: /^31[23]0\d{6}$/,
      beside: /^3\d{9}$/,
      word: true,
    },
    {
      name: `${number} (?:de )?(?:la )?(?:asegurad[oa]|ccss)|asegurad[oa] ${number}|carn[ée]t? de asegurad[oa]`,
      flags: 'giu',
      digits: new RegExp(`${CR_RUN_TOGETHER.source}|^1\\d{10,11}$`),
      written: CR_CEDULA,
      joined: true,
      value: new RegExp(`${CR_VALUE.source}|^1\\d{10,11}$`),
    },
    { name: caps('CCSS'), flags: 'gu', beside: /^(?:[1-8]\d{8}|1\d{11})$/ },
    // Both countries' names for accounts. Costa Rica's "cuenta cliente" has seventeen digits (unverified).
    {
      name: '(?:cuenta|cta\\.?) cliente',
      flags: 'giu',
      digits: /^\d{15,22}$/,
      account: true,
    },
    {
      name: '(?:cuenta|cta\\.?) (?:monetaria|de dep[óo]sitos monetarios)',
      flags: 'giu',
      digits: /^\d{9,22}$/,
      account: true,
    },
    {
      name: '(?<!(?:ejecutiv[oa]s?|oficial|gerente|asesora?|analista) de )(?:cuenta|cta\\.?)(?: de ahorros?)? (?:en (?:el )?)?(?:banco )?(?:bac|bam|banrural|industrial|bcr|bn|nacional|popular|guayaquil|pac[íi]fico|ita[úu]|uni[óo]n|bnb|bisa|mercantil|banreservas|reservas|bhd)',
      flags: 'giu',
      beside: /^\d{7,22}$/,
      account: true,
    },
  ];
})();
type IdName = Omit<IdNaming, 'name' | 'flags' | 'beside'> & { named: RegExp; beside: Shape };
const NAMED_IDS: IdName[] = ID_NAMES.map(({ name, flags, beside = SEVEN_OR_MORE, ...id }) => ({
  // A digit may be right before it ("45678912DNI") or "Nro.", but not another letter's dot ("S.C.C.").
  named: new RegExp(
    `(?<!\\p{L})(?:(?<!\\p{L}\\.)|(?<=(?<!\\p{L})(?:[Nn][Oo]?|[Nn][Rr][Oo]|[Nn][UuÚú][Mm]|[Dd][Oo][Cc])\\.))(?:${name})(?!\\p{L})`,
    flags,
  ),
  beside,
  ...id,
}));

const CURRENCY_WORD =
  '(?<!\\p{L})(?:COP|PEN|USD|EUR|BOB|DOP|BRL|MXN|CLP|ARS|CRC|GTQ|colones|quetzales|pesos|soles|euros?|d[óo]lares|dollars|reais)(?!\\p{L})';
const ID_CURRENCY = `(?:[$€£₡]|S\\/\\.?|(?<!\\p{L})Bs\\.?(?!\\p{L})|${CURRENCY_WORD})`;
const PHONE_WORD =
  '(?<!\\p{L})(?:cel(?:ular)?|m[óo]vil|tel(?:[ée]fono|f)?|tfno|tlfn?o?|whatsapp|phone|mobile)(?!\\p{L})';
/**
 * What may stand between a name and its number and still be right beside it: signs, "n.º", "es el". No
 * character fits two of these ("$" is a sign only, "S/" an S and a sign), or a row of them takes forever.
 */
const BESIDE = new RegExp(
  `^(?:[^\\p{L}\\p{N}]|\\((?:19|20)\\d{2}\\)|(?:n[úu]m(?:ero)?|number|nro|n\\.?\\s?[º°o]|es|el|mi)(?!\\p{L})|S(?=\\/)|${CURRENCY_WORD}|${PHONE_WORD})*$`,
  'iu',
);
/** Whether a name ends right before a number, or starts right after it. */
const isBeside = ({ named }: IdName, before: string, after: string) =>
  [...before.matchAll(named)].some(({ 0: name, index }) =>
    BESIDE.test(before.slice(index + name.length)),
  ) || [...after.matchAll(named)].some(({ index }) => BESIDE.test(after.slice(0, index)));
/** Whether a cell or line is only names ("DNI:", "Número de DNI", "Documento: C.C.", "NIT del titular"). */
const isOnlyName = ({ named }: IdName, text: string) =>
  text.length < 80 &&
  text.search(named) >= 0 &&
  BESIDE.test(
    NAMED_IDS.reduce((rest, one) => rest.replace(one.named, ' '), text).replace(
      / de(?= |$)| (?:del titular|de la (?:empresa|persona))$/giu,
      ' ',
    ),
  );
/** The names in a line. */
const idNamesIn = (line: string) => NAMED_IDS.filter(({ named }) => line.search(named) >= 0);

const DAY = '(?:0?[1-9]|[12]\\d|3[01])';
const MONTH = '(?:0?[1-9]|1[0-2])';
const YEAR = '(?:19|20)\\d{2}';
const DATE_GAP = ' ?[./-] ?';
const A_DATE = `(?:(?:${DAY}${DATE_GAP}${MONTH}|${MONTH}${DATE_GAP}${DAY})${DATE_GAP}${YEAR}|${YEAR}${DATE_GAP}${MONTH}(?:${DATE_GAP}${DAY})?|(?:${MONTH}${DATE_GAP})?${YEAR})`;
/** Dates or years, one to four, since more could take the pattern very long ("31/12/2027", "2019 - 2023"). */
const DATES = `${A_DATE}(?:(?: ?[/|-] ?| )${A_DATE}){0,3}`;
const ONLY_DATES = new RegExp(`^${DATES}$`);
const AMOUNT = '(?<!\\d[., ]?)(?:\\d{1,3}(?:[., ]\\d{3})+|\\d{1,9})(?:[.,]\\d{2})?(?!\\d)';
/**
 * What a number near a name may be instead, each only for the digits it covers. The phones are a closed
 * list of layouts: after an area code in brackets, grouped as phones are, with a leading 0 or 1, after
 * "+", or a Spanish, Mexican, Colombian or Peruvian one after a phone word.
 */
const letOffs = (...sources: string[]) =>
  // In a lookahead, so one that overlaps the last is found too.
  sources.map((source) => new RegExp(`(?=(?<found>${source}))`, 'giu'));
const DATE_SPANS = letOffs(`(?<!\\d)${DATES}(?!\\d)`);
/** The groups of phones, each with a space, dot or dash between them. */
const PHONE_GROUPS = [
  '55',
  '244',
  '3222',
  '2322',
  '334',
  '434',
  '344',
  '56',
  '44',
  '22222',
  '144',
  '254',
  '53',
  '3335',
]
  .map((groups) => [...groups].map((length) => `\\d{${length}}`).join('[ .-]'))
  .join('|');
const PHONE_SPANS = letOffs(
  '\\((?:\\d{2,3}|0\\d{3})\\)[ -]?\\d(?:[ -]?\\d){5,8}(?!\\d)',
  `(?<!\\d[ .-]?)(?:${PHONE_GROUPS}|\\d{3}(?<sign>[ -])\\d{3}\\k<sign>\\d{3})(?![ .-]?\\d)`,
  '(?<!\\d[ .-]?)(?:1[ .-]\\d{3}[ .-]\\d{3}[ .-]\\d{4}|(?=0(?:[ /-]?\\d){8,10}(?!\\d))0\\d{2,4}[ /-]\\d{3,8}(?:[ -]\\d{2,4}){0,2})(?![ .-]?\\d)',
  '(?<![\\p{L}\\p{N}])\\+\\(?\\d(?:[ ()./-]{0,3}\\d){9,12}(?!\\d)',
  `${PHONE_WORD}[\\s:.#]*\\(?(?:[6-9](?:[ ().-]{0,2}\\d){8}|[2-9](?:[ ().-]{0,2}\\d){9})(?!\\d)`,
);
/** Digits of an email address or a link, and a count of things. */
const TEXT_SPANS = letOffs(
  EMAIL.source,
  '(?:https?:\\/\\/|www\\.|(?<![\\p{L}\\p{N}.-])[a-z\\d][a-z\\d.-]{0,99}\\.(?:com|org|net|io|dev|me|app|info|edu|gov|(?!no)[a-z]{2})\\/)\\S*',
  AMOUNT + COUNTED_AFTER.source.slice(1),
);
/** An amount with its own currency or "%": a sign that leads on to another number is that one's. */
const MONEY_SPANS = letOffs(
  `(?<!\\d ?)(?<!${ID_CURRENCY} ?)(?:${ID_CURRENCY} ?)+${AMOUNT}`,
  `${AMOUNT} ?(?:%|(?:de )?(?:${ID_CURRENCY} ?)+(?! ?(?:\\d|${ID_CURRENCY})))`,
);

/** Digits with up to three signs or spaces between two of them, over a table's cells too. */
const GROUPED_DIGITS = /\d(?:(?:[,_'’]|[ ./|-]{1,3})?\d)*/g;
/** One to four capitals, then a number ("PAB 123456"), and letters and digits together. */
const CODES = [
  /(?<![\p{L}\p{N}.])[A-ZÑ&]{1,4}[ .-]?\d(?:[ ./-]?\d){5,11}(?!\d)/gu,
  /[\p{L}\d&]+(?:[.-][\p{L}\d&]+)*/gu,
  // Peru's CUSPP.
  /(?<![\p{L}\d])\d ?\d{5} ?[A-Z]{5} ?\d(?![\p{L}\d])/gu,
];
/** The voting card of Uruguay ("BLB 44387", "BLB N.º 44387"), with fewer digits than other codes. */
const SHORT_CODE =
  /(?<![\p{L}\p{N}.])[A-Z]{3}(?:[ .-]{1,3}|,? ?(?:n[úu]mero|nro|n[ºo°]?)\.? ?)?\d{2,6}(?!\d)/giu;
type IdNumber = {
  digits: string;
  /** A `SHORT_CODE`: only for the names that have such codes. */
  short?: true;
  /** A code's letters and digits, without signs, in capitals. */
  code?: string;
  /** Together or in threes, and no part of a longer number: only dates may be beside it. */
  whole: boolean;
  /** Nothing but dates in the same run of numbers. */
  lone: boolean;
  from: number;
  start: number;
  end: number;
};
const WRITTEN_WHOLE =
  /^(?:\d+|\d{1,3}(?:([ .,/-])\d{3})(?:\1\d{3})*|\d{4} \d{4} \d{5}|\d{4}[ .-]\d{5}[ .-]\d{4}|\d{2} \d{2} \d{2} \d{4} \d)(?:-\d)?$/;
/** "1.012.345.678", "990101-12345" or ten digits together: whole, whatever number is beside it. */
const SURELY_WHOLE = /^(?:\d{1,3}(?:\.\d{3}){2,}|\d{6}-\d{5}|\d{10,})$/;
const isNothingOrDates = (line: string, from: number, to: number) => {
  if (to - from > 60) return false;
  const rest = line.slice(from, to).replace(/^\D+|\D+$/g, '');
  return rest === '' || ONLY_DATES.test(rest);
};
/** Every number of a line that may be an ID: each run's groups in every way, and codes. */
function idNumbers(line: string): IdNumber[] {
  const numbers: IdNumber[] = [];
  for (const { 0: run, index } of line.matchAll(GROUPED_DIGITS)) {
    const groups = [...run.matchAll(/\d+/g)];
    for (const [at, first] of groups.entries()) {
      let digits = '';
      for (let to = at; to < groups.length && digits.length < 22; to++) {
        digits += groups[to]![0];
        const start = index + first.index;
        const end = index + groups[to]!.index + groups[to]![0].length;
        // "10,000,000" holds no "000,000".
        const cut =
          (/^\d{3}$/.test(first[0]) && /\d[.,]$/.test(line.slice(Math.max(0, start - 2), start))) ||
          /^[.,]\d{3}(?!\d)/.test(line.slice(end, end + 5));
        // In a table, by itself in its cell: "4567890 | 71234567" are two numbers. Dates beside a
        // number take 60 characters at most, so no cell's edge is looked for further off.
        const left = Math.max(index, start - 61);
        const right = Math.min(index + run.length, end + 61);
        const edge = line.slice(end, right).indexOf('|');
        const lone =
          (left === index || line.slice(left, start).includes('|')) &&
          (right === index + run.length || edge >= 0) &&
          isNothingOrDates(line, left + line.slice(left, start).lastIndexOf('|') + 1, start) &&
          isNothingOrDates(line, end, edge < 0 ? right : end + edge);
        if (digits.length >= 5 && !cut)
          numbers.push({
            digits,
            whole:
              SURELY_WHOLE.test(line.slice(start, end)) ||
              (lone && WRITTEN_WHOLE.test(line.slice(start, end))),
            lone,
            from: start,
            start,
            end,
          });
      }
    }
  }
  for (const { 0: code, index: from } of CODES.flatMap((codes) => [...line.matchAll(codes)])) {
    const digits = digitsOf(code);
    if (digits.length < 6 || digits.length > 12 || !/\p{L}/u.test(code)) continue;
    // "DNI 250000": the name is no part of the number.
    const letters = /^\p{L}*/u.exec(code)![0];
    if (NAMED_IDS.some((id) => isOnlyName(id, letters))) continue;
    const start = from + code.search(/\d/);
    numbers.push({
      digits,
      code: code.replace(/[^\p{L}\d]/gu, '').toUpperCase(),
      whole: true,
      lone: true,
      from,
      start,
      end: from + code.search(/\d\D*$/) + 1,
    });
  }
  for (const { 0: code, index: from } of line.matchAll(SHORT_CODE)) {
    if (NAMED_IDS.some((id) => isOnlyName(id, code.slice(0, 3)))) continue;
    // "del 2019" is a word and a year.
    if (!/^[A-Z]{3}/.test(code) && digitsOf(code).length < 5) continue;
    numbers.push({
      digits: digitsOf(code),
      code: code.replace(/[^\p{L}\d]/gu, '').toUpperCase(),
      short: true,
      whole: true,
      lone: true,
      from,
      start: from + code.search(/\d/),
      end: from + code.length,
    });
  }
  return numbers;
}

/** A number that goes on, or a phone's word or country code, right before one written as an ID is. */
const NOT_OWN_WRITING = new RegExp(`(?:\\d[ .-]|\\+\\d{1,3}[ .-]?|${PHONE_WORD}[\\s:.#]*)$`, 'iu');
/** A phone's word, or an area code in brackets, right before a number. */
const CALLED = new RegExp(
  `(?:${PHONE_WORD}[\\s:.#+(]*(?:\\d{1,4}[ .-])?|\\(\\d{2,4}\\)[ .-]?)$`,
  'iu',
);
/** "1-404-555-0142", as long as a DIMEX. */
const US_PHONE = /^1([ .-])\d{3}\1\d{3}\1\d{4}$/;
/** Whether a number has its line or cell to itself, but for a complement or two letters ("LP"). */
const isAloneInCell = (line: string, start: number, end: number) =>
  /(?:^|\|)[^\p{L}\p{N}]*$/u.test(line.slice(Math.max(0, start - 40), start)) &&
  /^(?:[ .-]?(?:[A-Z]{1,2}|\d[A-Z])){0,2}[^\p{L}\p{N}|]*(?:$|\|)/u.test(line.slice(end, end + 40));

/** Where a name was, for a number: on its line, in the lines above it, or alone on the one right above. */
type NamePlace = 'line' | 'lines above' | 'above' | 'labels above';
/**
 * Whether a line holds a number of an ID: with its digits, and no date, phone, amount, count, email
 * address or link. Right beside the name only a date is let off.
 */
/** As a cédula is written, whatever its check digit: "1.234.567-3", "1 234 567 3", "1714307104". */
const CEDULA_WRITTEN = /^(?:\d{1,2}([ .]?)\d{3}\1\d{3}(?:[ .-]?\d)?|\d{9}[ -]?\d)$/;
/** A French phone's pairs and a Uruguayan landline: no cédula is written so. */
const NOT_CEDULA = /^(?:\d\d(?: \d\d){2,}|\d{4} \d{4})$/;
/** Whether a number is run together or dotted ("1.234.567-2", "0912345675"), and all of its cell. */
const isBare = (line: string, start: number, end: number, how: 'cell' | 'written') =>
  /^(?:\d[\d.]*-?\d|\d \d{3} \d{3}[ .-]?\d)$/.test(line.slice(start, end)) &&
  !/^\d{5}-/.test(line.slice(start, end)) &&
  (how === 'written' ||
    (/(?:^|\|)\s*$/.test(line.slice(Math.max(0, start - 9), start)) &&
      /^\s*(?:\||$)/.test(line.slice(end, end + 9))));

function idReader(line: string): (id: IdName, place: NamePlace) => boolean {
  const numbers = idNumbers(line);
  /** For each place in the line, how far the spans that start there or before it reach. */
  const spansOf = (kinds: RegExp[]) => {
    const reach = new Array<number>(line.length + 1).fill(0);
    for (const kind of kinds)
      for (const { index, groups } of line.matchAll(kind))
        reach[index] = Math.max(reach[index]!, index + groups!.found!.length);
    for (let at = 1; at < reach.length; at++) reach[at] = Math.max(reach[at]!, reach[at - 1]!);
    return reach;
  };
  const dates = spansOf(DATE_SPANS);
  const phones = spansOf(PHONE_SPANS);
  const texts = spansOf(TEXT_SPANS);
  const money = spansOf(MONEY_SPANS);
  return (id, place) =>
    numbers.some(({ digits, code, short, whole, lone, from, start, end }) => {
      if (short !== id.short) return false;
      const isIn = (reach: number[]) => reach[start]! >= end;
      if (isIn(dates)) return false;
      // "Tel. 71234567" below a name is no value of it.
      if (place !== 'line' && CALLED.test(line.slice(Math.max(0, start - 30), start))) return false;
      const own =
        !code &&
        id.written?.test(line.slice(start, end)) === true &&
        !NOT_OWN_WRITING.test(line.slice(Math.max(0, start - 30), start)) &&
        !/^[ .-]\d/.test(line.slice(end));
      if (id.form && !code && !id.form.test(line.slice(start, end))) return false;
      if (id.bare && place !== 'line' && !isBare(line, start, end, id.bare)) return false;
      if (id.bare && NOT_CEDULA.test(line.slice(start, end))) return false;
      if (id.bare === 'cell' && /\p{Sc} ?$/u.test(line.slice(0, start))) return false;
      // Beside "C.I." and "CI", a wrong check digit is a mistyped cédula only when written as one
      // and not after a comma: "Jenkins, CI, 29411663" may be a landline.
      if (
        id.bare &&
        place === 'line' &&
        !id.digits?.test(digits) &&
        (!CEDULA_WRITTEN.test(line.slice(start, end)) ||
          /,[^\p{L}\d]*$/u.test(line.slice(Math.max(0, start - 9), start)))
      )
        return false;
      // Ten digits below a name are Ecuador's cédula only run together, or with its last digit
      // apart: "06 42 05 81 76" and "(310) 481-0194" are phones. Colombia's start with 1.
      if (
        place !== 'line' &&
        !id.account &&
        !code &&
        !own &&
        /^[02-9]\d{9}$/.test(digits) &&
        !/^\d{9}[ -]?\d$/.test(line.slice(start, end))
      )
        return false;
      const shape = place === 'line' ? (id.onLine ?? id.digits) : id.digits;
      const spread = id.joined && place !== 'line' && /\D/.test(line.slice(start, end));
      const fits = code ? id.letters?.test(code) : own || (!spread && shape?.test(digits));
      // Also from one phone into the next. An account's sixteen digits or more are longer than phones.
      const isPhone = !own && (isIn(phones) || (phones[start]! > start && phones[end - 1]! >= end));
      if (place === 'labels above')
        return (
          fits &&
          (whole || own) &&
          !isPhone &&
          line.replace(/[^\p{L}\d]/gu, '').toUpperCase() === (code ?? digits)
        );
      // "2204 5198" is a phone: no cédula is written so.
      if (
        id.alone &&
        (/^\d{4}[ -]\d{4}$/.test(line.slice(start, end)) ||
          (place !== 'line' && !isAloneInCell(line, start, end)))
      )
        return false;
      // Not "+55 11 91234 5678" or "1-404-555-0142", as long as a CUI or a DIMEX.
      const abroad =
        digits.length >= 11 && (line[start - 1] === '+' || US_PHONE.test(line.slice(start, end)));
      if (place === 'above' && fits && lone && !abroad) return true;
      const near =
        fits &&
        (whole || own || !id.word) &&
        !line.slice(start, end).includes('|') &&
        !(isPhone && digits.length < 16) &&
        !isIn(texts) &&
        (id.account || !isIn(money));
      if (near && !(place === 'line' && id.heading)) return true;
      if (id.notPhone && isPhone && phones[start]! > end) return false;
      if (place !== 'line' || !(code ? fits : fits || id.beside.test(digits))) return false;
      return isBeside(id, line.slice(Math.max(0, from - 200), from), line.slice(end, end + 200));
    });
}

/**
 * Whether a whole line or cell is a number that is a name's own value: right below the name alone on
 * its line, or in the column the name heads. Not with a phone's word, "+" or brackets.
 */
const isOwnValue = ({ value }: IdName, text: string) =>
  value !== undefined &&
  /^\d[\d .-]*$/.test(text) &&
  !US_PHONE.test(text) &&
  value.test(digitsOf(text));

/** A number that may be an ID's, once dates, years and classes are out ("Pasaporte (vence 2030)"). */
const FIVE_DIGITS = /\d(?:[ ./-]?\d){4}/;
const EVERY_DATE = new RegExp(`(?<!\\d)${DATES}(?!\\d)`, 'g');
/** A phone's word: the number after it is a phone. */
const OWNS_NUMBER = new RegExp(PHONE_WORD, 'iu');
/** How many lines below its name a number is looked for, and below a label alone on its line. */
const ID_LINES = 3;
const LABEL_LINES = 15;
/**
 * Which lines of a text hold an ID number or account of those countries, for answers and imported
 * resumes alike: one by its check digit or shape, or a name and a number that fits it
 * (`idReader`) on one line, whatever is between them, or the number in the next few lines. A name in a
 * table's row heads a column, so it goes on: each row with a number renews it. A label alone on its line
 * waits longer, since a PDF's text may hold all labels first and then all values. An ordinary line
 * lost now and then is accepted.
 */
function idLines(text: string): boolean[] {
  // `column`: the cell of a table's heading row that is only the name, of `width` cells.
  type Waiting = {
    left: number;
    labels: number;
    table: boolean;
    column: number;
    width: number;
    /** Which cells of that row name a phone. */
    phones: boolean[];
    /** Which label of the text the name is: "Pasaporte" below "DNI" is the next one. */
    label: number;
  };
  const waiting = new Map<IdName, Waiting>();
  let above: IdName[] = [];
  let labels = 0;
  /** A label such as "Celular", alone on its line, whose number is still to come. */
  let phoneLabel = Infinity;
  return text.split('\n').map((written) => {
    const cells = written.trim().split(SEPARATOR).map(plainValue);
    const line = cells.join(' | ');
    if (!/[\p{L}\p{N}]/u.test(line)) return false;
    const holds = /\d/.test(line) ? idReader(line) : () => false;
    const readers = new Map<number, ReturnType<typeof idReader>>();
    /**
     * A name that heads a column is read in its own cell. When that holds no number the row may be
     * shifted, so then in the others, but for those a phone's word heads.
     */
    const inColumn = ({ column, width, phones }: Waiting) => {
      if (column < 0 || cells.length === 1 || cells.length !== width) return holds;
      if (!readers.has(column)) {
        const own = cells[column]!;
        const rest = cells.map((cell, at) => (phones[at] ? '' : cell)).join(' | ');
        readers.set(
          column,
          idReader(digitsOf(own).length >= 5 && !ONLY_DATES.test(own) ? own : rest),
        );
      }
      return readers.get(column)!;
    };
    let named = false;
    const takers = new Set<IdName>();
    let first = Infinity;
    for (const [id, name] of waiting) {
      const taken =
        (above.includes(id) && (inColumn(name)(id, 'above') || isOwnValue(id, line))) ||
        (name.left > 0 &&
          cells.length > 1 &&
          cells.length <= name.width &&
          isOwnValue(id, cells[name.column] ?? '')) ||
        (name.left > 0
          ? // A phone beside an email address is a contact line, but in a table.
            (name.table || !line.includes('@')) && inColumn(name)(id, 'lines above')
          : holds(id, 'labels above'));
      if (!taken) continue;
      named = true;
      takers.add(id);
      if (!name.table) first = Math.min(first, name.label);
    }
    // One number is one label's: "DNI", "Pasaporte" and then two numbers. When only a later label
    // knows its shape, any of them may be next, so all wait on.
    let earliest = Math.min(first, phoneLabel);
    for (const { table, labels: wait, label } of waiting.values())
      if (!table && wait > 0) earliest = Math.min(earliest, label);
    for (const [id, name] of waiting) {
      const taken = takers.has(id) && (name.table || (name.label === first && first === earliest));
      name.left = !taken ? name.left - 1 : name.table ? ID_LINES : 0;
      // A number alone on its line is the name's: the next one is a phone. After any other, a name
      // waits on for a number alone on its line.
      const found = taken && !name.table;
      name.labels = !found
        ? name.labels - 1
        : /\p{L}{3}/u.test(line)
          ? Math.max(name.labels - 1, ID_LINES)
          : 0;
      if (Math.max(name.left, name.labels) <= 0) waiting.delete(id);
    }
    if (/\d/.test(line)) {
      if (FIVE_DIGITS.test(line)) phoneLabel = Infinity;
    } else if (line.length < 40 && OWNS_NUMBER.test(line))
      phoneLabel = Math.min(phoneLabel, ++labels);
    above = [];
    const names = idNamesIn(line).map((id) => {
      const last = [...line.matchAll(id.named)].at(-1)!;
      return { id, taken: holds(id, 'line'), at: last.index, to: last.index + last[0].length };
    });
    names.sort((a, b) => a.at - b.at);
    const found = names.some(({ taken }) => taken);
    named ||= found;
    let reach = -1;
    for (const { id, taken, at, to } of names) {
      // "Cédula de identidad" and "Documento: DNI" are one label, "DNI / Pasaporte" two.
      if (
        reach < 0 ||
        (at >= reach && !/^[\s:.(]*(?:del?\s)?[\s:.(]*$/iu.test(line.slice(reach, at)))
      )
        labels++;
      reach = Math.max(reach, to);
      const alone = isOnlyName(id, line);
      // "Pasaporte RD1234567 - RNC:"
      const asks = found && /:\s*$/.test(written) && /^[\s:]*$/.test(line.slice(to));
      if (alone || asks) above.push(id);
      const table = cells.length > 1 || (waiting.get(id)?.table ?? false);
      const waits =
        alone || asks || !(id.word || id.heading) || cells.some((cell) => isOnlyName(id, cell));
      // "Cédula | 1-1234-0567 | Heredia" heads no column.
      const column = /\d/.test(line) ? -1 : cells.findIndex((cell) => isOnlyName(id, cell));
      // "DNI: 45678912" has its number, whichever row of `ID_NAMES` read it: a phone comes next.
      // One before it is its own only when no other name or phone's word is there.
      const before = line.slice(0, at);
      const has =
        !table &&
        found &&
        (FIVE_DIGITS.test(line.slice(to).replace(EVERY_DATE, ' ')) ||
          (taken && !OWNS_NUMBER.test(before) && idNamesIn(before).length === 0));
      if (has) waiting.delete(id);
      else if (waits)
        waiting.set(id, {
          column,
          width: cells.length,
          phones: cells.map((cell) => OWNS_NUMBER.test(cell)),
          left: ID_LINES,
          labels: alone ? LABEL_LINES : 0,
          table,
          label: labels,
        });
    }
    return (
      named ||
      cells.some(holdsNit) ||
      cells.some(holdsEcuadorId) ||
      cells.some(holdsUruguayCi) ||
      holdsRuc(line) ||
      holdsDni(line) ||
      holdsNuss(line) ||
      holdsMexicanId(line) ||
      holdsCui(line) ||
      holdsDoCedula(line) ||
      holdsSpanishAccount(line)
    );
  });
}

/** A label of a birth date, in the languages of most forms; the packs' own too (`namesBirthDate`). */
const BIRTH_LABEL =
  /(?<![\p{L}\p{N}])(?:date of birth|birth ?date|birthday|d\.?\s?o\.?\s?b\.?|born|f(?:echa|\.)? (?:de )?nac(?:imiento)?\.?|f\.\s?n\.|nac(?:imiento|\.)|nac(?:í|i|ió|id[oa])|data de nasc(?:imento|\.)?|d\.\s?n\.|nascid[oa]|nasci|date de naiss(?:ance|\.)?|née?|geburtsdatum|geb\.(?:-?datum)?|geboren)(?:\s(?:el|en|em|a|le|on|am))?$/iu;
/** A whole date, that doesn't start a range of two ("Geburtshilfe, 01.03.2019 - 31.12.2020"). */
const WHOLE_DATE =
  /(?<![\p{L}\p{N}])(?:\d{1,2}([ ./-])\d{1,2}\1(?:\d{4}|\d{2})|\d{4}([./-])\d{1,2}\2\d{1,2}|\d{1,2}(?:\.|º|o|st|nd|rd|th)? (?:de |of )?\p{L}{3,12}\.?,? (?:de |del )?\d{4}|\p{L}{3,12} \d{1,2},? \d{4})(?![\p{L}\p{N}]|\s?[-–—]\s?(?:\d{1,4}[ ./-]\d{1,2}[ ./-]\d|\d{4}(?!\d)|(?:\d{1,2}\.? )?\p{L}{3,12}\.? \d{4}(?!\d)|(?:present|current|now|today|actual|presente|hoy|atual|hoje|heute|aujourd)))/giu;
/** Whether a whole date stands right after a label of a birth date, with a colon or not. */
const holdsBirthDate = (value: string) =>
  [...value.matchAll(WHOLE_DATE)].some(({ index }) => {
    const label = value.slice(Math.max(0, index - 60), index).replace(/[\s:=–—-]+$/u, '');
    if (!/[\p{L}\p{M}.)]$/u.test(label)) return false;
    return BIRTH_LABEL.test(label) || namesBirthDate(label.split(/[,;|.]\s/u).at(-1)!);
  });

/**
 * Each ID number by its length, the check its digits pass, and its own country's phones. `pack`
 * marks the shapes of this plan's packs, which certification numbers aren't checked against.
 */
const ID_NUMBERS: readonly {
  length: number;
  check: (digits: string) => boolean;
  /** No check digit: looked for only in windows along the run's groups. */
  grouped: boolean;
  phones: readonly RegExp[];
  /** More phones, in their international form, a number right after "+" may be. */
  plus?: readonly RegExp[];
  pack: boolean;
  /** How a window must be written to count, beyond its digits' check. */
  written?: (digits: string, run: Run, value: string) => boolean;
}[] = [
  { length: 12, check: aadhaar, grouped: false, phones: PHONE_SHAPES.in, pack: false },
  // A Chinese mobile has 11 digits too, and about one in a hundred passes CPF's check digits.
  {
    length: 11,
    check: cpf,
    grouped: false,
    phones: [...PHONE_SHAPES.br, ...PHONE_SHAPES.cn],
    pack: true,
  },
  { length: 12, check: myNumber, grouped: false, phones: PHONE_SHAPES.jp, pack: true },
  { length: 12, check: cccd, grouped: true, phones: PHONE_SHAPES.vn, pack: true },
  { length: 14, check: egyptId, grouped: true, phones: PHONE_SHAPES.eg, pack: true },
  { length: 16, check: nik, grouped: true, phones: PHONE_SHAPES.id, pack: true },
  {
    length: 13,
    check: cnic,
    grouped: true,
    phones: [...PHONE_SHAPES.pk, ...PHONE_SHAPES.bd],
    pack: true,
    written: loneCnic,
  },
  // Bangladesh: the 17-digit NID or birth registration number is refused like a CNIC; the
  // 10-digit smart card NID or old TIN, the 12-digit e-TIN and the 13-digit NID only next to
  // their names.
  {
    length: 17,
    check: birthYearFirst,
    grouped: true,
    phones: PHONE_SHAPES.bd,
    pack: true,
    written: loneId(17, namesBdNumber, true),
  },
  ...[10, 12, 13].map((length) => ({
    length,
    check: () => true,
    grouped: true,
    phones: PHONE_SHAPES.bd,
    pack: true,
    written: labelledBd(length),
  })),
  // Russia: an eleven-digit СНИЛС, unless written as a phone is; any country's phone of its length
  // in a phone field is let off.
  // Both only as a whole run or along its groups: with two more check-digit IDs, a window inside
  // a longer number (an order or tracking number) would pass one of them far too often.
  {
    length: 11,
    check: snils,
    grouped: true,
    phones: CIS_PHONES,
    plus: CIS_INTERNATIONAL,
    pack: true,
    written: phoneGrouped,
  },
  {
    length: 12,
    check: inn,
    grouped: true,
    phones: CIS_PHONES,
    plus: CIS_INTERNATIONAL,
    pack: true,
  },
  // A passport's series and number, written 4-6 or 2-2-6, only next to its name.
  {
    length: 10,
    check: () => true,
    grouped: true,
    phones: PHONE_SHAPES.ru,
    pack: true,
    written: loneId(10, (line) => RU_PASSPORT_LABEL.test(line), false),
  },
  // Germany's Steuer-ID, whole or along its groups ("12 345 678 901"), as the СНИЛС; any
  // country's phone of its length in a phone field is let off.
  {
    length: 11,
    check: steuerId,
    grouped: true,
    phones: ANY_PHONE,
    pack: true,
  },
  // Austria's social insurance number, whole or with its date apart (`atSvWritten`). In a phone
  // field, a whole answer that is any country's phone, or a North American number without its 1,
  // is let off.
  {
    length: 10,
    check: atSvNumber,
    grouped: true,
    phones: [...ANY_PHONE, /^[2-9]\d{2}[2-9]\d{6}$/],
    pack: true,
    written: atSvWritten,
  },
  // Belgium's national register number, whole or in its parts (`beNumberWritten`). No phone is
  // let off by its shape alone: only the person's own and, in a Belgian or Luxembourg phone field,
  // their mobiles (`COUNTRY_PHONES`).
  {
    length: 11,
    check: beNationalNumber,
    // Every window, so one at the start of a longer run counts; `beNumberWritten` decides.
    grouped: false,
    phones: [],
    pack: true,
    written: beNumberWritten,
  },
  // Belgium's eID card number, whole or as xxx-xxxxxxx-yy, as the national number.
  {
    length: 12,
    check: beCardNumber,
    grouped: true,
    phones: [],
    pack: true,
    written: beCardWritten,
  },
  // Luxembourg's matricule, as the national number.
  {
    length: 13,
    check: luMatricule,
    grouped: true,
    phones: [],
    pack: true,
    written: luMatriculeWritten,
  },
  // Kazakhstan's ИИН and Kyrgyzstan's ПИН, whole or along their groups, as the ИНН. Any country's
  // phone of their length in a phone field is let off.
  {
    length: 12,
    check: iin,
    grouped: true,
    phones: CIS_PHONES,
    plus: CIS_INTERNATIONAL,
    pack: true,
  },
  {
    length: 14,
    check: kgPin,
    grouped: true,
    phones: CIS_PHONES,
    plus: CIS_INTERNATIONAL,
    pack: true,
  },
  // Portugal's NIF, whole or 3-3-3 (`nifWritten`). No phone is let off by its shape alone: only
  // the person's own and, in a Portuguese phone field, Portugal's (`COUNTRY_PHONES`).
  { length: 9, check: nif, grouped: true, phones: [], pack: true, written: nifWritten },
  // The NIF and the Utente number next to their names, whatever their digits; NISS too.
  {
    length: 9,
    check: () => true,
    grouped: true,
    phones: [],
    pack: true,
    written: loneId(9, (line) => PT_NINE_LABEL.test(line), false),
  },
  // Mozambique's NUIT next to its name, whatever its digits: no official check was read.
  {
    length: 9,
    check: () => true,
    grouped: true,
    phones: [],
    pack: true,
    written: loneId(9, NUIT_LABEL, false),
  },
  {
    length: 11,
    check: () => true,
    grouped: true,
    phones: [],
    pack: true,
    written: loneId(11, (line) => NISS_LABEL.test(line), false),
  },
  // Spain's NUSS by its check, whole or along its groups: any country's phone of its length in a phone
  // field is let off. Next to its name: `idLines`.
  {
    length: 12,
    check: nuss,
    // In its own groups: `holdsNuss`. In others, two phones pass the check now and then.
    written: (digits, { text }) => text.includes(digits),
    grouped: true,
    phones: [...CIS_PHONES, ES_MX_SHAPES.mx[0]],
    plus: CIS_INTERNATIONAL,
    pack: true,
  },
];

/**
 * China's citizen ID number (公民身份号码, GB 11643-1999): a six-digit address code (GB/T 2260,
 * first digit 1 to 8), the birth date YYYYMMDD, a three-digit order code and a check character,
 * 0 to 9 or X, by ISO 7064 MOD 11-2 over the first seventeen digits. Written whole or in its
 * 6-8-4 groups, never inside a longer run of digits or right after "+". Sources in `cn.ts`.
 */
const CN_ID =
  /(?<![\d+])([1-8]\d{5})[ -]?(\d{4})(\d{2})(\d{2})[ -]?(\d{3})(\d|[Xx](?![\p{L}\p{N}]))(?!\d)/gu;
const CN_ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CN_ID_CHECK = '10X98765432';

/** Whether a Chinese ID number, with a real birth date and a right check character, is in it. */
function holdsChineseId(value: string): boolean {
  return [...value.matchAll(CN_ID)].some(([, area, year, month, day, order, check]) => {
    if (!realDate(Number(year), Number(month), Number(day)) || Number(year) < 1900) return false;
    const body = `${area}${year}${month}${day}${order}`;
    const sum = [...body].reduce(
      (total, digit, at) => total + Number(digit) * CN_ID_WEIGHTS[at]!,
      0,
    );
    return CN_ID_CHECK[sum % 11] === check!.toUpperCase();
  });
}

/**
 * Singapore's NRIC (S, T: citizens and permanent residents) and FIN (F, G, M: foreigners on
 * long-term passes): a letter, seven digits and a check letter, never inside a longer word or code.
 * Also partly masked, as forms and letters show it, when the first letter and the last three
 * digits and letter stay ("S****567D"). Written whole in any case ("s1234567d"), or in capitals
 * with a space or dash after the first letter, before the last or both ("S-1234567-D",
 * "S 1234567 D"). ICA publishes no algorithm for the check letter, so only the shape counts. A
 * bare "567D", which the PDPC doesn't count as the number, is not one. Sources in `sg.ts`.
 */
const NRIC = /(?<![\p{L}\p{N}])[STFGM](?:\d{4}|[*xX•●·#]{4})\d{3}[A-Z](?![\p{L}\p{N}])/iu;
const NRIC_SEPARATED =
  /(?<![\p{L}\p{N}$])[STFGM][ -]?(?:\d{4}|[*xX•●·#]{4})\d{3}[ -]?[A-Z](?![\p{L}\p{N}])/u;

/** Whether an NRIC or FIN is in a text. */
const holdsNric = (value: string) => NRIC.test(value) || NRIC_SEPARATED.test(value);

/**
 * The start of an IBAN and what may follow: a country's two letters, two check digits and up to 30
 * letters or digits, whole or in groups ("DE89 3704 0044 0532 0130 00"), in any case. It may run
 * on into a following word or number ("… 32 BIC ABNANL2A", "…4300bitte"), so `holdsIban` cuts
 * it.
 */
const IBAN = /[A-Za-z]{2}\d{2}(?: ?[A-Za-z0-9]){11,30}/uy;

/**
 * Where an IBAN may start: two letters and two digits at the start of a word. Each is read on its
 * own, so an earlier token shaped like one ("ab12 NL91…") never hides the IBAN after it.
 */
const IBAN_START = /(?<![\p{L}\p{N}])(?=[A-Za-z]{2}\d{2})/gu;

/**
 * Each country's IBAN length (ISO 13616, as SWIFT's IBAN registry lists them), from the table in
 * en.wikipedia "International Bank Account Number", read 2026-12-19. A country not listed is tried
 * at every length from 15 to 34.
 */
const IBAN_LENGTHS: ReadonlyMap<string, number> = new Map(
  (
    'AD24 AE23 AL28 AT20 AZ28 BA20 BE16 BG22 BH22 BI27 BR29 BY28 CH21 CR22 CY28 CZ24 DE22 DJ27 ' +
    'DK18 DO28 EE20 EG29 ES24 FI18 FK18 FO18 FR27 GB22 GE22 GI23 GL18 GR27 GT28 HN28 HR21 HU28 ' +
    'IE22 IL23 IQ23 IS26 IT27 JO30 KW30 KZ20 LB28 LC32 LI21 LT20 LU20 LV21 LY25 MC27 MD24 ME22 ' +
    'MK19 MN20 MR27 MT31 MU30 NI28 NL18 NO15 OM23 PK24 PL28 PS29 PT25 QA29 RO24 RS22 RU33 SA24 ' +
    'SC31 SD18 SE24 SI19 SK24 SM27 SO23 ST25 SV28 TL23 TN24 TR26 UA29 VA22 VG24 XK20 YE30'
  )
    .split(' ')
    .map((entry) => [entry.slice(0, 2), Number(entry.slice(2))]),
);

/** Whether an IBAN's check digits are right: moved to the end, letters as 10 to 35, modulo 97 is 1. */
function ibanValid(iban: string): boolean {
  const compact = iban.replace(/ /g, '');
  const moved = compact.slice(4) + compact.slice(0, 4);
  let rest = 0;
  for (const char of moved) {
    const part = /\d/.test(char) ? char : String(char.charCodeAt(0) - 55);
    for (const digit of part) rest = (rest * 10 + Number(digit)) % 97;
  }
  return rest === 1;
}

/**
 * Where the IBAN starting at `index` ends, or null when none that passes ISO 13616's check (mod 97)
 * starts there. A listed country's IBAN is read at its exact length, even with a word glued on
 * after it ("…4300bitte"); for a country not listed, the longest prefix from 15 to 34 characters
 * that ends where a word or group ends and passes the check. In lower case only a listed country's
 * IBAN counts.
 */
export function ibanEnd(value: string, index: number): number | null {
  IBAN.lastIndex = index;
  const match = IBAN.exec(value)?.[0];
  if (!match) return null;
  const found = match.toUpperCase();
  const known = IBAN_LENGTHS.get(found.slice(0, 2));
  if (!known && /[a-z]/.test(match)) return null;
  let length = 0;
  let longest: number | null = null;
  for (let end = 1; end <= found.length; end++) {
    if (found[end - 1] === ' ') continue;
    length++;
    if (known) {
      if (length === known) return ibanValid(found.slice(0, end)) ? index + end : null;
      continue;
    }
    if (/[\p{L}\p{N}]/u.test(value[index + end] ?? '')) continue;
    if (length >= 15 && length <= 34 && ibanValid(found.slice(0, end))) longest = index + end;
  }
  return longest;
}

/** Where an IBAN may start in a text, for `ibanEnd`. */
export const ibanStarts = (value: string): number[] =>
  [...value.matchAll(IBAN_START)].map(({ index }) => index);

/**
 * Whether a text holds an IBAN that passes ISO 13616's check (mod 97): payment details, never kept,
 * whatever the question (rule 4g). A shape that fails the check is no IBAN; its digits are still
 * read by every other check.
 */
function holdsIban(value: string): boolean {
  return ibanStarts(value).some((index) => ibanEnd(value, index) !== null);
}

/** Words and signs of a currency or a pay period, the only words an amount may stand with. */
const PAY_WORDS =
  /(?<![\p{L}\p{N}])(?:us|r|s\/|usd|eur|euros?|mxn|ars|clp|cop|pen|uyu|brl|idr|vnd|rp|crc|gtq|q|colones|quetzales|pesos?|soles|d[óo]lares|brutos?|brutas?|netos?|netas?|l[íi]quidos?|mensual(?:es)?|anual(?:es)?|al mes|al año|por mes|por año|per year|per month|a year|a month|gross|net)(?![\p{L}\p{N}])|\p{Sc}/giu;
/** An amount: up to nine digits, whole or in groups of three, and maybe two decimals. */
const PAY_AMOUNT = /^(\d{1,9}|\d{1,3}(?:([ .,'])\d{3})(?:\2\d{3})?)(?:([.,])(\d{2}))?$/u;

/** The digits of an amount before its decimals, or null when the text is no amount. */
function amountOf(text: string): { whole: string; decimals: string } | null {
  const match = PAY_AMOUNT.exec(text.trim());
  // The decimals have a separator of their own: "529.982.247.25" is no amount.
  if (!match || (match[2] && match[2] === match[3])) return null;
  return { whole: digitsOf(match[1]!), decimals: match[4] ?? '' };
}

/**
 * Whether an answer is only an amount of pay, or a range of two ("$ 130.000.000", "1500000 -
 * 1800000"), so its digits are no ID number, though they pass one's check. With eight digits or
 * more in all, only round amounts (three zeros at the end, and no cents) are pay for sure: every
 * other one goes on to the ID and card checks. A range's second amount is the larger and at most
 * five times the first.
 */
function isPayAmount(value: string): boolean {
  const text = value.toLowerCase().replace(PAY_WORDS, ' ').replace(/\s+/g, ' ').trim();
  const parts = text.split(/\s*-\s*|\s+(?:a|to|y|hasta)\s+/u);
  if (parts.length > 2) return false;
  const amounts = parts.map(amountOf);
  if (!amounts.every((amount) => amount !== null)) return false;
  const digits = amounts.reduce((sum, { whole, decimals }) => sum + (whole + decimals).length, 0);
  if (
    digits >= 8 &&
    !amounts.every(({ whole, decimals }) => /[1-9]\d*000$/.test(whole) && /^0*$/.test(decimals))
  )
    return false;
  if (amounts.length === 1) return true;
  const [low, high] = amounts.map(({ whole }) => Number(whole));
  return high! >= low! && high! <= low! * 5;
}

/** Whether a question asks for pay, in any language, and names no ID number. */
const asksPay = (question: string) =>
  !namesAnId(question) &&
  !isIdLabel(question) &&
  FORM_LANGUAGE_CODES.some((language) => fieldKey(question, language) === 'salary');

/** Whether a question or its answer is something Alex never keeps. */
export function isNeverKept(
  question: string,
  answer: string,
  options: {
    /** `false` when the caller checks the country packs' ID labels itself, with the field. */
    packIds?: boolean;
    /** The person's own phone numbers, which are never taken for an ID number. */
    phones?: readonly string[];
    /**
     * The person's own email addresses and links from Your details: an answer that is one of
     * them is never read as a PAN.
     */
    own?: readonly string[];
    /**
     * The field's only choices are yes and no ("Do you have a valid passport?"): the question
     * asks no number, so only the answer is checked, as in `yourselfReason`.
     */
    yesNo?: boolean;
    /**
     * The answer is a certification or license number from Your details: the shapes of CPF, My
     * Number, Egypt's ID, NIK, CCCD and CNIC are common in such numbers, so only US, Indian and card
     * numbers are checked in it.
     */
    certification?: boolean;
    /**
     * The job's country and the person's own (from Your details or the home country setting),
     * where known: a phone question's whole answer in one of their phone shapes is a phone.
     */
    countries?: readonly (string | null | undefined)[];
  } = {},
): boolean {
  if (!options.yesNo && NEVER_KEPT_QUESTION.test(question)) return true;
  if (BODY_LABEL.test(question)) return true;
  if ((options.packIds ?? true) && isIdLabel(question)) return true;
  if (isBirthDateLabel(question)) return true;
  // Its label with a date, in any answer, is read before NFKC too ("1º de janeiro").
  if ([answer, plainValue(answer)].some(holdsBirthDate)) return true;
  const value = plainValue(answer);
  if (SSN.test(value)) return true;
  // A Social Security number written without dashes, answering a question about one.
  if (
    NINE_DIGITS.test(value) &&
    (SSN_QUESTION.test(question) || isIdLabel(question, undefined, 'ssn'))
  )
    return true;
  // A PAN's letters and digits turn up in ordinary email addresses and links; the other ID
  // numbers are read in the person's own ones too.
  const mine = (options.own ?? []).some(
    (one) => one.trim() !== '' && one.trim().toLowerCase() === answer.trim().toLowerCase(),
  );
  if (!mine && holdsPan(value)) return true;
  const phones = options.phones ?? [];
  // A CNIC in its own groups is never a phone, an order number or anything else.
  if (!options.certification && holdsCnicGroups(value)) return true;
  // A Chinese ID number, with its check character, is never anything else.
  if (!options.certification && holdsChineseId(value)) return true;
  // An NRIC or FIN, with its letters, is never a phone or anything else.
  if (!options.certification && holdsNric(value)) return true;
  // Belarus's identification number, with its letters, is never anything else either.
  if (!options.certification && BY_ID.test(value)) return true;
  // Nor Angola's BI, with its two letters.
  if (!options.certification && AO_BI.test(value)) return true;
  // A Mozambican DIRE or an Angolan residence card next to its name.
  if (!options.certification && holdsNamedResidence(value)) return true;
  // A CNI, BI, NIF or passport number of no known shape right after its name.
  if (!options.certification && NAMED_LUSOPHONE_ID.test(value)) return true;
  // A passport or ID card number next to its name.
  if (!options.certification && holdsNamedDocument(value)) return true;
  // A German social insurance number, with its letter and check digit.
  if (!options.certification && holdsSvNumber(value)) return true;
  // A Swiss AHV number, with its 756 and check digit, and an AHV number or PEID next to its name.
  if (!options.certification && (holdsAhv(value) || holdsNamedAhv(value))) return true;
  // A Portuguese Cartão de Cidadão, with its version and check digit.
  if (!options.certification && holdsCitizenCard(value)) return true;
  // A Belgian national number or a Luxembourg matricule next to its name.
  if (!options.certification && holdsNamedBeLuNumber(value)) return true;
  // An IBAN is payment details, in any answer.
  if (holdsIban(value)) return true;
  // An amount of pay, in a field for pay: round amounts pass a check digit now and then
  // ("130000000" the NIF's, "25000000-30000000" an Aadhaar's or a card's).
  const pay = isPayAmount(value);
  const cents = /^\D*(\d[\d.,' ]*[.,]\d{2})\D*$/u.exec(value);
  if ((pay || cents) && asksPay(question)) {
    if (pay) return false;
    // An ID number written as an amount with cents ("529982247,25"): its digits are read whole too.
    if (isNeverKept('', digitsOf(cents![1]!), options)) return true;
  }
  // The accounts of Argentina, Spain and Mexico are payment details too.
  if (holdsCbu(value) || holdsSpanishAccount(value)) return true;
  // An ID of a Spanish-speaking country (`ID_NAMES`) by its name, check digit or shape. A
  // CUIL's eleven digits may be a phone: any country's of that length in a phone field, a South African
  // one (27, sharing a CUIL's first digits) too.
  const cuilPhones = [...ANY_PHONE, /^27[1-8]\d{8}$/];
  if (
    !options.certification &&
    (idLines(answer).includes(true) ||
      answer.split(/\n/).some((line) => line.split(SEPARATOR).map(plainValue).some(holdsRut)) ||
      holdsCuil(value, (run) =>
        phoneNotId(run, value, question, phones, cuilPhones, [], options.countries),
      ))
  )
    return true;
  if (
    ID_NUMBERS.some(
      ({ length, check, grouped, phones: shapes, plus, pack, written }) =>
        !(pack && options.certification) &&
        [...windows(value, length, grouped)].some(
          ({ digits, run }) =>
            check(digits) &&
            (written?.(digits, run, value) ?? true) &&
            !phoneNotId(run, value, question, phones, shapes, plus, options.countries),
        ),
    )
  )
    return true;
  // A card number is never written after "+": there a run that is a phone in its international
  // form ("+49 170 73141211") is the phone, whatever its digits pass.
  // Nor is one the whole answer to a phone question in the job's or the person's own country's
  // form ("00244 923 123 456", fourteen digits, one in ten of which passes Luhn's check); no card
  // number starts with 0.
  return [...value.matchAll(CARD)].some(({ 0: found, index }) => {
    const digits = found.replace(/\D/g, '');
    if (value[index - 1] === '+' && AFTER_PLUS.some((shape) => shape.test(digits))) return false;
    if (
      digits.startsWith('0') &&
      ownCountryPhone(
        { text: found, digits, start: index },
        value,
        question,
        options.countries ?? [],
      )
    )
      return false;
    return luhn(digits);
  });
}
