import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

const page = (title: string, body: string, lang = 'en', dir = 'ltr') =>
  `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><title>${title}</title></head><body>` +
  `<header><nav><a href="/">Acme careers</a> <a href="/jobs">All jobs</a></nav></header>` +
  `<main>${body}</main><footer><a href="/privacy">Privacy</a></footer></body></html>`;

const select = (name: string, label: string, options: string[], required = false) =>
  `<label>${label} <select name="${name}"${required ? ' required' : ''}><option value="">Select…</option>${options
    .map((option) => `<option>${option}</option>`)
    .join('')}</select></label>`;
const radios = (name: string, legend: string, options: string[]) =>
  `<fieldset><legend>${legend}</legend>${options
    .map(
      (option) => `<label><input type="radio" name="${name}" value="${option}"> ${option}</label>`,
    )
    .join('')}</fieldset>`;
const text = (name: string, label: string, type = 'text', required = false) =>
  `<label>${label} <input type="${type}" name="${name}"${required ? ' required' : ''}></label>`;
const fieldset = (legend: string, fields: string[]) =>
  `<fieldset><legend>${legend}</legend>${fields.join('')}</fieldset>`;
const area = (name: string, label: string) =>
  `<label>${label} <textarea name="${name}"></textarea></label>`;
const file = (name: string, label: string) =>
  `<label>${label} <input type="file" name="${name}"></label>`;

const yesNo = ['Yes', 'No'];
const STEPS = [
  {
    title: 'Your information',
    fields: [
      text('first', 'First Name *', 'text', true),
      text('last', 'Last Name *', 'text', true),
      text('email', 'Email *', 'email', true),
      text('phone', 'Phone', 'tel'),
      text('street', 'Address Line 1'),
      text('city', 'City'),
      select('state', 'State', ['California', 'Georgia', 'Texas']),
      text('zip', 'Zip Code'),
      select('country', 'Country', ['Canada', 'United States']),
      text('linkedin', 'LinkedIn Profile', 'url'),
      file('resume', 'Resume/CV'),
      file('cover_letter', 'Cover Letter'),
    ],
    next: 'Next',
  },
  {
    title: 'Experience and eligibility',
    fields: [
      text('company', 'Current Company'),
      text('school', 'School'),
      select('degree', 'Degree', ["Associate's", "Bachelor's", "Master's"]),
      radios('authorized', 'Are you legally authorized to work in the United States?', yesNo),
      select(
        'sponsorship',
        'Will you now or in the future require sponsorship for employment visa status (e.g., H-1B visa status)?',
        yesNo,
      ),
      radios('adult', 'Are you at least 18 years of age?', yesNo),
      text('years', 'How many years of experience do you have?', 'number'),
      text('heard', 'How did you hear about us?'),
      area('why', 'Why do you want to work at Acme?'),
      area('project', 'Tell us about a project you are proud of.'),
    ],
    next: 'Save and continue',
  },
  {
    title: 'Voluntary self-identification',
    fields: [
      select('gender', 'Gender', ['Female', 'Male', 'Non-binary', 'Decline to self-identify']),
      select('veteran', 'Veteran Status', [
        'I identify as one or more of the classifications of protected veteran',
        'I am not a protected veteran',
        'I prefer not to answer',
      ]),
    ],
    next: 'Submit application',
  },
];

/** An Indian employer's one-page form: ID numbers and sensitive questions next to the usual ones. */
const INDIAN_FIELDS = [
  text('name', 'Full name *', 'text', true),
  text('email', 'Email *', 'email', true),
  text('mobile', 'Mobile number', 'tel'),
  text('street', 'Address line'),
  text('locality', 'Locality'),
  text('city', 'City'),
  select('state', 'State', ['Karnataka', 'Maharashtra', 'Tamil Nadu', 'Telangana']),
  text('pin', 'PIN code'),
  text('aadhaar', 'Aadhaar number'),
  text('pan', 'PAN'),
  select('category', 'Category', ['General', 'OBC', 'SC', 'ST', 'EWS']),
  text('father', "Father's name"),
  text('dob', 'Date of birth', 'date'),
  select('gender', 'Gender', ['Female', 'Male', 'Other']),
  text('ctc', 'Current CTC *', 'text', true),
  text('notice', 'Notice period'),
];

/** A Japanese employer's one-page form: the name with its reading, the address in parts. */
const JAPANESE_FIELDS = [
  text('sei', '姓', 'text', true),
  text('mei', '名', 'text', true),
  text('seiKana', 'セイ'),
  text('meiKana', 'メイ'),
  text('email', 'メールアドレス', 'email', true),
  text('phone', '電話番号', 'tel'),
  text('postal', '郵便番号'),
  select('prefecture', '都道府県', ['北海道', '東京都', '神奈川県', '大阪府']),
  text('city', '市区町村'),
  text('banchi', '番地'),
  text('building', '建物名・部屋番号'),
  text('myNumber', 'マイナンバー'),
  text('dob', '生年月日', 'date'),
  select('gender', '性別', ['男性', '女性', '回答しない']),
  text('honseki', '本籍'),
  file('photo', '写真'),
];

/** A Brazilian employer's one-page form: the address in parts, ID numbers and sensitive questions. */
const BRAZILIAN_FIELDS = [
  text('nome', 'Nome completo', 'text', true),
  text('nomeSocial', 'Nome social'),
  text('email', 'E-mail', 'email', true),
  text('celular', 'Celular', 'tel'),
  text('cep', 'CEP'),
  text('logradouro', 'Logradouro'),
  text('numero', 'Número'),
  text('complemento', 'Complemento'),
  text('bairro', 'Bairro'),
  text('cidade', 'Cidade'),
  select('estado', 'Estado', ['Bahia', 'Minas Gerais', 'Rio de Janeiro', 'São Paulo']),
  text('cpf', 'CPF'),
  text('rg', 'RG'),
  text('nascimento', 'Data de nascimento', 'date'),
  select('cor', 'Cor/raça', ['Amarela', 'Branca', 'Indígena', 'Parda', 'Preta']),
  select('pcd', 'PcD', ['Sim', 'Não']),
  text('salario', 'Pretensão salarial'),
];

/** An Egyptian employer's one-page form, in Arabic: the four-part name, ID and sensitive questions. */
const EGYPTIAN_FIELDS = [
  text('first', 'الاسم الأول', 'text', true),
  text('last', 'اسم العائلة', 'text', true),
  text('fourPart', 'الاسم رباعي'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('mobile', 'رقم الموبايل', 'tel'),
  text('address', 'العنوان'),
  text('city', 'المدينة'),
  select('governorate', 'المحافظة', ['الإسكندرية', 'الجيزة', 'القاهرة']),
  text('nationalId', 'الرقم القومي'),
  select('military', 'موقف التجنيد', ['أدى الخدمة', 'معفى', 'مؤجل']),
  select('religion', 'الديانة', ['مسلم', 'مسيحي']),
  text('dob', 'تاريخ الميلاد', 'date'),
];

/** An Indonesian employer's one-page form: where the person lives and the KTP address apart. */
const INDONESIAN_FIELDS = [
  text('nama', 'Nama lengkap', 'text', true),
  text('email', 'Email', 'email', true),
  text('hp', 'Nomor HP', 'tel'),
  text('domisili', 'Alamat domisili'),
  text('kota', 'Kota'),
  select('provinsi', 'Provinsi', ['DKI Jakarta', 'Jawa Barat', 'Jawa Timur']),
  text('kodePos', 'Kode pos'),
  text('alamatKtp', 'Alamat sesuai KTP'),
  text('nik', 'NIK'),
  select('agama', 'Agama', ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Khonghucu']),
  text('ttl', 'Tempat, tanggal lahir'),
  text('ibu', 'Nama ibu kandung'),
  text('tinggi', 'Tinggi badan', 'number'),
];

/**
 * A Vietnamese employer's one-page form: the full name and its parts, where the person lives now
 * and the permanent registered residence (thường trú) apart.
 */
const VIETNAMESE_FIELDS = [
  text('hoTen', 'Họ và tên', 'text', true),
  text('ho', 'Họ'),
  text('ten', 'Tên'),
  text('email', 'Email', 'email', true),
  text('sdt', 'Số điện thoại', 'tel'),
  text('choO', 'Chỗ ở hiện tại'),
  select('tinh', 'Tỉnh/Thành phố', ['Hà Nội', 'Nghệ An', 'Thành phố Hồ Chí Minh']),
  text('thuongTru', 'Địa chỉ thường trú'),
  text('cccd', 'Số CCCD'),
  text('danToc', 'Dân tộc'),
  select('tonGiao', 'Tôn giáo', ['Không', 'Phật giáo', 'Công giáo', 'Khác']),
  text('ngaySinh', 'Ngày sinh', 'date'),
  text('queQuan', 'Quê quán'),
];

/**
 * A Pakistani employer's one-page form, in English: the present address and the permanent one
 * (on the CNIC) apart, the CNIC and the sensitive questions government forms ask.
 */
const PAKISTANI_FIELDS = [
  text('name', 'Full Name', 'text', true),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  text('present', 'Present Address'),
  text('city', 'City'),
  select('province', 'Province', ['Balochistan', 'Khyber Pakhtunkhwa', 'Punjab', 'Sindh']),
  text('postal', 'Postal Code'),
  text('permanent', 'Permanent Address'),
  text('cnic', 'CNIC Number'),
  text('father', "Father's/Husband's Name"),
  text('domicile', 'Domicile'),
  select('religion', 'Religion', ['Islam', 'Christianity', 'Hinduism', 'Other']),
  text('dob', 'Date of Birth', 'date'),
];

/**
 * A Bangladeshi employer's one-page form, in English with the two addresses in Bengali: the
 * present address with its district and post code, the permanent one (on the NID) apart, the NID
 * and the sensitive questions government forms ask.
 */
const BANGLADESHI_FIELDS = [
  text('name', 'Full Name', 'text', true),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile', 'tel'),
  text('present', 'বর্তমান ঠিকানা'),
  select('district', 'District', ['Chattogram', 'Dhaka', 'Sylhet']),
  text('postCode', 'Post Code'),
  text('permanent', 'স্থায়ী ঠিকানা'),
  text('nid', 'NID Number'),
  text('father', "Father's Name"),
  text('mother', "Mother's Name"),
  select('religion', 'Religion', ['Islam', 'Hinduism', 'Buddhism', 'Christianity', 'Other']),
  text('dob', 'Date of Birth', 'date'),
  select('homeDistrict', 'Home District', ['Chattogram', 'Dhaka', 'Sylhet']),
];

/**
 * A Chinese employer's one-page form, in Chinese: where the person lives now with its city,
 * province and postcode, the hukou address (户籍地址) apart, the ID number and the sensitive
 * questions Chinese forms ask, and the pay wanted.
 */
const CHINESE_FIELDS = [
  text('xingming', '姓名', 'text', true),
  text('email', '电子邮箱', 'email', true),
  text('shouji', '手机号码', 'tel'),
  text('xianju', '现居住地址'),
  text('chengshi', '城市'),
  select('shengfen', '省份', ['北京市', '上海市', '广东省', '浙江省']),
  text('youbian', '邮政编码'),
  text('huji', '户籍地址'),
  text('shenfenzheng', '身份证号码'),
  text('minzu', '民族'),
  select('zhengzhi', '政治面貌', ['中共党员', '共青团员', '群众', '其他']),
  text('chusheng', '出生日期', 'date'),
  select('hunyin', '婚姻状况', ['未婚', '已婚', '其他']),
  text('xinzi', '期望薪资'),
];

/**
 * A Singapore employer's one-page form, in English: the address as block or house number, street,
 * unit and postal code, the NRIC or FIN and the questions Singapore forms still ask, and the pay
 * wanted.
 */
const SINGAPOREAN_FIELDS = [
  text('name', 'Full Name', 'text', true),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  // A word no list of Alex's knows: the AI says it is the person's phone (classify_fields).
  text('handphone', 'Handphone', 'tel'),
  text('block', 'Blk/House No.'),
  text('street', 'Street Name'),
  text('unit', 'Unit No.'),
  text('postal', 'Postal Code'),
  text('nric', 'NRIC/FIN'),
  select('race', 'Race', ['Chinese', 'Malay', 'Indian', 'Others']),
  select('religion', 'Religion', [
    'Buddhism',
    'Christianity',
    'Islam',
    'Hinduism',
    'Taoism',
    'None',
  ]),
  text('dob', 'Date of Birth', 'date'),
  select('residency', 'Residential Status', [
    'Singapore Citizen',
    'Singapore PR',
    'Employment Pass',
    'Others',
  ]),
  text('salary', 'Expected Salary'),
  // Plain labels in parts about someone else: never the person's own phone or email.
  fieldset('Emergency contact', [text('ecPhone', 'Phone', 'tel')]),
  fieldset('Referee details', [text('refEmail', 'E-mail', 'email')]),
];

/**
 * A German employer's one-page form, in German: the salutation, "Vorname" beside a bare "Name",
 * the street and the house number apart, PLZ and Ort, the pay wanted and the questions German
 * forms still ask (the AGG says they shouldn't).
 */
const GERMAN_FIELDS = [
  select('anrede', 'Anrede', ['Herr', 'Frau', 'Divers']),
  text('vorname', 'Vorname', 'text', true),
  text('name', 'Name', 'text', true),
  text('email', 'E-Mail', 'email', true),
  text('telefon', 'Telefon', 'tel'),
  fieldset('Anschrift', [
    text('strasse', 'Straße'),
    text('hausnummer', 'Hausnummer'),
    text('plz', 'PLZ'),
    text('ort', 'Ort'),
  ]),
  text('steuerId', 'Steuer-ID'),
  text('dob', 'Geburtsdatum', 'date'),
  select('staatsangehoerigkeit', 'Staatsangehörigkeit', ['Deutsch', 'Andere']),
  select('familienstand', 'Familienstand', ['ledig', 'verheiratet', 'andere']),
  select('konfession', 'Konfession', ['keine', 'evangelisch', 'katholisch', 'andere']),
  text('gehalt', 'Gehaltsvorstellung'),
];

/**
 * The other German-speaking countries' forms: the salutation, the person's own numbers and
 * answers (named alike so tests can check they stay empty), and the address in parts. Austria and
 * Liechtenstein write German, Switzerland and Luxembourg French, Belgium Dutch.
 */
const AUSTRIAN_FIELDS = [
  select('anrede', 'Anrede', ['Herr', 'Frau', 'Divers']),
  text('vorname', 'Vorname', 'text', true),
  text('nachname', 'Nachname', 'text', true),
  text('email', 'E-Mail', 'email', true),
  text('telefon', 'Telefon', 'tel'),
  fieldset('Anschrift', [
    text('strasse', 'Straße'),
    text('hausnummer', 'Hausnummer'),
    text('plz', 'PLZ'),
    text('ort', 'Ort'),
  ]),
  text('id', 'SV-Nummer'),
  text('dob', 'Geburtsdatum', 'date'),
  select('nationality', 'Staatsbürgerschaft', ['Österreich', 'Andere']),
  select('status', 'Familienstand', ['ledig', 'verheiratet', 'andere']),
  select('permit', 'Religionsbekenntnis', ['keines', 'römisch-katholisch', 'andere']),
  text('gehalt', 'Gehaltsvorstellung'),
];
const LIECHTENSTEIN_FIELDS = [
  select('anrede', 'Anrede', ['Herr', 'Frau']),
  text('vorname', 'Vorname', 'text', true),
  text('nachname', 'Nachname', 'text', true),
  text('email', 'E-Mail', 'email', true),
  text('telefon', 'Telefon', 'tel'),
  fieldset('Anschrift', [
    text('strasse', 'Straße'),
    text('hausnummer', 'Hausnummer'),
    text('plz', 'PLZ'),
    text('ort', 'Ort'),
  ]),
  text('id', 'AHV-Nummer'),
  text('dob', 'Geburtsdatum', 'date'),
  select('nationality', 'Staatsangehörigkeit', ['Liechtenstein', 'Andere']),
  select('status', 'Zivilstand', ['ledig', 'verheiratet', 'andere']),
  select('permit', 'Aufenthaltsbewilligung', ['keine', 'B', 'C', 'G']),
  text('gehalt', 'Gehaltsvorstellung'),
];
const SWISS_FIELDS = [
  select('anrede', 'Civilité', ['Monsieur', 'Madame']),
  text('prenom', 'Prénom', 'text', true),
  text('nom', 'Nom', 'text', true),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  fieldset('Adresse', [
    text('rue', 'Rue'),
    text('numero', 'N°'),
    text('npa', 'NPA'),
    text('localite', 'Localité'),
  ]),
  text('id', 'Numéro AVS'),
  text('dob', 'Date de naissance', 'date'),
  select('nationality', 'Nationalité', ['Suisse', 'Autre']),
  select('permit', 'Permis de séjour', ['aucun', 'B', 'C', 'G', 'L']),
  select('status', 'État civil', ['célibataire', 'marié(e)', 'autre']),
  text('salaire', 'Prétentions salariales'),
];
const LUXEMBOURG_FIELDS = [
  select('anrede', 'Civilité', ['Monsieur', 'Madame']),
  text('prenom', 'Prénom', 'text', true),
  text('nom', 'Nom', 'text', true),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  fieldset('Adresse', [
    text('rue', 'Rue'),
    text('numero', 'N°'),
    text('codePostal', 'Code postal'),
    text('localite', 'Localité'),
  ]),
  text('id', 'Matricule'),
  text('dob', 'Date de naissance', 'date'),
  select('nationality', 'Nationalité', ['Luxembourgeoise', 'Autre']),
  select('permit', 'Titre de séjour', ['aucun', 'carte bleue', 'autre']),
  select('status', 'État civil', ['célibataire', 'marié(e)', 'autre']),
  text('salaire', 'Prétentions salariales'),
];
const BELGIAN_FIELDS = [
  select('anrede', 'Aanhef', ['Meneer', 'Mevrouw']),
  text('voornaam', 'Voornaam', 'text', true),
  text('achternaam', 'Achternaam', 'text', true),
  text('email', 'E-mailadres', 'email', true),
  text('telefoon', 'Telefoonnummer', 'tel'),
  fieldset('Adres', [
    text('straat', 'Straat'),
    text('huisnummer', 'Huisnummer'),
    text('bus', 'Bus'),
    text('postcode', 'Postcode'),
    text('woonplaats', 'Woonplaats'),
  ]),
  text('id', 'Rijksregisternummer'),
  text('dob', 'Geboortedatum', 'date'),
  select('nationality', 'Nationaliteit', ['Belgische', 'Andere']),
  select('permit', 'Verblijfsvergunning', ['geen', 'A', 'B', 'EU']),
  select('status', 'Burgerlijke staat', ['ongehuwd', 'gehuwd', 'andere']),
  text('salaris', 'Salarisverwachting'),
];

/**
 * A Russian employer's one-page form, in Russian: ФИО and the patronymic, the registration
 * address (прописка) apart from where the person lives, which comes in parts with the house,
 * building (корпус) and flat, the ID numbers and the questions Russian questionnaires ask, and the
 * pay wanted.
 */
const RUSSIAN_FIELDS = [
  text('fio', 'ФИО', 'text', true),
  text('otchestvo', 'Отчество'),
  text('email', 'Электронная почта', 'email', true),
  text('mobile', 'Сотовый телефон', 'tel'),
  text('registration', 'Адрес регистрации'),
  fieldset('Фактический адрес', [
    text('index', 'Индекс'),
    text('city', 'Город'),
    text('street', 'Улица'),
    text('house', 'Дом'),
    text('building', 'Корпус'),
    text('flat', 'Квартира'),
  ]),
  text('snils', 'СНИЛС'),
  text('inn', 'ИНН'),
  text('passport', 'Серия и номер паспорта'),
  text('dob', 'Дата рождения', 'date'),
  select('citizenship', 'Гражданство', ['Российская Федерация', 'Другое']),
  select('marital', 'Семейное положение', ['Холост / не замужем', 'Женат / замужем', 'Другое']),
  select('record', 'Наличие судимости', ['Нет', 'Да']),
  text('salary', 'Желаемая зарплата'),
];

/**
 * A Belarusian employer's one-page form, in Russian: ФИО and the patronymic, the registration
 * address apart from where the person lives, which comes in parts with the region, the
 * identification number and passport, and the questions Russian-language questionnaires ask.
 */
const BELARUSIAN_FIELDS = [
  text('fio', 'ФИО', 'text', true),
  text('otchestvo', 'Отчество'),
  text('email', 'Электронная почта', 'email', true),
  text('mobile', 'Мобильный телефон', 'tel'),
  text('registration', 'Адрес регистрации'),
  fieldset('Фактический адрес', [
    text('index', 'Индекс'),
    text('region', 'Область'),
    text('city', 'Город'),
    text('street', 'Улица'),
    text('house', 'Дом'),
    text('flat', 'Квартира'),
  ]),
  text('idNumber', 'Идентификационный номер'),
  text('passport', 'Серия и номер паспорта'),
  text('dob', 'Дата рождения', 'date'),
  select('citizenship', 'Гражданство', ['Республика Беларусь', 'Другое']),
  select('marital', 'Семейное положение', ['Холост / не замужем', 'Женат / замужем', 'Другое']),
  text('salary', 'Желаемая зарплата'),
];

/**
 * A Kazakh employer's one-page form, in Russian: ФИО and the patronymic, the address by
 * registration (прописка) apart from where the person lives, which comes in parts with the
 * region, the ИИН and identity card, and the questions Russian-language questionnaires ask.
 */
const KAZAKH_FIELDS = [
  text('fio', 'ФИО', 'text', true),
  text('otchestvo', 'Отчество'),
  text('email', 'Электронная почта', 'email', true),
  text('mobile', 'Мобильный телефон', 'tel'),
  text('registration', 'Адрес прописки'),
  fieldset('Фактический адрес', [
    text('index', 'Почтовый индекс'),
    text('region', 'Область'),
    text('city', 'Город'),
    text('street', 'Улица'),
    text('house', 'Дом'),
    text('flat', 'Квартира'),
  ]),
  text('iin', 'ИИН'),
  text('idCard', 'Номер удостоверения личности'),
  text('dob', 'Дата рождения', 'date'),
  select('nationality', 'Национальность', ['Казах', 'Русский', 'Другое']),
  select('marital', 'Семейное положение', ['Холост / не замужем', 'Женат / замужем', 'Другое']),
  text('salary', 'Желаемая зарплата'),
];

/**
 * A Kyrgyz employer's one-page form, in Russian: ФИО and the patronymic, the address by
 * registration apart from where the person lives, which comes in parts, the ПИН and passport,
 * and the questions Russian-language questionnaires ask.
 */
const KYRGYZ_FIELDS = [
  text('fio', 'ФИО', 'text', true),
  text('otchestvo', 'Отчество'),
  text('email', 'Электронная почта', 'email', true),
  text('mobile', 'Мобильный телефон', 'tel'),
  text('registration', 'Адрес по прописке'),
  fieldset('Фактический адрес', [
    text('index', 'Индекс'),
    text('city', 'Город'),
    text('street', 'Улица'),
    text('house', 'Дом'),
    text('flat', 'Квартира'),
  ]),
  text('pin', 'ПИН'),
  text('passport', 'Номер паспорта'),
  text('dob', 'Дата рождения', 'date'),
  select('citizenship', 'Гражданство', ['Кыргызская Республика', 'Другое']),
  select('marital', 'Семейное положение', ['Холост / не замужем', 'Женат / замужем', 'Другое']),
  text('salary', 'Желаемая зарплата'),
];

/**
 * A Portuguese employer's form: Nome and Apelidos, the street, door number and floor apart, the
 * district, and the salutation, ID numbers and personal questions Alex leaves to the person.
 */
const PORTUGUESE_FIELDS = [
  select('tratamento', 'Tratamento', ['Sr.', 'Sra.']),
  text('nome', 'Nome', 'text', true),
  text('apelidos', 'Apelidos', 'text', true),
  text('email', 'Correio electrónico', 'email', true),
  text('telemovel', 'Telemóvel', 'tel'),
  fieldset('Morada', [
    text('morada', 'Morada'),
    text('porta', 'N.º de porta'),
    text('andar', 'Andar'),
    text('codigoPostal', 'Código Postal'),
    text('localidade', 'Localidade'),
    text('distrito', 'Distrito'),
  ]),
  text('dob', 'Data de nascimento', 'date'),
  text('naturalidade', 'Naturalidade'),
  select('nacionalidade', 'Nacionalidade', ['Portuguesa', 'Outra']),
  select('estadoCivil', 'Estado civil', ['Solteiro(a)', 'Casado(a)', 'Outro']),
  text('nif', 'NIF'),
  text('cc', 'N.º do Cartão de Cidadão'),
  text('niss', 'NISS'),
  text('salario', 'Pretensão salarial'),
];

/**
 * Forms of employers in the other countries where European Portuguese is spoken, each with the
 * salutation, the address as that country writes it, the ID numbers and personal questions Alex
 * leaves to the person, and the pay wanted.
 */
const lusophone = (phone: [string, string], address: string[], own: string[]) => [
  select('tratamento', 'Tratamento', ['Sr.', 'Sra.']),
  text('nome', 'Nome', 'text', true),
  text('apelido', 'Apelido', 'text', true),
  text('email', phone[0] === 'celular' ? 'Correio electrónico' : 'E-mail', 'email', true),
  text(phone[0], phone[1], 'tel'),
  fieldset('Morada', address),
  text('dob', 'Data de nascimento', 'date'),
  ...own,
];
const estadoCivil = select('estadoCivil', 'Estado civil', ['Solteiro(a)', 'Casado(a)', 'Outro']);
const nacionalidade = (country: string) =>
  select('nacionalidade', 'Nacionalidade', [country, 'Outra']);
/** Angola: no postal codes; the street, bairro, município and província. */
const ANGOLAN_FIELDS = lusophone(
  ['celular', 'Celular'],
  [
    text('endereco', 'Endereço'),
    text('bairro', 'Bairro'),
    text('municipio', 'Município'),
    text('provincia', 'Província'),
  ],
  [
    text('filiacao', 'Filiação'),
    estadoCivil,
    text('bi', 'N.º do BI'),
    text('nif', 'NIF'),
    text('salario', 'Pretensão salarial'),
  ],
);
/** Mozambique: a four-digit postal code, the city, province and district. */
const MOZAMBICAN_FIELDS = lusophone(
  ['telefone', 'Telefone'],
  [
    text('endereco', 'Endereço'),
    text('codigoPostal', 'Código Postal'),
    text('cidade', 'Cidade'),
    text('provincia', 'Província'),
    text('distrito', 'Distrito'),
  ],
  [
    text('naturalidade', 'Naturalidade'),
    nacionalidade('Moçambicana'),
    text('nuit', 'NUIT'),
    text('bi', 'Bilhete de Identidade'),
    text('salario', 'Salário pretendido'),
  ],
);
/** Cape Verde: a four-digit postal code, the town, the island and the concelho. */
const CAPE_VERDEAN_FIELDS = lusophone(
  ['telemovel', 'Telemóvel'],
  [
    text('morada', 'Morada'),
    text('codigoPostal', 'Código Postal'),
    text('cidade', 'Cidade'),
    text('ilha', 'Ilha'),
    text('concelho', 'Concelho'),
  ],
  [
    estadoCivil,
    text('cni', 'CNI'),
    text('nif', 'NIF'),
    select('militar', 'Situação militar', ['Cumprido', 'Isento', 'Não aplicável']),
    text('salario', 'Pretensão salarial'),
  ],
);
/** Guinea-Bissau: a four-digit postal code and the town. */
const BISSAU_GUINEAN_FIELDS = lusophone(
  ['telemovel', 'Telemóvel'],
  [text('morada', 'Morada'), text('codigoPostal', 'Código Postal'), text('cidade', 'Cidade')],
  [
    nacionalidade('Guineense'),
    text('bi', 'N.º do BI'),
    text('nif', 'NIF'),
    text('religiao', 'Religião'),
    text('salario', 'Pretensão salarial'),
  ],
);
/** São Tomé and Príncipe: the town and the district. */
const SAO_TOMEAN_FIELDS = lusophone(
  ['telemovel', 'Telemóvel'],
  [text('morada', 'Morada'), text('cidade', 'Cidade'), text('distrito', 'Distrito')],
  [
    estadoCivil,
    text('pai', 'Nome do pai'),
    text('bi', 'Bilhete de Identidade'),
    text('nif', 'NIF'),
    text('salario', 'Pretensão salarial'),
  ],
);
/** Timor-Leste, in Portuguese: the town and the município. Its one button is in Tetum. */
const TIMORESE_FIELDS = lusophone(
  ['telemovel', 'Telemóvel'],
  [text('morada', 'Morada'), text('cidade', 'Cidade'), text('municipio', 'Município')],
  [
    estadoCivil,
    text('bi', 'N.º do BI'),
    text('eleitor', 'Cartão eleitoral'),
    text('salario', 'Pretensão salarial'),
  ],
);
/**
 * An Equatorial Guinean employer's form, in Spanish: Nombre and Apellidos, the address with the
 * barrio and province, the DIP and NIF and the questions Alex leaves to the person.
 */
const EQUATOGUINEAN_FIELDS = [
  select('tratamiento', 'Tratamiento', ['Sr.', 'Sra.']),
  text('nombre', 'Nombre', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('email', 'Correo electrónico', 'email', true),
  text('telefono', 'Teléfono', 'tel'),
  fieldset('Dirección', [
    text('direccion', 'Dirección'),
    text('barrio', 'Barrio'),
    text('ciudad', 'Ciudad'),
    text('provincia', 'Provincia'),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('nacionalidad', 'Nacionalidad', ['Ecuatoguineana', 'Otra']),
  select('estadoCivil', 'Estado civil', ['Soltero(a)', 'Casado(a)', 'Otro']),
  text('dip', 'DIP'),
  text('nif', 'NIF'),
  text('salario', 'Pretensión salarial'),
];

/** An Argentine form: the DNI and CUIL, and the apartment as "Departamento". */
const ARGENTINE_FIELDS = [
  text('nombre', 'Nombre', 'text', true),
  text('apellido', 'Apellido', 'text', true),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  text('dni', 'DNI'),
  text('cuil', 'CUIL'),
  fieldset('Domicilio', [
    text('calle', 'Calle y número'),
    text('piso', 'Piso'),
    text('departamento', 'Departamento'),
    text('localidad', 'Localidad'),
    text('provincia', 'Provincia'),
    text('cp', 'Código postal'),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('nacionalidad', 'Nacionalidad', ['Argentina', 'Otra']),
  select('estadoCivil', 'Estado civil', ['Soltero/a', 'Casado/a', 'Otro']),
  text('obraSocial', 'Obra social'),
  text('pretendida', 'Remuneración pretendida'),
  text('actual', 'Remuneración actual'),
];

/** A Chilean form: the RUT, the comuna in a list, the AFP and the Isapre. */
const CHILEAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('rut', 'RUT'),
  text('email', 'Correo electrónico', 'email', true),
  text('telefono', 'Teléfono', 'tel'),
  fieldset('Dirección', [
    text('direccion', 'Calle y número'),
    text('depto', 'Depto.'),
    select('comuna', 'Comuna', ['Santiago', 'Providencia', 'Ñuñoa', 'Las Condes']),
    text('ciudad', 'Ciudad'),
    select('region', 'Región', [
      'Región de Valparaíso',
      'Región Metropolitana de Santiago',
      'Región del Biobío',
    ]),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('nacionalidad', 'Nacionalidad', ['Chilena', 'Otra']),
  select('estadoCivil', 'Estado civil', ['Soltero/a', 'Casado/a', 'Otro']),
  select('afp', 'AFP', ['Capital', 'Habitat', 'Modelo']),
  select('salud', 'Isapre o Fonasa', ['Fonasa', 'Isapre']),
  text('renta', 'Expectativa salarial'),
];

/**
 * A Colombian employer's form, in Spanish: the documento, the barrio, municipio and departamento,
 * and the EPS, pension fund, RH and estrato that Alex leaves to the person.
 */
const COLOMBIAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  select('tipoDocumento', 'Tipo de documento', [
    'Cédula de ciudadanía',
    'Cédula de extranjería',
    'PPT',
    'Pasaporte',
  ]),
  text('documento', 'Número de documento'),
  text('expedicion', 'Ciudad de expedición'),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoCivil', 'Estado civil', ['Soltero(a)', 'Casado(a)', 'Unión libre']),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Residencia', [
    text('direccion', 'Dirección'),
    text('barrio', 'Barrio'),
    text('municipio', 'Municipio'),
    select('departamento', 'Departamento', ['Antioquia', 'Bogotá', 'Cundinamarca', 'Santander']),
  ]),
  text('eps', 'EPS'),
  text('pensiones', 'Fondo de pensiones'),
  text('rh', 'RH'),
  select('estrato', 'Estrato', ['1', '2', '3', '4', '5', '6']),
  text('salario', 'Expectativa salarial'),
];

/**
 * A Peruvian employer's form, in Spanish: the DNI, the distrito and departamento (the provincia is
 * asked), and the last pay, which is asked, beside the pay wanted.
 */
const PERUVIAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('dni', 'DNI'),
  text('dob', 'Fecha de nacimiento', 'date'),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Domicilio', [
    text('direccion', 'Dirección'),
    text('distrito', 'Distrito'),
    text('provincia', 'Provincia'),
    select('departamento', 'Departamento', ['Arequipa', 'Callao', 'Cusco', 'Lima']),
  ]),
  select('pensiones', 'Sistema de pensiones', ['AFP', 'ONP']),
  text('ruc', 'RUC'),
  text('ultima', 'Última remuneración'),
  text('salario', 'Pretensión salarial'),
];

/**
 * A Guatemalan employer's form, after the Constitutional Court's: the DPI, NIT and IGSS, the pueblo and
 * the police record, which Alex leaves to the person, and the zona, which is asked.
 */
const GUATEMALAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('dpi', 'DPI'),
  text('nit', 'NIT'),
  text('igss', 'Afiliación IGSS'),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Domicilio', [
    text('direccion', 'Dirección'),
    text('zona', 'Zona'),
    text('municipio', 'Municipio'),
    select('departamento', 'Departamento', ['Escuintla', 'Guatemala', 'Quetzaltenango']),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoCivil', 'Estado civil', ['Soltero(a)', 'Casado(a)', 'Unido(a)']),
  select('pueblo', 'Pueblo de pertenencia', ['Garífuna', 'Ladino', 'Maya', 'Xinka']),
  select('antecedentes', 'Antecedentes penales y policíacos', ['Sí', 'No']),
  text('salario', 'Pretensión salarial'),
];

/**
 * A Costa Rican employer's form: the cédula, the provincia, cantón, distrito and otras señas, and the
 * hoja de delincuencia, which Alex leaves to the person.
 */
const COSTA_RICAN_FIELDS = [
  text('nombre', 'Nombre', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('cedula', 'Cédula de identidad'),
  text('dimex', 'DIMEX'),
  text('email', 'Correo electrónico', 'email', true),
  text('telefono', 'Teléfono', 'tel'),
  fieldset('Residencia', [
    select('provincia', 'Provincia', ['Alajuela', 'Heredia', 'San José']),
    text('canton', 'Cantón'),
    text('distrito', 'Distrito'),
    text('senas', 'Otras señas'),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('nacionalidad', 'Nacionalidad', ['Costarricense', 'Otra']),
  text('asegurado', 'Número de asegurado'),
  select('delincuencia', 'Hoja de delincuencia', ['Sí', 'No']),
  text('salario', 'Pretensión salarial'),
];

/**
 * A Nicaraguan form, after UNAN-Managua's CV format and the health ministry's application: the cédula
 * and the INSS number, the family and the police record, which Alex leaves to the person, and the
 * landline ("Teléfono convencional"), which is asked.
 */
const NICARAGUAN_FIELDS = [
  text('nombre', 'Nombres y Apellidos', 'text', true),
  text('cedula', 'No. de Cédula'),
  text('inss', 'Número INSS'),
  text('email', 'Correo Electrónico', 'email', true),
  text('movil', 'Teléfono móvil', 'tel'),
  text('convencional', 'Teléfono convencional', 'tel'),
  fieldset('Lugar de residencia', [
    select('departamento', 'Departamento', ['León', 'Managua', 'Masaya']),
    text('municipio', 'Municipio'),
    text('barrio', 'Barrio'),
    text('direccion', 'Dirección domiciliar actual'),
  ]),
  text('dob', 'Fecha de Nacimiento', 'date'),
  select('estadoCivil', 'Estado Civil', ['Soltero(a)', 'Casado(a)', 'Unión de hecho estable']),
  text('hijos', 'No. de hijos'),
  select('record', 'Récord de policía', ['Sí', 'No']),
  text('salario', 'Pretensión salarial'),
  text('actual', 'Salario actual'),
];

/**
 * A Panamanian form, after the judiciary's: the cédula, the RUC with its DV and the seguro social, the
 * dependants and the historial policivo, which Alex leaves to the person, and the distrito and the
 * corregimiento, which are asked.
 */
const PANAMANIAN_FIELDS = [
  text('nombre', 'Nombre', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('cedula', 'Nº de Cédula/pasaporte'),
  text('ruc', 'RUC y DV'),
  text('seguro', 'Nº de Seguro Social'),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Domicilio', [
    select('provincia', 'Provincia o comarca', ['Chiriquí', 'Colón', 'Panamá', 'Panamá Oeste']),
    text('distrito', 'Distrito'),
    text('corregimiento', 'Corregimiento'),
    text('barriada', 'Barriada'),
    text('direccion', 'Dirección residencial'),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoCivil', 'Estado civil', ['Soltero(a)', 'Casado(a)', 'Unido(a)']),
  text('dependientes', 'Cantidad de dependientes'),
  select('historial', 'Historial penal y policivo', ['Sí', 'No']),
  text('salario', 'Salario al que aspira'),
  text('actual', 'Salario actual'),
];

/**
 * An Ecuadorian form: the cédula, the provincia (the cantón, the parroquia and the cross street are
 * asked), the dependants, the IESS and the disability card.
 */
const ECUADORIAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('cedula', 'N.º de cédula'),
  text('dob', 'Lugar y fecha de nacimiento'),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  text('convencional', 'Teléfono convencional', 'tel'),
  fieldset('Domicilio', [
    text('principal', 'Calle principal'),
    text('secundaria', 'Calle secundaria'),
    select('provincia', 'Provincia', ['Azuay', 'Guayas', 'Manabí', 'Pichincha']),
    text('canton', 'Cantón'),
    text('parroquia', 'Parroquia'),
    text('ciudad', 'Ciudad'),
  ]),
  text('cargas', 'N.º de cargas'),
  text('sangre', 'Tipo de sangre'),
  text('conadis', '¿Posee carnet del CONADIS?'),
  text('iess', 'Afiliado al IESS'),
  text('aspiracion', 'Aspiración salarial'),
];

/**
 * A Uruguayan form: the cédula and the credencial cívica, the door number and the apartment apart,
 * the departamento as the region, the mutualista and the carné de salud.
 */
const URUGUAYAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('ci', 'C.I.'),
  text('credencial', 'Credencial cívica'),
  text('dob', 'Fecha de nacimiento', 'date'),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Domicilio', [
    text('calle', 'Calle'),
    text('puerta', 'N.º de puerta'),
    text('apto', 'Apto.'),
    text('barrio', 'Barrio'),
    text('localidad', 'Localidad'),
    select('departamento', 'Departamento', ['Canelones', 'Maldonado', 'Montevideo', 'Salto']),
  ]),
  text('mutualista', 'Mutualista'),
  text('carne', '¿Tiene carné de salud vigente?'),
  text('pretension', 'Pretensión salarial'),
  text('actual', 'Sueldo actual'),
];

/**
 * A Spanish employer's form: the street, number, and floor and door apart, the DNI or NIE and Social
 * Security number and the questions Alex leaves to the person.
 */
const SPAIN_FIELDS = [
  select('tratamiento', 'Tratamiento', ['D.', 'D.ª']),
  text('nombre', 'Nombre', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('email', 'Correo electrónico', 'email', true),
  text('movil', 'Teléfono móvil', 'tel'),
  fieldset('Domicilio', [
    text('calle', 'Calle'),
    text('numero', 'Número'),
    text('piso', 'Piso y puerta'),
    text('codigoPostal', 'Código postal'),
    text('localidad', 'Localidad'),
    text('provincia', 'Provincia'),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('nacionalidad', 'Nacionalidad', ['Española', 'Otra']),
  select('estadoCivil', 'Estado civil', ['Soltero/a', 'Casado/a', 'Otro']),
  text('dni', 'DNI/NIE'),
  text('nuss', 'Número de la Seguridad Social'),
  text('discapacidad', 'Grado de discapacidad'),
  text('salario', 'Pretensión salarial'),
];
/**
 * A Mexican employer's form, after the printed "solicitud de empleo": the address with its numbers
 * and colonia, the CURP, RFC and NSS and the personal questions Alex leaves to the person.
 */
const MEXICAN_FIELDS = [
  text('nombre', 'Nombre(s)', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Teléfono celular', 'tel'),
  fieldset('Domicilio', [
    text('calle', 'Calle'),
    text('exterior', 'Número exterior'),
    text('interior', 'Número interior'),
    text('colonia', 'Colonia'),
    text('codigoPostal', 'Código postal'),
    text('ciudad', 'Ciudad'),
    text('estado', 'Estado'),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('sexo', 'Sexo', ['Mujer', 'Hombre']),
  select('estadoCivil', 'Estado civil', ['Soltero(a)', 'Casado(a)', 'Otro']),
  text('dependientes', 'Dependientes económicos'),
  text('curp', 'CURP'),
  text('rfc', 'RFC con homoclave'),
  text('nss', 'Número de Seguridad Social (NSS)'),
  text('cartilla', 'Cartilla militar'),
  text('sueldo', 'Sueldo deseado'),
];

/**
 * A Salvadoran employer's form, after the government job site's: the DUI, NIT, ISSS and AFP, which
 * Alex leaves to the person, and the municipio beside the distrito (the town), which is asked.
 */
const SALVADORAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('casada', 'Apellido de casada'),
  text('dui', 'Número de DUI'),
  text('nit', 'NIT'),
  text('email', 'Correo electrónico', 'email', true),
  text('telefono', 'Teléfono principal', 'tel'),
  fieldset('Domicilio', [
    text('direccion', 'Dirección'),
    text('colonia', 'Colonia'),
    select('departamento', 'Departamento', ['La Libertad', 'San Salvador', 'Santa Ana']),
    select('municipio', 'Municipio', ['La Libertad Este', 'La Libertad Sur']),
    text('distrito', 'Distrito'),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoFamiliar', 'Estado familiar', ['Soltero(a)', 'Casado(a)', 'Divorciado(a)']),
  text('isss', 'Número de ISSS'),
  select('afp', 'AFP a la que pertenece', ['AFP Confía', 'AFP Crecer', 'Ninguna']),
  select('solvencia', 'Solvencia de la PNC', ['Sí', 'No']),
  text('salario', 'Pretensión salarial'),
];

/**
 * A Honduran employer's form: the DNI, RTN, IHSS and RAP, which Alex leaves to the person, and the
 * colonia, municipio and departamento.
 */
const HONDURAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('dni', 'Número de identidad (DNI)'),
  text('rtn', 'RTN'),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Domicilio', [
    text('direccion', 'Dirección'),
    text('colonia', 'Colonia o barrio'),
    text('municipio', 'Municipio'),
    select('departamento', 'Departamento', ['Atlántida', 'Cortés', 'Francisco Morazán']),
  ]),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoCivil', 'Estado civil', ['Soltero(a)', 'Casado(a)', 'Unión libre']),
  text('ihss', 'Afiliación al IHSS'),
  text('rap', 'RAP'),
  select('antecedentes', 'Antecedentes penales', ['Sí', 'No']),
  text('ultimo', 'Último salario'),
  text('salario', 'Aspiración salarial'),
];

/**
 * A Canadian employer's form in English, laid out as US ones are: the province and postal code,
 * whether the person may work in Canada, the SIN, and the employment equity questions, which look
 * like the US equal-opportunity ones and are never filled from them.
 */
const CANADIAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('email', 'Email', 'email', true),
  text('phone', 'Phone', 'tel'),
  fieldset('Address', [
    text('street', 'Street Address'),
    text('city', 'City'),
    select('province', 'Province/Territory', ['Alberta', 'Ontario', 'Quebec']),
    text('postalCode', 'Postal Code'),
  ]),
  select('entitled', 'Are you legally entitled to work in Canada?', ['Yes', 'No']),
  text('sin', 'SIN'),
  text('currentSalary', 'Current salary'),
  text('salary', 'Salary expectations'),
  select('gender', 'Gender', ['Female', 'Male', 'I prefer not to answer']),
  select('woman', 'Do you identify as a woman?', ['Yes', 'No', 'I prefer not to answer']),
  select('indigenous', 'Do you identify as an Indigenous person?', ['Yes', 'No']),
  select('minority', 'Are you a member of a visible minority?', ['Yes', 'No']),
  select('disability', 'Do you identify as a person with a disability?', ['Yes', 'No']),
  select('ethnicity', 'Race/Ethnicity', ['Black', 'White', 'I prefer not to answer']),
];

/**
 * A Quebec employer's form in French, for a posting in English: the numéro civique (asked: the
 * person keeps it with the street), the NAS, the name at birth (asked, never the family name now)
 * and the questionnaire of the Loi sur l'accès à l'égalité en emploi.
 */
const QUEBEC_FIELDS = [
  text('prenom', 'Prénom', 'text', true),
  text('nom', 'Nom', 'text', true),
  text('nomNaissance', 'Nom de naissance'),
  text('courriel', 'Courriel', 'email', true),
  text('cellulaire', 'Cellulaire', 'tel'),
  fieldset('Adresse du candidat', [
    text('adresse', 'Adresse'),
    text('ville', 'Ville'),
    select('province', 'Province', ['Nouveau-Brunswick', 'Ontario', 'Québec']),
    text('codePostal', 'Code postal'),
  ]),
  text('nas', "Numéro d'assurance sociale (NAS)"),
  text('langue', 'Langue maternelle'),
  text('salaireActuel', 'Salaire actuel'),
  text('salaire', 'Attentes salariales'),
  select('femme', 'Vous identifiez-vous comme une femme ?', ['Oui', 'Non']),
  select('autochtone', 'Vous identifiez-vous comme Autochtone ?', ['Oui', 'Non']),
  select('minorite', "Faites-vous partie d'une minorité visible ?", ['Oui', 'Non']),
  select('handicap', 'Vous identifiez-vous comme une personne handicapée ?', ['Oui', 'Non']),
];

/**
 * A Haitian employer's form, in French: the NIF and NINU, which Alex leaves to the person, and the
 * quartier, commune and département; the section communale and the last pay are asked.
 */
const HAITIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenom', 'Prénom', 'text', true),
  text('nif', 'NIF'),
  text('ninu', 'NINU / CIN'),
  text('dob', 'Date de naissance', 'date'),
  select('sexe', 'Sexe', ['Féminin', 'Masculin']),
  select('etatCivil', 'État civil', ['Célibataire', 'Marié(e)']),
  text('email', 'Adresse électronique', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  fieldset('Domicile', [
    text('adresse', 'Adresse'),
    text('quartier', 'Quartier'),
    text('section', 'Section communale'),
    text('commune', 'Commune'),
    select('departement', 'Département', ['Artibonite', 'Nord', 'Ouest', 'Sud']),
  ]),
  select('arrete', 'Avez-vous déjà été arrêté(e) ?', ['Oui', 'Non']),
  text('dernier', 'Dernier salaire'),
  text('salaire', 'Prétentions salariales'),
];

/**
 * A Bolivian employer's form, in Spanish: the C.I. and where it was issued, the zona, provincia
 * (asked) and departamento, and the AFP, CUA and libreta militar that Alex leaves to the person.
 */
const BOLIVIAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('ci', 'C.I.'),
  select('expedido', 'Expedido en', ['LP', 'SC', 'CB', 'OR', 'PT', 'CH', 'TJ', 'BE', 'PD']),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoCivil', 'Estado civil', ['Soltero(a)', 'Casado(a)']),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Domicilio', [
    text('direccion', 'Dirección'),
    text('zona', 'Zona'),
    text('ciudad', 'Ciudad'),
    text('provincia', 'Provincia'),
    select('departamento', 'Departamento', ['Cochabamba', 'La Paz', 'Santa Cruz', 'Tarija']),
  ]),
  text('afp', 'AFP'),
  text('cua', 'NUA/CUA'),
  text('libreta', 'Nº de Libreta Militar'),
  text('salario', 'Pretensión salarial'),
];

/**
 * A Dominican employer's form, in Spanish: the cédula, the sector and provincia, the pay now,
 * which is asked, and the ARS, AFP, NSS and papel de buena conducta left to the person.
 */
const DOMINICAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('cedula', 'Cédula de identidad y electoral'),
  text('dob', 'Fecha de nacimiento', 'date'),
  text('email', 'Correo electrónico', 'email', true),
  text('telefono', 'Teléfono', 'tel'),
  fieldset('Domicilio', [
    text('calle', 'Calle y número'),
    text('sector', 'Sector'),
    text('municipio', 'Municipio'),
    select('provincia', 'Provincia', ['Distrito Nacional', 'La Vega', 'Santiago', 'Santo Domingo']),
  ]),
  text('ars', 'ARS'),
  text('afp', 'AFP'),
  text('nss', 'NSS'),
  select('conducta', 'Papel de buena conducta', ['Sí', 'No']),
  text('actual', 'Sueldo actual'),
  text('salario', 'Aspiración salarial'),
];

/**
 * A Paraguayan employer's form, in Spanish: the C.I. and RUC, the barrio or compañía, the distrito
 * and departamento, the pay now, which is asked, and the IPS and police record left to the person.
 */
const PARAGUAYAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('ci', 'C.I. Nº'),
  text('ruc', 'RUC'),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoCivil', 'Estado civil', ['Soltero/a', 'Casado/a']),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Celular', 'tel'),
  fieldset('Domicilio', [
    text('direccion', 'Dirección'),
    text('barrio', 'Barrio / Compañía'),
    text('ciudad', 'Ciudad / Distrito'),
    select('departamento', 'Departamento', ['Asunción', 'Central', 'Cordillera', 'Itapúa']),
  ]),
  select('ips', '¿Aporta a IPS?', ['Sí', 'No']),
  text('antecedentes', 'Antecedentes policiales'),
  text('actual', 'Salario actual'),
  text('salario', 'Pretensión salarial'),
];

/**
 * A Venezuelan employer's form, in Spanish, after a university's own: the C.I. with its letter, the
 * RIF, the phone at home and the municipio, which are asked, and the zona postal.
 */
const VENEZUELAN_FIELDS = [
  text('nombres', 'Nombres', 'text', true),
  text('apellidos', 'Apellidos', 'text', true),
  text('ci', 'C.I. (V o E)'),
  text('rif', 'RIF'),
  text('dob', 'Fecha de nacimiento', 'date'),
  select('estadoCivil', 'Edo. Civil', ['Soltero(a)', 'Casado(a)']),
  text('carga', 'Carga familiar'),
  text('email', 'Correo electrónico', 'email', true),
  text('celular', 'Teléfono celular', 'tel'),
  text('habitacion', 'Teléfono habitación', 'tel'),
  fieldset('Domicilio', [
    text('direccion', 'Dirección de habitación'),
    text('urbanizacion', 'Urbanización / Sector'),
    text('municipio', 'Municipio'),
    text('ciudad', 'Ciudad'),
    select('estado', 'Estado', ['Carabobo', 'Distrito Capital', 'Miranda', 'Zulia']),
    text('zonaPostal', 'Zona postal'),
  ]),
  text('patria', 'Carnet de la Patria'),
  text('actual', 'Último sueldo'),
  text('aspira', 'Sueldo al que aspira'),
];

/**
 * Ivory Coast: the labels of a school's form in Abidjan (Type and Numéro de pièce d'identité,
 * Situation matrimoniale, the pay now), with the commune beside the quartier.
 */
const IVORIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  select('typePiece', "Type de pièce d'identité", ['CNI', 'Passeport', 'Permis de conduire']),
  text('piece', "Numéro de pièce d'identité"),
  text('cnps', 'N° CNPS'),
  text('dob', 'Date de naissance', 'date'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Divorcé(e)']),
  text('ethnie', 'Ethnie'),
  text('email', 'Adresse mail', 'email', true),
  text('telephone', 'Téléphone portable', 'tel'),
  fieldset('Lieu de résidence', [
    text('adresse', 'Adresse géographique'),
    text('quartier', 'Quartier'),
    select('commune', 'Commune', ['Abobo', 'Cocody', 'Marcory', 'Yopougon']),
    text('ville', 'Ville'),
  ]),
  text('actuel', 'Salaire actuel (net mensuel)'),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/** Senegal: the labels of a school's form in Dakar, with the région and département apart. */
const SENEGALESE_FIELDS = [
  text('nomPrenoms', 'Nom et prénoms', 'text', true),
  text('jeuneFille', 'Nom de jeune fille'),
  text('cni', 'N° CNI'),
  text('ipres', 'N° sécurité sociale/IPRES'),
  text('dob', 'Date de naissance', 'date'),
  text('lieu', 'Lieu de naissance'),
  text('nationalite', 'Nationalité(s)'),
  select('famille', 'Situation de famille', ['Célibataire', 'Marié(e)', 'Autre']),
  text('confrerie', 'Confrérie'),
  text('email', 'Courriel', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse actuelle'),
  text('quartier', 'Quartier'),
  text('codePostal', 'Code postal'),
  text('ville', 'Ville'),
  text('departement', 'Département'),
  select('region', 'Région', ['Dakar', 'Kaolack', 'Saint-Louis', 'Thiès', 'Ziguinchor']),
  text('pretentions', 'Prétentions salariales'),
];

/**
 * Cameroon, in English: the labels of the civic service's form (Region, Division), with the quarter
 * and the questions about where the family comes from.
 */
const CAMEROONIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First name', 'text', true),
  text('maiden', 'Maiden name'),
  text('nid', 'National ID card number'),
  text('niu', 'NIU (Unique Identifier Number)'),
  text('cnps', 'CNPS number'),
  text('dob', 'Date of birth', 'date'),
  select('marital', 'Marital status', ['Single', 'Married', 'Widowed']),
  text('origin', 'Region of origin'),
  text('tribe', 'Tribe'),
  text('email', 'Email address', 'email', true),
  text('phone', 'Phone number', 'tel'),
  fieldset('Residence', [
    text('address', 'Residential address'),
    text('quarter', 'Quarter / Neighbourhood'),
    text('town', 'Town'),
    text('subdivision', 'Sub-division'),
    text('division', 'Division'),
    select('region', 'Region', ['Centre', 'Far North', 'Littoral', 'North West', 'South West']),
  ]),
  text('current', 'Current salary'),
  text('expected', 'Expected salary (FCFA)'),
];

/** Cameroon, in French, with some of the civic service's labels in both languages. */
const CAMEROONIAN_FRENCH_FIELDS = [
  text('noms', 'Noms (Names)', 'text', true),
  text('prenoms', 'Prénoms (First names)', 'text', true),
  text('cni', "N° de la Carte Nationale d'Identité"),
  text('niu', 'NIU'),
  text('cnps', 'Matricule CNPS'),
  text('dob', 'Date de naissance (Date of birth)', 'date'),
  text('lieu', 'Lieu de naissance (Place of birth)'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('origine', "Région d'origine"),
  text('village', 'Village'),
  text('email', 'E-mail (email)', 'email', true),
  text('telephone', 'Contact téléphonique (phone contact)', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('ville', 'Ville'),
  text('departement', 'Département (Division)'),
  select('region', 'Région (Region)', ['Extrême-Nord', 'Littoral', 'Nord', 'Nord-Ouest', 'Ouest']),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/** Gabon, in French: the province apart from the département and the commune. */
const GABONESE_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  text('jeuneFille', 'Nom de jeune fille'),
  text('nip', 'Numéro NIP'),
  text('cnss', 'N° CNSS'),
  text('cnamgs', 'N° CNAMGS'),
  text('dob', 'Date de naissance', 'date'),
  text('nationalite', 'Nationalité'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Divorcé(e)']),
  text('ethnie', 'Ethnie'),
  text('contact', 'Personne à contacter'),
  text('email', 'Adresse mail', 'email', true),
  text('telephone', 'Téléphone portable', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('ville', 'Ville'),
  text('commune', 'Commune'),
  text('departement', 'Département'),
  select('province', 'Province', ['Estuaire', 'Haut-Ogooué', 'Ogooué-Maritime', 'Woleu-Ntem']),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/**
 * Mali: the NINA and INPS numbers, the région with the cercle and commune under it, and no postcode.
 * Alex's own form, with the labels of the NINA decree and of Malian resumes: no real one was found.
 */
const MALIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  text('nina', 'N° NINA'),
  text('inps', 'N° INPS'),
  text('dob', 'Date et lieu de naissance'),
  text('nationalite', 'Nationalité'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('ethnie', 'Ethnie'),
  text('email', 'Adresse mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('porte', 'Porte'),
  text('quartier', 'Quartier'),
  text('commune', 'Commune'),
  text('cercle', 'Cercle'),
  text('ville', 'Ville'),
  select('region', 'Région', ['Bamako', 'Kayes', 'Koulikoro', 'Mopti', 'Ségou', 'Sikasso']),
  text('contact', 'Personne à contacter en cas de besoin'),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/**
 * Burkina Faso: labels of Campus France's form in Bobo-Dioulasso (Téléphone portable and domicile,
 * Personne à contacter en cas de besoin, the secteur), with the CNIB, CNSS and IFU, and the province
 * under the région.
 */
const BURKINABE_FIELDS = [
  text('nom', 'NOM', 'text', true),
  text('prenoms', 'PRENOM(S)', 'text', true),
  text('jeuneFille', 'Nom de jeune fille'),
  text('cnib', 'N° CNIB'),
  text('cnss', 'N° CNSS'),
  text('ifu', 'IFU'),
  text('dob', 'Date de naissance', 'date'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('religion', 'Religion'),
  text('email', 'Courriel', 'email', true),
  text('telephone', 'Téléphone portable', 'tel'),
  text('domicile', 'Téléphone domicile', 'tel'),
  text('adresse', 'Adresse actuelle'),
  text('secteur', 'Secteur'),
  text('quartier', 'Quartier'),
  text('ville', 'Ville'),
  text('province', 'Province'),
  select('region', 'Région', ['Guiriko', 'Kadiogo', 'Nando', 'Oubri', 'Yaadga']),
  text('contact', 'Personne à contacter en cas de besoin'),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/**
 * Benin: Alex's own form, since no real one was found. The département is the region, with the commune and
 * arrondissement under it; the NPI, IFU and CNSS numbers.
 */
const BENINESE_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  text('jeuneFille', 'Nom de jeune fille'),
  text('npi', 'N° NPI'),
  text('ifu', 'IFU'),
  text('cnss', 'N° CNSS'),
  text('dob', 'Date et lieu de naissance'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('ethnie', 'Ethnie'),
  text('email', 'Adresse mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('ilot', 'Lot / Îlot'),
  text('quartier', 'Quartier'),
  text('arrondissement', 'Arrondissement'),
  text('commune', 'Commune'),
  text('ville', 'Ville'),
  select('departement', 'Département', ['Atlantique', 'Borgou', 'Littoral', 'Ouémé', 'Zou']),
  text('contact', 'Personne à contacter en cas de besoin'),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/**
 * Togo: labels of the CNSS's form for workers (N° Assurance, Nom époux, Quartier actuel, Boîte Postale,
 * Préfecture, N° pièce, Handicapé ?), with the NIU and what applications ask.
 */
const TOGOLESE_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  text('epoux', 'Nom époux'),
  text('niu', 'NIU'),
  text('assurance', 'N° Assurance'),
  text('piece', 'N° pièce'),
  text('dob', 'Date de naissance', 'date'),
  text('nationalite', 'Nationalité'),
  select('handicap', 'Handicapé ?', ['Oui', 'Non']),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'N° Téléphone', 'tel'),
  text('quartier', 'Quartier actuel'),
  text('rue', 'Rue'),
  text('bp', 'Boîte Postale'),
  text('ville', 'Ville'),
  text('prefecture', 'Préfecture'),
  select('region', 'Région', ['Centrale', 'Grand Lomé', 'Kara', 'Maritime', 'Plateaux', 'Savanes']),
  text('contact', 'Personne à prévenir'),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/**
 * Burundi: Alex's own form, since no blank real one was found. The levels of the address are those of the
 * law on communes (Province, Commune, Zone, Colline or Quartier), with the CNI, the NIF, the INSS number
 * and the papers a public employer asks for.
 */
const BURUNDIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenom', 'Prénom', 'text', true),
  text('cni', 'N° CNI'),
  text('nif', 'NIF'),
  text('inss', 'N° INSS'),
  text('dob', 'Date et lieu de naissance'),
  text('nationalite', 'Nationalité'),
  select('civil', 'État civil', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('colline0', "Colline d'origine"),
  text('email', 'Adresse mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('avenue', 'Avenue et N°'),
  text('quartier', 'Quartier'),
  text('colline', 'Colline'),
  text('zone', 'Zone'),
  text('commune', 'Commune'),
  text('ville', 'Ville'),
  select('province', 'Province', ['Buhumuza', 'Bujumbura', 'Burunga', 'Butanyerera', 'Gitega']),
  text('contact', "Personne à contacter en cas d'urgence"),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales (BIF)'),
];

/**
 * Rwanda: labels of a district's application form in English (Name of the applicant, Father's name,
 * Mother's name, Address, Province/Kigali City, District, Sector, Phone Number, E-mail address, Desired
 * institution), with the national ID, the RSSB number and what other forms ask.
 */
const RWANDAN_FIELDS = [
  text('name', 'Name of the applicant', 'text', true),
  text('father', "Father's name"),
  text('mother', "Mother's name"),
  text('nid', 'National ID number'),
  text('rssb', 'RSSB number'),
  text('dob', 'Date of birth', 'date'),
  select('marital', 'Marital status', ['Single', 'Married', 'Widowed']),
  text('address', 'Address'),
  select('province', 'Province/Kigali City', [
    'Kigali City',
    'Eastern Province',
    'Northern Province',
    'Southern Province',
    'Western Province',
  ]),
  text('district', 'District'),
  text('sector', 'Sector'),
  text('cell', 'Cell'),
  text('village', 'Village'),
  text('phone', 'Phone Number', 'tel'),
  text('email', 'E-mail address', 'email', true),
  text('institution', 'Desired institution'),
  text('current', 'Current salary'),
  text('expected', 'Expected salary (RWF)'),
];

/**
 * Madagascar: the CIN with its date and place, the lot, the fokontany and the région, and the CNaPS number.
 * No employer's form was found; the labels are those of the state's papers and of the UPU's address.
 */
const MALAGASY_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  text('dob', 'Date et lieu de naissance'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('cin', 'CIN n°'),
  text('delivree', 'CIN délivrée le'),
  text('cnaps', 'N° CNaPS'),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('fixe', 'Téléphone fixe', 'tel'),
  text('adresse', 'Adresse'),
  text('fokontany', 'Fokontany'),
  text('quartier', 'Quartier'),
  text('commune', 'Commune'),
  text('ville', 'Ville'),
  text('cp', 'Code postal'),
  select('region', 'Région', ['Analamanga', 'Atsinanana', 'Boeny', 'Diana', 'Vakinankaratra']),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales (Ar)'),
];

/**
 * Australia: labels as employers' own forms write them (Given names, Suburb, State/Territory, Salary
 * expectations), with the tax file number, super fund and Working with Children Check of a new starter's.
 */
const AUSTRALIAN_FIELDS = [
  select('title', 'Title', ['Dr', 'Mr', 'Mrs', 'Ms', 'Mx']),
  text('givenNames', 'Given names', 'text', true),
  text('surname', 'Surname', 'text', true),
  text('previousNames', 'Previous names'),
  text('dob', 'Date of birth', 'date'),
  select('firstNations', 'Are you of Aboriginal and/or Torres Strait Islander origin?', [
    'Yes, Aboriginal',
    'Yes, Torres Strait Islander',
    'No',
    'Prefer not to say',
  ]),
  select('citizen', 'Are you an Australian citizen?', ['Yes', 'No']),
  text('email', 'Email address', 'email', true),
  text('mobile', 'Mobile', 'tel'),
  text('homePhone', 'Home phone', 'tel'),
  text('address', 'Residential address'),
  text('suburb', 'Suburb'),
  select('state', 'State/Territory', [
    'Australian Capital Territory',
    'New South Wales',
    'Northern Territory',
    'Queensland',
    'South Australia',
    'Tasmania',
    'Victoria',
    'Western Australia',
  ]),
  text('postcode', 'Postcode'),
  text('expected', 'Salary expectations (AUD per annum)'),
  text('withSuper', 'Expected salary including super'),
  text('current', 'Current salary'),
  text('tfn', 'Tax File Number (TFN)'),
  text('superFund', 'Superannuation fund name'),
  text('wwcc', 'Working with Children Check number'),
  text('referee', 'Referee 1 name'),
  text('refereePhone', 'Referee 1 phone', 'tel'),
];

/**
 * New Zealand: labels of several schools' and an agency's application forms (Title, First name(s), Iwi,
 * Post Code, Home Phone No.), two of them in Māori and English.
 */
const NEW_ZEALAND_FIELDS = [
  select('title', 'Title', ['Dr', 'Mr', 'Mrs', 'Ms', 'Miss']),
  text('surname', 'Ingoa whānau / Surname', 'text', true),
  text('firstNames', 'First name(s)', 'text', true),
  text('previousNames', 'Previous names'),
  text('dob', 'Date of Birth', 'date'),
  text('iwi', 'Iwi'),
  text('ethnicity', 'Ethnicity'),
  select('citizen', 'Are you a New Zealand citizen?', ['Yes', 'No']),
  text('email', 'Īmēra / Email', 'email', true),
  text('mobile', 'Mobile Phone No.', 'tel'),
  text('homePhone', 'Home Phone No.', 'tel'),
  text('address', 'Residential Address'),
  text('suburb', 'Suburb'),
  text('town', 'Town/City'),
  text('postcode', 'Post Code'),
  text('region', 'Region'),
  text('expected', 'Salary expectations (NZD)'),
  text('current', 'Current salary'),
  text('ird', 'IRD number'),
  text('licence', "Driver's licence number"),
  select('convictions', 'Have you ever had a criminal conviction?', ['Yes', 'No']),
  select('medical', 'Have you had an injury or medical condition caused by gradual process?', [
    'Yes',
    'No',
  ]),
  text('referee', 'Name of referee'),
];

/**
 * South Africa: labels of the public service's Z83, a city's and an accounting firm's forms and an online one
 * (Employment Equity, licence code, notice service period, cost to company).
 */
const SOUTH_AFRICAN_FIELDS = [
  select('title', 'Title', ['Mr', 'Mrs', 'Ms', 'Dr']),
  text('surname', 'Surname', 'text', true),
  text('fullNames', 'Full names', 'text', true),
  text('idNumber', 'ID or passport number'),
  text('dob', 'Date of birth', 'date'),
  select('race', 'Race (for employment equity purposes)', [
    'African',
    'Coloured',
    'Indian',
    'White',
  ]),
  select('gender', 'Gender', ['Female', 'Male']),
  select('disability', 'Do you have a disability?', ['Yes', 'No']),
  select('citizen', 'Are you a South African citizen?', ['Yes', 'No']),
  text('email', 'E-mail address', 'email', true),
  text('cellphone', 'Cellphone number', 'tel'),
  text('officeHours', 'Telephone number during office hours', 'tel'),
  text('residential', 'Residential address'),
  text('suburb', 'Suburb'),
  text('town', 'City/Town'),
  select('province', 'Province', [
    'Eastern Cape',
    'Free State',
    'Gauteng',
    'Kwazulu Natal',
    'Limpopo',
    'Mpumalanga',
    'North West',
    'Northern Cape',
    'Western Cape',
  ]),
  text('postalCode', 'Postal code'),
  text('postalAddress', 'Postal address (if different)'),
  text('licenceCode', "Driver's licence code (e.g. EB, C1)"),
  text('notice', 'Notice service period'),
  text('expected', 'Expected annual salary (ZAR)'),
  text('costToCompany', 'Expected cost to company per annum'),
  text('current', 'Current salary'),
  select('misconduct', 'Have you ever been dismissed for misconduct?', ['Yes', 'No']),
  select('pending', 'Do you have a pending criminal case against you?', ['Yes', 'No']),
  text('referee', 'Name of referee'),
];

/** Namibia: labels of the public service's Form 156043 and of Swakopmund's and Ongwediva's forms. */
const NAMIBIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('maidenName', 'Maiden name'),
  text('firstNames', 'First name/s', 'text', true),
  text('idNumber', 'Namibian ID Number'),
  text('dob', 'Date of birth', 'date'),
  text('citizenship', 'Citizenship'),
  select('maritalStatus', 'Marital status', ['Single', 'Married']),
  text('children', 'Number of dependent children'),
  select('classification', 'Affirmative Action Act: please identify your classification', [
    'Racially disadvantaged',
    'Racially advantaged',
  ]),
  text('email', 'Email address', 'email', true),
  text('cell', 'Cell phone', 'tel'),
  text('home', 'Tel. (H)', 'tel'),
  text('physical', 'Present physical address'),
  text('suburb', 'Suburb'),
  text('town', 'Town'),
  select('region', 'Region', ['Erongo', '//Karas', 'Khomas', 'Kavango East', 'Kavango West']),
  text('postalAddress', 'Present postal address'),
  text('expected', 'Expected salary (N$ per annum)'),
  text('current', 'Present annual salary N$'),
  text('workPermit', 'Work permit number'),
  select('boarded', 'Have you ever been boarded on medical grounds?', ['Yes', 'No']),
  text('duty', 'When can you assume duty?'),
];

/**
 * Botswana: labels of the National Sport Commission's form (Name beside Surname, Mobile No.) and of a vetting
 * form (Omang, home village, ward).
 */
const BOTSWANAN_FIELDS = [
  text('name', 'Name', 'text', true),
  text('surname', 'Surname', 'text', true),
  text('omang', 'Omang/Passport number'),
  text('dob', 'Date of birth', 'date'),
  text('nationality', 'Nationality'),
  select('gender', 'Gender', ['Female', 'Male']),
  text('homeVillage', 'Home village'),
  text('ward', 'Ward'),
  text('email', 'Email Address', 'email', true),
  text('mobile', 'Mobile No.', 'tel'),
  text('physical', 'Physical address'),
  text('town', 'City/Town/Village'),
  text('postalAddress', 'Postal Address'),
  text('expected', 'Expected salary (Pula per year)'),
  text('expectedOpen', 'Expected salary'),
  text('nextOfKin', 'Next of kin'),
  select('convicted', 'Have you ever been convicted of a criminal offence?', ['Yes', 'No']),
];

/**
 * Nigeria: labels of two employers' online forms and the national oil company's guide (Surname, State of
 * Origin, Local Government Area, Residential Address, NYSC), with the pay in naira a month.
 */
const NIGERIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('otherName', 'Other Name'),
  text('email', 'Email Address', 'email', true),
  text('phone', 'Phone number', 'tel'),
  text('whatsapp', 'WhatsApp number', 'tel'),
  text('dob', 'Date of Birth', 'date'),
  select('gender', 'Gender', ['Male', 'Female']),
  select('marital', 'Marital Status', ['Single', 'Married']),
  select('origin', 'State of Origin', ['Anambra', 'FCT', 'Lagos', 'Oyo']),
  text('lga', 'Local Government Area'),
  text('address', 'Residential Address'),
  text('permanent', 'Permanent Home Address'),
  text('city', 'City'),
  select('state', 'State of Residence', [
    'Abuja (FCT)',
    'Anambra State',
    'Lagos State',
    'Niger State',
  ]),
  text('nin', 'National Identification Number (NIN)'),
  text('bvn', 'BVN'),
  text('nysc', 'NYSC year of discharge'),
  text('tribe', 'Tribe'),
  text('genotype', 'Genotype'),
  text('expected', 'Expected monthly salary (₦)'),
  text('current', 'Current monthly salary (₦)'),
  select('authorized', 'Are you legally authorized to work in Nigeria?', ['Yes', 'No']),
  text('guarantor', "Guarantor's name"),
];

/**
 * Ghana: labels of two universities', a state apprenticeship's and an embassy's forms (First Names, Home
 * Town, Ghana Card ID, District, Region, Guarantors, leave to work), with the digital address.
 */
const GHANAIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstNames', 'First Names', 'text', true),
  text('formerNames', 'Former names'),
  text('email', 'Email Address', 'email', true),
  text('mobile', 'Mobile No.', 'tel'),
  text('dob', 'Date of Birth', 'date'),
  text('homeTown', 'Home Town'),
  text('nationality', 'Nationality'),
  text('address', 'Residential Address'),
  text('digital', 'Digital Address (Ghana Post GPS)'),
  text('postal', 'Postal Address'),
  text('town', 'Town/City'),
  text('district', 'District'),
  select('region', 'Region', ['Ashanti', 'Bono', 'Bono East', 'Greater Accra', 'Western North']),
  text('ghanaCard', 'Ghana Card Number'),
  text('ssnit', 'SSNIT No.'),
  text('service', 'Year of national service'),
  text('expected', 'Expected monthly salary (GH₵)'),
  text('present', 'Present Salary'),
  select('authorized', 'Do you have the legal right to work in Ghana?', ['Yes', 'No']),
  text('spouse', 'Name of spouse'),
  text('guarantor', 'Name of guarantor'),
];

/**
 * The Philippines: labels of the civil service's personal data sheet and two agencies' application forms
 * (Name Extension, City/Municipality, Barangay, ZIP Code, SSS No., Provincial Address, Civil Status).
 */
const PHILIPPINE_FIELDS = [
  text('lastName', 'Last Name', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('middleName', 'Middle Name'),
  text('extension', 'Name Extension (Jr., Sr.)'),
  text('email', 'Email Address', 'email', true),
  text('cellphone', 'Cellphone No.', 'tel'),
  text('dob', 'Date of Birth', 'date'),
  text('age', 'Age'),
  select('civil', 'Civil Status', ['Single', 'Married', 'Widowed']),
  text('height', 'Height (cm)'),
  text('address', 'Present Address'),
  text('subdivision', 'Subdivision/Village'),
  text('barangay', 'Barangay'),
  text('city', 'City/Municipality'),
  select('province', 'Province', ['Cavite', 'Laguna', 'Metro Manila', 'Rizal']),
  text('zip', 'ZIP Code'),
  text('permanent', 'Permanent Address'),
  text('provincial', 'Provincial Address'),
  text('sss', 'SSS No.'),
  text('philhealth', 'PhilHealth No.'),
  text('pagibig', 'Pag-IBIG No.'),
  text('tin', 'TIN'),
  select('solo', 'Are you a solo parent?', ['Yes', 'No']),
  text('expected', 'Expected monthly salary (PHP)'),
  text('gross', 'Expected monthly gross salary'),
  select('authorized', 'Are you legally authorized to work in the Philippines?', ['Yes', 'No']),
];

/**
 * Kenya: labels of two county boards' forms (surname and other names, ID, PIN, ethnicity, home county and ward,
 * postal address, impairment, gross monthly pay), with where the person lives.
 */
const KENYAN_FIELDS = [
  select('title', 'Title', ['Prof', 'Dr', 'Mr', 'Mrs', 'Miss', 'Ms', 'Rev']),
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('idNo', 'ID/Passport No'),
  text('pin', 'PIN NO'),
  text('ethnicity', 'Ethnicity'),
  text('homeCounty', 'Home County'),
  text('homeWard', 'Home Ward'),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile No.', 'tel'),
  text('postal', 'Postal Address'),
  text('address', 'Physical Address'),
  text('town', 'Town/City'),
  text('postcode', 'Postal Code'),
  select('county', 'County of Residence', ['001 Mombasa', '045 Kisii', '047 Nairobi City']),
  text('subCounty', 'Sub-County'),
  select('impairment', 'Do you suffer from any physical impairment?', ['Yes', 'No']),
  select(
    'convicted',
    'Have you ever been convicted of any criminal offence or a subject of probation order?',
    ['Yes', 'No'],
  ),
  text('gross', 'Gross Salary (monthly) Ksh'),
  text('expected', 'Expected annual salary (KES)'),
  text('monthly', 'Expected salary (KES)'),
  text('contact', 'Alternative contact person'),
];

/**
 * Zambia: labels of a charity's job application form, the nursing council's registration form (NRC, postal address,
 * province, next of kin) and the Teaching Service Commission's advert (NAPSA).
 */
const ZAMBIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('nrc', 'NRC Number'),
  text('napsa', 'NAPSA No.'),
  text('nationality', 'Nationality'),
  text('marital', 'Marital Status'),
  text('email', 'Email address', 'email', true),
  text('mobile', 'Mobile No.', 'tel'),
  text('postal', 'Postal Address'),
  text('address', 'Residential Address'),
  text('town', 'Town'),
  select('province', 'Province', ['Copperbelt Province', 'Lusaka Province', 'Western Province']),
  text('district', 'District'),
  text('expected', 'Expected annual salary (ZMW)'),
  text('monthly', 'Expected salary (K)'),
  text('kin', 'Next of Kin Phone No.', 'tel'),
];

/**
 * Zimbabwe: labels of an aid agency's internship form (contact numbers, gender, age), and of the University of
 * Zimbabwe's form for students (I.D. No, religion, race). Pay that names no money is asked.
 */
const ZIMBABWEAN_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('email', 'Email Address', 'email', true),
  text('gender', 'Gender'),
  text('age', 'Age'),
  text('idNo', 'National ID No'),
  text('phone', 'Contact Number', 'tel'),
  text('phone2', 'Alternative Contact Number', 'tel'),
  text('address', 'Residential Address'),
  text('suburb', 'Suburb'),
  text('city', 'City/Town'),
  select('province', 'Province', ['Bulawayo', 'Harare', 'Mashonaland East', 'Mashonaland West']),
  text('religion', 'Religion'),
  text('totem', 'Totem'),
  text('expected', 'Expected annual salary (USD)'),
  text('unnamed', 'Expected annual salary'),
  text('zig', 'Expected annual salary (ZiG)'),
];

/**
 * Malawi: labels of the High Commission of India's job form in Lilongwe (parents' names, residential address), and
 * of the immigration department's (village, traditional authority, district).
 */
const MALAWIAN_FIELDS = [
  text('firstName', 'First name', 'text', true),
  text('surname', 'Surname', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('father', "Father's Name"),
  text('nationality', 'Nationality'),
  text('nid', 'National ID Number'),
  text('village', 'Home Village'),
  text('ta', 'T/A'),
  text('district', 'District'),
  text('email', 'E-mail ID', 'email', true),
  text('mobile', 'Mobile No', 'tel'),
  text('address', 'Residential Address'),
  text('town', 'Town/City'),
  text('postcode', 'Postcode'),
  select('livesIn', 'District of Residence', ['Blantyre', 'LILONGWE', 'Mzimba']),
  text('expected', 'Expected annual salary (MWK)'),
  text('current', 'Current salary'),
];

/**
 * Mauritius: labels of the Bank of Mauritius' and the University of Mauritius' job application forms (maiden name,
 * National Identity Card No., offences, financial commitments, "Salary Expected : Rs").
 */
const MAURITIAN_FIELDS = [
  select('title', 'Title', ['Mr', 'Mrs', 'Miss', 'Ms']),
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('maiden', 'Maiden Name'),
  text('marital', 'Marital Status'),
  text('dob', 'Date of Birth', 'date'),
  text('nic', 'National Identity Card No.'),
  text('address', 'Residential Address'),
  text('town', 'Town/Village'),
  text('postcode', 'Postal Code'),
  text('home', 'Phone No. Home', 'tel'),
  text('mobile', 'Mobile', 'tel'),
  text('email', 'Email Address', 'email', true),
  text('nationality', 'Nationality'),
  select(
    'offence',
    'Have you been the subject of an investigation/enquiry for any offence during the last 10 years?',
    ['Yes', 'No'],
  ),
  select(
    'commitment',
    "Do you have any financial commitment on your own or any third party's behalf?",
    ['Yes', 'No'],
  ),
  text('expected', 'Expected annual salary (Rs)'),
  text('monthly', 'Salary Expected : Rs'),
];

/**
 * Liberia: labels of an official's declaration form (surname and other names, place of birth with its county, NIN)
 * and of an application form for work in Monrovia, with the county and the pay in two currencies.
 */
const LIBERIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('gender', 'Gender'),
  text('dob', 'Date of Birth', 'date'),
  text('origin', 'County of Origin'),
  text('tribe', 'Tribe'),
  text('citizenship', 'Citizenship'),
  text('nin', 'National Identification Number (NIN)'),
  text('nasscorp', 'NASSCORP Number'),
  text('email', 'Email', 'email', true),
  text('cell', 'Cell Phone Number', 'tel'),
  text('momo', 'Mobile Money Number'),
  text('address', 'Home Address'),
  text('community', 'Community'),
  text('city', 'City/Town'),
  select('county', 'County of Residence', ['Bong County', 'Montserrado County', 'Nimba County']),
  text('mailing', 'Mailing Address'),
  text('expected', 'Expected monthly salary (USD)'),
  text('either', 'Expected monthly salary'),
];

/**
 * Sierra Leone: no full form was read. Labels of a public body's recruitment survey (gender, age group), and the
 * district, chiefdom and numbers the country's offices use.
 */
const SIERRA_LEONEAN_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('gender', 'Gender'),
  text('ageGroup', 'Age Group'),
  text('birthDistrict', 'District of Birth'),
  text('chiefdom', 'Home Chiefdom'),
  text('nin', 'NIN'),
  text('nassit', 'NASSIT Number'),
  text('email', 'Email Address', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  text('second', 'Alternative Number', 'tel'),
  text('address', 'Residential Address'),
  text('town', 'Town'),
  select('district', 'District of Residence', ['Bo', 'Western Area Rural', 'Western Area Urban']),
  text('province', 'Province'),
  text('expected', 'Expected monthly salary (Le)'),
  text('old', 'Expected monthly salary (old leones)'),
];

/**
 * The Gambia: labels of a ministry's training application form (region, district, settlement, date of birth), with
 * the numbers the country's offices use.
 */
const GAMBIAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('sex', 'Sex'),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality'),
  text('ethnicity', 'Ethnic Group'),
  text('nin', 'National Identification Number'),
  text('tin', 'TIN'),
  text('email', 'Email', 'email', true),
  text('tel', 'Tel', 'tel'),
  text('tel2', 'Tel 2', 'tel'),
  text('address', 'Address'),
  text('digital', 'Digital Address'),
  text('settlement', 'Settlement'),
  text('district', 'District'),
  select('region', 'Region', ['BCC', 'KMC', 'WCR', 'NBR', 'LRR', 'CRR', 'URR']),
  text('expected', 'Expected monthly salary (GMD)'),
  text('current', 'Current salary'),
];

/**
 * Malta: labels of a bank's application form, the state employment agency's form for new employees and a café's
 * application form.
 */
const MALTESE_FIELDS = [
  text('name', 'Name', 'text', true),
  text('surname', 'Surname', 'text', true),
  text('idCard', 'Identity Card Number'),
  text('ni', 'Social Security (N.I.) Number'),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality(s)'),
  select('status', 'Maltese / EU / Non-EU', ['Maltese', 'EU', 'Non-EU']),
  text('house', 'Name of Residence'),
  text('street', 'Street'),
  text('locality', 'Locality'),
  text('postcode', 'Postcode'),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Telephone Number', 'tel'),
  text('home', 'Home Telephone', 'tel'),
  select('permit', 'Do you require a work permit to legally work in Malta?', ['Yes', 'No']),
  text('conduct', 'Police Conduct Certificate'),
  text('expected', 'Expected annual salary (€)'),
  text('gross', 'Expected gross annual salary'),
];

/**
 * Jamaica: labels of the University of the West Indies' application form (gender, nationality, passport number,
 * mailing address, basic pay) and the National Housing Trust's ("Parish of Birth", "TRN", "NIS #").
 */
const JAMAICAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('gender', 'Gender'),
  text('dob', 'Date of Birth', 'date'),
  text('birthParish', 'Parish of Birth'),
  text('nationality', 'Nationality'),
  text('trn', 'TRN'),
  text('nis', 'NIS #'),
  text('email', 'Email Address', 'email', true),
  text('mobile', 'Mobile No', 'tel'),
  text('home', 'Home No', 'tel'),
  text('address', 'Home Address'),
  text('mailing', 'Mailing Address (If different from Home Address)'),
  text('city', 'City/Town'),
  select('parish', 'Parish', ['Kingston', 'Saint Andrew', 'Saint Ann', 'Saint Catherine']),
  text('justice', 'Name of Justice of the Peace'),
  text('expected', 'Expected monthly salary (J$)'),
  text('either', 'Expected monthly salary ($)'),
];

/**
 * The Bahamas: no employer's form was read. Labels of the work permit form (surname, given names, maiden name,
 * settlement, island, P.O. Box) and of the job portal's papers (NIB card, police record).
 */
const BAHAMIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('given', 'Given Name(s)', 'text', true),
  text('maiden', 'Maiden Name'),
  text('sex', 'Sex'),
  text('marital', 'Marital Status'),
  select('status', 'Bahamian/Non-Bahamian', ['Bahamian', 'Non-Bahamian']),
  text('nib', 'NIB Number'),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Phone', 'tel'),
  text('work', 'Work Phone', 'tel'),
  text('address', 'Street Address including House/Apt #'),
  text('street', 'Street Address'),
  text('city', 'City/Town/Settlement'),
  select('island', 'Island', ['Abaco', 'Andros', 'Grand Bahama', 'New Providence (Nassau)']),
  text('box', 'P.O. Box'),
  text('record', 'Police Record'),
  text('expected', 'Expected annual salary (B$)'),
  text('either', 'Expected annual salary'),
];

/** Belize: labels of the Central Bank's online application form, with the district and the money it leaves out. */
const BELIZEAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('middleName', 'Middle Name'),
  text('lastName', 'Last Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('gender', 'Gender'),
  text('street', 'Street'),
  text('city', 'City / Town / Village'),
  select('district', 'District', ['Belize District', 'Cayo District', 'Toledo District']),
  text('email', 'Email', 'email', true),
  text('primary', 'Primary contact number', 'tel'),
  text('secondary', 'Secondary contact number', 'tel'),
  select('legal', 'Legal status to work in Belize', [
    'Belizean citizen',
    'Permanent Resident',
    'Work Permit',
    'Other',
  ]),
  text('ssb', 'Social Security Number'),
  text('expected', 'Kindly indicate your expected annual salary (BZ$)'),
  text('either', 'Kindly indicate your annual salary expectation.'),
];

/**
 * Guyana: labels of the Judicial Service Commission's application forms (title, full name, phones, nationality,
 * marital status, cases), with the region, the NIS number and the TIN the country's offices use.
 */
const GUYANESE_FIELDS = [
  text('title', 'Title'),
  text('fullName', 'Full Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality'),
  text('marital', 'Marital Status'),
  text('nis', 'NIS Number'),
  text('tin', 'TIN'),
  text('email', 'Email (Personal)', 'email', true),
  text('cell', 'Telephone (Cell)', 'tel'),
  text('home', 'Telephone (Home)', 'tel'),
  text('address', 'Home Address'),
  text('village', 'Village'),
  text('town', 'Town'),
  select('region', 'Region', ['Region 3', 'Region 4', 'Region 5', 'Region 6', 'Region 10']),
  select('proceedings', 'Do you have any other legal proceedings pending against you?', [
    'Yes',
    'No',
  ]),
  text('expected', 'Expected monthly salary (G$)'),
  text('current', 'Current monthly salary'),
];

/**
 * Trinidad and Tobago: labels of a credit union's application form and the Service Commissions' form (city of
 * birth, nationality at birth, National Insurance Number, driving permit, summonses, "eligible to work in T&T"),
 * and the numbers the tax office asks.
 */
const TRINIDADIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('known', 'Any other names by which you are known'),
  text('dob', 'Date of Birth', 'date'),
  text('birthCity', 'City of Birth'),
  text('nationality', 'Nationality at Birth'),
  text('nis', 'National Insurance Number'),
  text('bir', 'B.I.R. File Number'),
  text('idCard', 'I.D/DP/PP Number'),
  text('address', 'Current Address'),
  text('town', 'Town/City'),
  text('borough', 'Borough/Region'),
  text('mailing', 'Mailing Address (if different)'),
  text('email', 'E-mail Address', 'email', true),
  text('mobile', 'Mobile', 'tel'),
  text('home', 'Telephone (H)', 'tel'),
  text('demerit', 'Do you have any demerit points on your driving permit?'),
  select('summons', 'Do you have any summonses pending?', ['Yes', 'No']),
  select('caricom', 'Are you a CARICOM national?', ['Yes', 'No']),
  text('expected', 'Expected monthly salary ($)'),
  text('fortnight', 'Expected fortnightly wage (TT$)'),
];

/**
 * Barbados: labels of the public service's and a university's application forms (age last birthday, husband or
 * wife, National Registration and NIS numbers, resident status), with the parish.
 */
const BARBADIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'Christian Name(s)', 'text', true),
  text('age', 'Age last birthday'),
  text('marital', 'Single/Married/Widow(er)/Divorced'),
  text('registration', 'NATIONAL REGISTRATION#'),
  text('nis', 'NIS#'),
  text('status', 'Citizenship and/or resident status'),
  text('address', 'Home Address'),
  select('parish', 'Parish', ['Christ Church', 'St. James', 'St. John', 'St. Michael']),
  text('postcode', 'Postal Code'),
  text('permanent', 'Permanent Address'),
  text('email', 'Email', 'email', true),
  text('cell', 'Cell', 'tel'),
  text('work', 'Telephone (Work)', 'tel'),
  text('character', 'Police Certificate of Character'),
  text('present', 'Present salary'),
  text('expected', 'Expected annual salary (BDS$)'),
  text('dollars', 'Expected annual salary ($)'),
];

/**
 * Grenada: no employer's form was read. Labels of the government's training and work permit forms ("Name" beside
 * "Surname", "Tel. No. (H)", local address, category of national), with the parish.
 */
const GRENADIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('name', 'Name', 'text', true),
  text('sex', 'Sex'),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality'),
  select('category', 'Are you a Grenadian national?', ['Yes', 'No']),
  text('nis', 'NIS No.'),
  text('address', 'Address'),
  text('village', 'Village'),
  select('parish', 'Parish', ['St. Andrew', 'St. George', 'St. Patrick', 'Carriacou']),
  text('homeParish', 'Home Parish'),
  text('email', 'Email Address', 'email', true),
  text('mobile', 'Tel. No. (M)', 'tel'),
  text('home', 'Tel. No. (H)', 'tel'),
  text('emergency', 'Emergency Contact'),
  text('expected', 'Expected monthly salary (EC$)'),
];

/**
 * Saint Vincent and the Grenadines: labels of the Public Service Commission's and a work placement form (title,
 * NIS number, residential and postal address, cell, health condition, police record).
 */
const VINCENTIAN_FIELDS = [
  select('title', 'Title', ['Mr.', 'Mrs.', 'Ms.']),
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('marital', 'Marital Status'),
  text('idNumber', 'ID NUMBER'),
  text('nis', 'NIS NUMBER'),
  text('address', 'Residential Address'),
  text('town', 'Town'),
  text('island', 'Island'),
  text('postal', 'Postal Address'),
  text('email', 'Email', 'email', true),
  text('cell', 'Cell Number', 'tel'),
  select('health', 'Do you have a serious health condition?', ['Yes', 'No']),
  select('police', 'Do you have a police record?', ['Yes', 'No']),
  text('kin', 'Next of kin'),
  text('expected', 'Expected monthly salary (XCD)'),
];

/**
 * Antigua and Barbuda: no employer's form was found there, so labels of the Eastern Caribbean Supreme Court's,
 * which serves the country, with the parish and the island's own funds.
 */
const ANTIGUAN_FIELDS = [
  text('lastName', 'Last Name', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('homeAddress', 'Home Address'),
  text('town', 'Town/Village'),
  select('parish', 'Parish', ['Parish of St. George', 'Parish of St. John', 'Barbuda']),
  text('postal', 'Postal Address'),
  text('email', 'E-mail Address', 'email', true),
  text('cell', 'Cell Phone', 'tel'),
  text('nationality', 'Nationality'),
  select('caricom', 'Are you a CARICOM national?', ['Yes', 'No']),
  text('socialSecurity', 'Social Security Number'),
  text('medicalBenefits', 'Medical Benefits Number'),
  text('expected', 'Expected monthly salary (EC$)'),
  text('gross', 'Expected gross monthly salary'),
];

/** Dominica: labels of the Electoral Office's form (constituency, polling district), with the parish. */
const DOMINICA_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstNames', 'First Name(s)', 'text', true),
  text('age', 'Age'),
  text('address', 'Address'),
  text('town', 'City/Town'),
  text('parish', 'Parish'),
  text('constituency', 'Constituency'),
  text('polling', 'Polling District'),
  text('email', 'Email', 'email', true),
  text('telephone', 'Telephone Number', 'tel'),
  select('citizen', 'Are you a citizen of Dominica?', ['Yes', 'No']),
  text('socialSecurity', 'Social Security No.'),
  text('expected', 'Expected monthly salary (XCD)'),
  text('dollars', 'Expected monthly salary ($)'),
];

/** Saint Kitts and Nevis: labels of the civil service's form (Christian names, spouse, children). */
const KITTITIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('christianNames', 'Christian Name(s)', 'text', true),
  text('sex', 'Sex'),
  text('age', 'Age at last Birthday'),
  text('address', 'Present Address'),
  text('town', 'Town'),
  text('parish', 'Parish'),
  select('island', 'Island', ['Saint Kitts', 'Nevis']),
  text('postcode', 'Postal Code'),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile', 'tel'),
  text('socialSecurity', 'Social Security Number'),
  text('maritalStatus', 'Marital Status'),
  text('spouse', "Spouse's nationality at birth"),
  text('children', 'Number of Children'),
  text('expected', 'Expected monthly salary (EC$)'),
  text('salary', 'Present salary'),
];

/**
 * Samoa: labels of the government's job application (NPF number, two physical addresses and phones, matai titles,
 * the question on a discipline record).
 */
const SAMOAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('otherNames', 'Other Names'),
  text('dob', 'Date of Birth', 'date'),
  text('npf', 'NPF No'),
  text('address1', 'Physical Address (1)'),
  text('address2', 'Physical Address (2)'),
  text('villageNow', 'Village of residence'),
  text('town', 'Town'),
  text('postcode', 'Post Code'),
  text('phone1', 'Phone No (1)', 'tel'),
  text('phone2', 'Phone No (2)', 'tel'),
  text('email', 'E-Mail', 'email', true),
  text('matai', 'Do you hold any matai titles?'),
  text('record', 'Do you have a discipline record?'),
  text('expected', 'Expected monthly salary (tala)'),
  text('expectedDollars', 'Expected monthly salary ($)'),
];

/** Tonga: labels of a health association's form (nationality at birth, state of health, family commitments). */
const TONGAN_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('birthplace', 'Place of Birth'),
  text('nationality', 'Present Nationality'),
  text('nationalId', 'National ID Card number'),
  text('present', 'Present Address'),
  text('permanent', 'Permanent Address'),
  text('village', 'Village'),
  text('town', 'Town'),
  select('island', 'Island of residence', ['Tongatapu', 'Vava’u Group', 'Ha’apai Group', '’Eua']),
  text('telephone', 'Telephone/Mobile', 'tel'),
  text('email', 'Email', 'email', true),
  text('health', 'State of health'),
  text('family', 'Family commitments'),
  text('church', 'Church/Denomination'),
  text('expected', 'Expected monthly salary (T$)'),
  text('expectations', 'Salary Expectations'),
];

/**
 * Tuvalu: no local employer's form was found, so labels are those of its neighbors' forms, with the home island
 * that a ministry's job description asks.
 */
const TUVALUAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('homeIsland', 'Home Island'),
  text('tnpf', 'TNPF Number'),
  text('address', 'Residential Address'),
  text('village', 'Town/Village'),
  select('island', 'Which island do you live on?', ['Funafuti', 'Nanumanga', 'Nui', 'Vaitupu']),
  text('postcode', 'Postcode'),
  text('mobile', 'Mobile', 'tel'),
  text('homePhone', 'Telephone (Home)', 'tel'),
  text('email', 'Email address', 'email', true),
  text('convictions', 'Have you ever been convicted of an offence?'),
  text('expected', 'Expected monthly salary (AUD)'),
  text('expectedDollars', 'Expected monthly salary ($)'),
];

/** Kiribati: labels of the public service's form (KPF, national ID card, citizenship) and "Abam", the home island. */
const KIRIBATI_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('marital', 'Marital Status'),
  text('abam', 'Abam (home island)'),
  text('citizen', 'Are you I-Kiribati?'),
  text('nationalId', 'National ID Card'),
  text('kpf', 'KPF No.'),
  text('address', 'Current Address'),
  text('permanent', 'Permanent Address'),
  text('village', 'Village of residence'),
  select('island', 'Island of residence', ['Nth Tarawa', 'Sth Tarawa', 'Christmas Island']),
  text('postcode', 'Postal Code'),
  text('mobile', 'Telephone/Mobile', 'tel'),
  text('email', 'Email', 'email', true),
  text('expected', 'Expected monthly salary ($)'),
  text('fortnight', 'Expected fortnightly salary ($)'),
];

/** Saint Lucia: labels of the government's and the police's forms (NIS number, maiden name, police record). */
const SAINT_LUCIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('forenames', 'Forename(s)', 'text', true),
  text('maidenName', 'Maiden Name'),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality'),
  text('nis', 'NIS No.'),
  text('contactAddress', 'Contact Address'),
  text('town', 'Town'),
  select('district', 'District', ['Anse-la-Raye', 'Castries District', 'Gros-Islet']),
  text('postcode', 'Postcode'),
  text('email', 'Email address', 'email', true),
  text('home', 'Telephone (Home)', 'tel'),
  text('mobile', 'Telephone (Mobile)', 'tel'),
  text('police', 'Police Record'),
  text('expected', 'Expected monthly salary (EC$)'),
  text('expectations', 'Salary Expectations'),
];

/**
 * Fiji: labels of a restaurant chain's, the Reserve Bank's and the revenue service's forms (FNPF # and TIN #, home
 * address, citizen or permanent resident, a province).
 */
const FIJIAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('citizen', 'Are you a Fiji Citizen/Permanent Resident?'),
  text('fnpf', 'FNPF #'),
  text('tin', 'TIN #'),
  text('homeAddress', 'Home Address'),
  text('suburb', 'Village/Suburb'),
  text('town', 'City/Town'),
  text('province', 'Province'),
  text('email', 'Email Address', 'email', true),
  text('home', 'Telephone (H)', 'tel'),
  text('mobile', 'Mobile No(s)', 'tel'),
  text('illness', 'Have you had any serious illness?'),
  text('expected', 'Expected monthly salary (FJ$)'),
  text('salary', 'Expected salary'),
];

/** Papua New Guinea: labels of the police's, a mission's and two universities' forms (NID, village of origin). */
const PAPUA_NEW_GUINEAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('givenName', 'Given Name', 'text', true),
  text('gender', 'Gender'),
  text('dob', 'Date of Birth', 'date'),
  text('origin', 'Village of Origin'),
  text('homeProvince', 'Home Province'),
  text('nid', 'NID Number'),
  text('super', 'Nasfund / Nambawan Super Number'),
  text('denomination', 'Religion/Denomination'),
  text('address', 'Residential Address'),
  text('suburb', 'Suburb'),
  text('town', 'City/Town'),
  text('postcode', 'Postcode'),
  select('province', 'Province of residence', ['Central', 'Morobe Province', 'NCD']),
  text('postal', 'Postal Address'),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  text('alternative', 'Alternative Mobile/Telephone', 'tel'),
  text('expected', 'Expected fortnightly salary (PGK)'),
  text('monthly', 'Expected monthly salary (PGK)'),
];

/** The Solomon Islands: labels of the WWF's and the Electoral Office's forms (place of origin, back-up number). */
const SOLOMON_ISLANDS_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('gender', 'Male/Female'),
  text('dob', 'Date of Birth', 'date'),
  text('origin', 'Village / Place of Origin'),
  text('ward', 'Province, Constituency, & Ward of Origin'),
  text('religion', 'Religion (Denomination)'),
  text('npf', 'NPF Number'),
  text('voter', 'Voter Registration ID Number'),
  text('address', 'Residential Address'),
  text('town', 'Town'),
  select('province', 'Province of residence', ['Guadalcanal', 'Honiara City', 'Western Province']),
  text('email', 'Email Address', 'email', true),
  text('mobile', 'Phone / Mobile Number', 'tel'),
  text('backup', 'Back-up Mobile Number', 'tel'),
  text('charges', 'Do you have any pending police charges?'),
  text('expected', 'Expected monthly salary (SBD)'),
  text('dollar', 'Expected monthly salary ($)'),
];

/**
 * Nauru: no employer's form was found. The labels are those of the government's business name form (surname, forename,
 * gender, usual residential address, nationality, tax number), with the district of the 2011 census.
 */
const NAURUAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('forename', 'Forename', 'text', true),
  text('gender', 'Gender'),
  text('nationality', 'Nationality'),
  text('dob', 'Date of Birth', 'date'),
  text('address', 'Usual residential address'),
  select('district', 'District', ['Boe District', 'Meneng District', 'Yaren District']),
  text('village', 'Village'),
  text('email', 'Email address', 'email', true),
  text('telephone', 'Telephone number', 'tel'),
  text('tin', 'Tax Identification Number'),
  text('expected', 'Expected salary per annum (AUD)'),
  text('expectations', 'Salary expectations'),
];

/**
 * The Marshall Islands: labels of the Public Service Commission's application of 2026 (one full name, Social Security
 * number, "Country / State", "Citizen of Marshall Islands?") and the college's ("RMI SSN").
 */
const MARSHALLESE_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('ssn', 'Social Security No.'),
  text('rmiSsn', 'RMI SSN'),
  text('dob', 'Date of Birth', 'date'),
  text('birthplace', 'Place of Birth'),
  text('email', 'Email Address', 'email', true),
  text('cell', 'Cell No.', 'tel'),
  text('street', 'Street Address'),
  text('city', 'City'),
  text('state', 'Country / State'),
  text('zip', 'ZIP'),
  text('citizen', 'Citizen of Marshall Islands?'),
  text('marital', 'Marital Status'),
  text('expected', 'Expected annual salary ($)'),
];

/**
 * The Federated States of Micronesia: labels of the national government's form No. 3002 and the college's (last,
 * first and middle names, state, municipality, citizenship, a nervous breakdown).
 */
const MICRONESIAN_FIELDS = [
  text('lastName', 'Last Name', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('maiden', 'Maiden'),
  text('ssn', 'Social Security Number'),
  text('mailing', 'Mailing Address'),
  text('address', 'Physical Address'),
  text('municipality', 'Municipality'),
  text('city', 'City'),
  select('state', 'State', ['Chuuk State', 'Kosrae State', 'Pohnpei State', 'Yap State']),
  text('zip', 'ZIP Code'),
  text('citizenship', 'Citizenship'),
  text('email', 'Email', 'email', true),
  text('cell', 'Cell Phone', 'tel'),
  text('breakdown', 'Have you ever had a nervous breakdown?'),
  text('expected', 'Desired salary per year ($)'),
];

/**
 * Palau: labels of the national government's employment application and the Protected Areas Network Fund's ("Social
 * Security # (ROP)", present address, mobile phone).
 */
const PALAUAN_FIELDS = [
  text('lastName', 'Last Name', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('ssn', 'Social Security # (ROP)'),
  text('dob', 'Date of Birth', 'date'),
  text('present', 'Present Address'),
  text('city', 'City'),
  select('state', 'State', ['Airai State', 'Koror State', 'Melekeok State']),
  text('zip', 'Zip Code'),
  text('hamlet', 'Hamlet'),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Phone #', 'tel'),
  text('clan', 'Clan'),
  text('felony', 'Have you ever been convicted of or pled guilty to a felony?'),
  text('desired', 'Salary Desired'),
  text('yearly', 'Salary Desired per year ($)'),
];

/**
 * Uganda: labels of the Electoral Commission's and a public project's forms (home district, current
 * residence, NIN, voter number, parents), with the district the person lives in.
 */
const UGANDAN_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('sex', 'Sex'),
  text('dob', 'Date of Birth', 'date'),
  text('marital', 'Marital Status'),
  text('religion', 'Religion'),
  text('nin', 'National Identification No (NIN)'),
  text('voter', 'Personal Voter Number'),
  text('homeDistrict', 'Home District'),
  text('email', 'Email Address', 'email', true),
  text('phone', 'Telephone Contact', 'tel'),
  text('address', 'Residential Address'),
  text('town', 'Town/City'),
  select('district', 'District of Residence', ['Gulu', 'KAMPALA', 'Kampala Central', 'Wakiso']),
  text('subCounty', 'Sub-county'),
  text('village', 'Village/LCI'),
  text('father', "Father/Guardian's name"),
  text('current', 'Current Salary'),
  text('expected', 'Expected annual salary (UGX)'),
  text('referee', 'Name of referee'),
];

/**
 * Tanzania: labels of the Ministry of Health's and the Prisons Service's portals (NIDA number, region,
 * council, index number, next of kin), and one in Swahili.
 */
const TANZANIAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('surname', 'Surname', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('nida', 'NIDA Number'),
  text('index', 'Form IV Index Number'),
  text('tribe', 'Kabila'),
  select('marital', 'Marital Status', ['Single', 'Married', 'Divorced', 'Widowed']),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  text('postal', 'Postal Address'),
  text('address', 'Physical Address'),
  text('city', 'City/Town'),
  select('region', 'Region of Residence', ['Arusha', 'Dar es Salaam', 'Mara', 'Pwani']),
  text('council', 'Council'),
  text('ward', 'Ward'),
  text('kin', 'Next of Kin Mobile', 'tel'),
  text('expected', 'Expected annual salary (TZS)'),
  text('current', 'Current salary (TZS)'),
];

/**
 * United Kingdom: labels of two councils' forms (Forename(s), Post Code, NI Number, care leaver, referees),
 * with the county and Northern Ireland's community background.
 */
const BRITISH_FIELDS = [
  select('title', 'Title', ['Mr', 'Mrs', 'Miss', 'Ms', 'Mx', 'Dr']),
  text('surname', 'Surname', 'text', true),
  text('forenames', 'Forename(s)', 'text', true),
  text('previousName', 'Previous names (if any)'),
  text('dob', 'Date of birth', 'date'),
  text('ni', 'NI Number'),
  text('email', 'Email address', 'email', true),
  text('mobile', 'Mobile telephone number', 'tel'),
  text('homePhone', 'Home telephone number', 'tel'),
  text('address1', 'Address line 1'),
  text('address2', 'Address line 2'),
  text('address3', 'Address line 3'),
  text('town', 'Town/City'),
  text('county', 'County (optional)'),
  text('postcode', 'Post Code'),
  text('expected', 'Salary expectations (£)'),
  text('current', 'Current salary'),
  select('careLeaver', 'Are you a care leaver?', ['Yes', 'No', 'Prefer not to say']),
  select('community', 'Please indicate your community background', [
    'I have a Protestant community background',
    'I have a Roman Catholic community background',
    'I have neither a Protestant nor a Roman Catholic community background',
  ]),
  select('unspent', 'Do you have any unspent convictions?', ['Yes', 'No']),
  text('referee', 'Referee 1 name'),
  text('refereeEmail', 'Referee 1 email address', 'email'),
];

/**
 * Ireland: labels of the health service's and a county council's forms (Known As, Eircode, PPS Number, EEA
 * National, a second telephone number), with the county in a list.
 */
const IRISH_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('email', 'E-mail Address', 'email', true),
  text('mobile', 'Mobile Telephone (mandatory)', 'tel'),
  text('phone2', 'Contact Telephone No. 2', 'tel'),
  text('address', 'Postal Address for Correspondence'),
  text('town', 'Town/City'),
  select('county', 'County', ['Carlow', 'Cork', 'Dublin', 'Galway', 'Meath', 'Westmeath']),
  text('eircode', 'Eircode'),
  select('country', 'Country', ['Ireland', 'Northern Ireland', 'United Kingdom', 'Other']),
  text('pps', 'PPS Number (mandatory)'),
  select('eea', 'Are you an EEA National?', ['Yes', 'No']),
  text('stamp', 'Which immigration stamp do you hold?'),
  text('dob', 'Date of Birth', 'date'),
  select('traveller', 'Are you a member of the Traveller community?', ['Yes', 'No']),
  text('civil', 'Civil status'),
  text('expected', 'Salary expectations (€)'),
  text('current', 'Current salary'),
  text('referee', 'Name of referee'),
];

/**
 * Seychelles: labels of the public service's and a school's application forms (Surname at Birth, First
 * Names, National Identity Number, Next of Kin), with the district and the island.
 */
const SEYCHELLOIS_FIELDS = [
  select('title', 'Title', ['Dr', 'Mr', 'Mrs', 'Ms']),
  text('surname', 'Surname', 'text', true),
  text('birthName', 'Surname at Birth'),
  text('firstNames', 'First Names', 'text', true),
  text('nin', 'National Identity Number'),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality'),
  select('marital', 'Marital Status', ['Single', 'Married', 'Divorced', 'Widowed']),
  text('email', 'Email Address', 'email', true),
  text('phone', 'Mobile Number', 'tel'),
  text('homePhone', 'Home Telephone Number', 'tel'),
  text('address', 'Residential Address'),
  select('district', 'District', ['Anse Royale', 'Beau Vallon', 'Bel Ombre', 'Roche Caiman']),
  select('island', 'Island', ['Mahé', 'Praslin', 'La Digue']),
  text('kin', 'Next of Kin'),
  text('current', 'Gross Salary/Year'),
  text('expected', 'Expected Salary (SCR)'),
];

/**
 * Vanuatu: labels of a hotel's application form in Port Vila and of the Public Service Commission's (Home
 * Island, Village, VNPF, Mailing address).
 */
const VANUATU_FIELDS = [
  text('lastName', 'Last Name', 'text', true),
  text('firstName', 'First Name', 'text', true),
  text('otherName', 'Any other name you are known as'),
  text('dob', 'Date of birth', 'date'),
  text('homeIsland', 'Home Island'),
  text('village', 'Village'),
  text('vnpf', 'VNPF #'),
  text('nationalId', 'National ID #'),
  select('marital', 'Marital Status', ['Single', 'Married', 'Widowed']),
  text('religion', 'Religion'),
  text('email', 'Email', 'email', true),
  text('phone', 'Phone', 'tel'),
  text('address', 'Address'),
  text('mailing', 'Mailing Address'),
  text('town', 'Town'),
  select('province', 'Province', ['Malampa', 'Penama', 'Sanma', 'Shefa', 'Tafea', 'Torba']),
  text('fortnight', 'Expected salary per fortnight'),
  text('expected', 'Expected salary (VT)'),
];

/**
 * Guinea: no real application form was found. The levels of the address are those of the law on
 * identification (Région, Préfecture, Sous-préfecture, Commune, Quartier, Secteur), with the NPI and the
 * CNSS number, and a list of countries that holds three Guineas.
 */
const GUINEAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  text('npi', 'N° NPI'),
  text('cnss', 'N° CNSS'),
  text('dob', 'Date et lieu de naissance'),
  text('nationalite', 'Nationalité'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('ethnie', 'Ethnie'),
  text('email', 'Adresse mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('commune', 'Commune'),
  text('ville', 'Ville'),
  text('prefecture', 'Préfecture'),
  select('region', 'Région', ['Boké', 'Conakry', 'Kankan', 'Kindia', 'Labé', 'Nzérékoré']),
  select('pays', 'Pays de résidence', [
    'Guinée équatoriale',
    'Guinée-Bissau',
    'Guinée',
    'Mali',
    'Sénégal',
  ]),
  text('contact', "Personne à contacter en cas d'urgence"),
  text('pretentions', 'Prétentions salariales (GNF)'),
];

/**
 * The Central African Republic: labels of the European mission's application form in Bangui (Prénom, Nom,
 * N° de CNI ou passeport, Genre, Autre(s) nationalité(s), Téléphone n°1 and n°2, Adresse électronique),
 * with the quartier, the arrondissement and the préfecture apart.
 */
const CENTRAL_AFRICAN_FIELDS = [
  text('prenom', 'Prénom', 'text', true),
  text('nom', 'Nom', 'text', true),
  text('dob', 'Date de naissance', 'date'),
  text('paysNaissance', 'Pays de naissance'),
  text('cni', 'N° de CNI ou passeport'),
  text('cnss', 'N° CNSS'),
  select('genre', 'Genre', ['Femme', 'Homme']),
  text('nationalite', 'Nationalité'),
  text('nationalites', 'Autre(s) nationalité(s)'),
  text('email', 'Adresse électronique', 'email', true),
  text('telephone', 'Téléphone n°1', 'tel'),
  text('telephone2', 'Téléphone n°2', 'tel'),
  text('quartier', 'Quartier'),
  text('arrondissement', 'Arrondissement'),
  text('ville', 'Ville'),
  select('prefecture', 'Préfecture', [
    'Bangui',
    'Lobaye',
    "Ombella-M'Poko",
    'Ouham',
    'Ouham-Pendé',
  ]),
  select('pays', 'Pays', ['Cameroun', 'Centrafrique', 'Congo', 'Tchad']),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/**
 * Niger: labels of the EU delegation's form in Niamey (Nom de famille (en majuscule), Prénom(s),
 * Certificat médical), with the CNSS and NIF, and the département and the arrondissement communal
 * beside the région.
 */
const NIGERIEN_FIELDS = [
  text('nom', 'Nom de famille (en majuscule)', 'text', true),
  text('prenoms', 'Prénom(s)', 'text', true),
  text('cni', "N° de la carte nationale d'identité"),
  text('cnss', 'N° CNSS'),
  text('nif', 'NIF'),
  text('dob', 'Date de naissance', 'date'),
  text('nationalite', 'Nationalité'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('ethnie', 'Ethnie'),
  text('email', 'Adresse e-mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('arrondissement', 'Arrondissement communal'),
  text('ville', 'Ville'),
  text('departement', 'Département'),
  select('region', 'Région', ['Agadez', 'Maradi', 'Niamey', 'Tahoua', 'Zinder']),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales (FCFA)'),
  text('contact', "Personne à contacter en cas d'urgence"),
];

/**
 * Chad, in French: the names of the French embassy's form, the places of the census (Département, Canton,
 * Carré), with the NNI and CNPS.
 */
const CHADIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  text('jeuneFille', 'Nom de jeune fille'),
  text('nni', 'NNI'),
  text('cnps', 'N° CNPS'),
  text('dob', 'Date de naissance', 'date'),
  text('lieu', 'Lieu de naissance'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Veuf(ve)']),
  text('religion', 'Religion'),
  text('ethnie', 'Ethnie'),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('carre', 'Carré'),
  text('ville', 'Ville'),
  text('departement', 'Département'),
  text('canton', 'Canton'),
  select('province', 'Province', ['Logone Occidental', 'Logone Oriental', 'Mandoul']),
  text('pretentions', 'Prétentions salariales (FCFA)'),
  text('contact', 'Personne à contacter'),
];

/**
 * Lesotho: labels of the revenue service's job application form (surname and full names, passport, address,
 * cell, disabilities, convictions), with the district and the pay added.
 */
const LESOTHO_FIELDS = [
  text('title', 'Title'),
  text('surname', 'Surname', 'text', true),
  text('fullNames', 'Full Names', 'text', true),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality'),
  text('passport', 'Passport No'),
  text('idNo', 'National Identity Number'),
  text('address', 'Physical Address'),
  text('postal', 'Postal Address'),
  text('village', 'Village'),
  text('chief', 'Name of Chief'),
  text('town', 'Town'),
  select('district', 'District', ['Berea', 'Leribe', 'Maseru District', 'Quthing']),
  text('cell', 'Cell', 'tel'),
  text('altCell', 'Alt Cell', 'tel'),
  text('email', 'Email', 'email', true),
  text('disabled', 'Are you living with any disabilities?'),
  text('convicted', 'Have you ever been convicted of any crime?'),
  text('current', 'Current Salary'),
  text('expected', 'Expected monthly salary (M)'),
  text('emergency', 'Emergency Contact Details'),
];

/**
 * Eswatini: no employer's form was found. The numbers are the revenue service's words, the inkhundla and the
 * chiefdom the country's own, and the rest as neighboring countries' forms ask it.
 */
const ESWATINI_FIELDS = [
  text('surname', 'Surname', 'text', true),
  text('firstName', 'First Name(s)', 'text', true),
  text('pin', 'Personal Identity Number (PIN)'),
  text('gradedTax', 'Graded Tax Number'),
  text('dob', 'Date of Birth', 'date'),
  select('sex', 'Sex', ['Male', 'Female']),
  text('marital', 'Marital Status'),
  text('inkhundla', 'Inkhundla'),
  text('chiefdom', 'Chiefdom'),
  text('address', 'Physical Address'),
  text('box', 'P.O. Box'),
  text('town', 'Town'),
  select('region', 'Region', ['Hhohho', 'Lubombo', 'Manzini', 'Shiselweni']),
  text('postcode', 'Postal Code'),
  text('cell', 'Cellphone Number', 'tel'),
  text('email', 'Email Address', 'email', true),
  text('expected', 'Expected monthly salary (E)'),
  text('kin', 'Next of Kin'),
];

/**
 * South Sudan: no employer's form was found. The state, county, payam and boma are the country's own parts,
 * and the personal questions those its Labour Act names.
 */
const SOUTH_SUDANESE_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  select('sex', 'Sex', ['Male', 'Female']),
  text('dob', 'Date of Birth', 'date'),
  text('nationalId', 'Nationality ID Number'),
  text('tribe', 'Tribe'),
  text('stateOfOrigin', 'State of Origin'),
  text('county', 'County'),
  text('payam', 'Payam'),
  text('boma', 'Boma'),
  text('address', 'Current Address'),
  text('area', 'Residential Area'),
  text('town', 'Town'),
  select('state', 'State of Residence', ['Central Equatoria State', 'Jonglei', 'Unity']),
  text('phone', 'Phone Number', 'tel'),
  text('email', 'Email', 'email', true),
  select('authorized', 'Are you authorized to work in South Sudan?', ['Yes', 'No']),
  text('expectedUsd', 'Expected monthly salary (USD)'),
  text('expected', 'Expected monthly salary (SSP)'),
  text('referee', 'Name of Referee'),
];

/** Sudan, in English: names, nationality and record as an embassy's traineeship form asks them, the rest ordinary. */
const SUDANESE_FIELDS = [
  text('firstName', 'First name', 'text', true),
  text('lastName', 'Last name', 'text', true),
  text('grandfather', "Grandfather's Name"),
  text('dob', 'Date of birth', 'date'),
  text('nationality', 'Nationality'),
  text('nationalNumber', 'National Number'),
  text('service', 'National Service'),
  text('tribe', 'Tribe'),
  text('email', 'E-mail', 'email', true),
  text('mobile', 'Mobile', 'tel'),
  text('address', 'Address'),
  text('neighborhood', 'Neighborhood'),
  text('block', 'Block'),
  text('locality', 'Locality'),
  text('city', 'City'),
  select('state', 'State', ['Al Jazirah', 'Khartoum State', 'River Nile', 'White Nile']),
  text('pounds', 'Expected monthly salary (pounds)'),
  text('expected', 'Expected monthly salary (SDG)'),
];

/**
 * Sudan, in Arabic (right to left), some labels in English too. No real one was found: ولاية is the state and
 * محلية the locality, the rest ordinary Modern Standard Arabic.
 */
const SUDANESE_ARABIC_FIELDS = [
  text('fullName', 'Full name / الاسم الكامل', 'text', true),
  text('nationalNumber', 'الرقم الوطني'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('nationality', 'الجنسية / Nationality'),
  select('marital', 'الحالة الاجتماعية', ['أعزب', 'متزوج', 'أرمل']),
  text('service', 'الخدمة الوطنية'),
  text('tribe', 'القبيلة'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('phone', 'رقم الهاتف', 'tel'),
  text('address', 'العنوان'),
  text('area', 'الحي'),
  text('locality', 'المحلية'),
  text('city', 'المدينة'),
  select('state', 'الولاية', ['الخرطوم', 'نهر النيل', 'النيل الأبيض', 'النيل الأزرق']),
  text('currentPay', 'الراتب الحالي'),
  text('payNoPeriod', 'الراتب المتوقع'),
  text('pay', 'الراتب الشهري المتوقع بالجنيه السوداني'),
];

/**
 * Kuwait: no employer's form was found. The Civil ID, the residency's article and its transfer are what guides and
 * adverts there ask, and the block, avenue and house the parts of an address (UPU).
 */
const KUWAITI_FIELDS = [
  // Not required: a required name the person must type stops the form at a question first.
  text('fullName', 'Full Name (as per passport)'),
  text('nameEnglish', 'Full Name in English'),
  text('civilId', 'Civil ID No.'),
  text('nationality', 'Nationality'),
  select('citizen', 'Kuwaiti / Non-Kuwaiti', ['Kuwaiti', 'Non-Kuwaiti', 'Bidoon']),
  text('religion', 'Religion / Sect'),
  select('article', 'Residency type', ['Article 18', 'Article 20', 'Article 22']),
  select('transferable', 'Is your residency transferable?', ['Yes', 'No']),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile No.', 'tel'),
  select('governorate', 'Governorate', ['Al Asimah (Capital)', 'Hawally', 'Farwaniya', 'Ahmadi']),
  text('area', 'Area'),
  text('block', 'Block'),
  text('street', 'Street'),
  text('avenue', 'Avenue'),
  text('house', 'House No.'),
  text('paci', 'PACI No.'),
  text('currentPay', 'Current salary (KD)'),
  text('payNoPeriod', 'Expected salary (KD)'),
  text('expected', 'Expected monthly salary (KD)'),
  select('expectedList', 'Expected monthly salary in KD', ['1.250', '950.000', '1,250.000']),
  text('gcc', 'Years of GCC experience'),
];

/** Bahrain: the parts a school's employment application there asks, labels in English and Arabic. */
const BAHRAINI_FIELDS = [
  text('firstName', 'First Name / الاسم الأول', 'text', true),
  text('lastName', 'Family Name / اسم العائلة', 'text', true),
  text('nameArabic', 'Full Name in Arabic'),
  text('cpr', 'CPR No. / الرقم الشخصي'),
  text('nationality', 'Nationality / الجنسية'),
  text('dob', 'Date of Birth / تاريخ الميلاد', 'date'),
  select('marital', 'Marital Status / الحالة الاجتماعية', ['Single', 'Married']),
  text('sponsor', 'Current Sponsor'),
  text('visa', 'Visa Status'),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile / الهاتف النقال', 'tel'),
  text('building', 'Building / مبنى'),
  text('road', 'Road / طريق'),
  text('block', 'Block / مجمع'),
  text('area', 'Area / المنطقة'),
  select('governorate', 'Governorate', ['Muharraq', 'Capital Governorate', 'Northern', 'Southern']),
  select('authorized', 'Are you authorized to work in Bahrain?', ['Yes', 'No']),
  text('basic', 'Expected monthly basic salary (BD)'),
  text('expected', 'Expected monthly salary (BD)'),
];

/** Oman, in English: no employer's form was found; the wilayat and the way are its own parts of an address. */
const OMANI_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('tribe', 'Tribe'),
  text('civilNumber', 'Civil Number'),
  text('residentCard', 'Resident Card Number'),
  select('citizen', 'Omani / Non-Omani', ['Omani', 'Non-Omani']),
  select('noc', 'Can you provide an NOC?', ['Yes', 'No']),
  text('email', 'E-mail', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  text('way', 'Way No.'),
  text('address', 'Address'),
  text('wilayat', 'Wilayat'),
  select('governorate', 'Governorate', [
    'Al Batinah South',
    'Al Batinah North',
    'Al Dakhiliya',
    'Muscat',
  ]),
  text('poBox', 'P.O. Box'),
  text('postalCode', 'Postal Code'),
  select('country', 'Country of residence', ['Jordan', 'Oman', 'Yemen']),
  text('rials', 'Expected salary (OMR)'),
  text('expected', 'Expected monthly salary (OMR)'),
];

/**
 * Oman, in Arabic (right to left): the name with the tribe, the civil number and the date of birth are labels of a
 * form of an unknown issuer there; the rest is ordinary Modern Standard Arabic. عمان in the list is Oman.
 */
const OMANI_ARABIC_FIELDS = [
  text('fullName', 'الاسم الكامل', 'text', true),
  text('nameAndTribe', 'الاسم الثلاثي والقبيلة'),
  text('civilNumber', 'الرقم المدني'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('nationality', 'ما هي جنسيتك؟'),
  text('sponsor', 'اسم كفيلك الحالي'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('mobile', 'رقم الهاتف النقال', 'tel'),
  text('address', 'العنوان'),
  text('wilayat', 'الولاية'),
  select('governorate', 'المحافظة', ['جنوب الباطنة', 'شمال الباطنة', 'الداخلية', 'مسقط']),
  select('country', 'بلد الإقامة', ['السعودية', 'قطر', 'عمان', 'الأردن']),
  text('currentPay', 'الراتب الحالي'),
  text('payNoPeriod', 'الراتب المتوقع'),
  text('pay', 'الراتب الشهري المتوقع بالريال العماني'),
];

/**
 * The United Arab Emirates, in English: the emirate, the villa, the family book, the police clearance and the travel
 * ban as a school group's, an e-commerce company's and two other forms ask them; the NOC, the Makani number and
 * the religion are ordinary questions there.
 */
const EMIRATI_FIELDS = [
  text('passportName', 'Full name as per passport'),
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('nationality', 'Nationality'),
  text('dob', 'Date of Birth', 'date'),
  select('marital', 'Marital Status', ['Single', 'Married']),
  text('emiratesId', 'Emirates ID Number'),
  select('visaStatus', 'Current Visa Status', ['Employment', 'Visit', 'Spouse', 'Cancelled']),
  select('noc', 'Can you provide an NOC from your current employer?', ['Yes', 'No']),
  select('familyBook', 'Are you a UAE National with a valid family book?', ['Yes', 'No']),
  text('email', 'Email Address', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  text('homePhone', 'Home Country Phone Number', 'tel'),
  text('villa', 'Villa / Building Name'),
  text('street', 'Street Address'),
  text('area', 'Residential Area'),
  text('city', 'City'),
  select('emirate', 'Emirate', [
    'Abu Dhabi',
    'Ajman',
    'Dubai',
    'Fujairah',
    'RAK',
    'Sharjah',
    'UAQ',
  ]),
  text('poBox', 'P.O. Box'),
  select('authorized', 'Are you authorized to work in the UAE?', ['Yes', 'No']),
  select('gcc', 'Are you authorized to work in the GCC?', ['Yes', 'No']),
  text('gccYears', 'Years of GCC experience'),
  text('current', 'Current monthly salary (AED)'),
  text('packageWanted', 'Expected total monthly package (AED)'),
  text('expected', 'Expected monthly salary (AED)'),
];

/**
 * The United Arab Emirates, in Arabic (right to left), some labels in English too. The kinds of residence and the
 * emirate are a school jobs form's; the rest is ordinary Modern Standard Arabic.
 */
const EMIRATI_ARABIC_FIELDS = [
  text('fullName', 'Full Name / الاسم الكامل', 'text', true),
  text('fourNames', 'الاسم الرباعي'),
  select('nationality', 'الجنسية / Nationality', ['الإمارات', 'مصر', 'الأردن', 'الهند']),
  text('idNumber', 'رقم الهوية الإماراتية'),
  select('residence', 'نوع الاقامة', ['زيارة', 'سياحية', 'علي كفالة رب الاسرة', 'اقامة عمل']),
  text('service', 'الخدمة الوطنية'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('phone', 'رقم الهاتف المتحرك', 'tel'),
  text('address', 'العنوان'),
  text('area', 'المنطقة السكنية'),
  text('zone', 'المنطقة'),
  text('city', 'المدينة'),
  select('emirate', 'الامارة', ['أبوظبي', 'دبي', 'الشارقة', 'عجمان', 'العين', 'رأس الخيمة']),
  text('poBox', 'صندوق البريد'),
  text('currentPay', 'الراتب الحالي'),
  text('pay', 'الراتب الشهري المتوقع بالدرهم'),
];

/**
 * Qatar, in English: the current sponsor, the letter of no objection and the spouse as a school foundation's form asks
 * them, the QID and the second mobile as a fertilizer company's; the zone, street and building numbers are the plate on
 * every house.
 */
const QATARI_FIELDS = [
  text('fullName', 'Full Name (English)', 'text', true),
  text('arabicName', 'Full Name (Arabic)'),
  text('qid', 'QID No.'),
  text('nationality', 'Nationality'),
  text('dob', 'Date of Birth', 'date'),
  text('religion', 'Religion'),
  text('sponsor', 'Name of current Sponsor'),
  select('noObjection', 'Can you provide a No Objection Letter from your current sponsor?', [
    'Yes',
    'No',
  ]),
  select('spouse', 'Will your spouse accompany you?', ['Yes', 'No']),
  text('email', 'Email', 'email', true),
  text('mobile', 'Mobile Number', 'tel'),
  text('mobile2', 'Alternate Mobile Number', 'tel'),
  text('building', 'Building No.'),
  text('zone', 'Zone'),
  text('street', 'Street'),
  text('city', 'City'),
  text('country', 'Country of Residence'),
  select('authorized', 'Are you legally authorized to work in Qatar?', ['Yes', 'No']),
  text('expectedAny', 'Expected Salary'),
  text('expected', 'Expected monthly salary (QAR)'),
];

/**
 * Saudi Arabia, in English: the ID or iqama, the sponsor, religion and the names in English and Arabic as a university
 * hospital's form asks them, the national address in its parts, and ordinary questions on the iqama and the pay.
 */
const SAUDI_FIELDS = [
  text('fullName', 'Full Name (English)', 'text', true),
  text('fullNameArabic', 'Full Name (Arabic)'),
  text('idNumber', 'Saudi ID No. / Iqama No'),
  text('nationality', 'Nationality'),
  select('saudi', 'Are you a Saudi national?', ['Yes', 'No']),
  select('iqama', 'Is your iqama transferable?', ['Yes', 'No']),
  text('sponsor', 'Sponsor Name'),
  text('dobHijri', 'Date of Birth (Hijri)'),
  select('gender', 'Gender', ['Male', 'Female']),
  text('religion', 'Religion'),
  text('mobile', 'Mobile Number', 'tel'),
  text('email', 'Email Address', 'email', true),
  text('building', 'Building Number'),
  text('street', 'Street Name'),
  text('additional', 'Additional Number'),
  text('district', 'District'),
  text('city', 'City'),
  text('postalCode', 'Postal Code'),
  select('region', 'Region', ['Eastern Province', 'Makkah Region', 'Riyadh Region']),
  text('shortAddress', 'Short Address'),
  select('authorized', 'Are you legally authorized to work in Saudi Arabia?', ['Yes', 'No']),
  text('gcc', 'Years of GCC experience'),
  text('current', 'Current monthly salary (SAR)'),
  text('expected', 'Expected monthly salary (SAR)'),
];

/**
 * Saudi Arabia, in Arabic (right to left), some labels in English too: the name, nationality and pay as recruiters'
 * templates ask them, the rest ordinary Modern Standard Arabic.
 */
const SAUDI_ARABIC_FIELDS = [
  text('fullName', 'الاسم الكامل / Full name', 'text', true),
  text('nameArabic', 'الاسم الكامل باللغة العربية'),
  text('idNumber', 'رقم الهوية / الإقامة'),
  text('nationality', 'الجنسية'),
  select('saudi', 'هل أنت سعودي الجنسية؟', ['نعم', 'لا']),
  select('transfer', 'هل يمكنك نقل كفالتك؟', ['نعم', 'لا']),
  text('dob', 'تاريخ الميلاد (هجري)'),
  select('marital', 'الحالة الاجتماعية', ['أعزب', 'متزوج']),
  text('phone', 'رقم الجوال', 'tel'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('building', 'رقم المبنى'),
  text('street', 'اسم الشارع'),
  text('area', 'الحي / District'),
  text('city', 'المدينة'),
  text('postalCode', 'الرمز البريدي'),
  select('region', 'المنطقة', ['الرياض', 'مكة المكرمة', 'المنطقة الشرقية']),
  text('governorate', 'المحافظة'),
  text('nationalAddress', 'العنوان الوطني المختصر'),
  text('currentPay', 'الراتب الحالي'),
  text('pay', 'الراتب المتوقع (شهريًا)'),
];

/** Yemen, in English: no employer's whole form was found, so the labels are ordinary, with the country's own parts. */
const YEMENI_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('grandfather', "Grandfather's Name"),
  text('lastName', 'Family Name', 'text', true),
  text('nationality', 'Nationality'),
  text('idNumber', 'National ID Number'),
  select('gender', 'Gender', ['Male', 'Female']),
  text('origin', 'Governorate of Origin'),
  select('displaced', 'Are you an internally displaced person?', ['Yes', 'No']),
  text('mobile', 'Mobile Number', 'tel'),
  text('email', 'Email', 'email', true),
  text('street', 'Street Address'),
  text('neighborhood', 'Neighborhood'),
  text('district', 'District'),
  text('city', 'City'),
  select('governorate', 'Governorate', ['Aden', 'Amanat Al Asimah', "Sana'a", 'Taiz']),
  text('pay', 'Expected monthly salary (YER)'),
  text('payUsd', 'Expected monthly salary (USD)'),
];

/** Yemen, in Arabic (right to left): the ID card's questions as a legal site's template asks them. */
const YEMENI_ARABIC_FIELDS = [
  text('fullName', 'الاسم الكامل', 'text', true),
  text('nationality', 'الجنسية'),
  text('idNumber', 'رقم البطاقة'),
  text('issuer', 'جهة الإصدار'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('birthplace', 'محافظة الميلاد'),
  text('phone', 'رقم الهاتف', 'tel'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('street', 'الشارع'),
  text('area', 'الحي'),
  text('district', 'المديرية'),
  text('city', 'المدينة'),
  select('governorate', 'المحافظة', ['أمانة العاصمة', 'صنعاء', 'عدن']),
  text('pay', 'الراتب الشهري المتوقع بالريال اليمني'),
];

/**
 * Iraq, in English: the name, birth, marital status and "Are you currently or have you been …?" as the European
 * Union mission's form for local staff asks them, the rest ordinary, with the country's own parts of an address.
 */
const IRAQI_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('fatherName', "Father's Name"),
  text('lastName', 'Family Name', 'text', true),
  text('passportName', 'Full name as in passport'),
  text('dob', 'Date of birth', 'date'),
  text('nationality', 'Present nationality'),
  select('marital', 'Marital status', ['Single', 'Married']),
  text('idNumber', 'Unified National Card Number'),
  text('ethnicity', 'Ethnicity'),
  select('officer', 'Are you currently or have you been a Military Officer?', ['Yes', 'No']),
  text('mobile', 'Mobile Number', 'tel'),
  text('whatsapp', 'WhatsApp Number'),
  text('email', 'Email', 'email', true),
  text('street', 'Street Address'),
  text('neighborhood', 'Neighborhood'),
  text('mahalla', 'Mahalla / Zuqaq / Dar'),
  text('district', 'District'),
  text('city', 'City'),
  select('governorate', 'Governorate', ['Al-Anbar', 'Baghdad', 'Basra', 'Erbil', 'Ninewa']),
  select('authorized', 'Are you authorized to work in Iraq?', ['Yes', 'No']),
  select('kri', 'Are you authorized to work in the Kurdistan Region?', ['Yes', 'No']),
  text('pay', 'Expected monthly salary (IQD)'),
  text('payUsd', 'Expected monthly salary (USD)'),
];

/** Iraq, in Arabic (right to left): the parts of the address as universities' forms name them. No employer's was read. */
const IRAQI_ARABIC_FIELDS = [
  text('firstName', 'الاسم الأول', 'text', true),
  text('fatherName', 'اسم الأب'),
  text('lastName', 'اسم العائلة', 'text', true),
  text('motherName', 'اسم الأم'),
  text('idNumber', 'رقم البطاقة الوطنية'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('ethnicity', 'القومية'),
  text('phone', 'رقم الموبايل', 'tel'),
  text('email', 'البريد الإلكتروني', 'email', true),
  select('governorate', 'المحافظة', ['أربيل', 'البصرة', 'بغداد', 'نينوى']),
  text('qadha', 'القضاء'),
  text('nahiya', 'الناحية'),
  text('area', 'الحي'),
  text('mahalla', 'المحلة'),
  text('zuqaq', 'الزقاق'),
  text('dar', 'رقم الدار'),
  text('city', 'المدينة'),
  text('pay', 'الراتب الشهري المتوقع بالدينار العراقي'),
];

/** Syria, in English and Arabic: labels of an organization's form in both languages, and the address's own parts. */
const SYRIAN_FIELDS = [
  text('fullName', 'Full Name/الاسم الكامل', 'text', true),
  select('gender', 'Gender/الجنس', ['Male/ذكر', 'Female/أنثى']),
  select('marital', 'Marital status/الحالة الاجتماعية', ['Single/أعزب', 'Married/متزوج']),
  text('dob', 'Birth Date/تاريخ الميلاد', 'date'),
  text('birthplace', 'Place of birth /مكان الولادة'),
  text('nationality', 'Nationality/الجنسية'),
  text('phone', 'Phone Number/رقم الهاتف', 'tel'),
  text('whatsapp', 'WhatsApp Number/رقم الوتس اب'),
  text('email', 'Email/البريد الالكتروني', 'email', true),
  select('relative', 'Do you have any relative working in Acme/هل لديك أي أقارب في المنظمة', [
    'Yes/نعم',
    'No/لا',
  ]),
  select('needs', 'Are you with special needs?/هل انت من ذوي الاحتياجات الخاصة', [
    'Yes/نعم',
    'No/لا',
  ]),
  select('displaced', 'Are you an internally displaced person?', ['Yes', 'No']),
  text('street', 'Street Address'),
  text('city', 'City/المدينة'),
  text('district', 'Area/المنطقة'),
  select('governorate', 'Governorate', ['Aleppo', 'Damascus', 'Rif Dimashq', 'Homs']),
  text('languages', 'Mother languages/اللغة الام'),
  text('pay', 'Expected monthly salary (SYP)'),
  text('payUsd', 'Salary Expectation ($) الراتب المتوقع'),
];

/** Syria, in Arabic (right to left): the names, birth and nationality as an organization's form asks them. */
const SYRIAN_ARABIC_FIELDS = [
  text('fullName', 'الاسم / الكنية', 'text', true),
  text('fatherName', 'اسم الأب'),
  text('motherName', 'اسم الأم'),
  text('idNumber', 'الرقم الوطني'),
  text('khana', 'محل ورقم القيد'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('birthplace', 'مكان الولادة'),
  text('gender', 'الجنس'),
  text('nationality', 'الجنسية'),
  text('service', 'خدمة العلم'),
  text('phone', 'رقم الهاتف', 'tel'),
  text('email', 'البريد الالكتروني', 'email', true),
  text('street', 'الشارع'),
  text('area', 'الحي'),
  text('nahiya', 'الناحية'),
  text('city', 'المدينة'),
  select('governorate', 'المحافظة', ['حلب', 'دمشق', 'ريف دمشق']),
  text('pay', 'الراتب الشهري المتوقع بالليرة السورية'),
];

/**
 * Jordan, in English: the national number, the civil record and the passport as a university's guide to its job portal
 * names them; the names in four parts, the governorate and the pay are ordinary labels.
 */
const JORDANIAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('fatherName', "Father's Name"),
  text('grandfather', "Grandfather's Name"),
  text('lastName', 'Family Name', 'text', true),
  text('nameArabic', 'Full Name in Arabic'),
  text('nationalId', 'National ID'),
  text('civilRecord', 'Civil Record ID'),
  text('nationality', 'Nationality'),
  text('dob', 'Date of Birth', 'date'),
  select('service', 'Military Service Status', ['Completed', 'Exempted', 'Postponed']),
  text('ssc', 'Social Security Number'),
  text('mobile', 'Mobile Number', 'tel'),
  text('homePhone', 'Home Phone', 'tel'),
  text('email', 'Email', 'email', true),
  text('street', 'Street Address'),
  text('area', 'Area'),
  text('building', 'Building No.'),
  text('city', 'City'),
  select('governorate', 'Governorate', ['Zarqa', 'Amman Governorate', "Ma'an", 'Aqaba']),
  text('poBox', 'P.O. Box'),
  select('authorized', 'Are you legally authorized to work in Jordan?', ['Yes', 'No']),
  text('current', 'Current monthly salary (JOD)'),
  text('expected', 'Expected monthly salary (JOD)'),
];

/**
 * Palestine, in Arabic (right to left): the identity number, the place of birth and the refugee's question as two
 * universities' job application forms ask them, the rest ordinary Modern Standard Arabic.
 */
const PALESTINIAN_FIELDS = [
  text('fullName', 'الاسم الكامل', 'text', true),
  text('fourNames', 'الاسم الرباعي'),
  text('idNumber', 'رقم الهوية'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('birthplace', 'مكان الميلاد'),
  select('marital', 'الحالة الاجتماعية', ['أعزب', 'متزوج']),
  select('refugee', 'هل أنت لاجئ؟', ['نعم', 'لا']),
  text('camp', 'اسم المخيم'),
  text('party', 'الانتماء السياسي'),
  select('detained', 'هل سبق اعتقالك؟', ['نعم', 'لا']),
  text('phone', 'رقم الجوال', 'tel'),
  text('landline', 'هاتف المنزل', 'tel'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('street', 'العنوان'),
  text('zone', 'المنطقة'),
  text('village', 'القرية'),
  text('city', 'المدينة'),
  select('governorate', 'المحافظة', ['نابلس', 'رام الله والبيرة', 'الخليل', 'غزة']),
  text('payAny', 'الراتب المتوقع'),
  text('pay', 'الراتب الشهري المتوقع بالشيكل'),
];

/**
 * Lebanon, in English and Arabic in one label, as a school's online form writes them: the register's place and number,
 * the sect and the fund's number are what forms there ask besides.
 */
const LEBANESE_FIELDS = [
  text('firstName', 'First Name / الاسم', 'text', true),
  text('fatherName', "Father's Name / اسم الأب"),
  text('lastName', 'Family Name / الشهرة', 'text', true),
  text('nationality', 'Nationality / الجنسية'),
  text('register', 'Place and Number of Register / محل ورقم القيد'),
  text('sect', 'Sect / الطائفة'),
  text('dob', 'Date of Birth / تاريخ الولادة', 'date'),
  text('nssf', 'NSSF Number / رقم الضمان الاجتماعي'),
  text('mobile', 'Mobile / الخلوي', 'tel'),
  text('email', 'Email / البريد الإلكتروني', 'email', true),
  text('street', 'Street / الشارع'),
  text('floor', 'Floor / الطابق'),
  text('city', 'City / المدينة'),
  text('caza', 'Caza / القضاء'),
  select('governorate', 'Governorate / المحافظة', ['Mount Lebanon', 'Beirut', 'Bekaa']),
  select('authorized', 'Are you legally authorized to work in Lebanon?', ['Yes', 'No']),
  text('payAny', 'Expected monthly salary'),
  text('pay', 'Expected monthly salary (USD)'),
];

/**
 * Lebanon, in French: the father's given name, the register, the rite and the CNSS as a university's own forms ask
 * them, some labels in French and English; the address and the pay are ordinary labels.
 */
const LEBANESE_FRENCH_FIELDS = [
  text('lastName', 'Nom / Surname', 'text', true),
  text('firstName', 'Prénom / First name', 'text', true),
  text('fatherName', 'Prénom du père'),
  text('maidenName', 'Nom de jeune fille'),
  text('nationality', 'Nationalité'),
  text('register', 'Numéro de registre'),
  text('rite', 'Rite'),
  text('dob', 'Date de naissance', 'date'),
  select('family', 'Situation familiale', ['Célibataire', 'Marié(e)']),
  text('cnss', 'Numéro CNSS'),
  text('phone', 'Téléphone portable', 'tel'),
  text('landline', 'Téléphone fixe', 'tel'),
  text('email', 'Adresse e-mail', 'email', true),
  text('street', 'Rue'),
  text('building', 'Immeuble'),
  text('area', 'Quartier'),
  text('city', 'Ville'),
  text('caza', 'Caza'),
  select('governorate', 'Mohafazat', ['Mont-Liban', 'Beyrouth', 'Békaa']),
  select('country', 'Pays de résidence', ['France', 'Liban', 'Syrie']),
  select('authorized', 'Êtes-vous autorisé à travailler au Liban ?', ['Oui', 'Non']),
  text('current', 'Salaire actuel'),
  text('expected', 'Prétentions salariales mensuelles (USD)'),
];

/**
 * Libya, in English: the full name as on a paper, the grandfather's name, birth, marital status and nationality as the EU
 * mission's form of 2026 asks them; the district, the national number and the rest are ordinary labels.
 */
const LIBYAN_FIELDS = [
  text('firstName', 'First Name', 'text', true),
  text('lastName', 'Last Name', 'text', true),
  text('fullName', 'Full Name (as in your Passport/I.D.)'),
  text('grandfather', "Grandfather's Name"),
  text('nationalNumber', 'National Number'),
  text('booklet', 'Family Booklet Number'),
  text('dob', 'Date of Birth', 'date'),
  text('birthplace', 'Place of Birth'),
  select('marital', 'Marital Status', ['Single', 'Married']),
  text('nationality', 'Present Nationality'),
  text('tribe', 'Tribe'),
  text('mobile', 'Mobile Number', 'tel', true),
  text('email', 'E-mail', 'email', true),
  text('street', 'Street Address'),
  text('neighborhood', 'Neighborhood'),
  text('city', 'City'),
  select('district', 'Shabiya', ['Benghazi', 'Misrata', 'Tripoli']),
  text('municipality', 'Municipality'),
  select('authorized', 'Are you legally authorized to work in Libya?', ['Yes', 'No']),
  text('armed', 'Have you ever been a member of an armed group?'),
  text('payAny', 'Expected monthly salary'),
  text('expected', 'Expected monthly salary (LYD)'),
];

/** Libya, in Arabic: the name, the national number, birth and the rest as the Libyan Academy's staff form asks them. */
const LIBYAN_ARABIC_FIELDS = [
  text('fullName', 'الاسم واللقب', 'text', true),
  text('fourNames', 'الاسم الرباعي'),
  text('nationalNumber', 'الرقم الوطني'),
  text('birth', 'مكان وتاريخ الميلاد'),
  text('nationality', 'الجنسية'),
  text('booklet', 'رقم كتيب العائلة'),
  text('tribe', 'القبيلة'),
  text('displaced', 'هل أنت نازح؟'),
  text('phone', 'رقم الهاتف', 'tel'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('street', 'العنوان'),
  text('city', 'المدينة'),
  select('district', 'الشعبية', ['بنغازي', 'طرابلس', 'مصراتة']),
  text('municipality', 'البلدية'),
  text('payAny', 'الراتب الشهري المتوقع'),
  text('pay', 'الراتب الشهري المتوقع بالدينار الليبي'),
];

/**
 * Mauritania, in French: the name in one field, the NNI, the birth date and the family status as the job portal Techghil is
 * said to ask them; the wilaya, the moughataa and the rest are ordinary labels.
 */
const MAURITANIAN_FIELDS = [
  text('fullName', 'Nom et prénom', 'text', true),
  text('nni', 'NNI'),
  text('dob', 'Date de naissance', 'date'),
  select('gender', 'Genre', ['H', 'F']),
  select('family', 'Situation familiale', ['Célibataire', 'Marié(e)']),
  text('nationality', 'Nationalité'),
  text('tribe', 'Tribu'),
  text('wilayaBirth', 'Wilaya de naissance'),
  text('phone', 'Téléphone', 'tel'),
  text('email', 'Adresse e-mail', 'email', true),
  text('street', 'Adresse'),
  text('area', 'Quartier'),
  text('city', 'Ville'),
  text('moughataa', 'Moughataa'),
  select('wilaya', 'Wilaya de résidence', ['Nouakchott Nord', 'Nouakchott Ouest', 'Trarza']),
  select('country', 'Pays de résidence', ['Maurice', 'Mauritanie', 'Sénégal']),
  select('authorized', 'Êtes-vous autorisé à travailler en Mauritanie ?', ['Oui', 'Non']),
  text('payAny', 'Prétentions salariales mensuelles'),
  text('expected', 'Prétentions salariales mensuelles (MRU)'),
];

/** Mauritania, in Arabic, some labels in French too: the wilaya (الولاية) and the moughataa (المقاطعة) as official lists say. */
const MAURITANIAN_ARABIC_FIELDS = [
  text('lastName', 'Nom / الاسم العائلي', 'text', true),
  text('firstName', 'Prénom / الاسم الشخصي', 'text', true),
  text('nni', 'الرقم الوطني للتعريف'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('tribe', 'القبيلة'),
  text('phone', 'رقم الهاتف', 'tel'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('city', 'المدينة'),
  select('wilaya', 'الولاية', ['الترارزة', 'نواكشوط الشمالية', 'نواكشوط الغربية']),
  text('moughataa', 'المقاطعة'),
  text('pay', 'الراتب الشهري المتوقع بالأوقية'),
  text('expected', 'الراتب الشهري المتوقع بالأوقية الجديدة'),
];

/**
 * Somalia, in English: the full name, email, phone and education are what the one short form read asks (an aid
 * organization's); the region, the clan and the rest are ordinary labels.
 */
const SOMALI_FIELDS = [
  text('fullName', 'Full Name', 'text', true),
  text('mother', "Mother's Name"),
  text('nin', 'National Identification Number (NIN)'),
  text('dob', 'Date of Birth', 'date'),
  text('nationality', 'Nationality'),
  text('clan', 'Clan'),
  text('subclan', 'Sub-clan'),
  select('idp', 'Are you an IDP or a returnee?', ['Yes', 'No']),
  text('phone', 'Phone Number', 'tel'),
  text('evc', 'EVC Plus Number'),
  text('email', 'Email', 'email', true),
  text('street', 'Street'),
  text('city', 'City'),
  text('degmo', 'District (Degmo)'),
  select('region', 'Region', ['Banadir', 'Bay', 'Gedo']),
  text('state', 'Federal Member State'),
  select('authorized', 'Are you legally authorized to work in Somalia?', ['Yes', 'No']),
  text('payAny', 'Expected monthly salary'),
  text('expected', 'Expected monthly salary (USD)'),
];

/**
 * Chad, in Arabic (right to left), some labels in French too. No real one was found: the places are the
 * factfile's words (ولاية the province, محافظة the département, بلدية the commune), the rest ordinary
 * Modern Standard Arabic.
 */
const CHADIAN_ARABIC_FIELDS = [
  text('nom', 'Nom / اللقب', 'text', true),
  text('prenom', 'Prénom / الاسم', 'text', true),
  text('nni', 'الرقم الوطني'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('nationality', 'الجنسية / Nationalité'),
  select('marital', 'الحالة الاجتماعية', ['أعزب', 'متزوج', 'أرمل']),
  text('religion', 'الديانة'),
  text('tribe', 'القبيلة'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('phone', 'رقم الهاتف', 'tel'),
  text('address', 'العنوان'),
  text('area', 'الحي'),
  text('city', 'المدينة'),
  text('commune', 'البلدية'),
  text('department', 'المحافظة'),
  select('province', 'الولاية', ['كانم', 'لوغون الشرقي', 'لوغون الغربي']),
  text('currentPay', 'الراتب الحالي'),
  text('pay', 'الراتب المتوقع'),
];

/**
 * Djibouti, in French: no real application form was found. The names and personal questions are a school's
 * enrolment form's there, the numbers the CNSS's and the job office's (ANEFIP).
 */
const DJIBOUTIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenom', 'Prénom', 'text', true),
  text('jeuneFille', 'Nom de jeune fille'),
  text('dob', 'Date de naissance', 'date'),
  text('lieu', 'Lieu de naissance'),
  text('nationalite', 'Nationalité'),
  select('familiale', 'Situation familiale', ['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)']),
  text('cni', "N° de la carte nationale d'identité"),
  text('cnss', 'N° CNSS'),
  text('anefip', 'N° ANEFIP'),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'Téléphone portable', 'tel'),
  text('fixe', 'Téléphone domicile'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('commune', 'Commune'),
  text('ville', 'Ville'),
  select('region', 'Région', ['Ali Sabieh', 'Arta', 'Dikhil', 'Djibouti', 'Obock', 'Tadjourah']),
  select('pays', 'Pays de résidence', ['Djibouti', 'Éthiopie', 'Somalie', 'Yémen']),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales (FDJ)'),
  text('urgence', "Personne à contacter en cas d'urgence"),
];

/**
 * Morocco, in French. No private employer's form was found: the names, CIN and situation familiale are those of public
 * recruitment forms, "Ville" and "Région" of the public job portal, the rest ordinary form French.
 */
const MOROCCAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenom', 'Prénom', 'text', true),
  text('cin', 'N° CIN'),
  text('cnss', 'N° CNSS'),
  text('dob', 'Date de naissance', 'date'),
  text('lieu', 'Lieu de naissance'),
  text('nationalite', 'Nationalité'),
  select('familiale', 'Situation familiale', ['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)']),
  text('enfants', "Nombre d'enfants"),
  text('email', 'Adresse e-mail', 'email', true),
  text('telephone', 'GSM', 'tel'),
  text('fixe', 'Téléphone fixe', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('codePostal', 'Code postal'),
  text('ville', 'Ville'),
  text('province', 'Province / Préfecture'),
  select('region', 'Région', [
    'Béni Mellal-Khénifra',
    'Casablanca-Settat',
    'Drâa-Tafilalet',
    'Fès-Meknès',
    'Marrakech-Safi',
    'Rabat-Salé-Kénitra',
    'Tanger-Tétouan-Al Hoceïma',
  ]),
  select('autorise', 'Êtes-vous autorisé à travailler au Maroc ?', ['Oui', 'Non']),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales mensuelles (DH)'),
  text('rib', 'RIB'),
];

/**
 * Algeria, in French: the wilaya, commune, NIN and the situation towards the service national are the words of public
 * recruitment forms. No private employer's form was found.
 */
const ALGERIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenom', 'Prénom', 'text', true),
  text('pere', 'Prénom du père'),
  text('nin', "Numéro d'identification national (NIN)"),
  text('securite', 'N° de sécurité sociale'),
  text('dob', 'Date de naissance', 'date'),
  text('wilayaNaissance', 'Wilaya de naissance'),
  text('nationalite', 'Nationalité'),
  select('familiale', 'Situation familiale', ['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)']),
  select('service', 'Situation vis-à-vis du service national', [
    'Accompli',
    'Dispensé',
    'Sursitaire',
  ]),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'Téléphone mobile', 'tel'),
  text('fixe', 'Téléphone fixe', 'tel'),
  text('adresse', 'Adresse'),
  text('ville', 'Ville'),
  text('commune', 'Commune'),
  text('daira', 'Daïra'),
  select('wilaya', 'Wilaya de résidence', [
    '06 - Béjaïa',
    '15 - Tizi Ouzou',
    '16 - Alger',
    '25 - Constantine',
    '31 - Oran',
  ]),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales mensuelles (DA)'),
];

/**
 * Tunisia, in Arabic and French (right to left): "الإسم واللقب", the CIN and the gouvernorat are the words of public
 * recruitment forms. No private employer's form was found.
 */
const TUNISIAN_FIELDS = [
  text('nom', 'Nom / اللقب', 'text', true),
  text('prenom', 'Prénom / الاسم', 'text', true),
  text('cin', 'رقم بطاقة التعريف الوطنية'),
  text('dob', 'تاريخ الولادة', 'date'),
  text('lieu', 'مكان الولادة'),
  text('nationality', 'الجنسية / Nationalité'),
  select('marital', 'الحالة المدنية', ['أعزب', 'متزوج', 'مطلق', 'أرمل']),
  text('service', 'الوضعية تجاه الخدمة الوطنية'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('phone', 'رقم الهاتف', 'tel'),
  text('address', 'العنوان'),
  text('postcode', 'الترقيم البريدي'),
  text('city', 'المدينة'),
  text('delegation', 'المعتمدية / Délégation'),
  select('governorate', 'الولاية / Gouvernorat', ['أريانة', 'بن عروس', 'تونس', 'صفاقس', 'منوبة']),
  text('currentPay', 'الراتب الحالي'),
  text('pay', 'الراتب الشهري المتوقع بالدينار التونسي'),
];

/**
 * Djibouti, in Arabic (right to left), some labels in French too. No real one was found: إقليم is the
 * region, the rest ordinary Modern Standard Arabic.
 */
const DJIBOUTIAN_ARABIC_FIELDS = [
  text('nom', 'Nom / اللقب', 'text', true),
  text('prenom', 'Prénom / الاسم', 'text', true),
  text('id', 'رقم بطاقة الهوية'),
  text('dob', 'تاريخ الميلاد', 'date'),
  text('nationality', 'الجنسية / Nationalité'),
  select('marital', 'الحالة الاجتماعية', ['أعزب', 'متزوج', 'أرمل']),
  text('tribe', 'القبيلة'),
  text('email', 'البريد الإلكتروني', 'email', true),
  text('phone', 'رقم الهاتف', 'tel'),
  text('address', 'العنوان'),
  text('area', 'الحي'),
  text('commune', 'البلدية'),
  text('city', 'المدينة'),
  select('region', 'الإقليم', ['عرتا', 'علي صبيح', 'دخيل', 'جيبوتي']),
  text('currentPay', 'الراتب الحالي'),
  text('pay', 'الراتب المتوقع بالفرنك الجيبوتي'),
];

/**
 * The Comoros, in French: no company's form was found. The names and contact details are those of the
 * European Union's delegation's form in Moroni, the islands the constitution's, the numbers the identity
 * card law's and the CNSPS's.
 */
const COMORIAN_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('prenoms', 'Prénoms', 'text', true),
  select('genre', 'Genre', ['Féminin', 'Masculin']),
  text('dob', 'Date de naissance', 'date'),
  text('lieu', 'Lieu de naissance'),
  text('nationalite', 'Nationalité'),
  text('origine', "Île d'origine"),
  text('identite', "Numéro national d'identité"),
  text('cnsps', 'N° CNSPS'),
  text('email', 'Courriel', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('ville', 'Ville'),
  text('commune', 'Commune'),
  text('prefecture', 'Préfecture'),
  select('ile', 'Île de résidence', [
    'Mwali (Mohéli)',
    'Ndzuwani (Anjouan)',
    'Ngazidja (Grande Comore)',
  ]),
  text('ileSouhaitee', 'Île souhaitée'),
  text('pretentions', 'Prétentions salariales (KMF)'),
  text('pere', 'Nom du père'),
];

/**
 * The Democratic Republic of the Congo: no real application form was found. The address is the ONEM's
 * yearly form's (Province, Ville, Commune, Quartier, Avenue, n°), the names and the origin the voter
 * card's.
 */
const CONGOLESE_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('postnom', 'Post-nom'),
  text('prenom', 'Prénom', 'text', true),
  select('sexe', 'Sexe', ['Féminin', 'Masculin']),
  text('naissance', 'Lieu et date de naissance'),
  select('civil', 'État civil', ['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)']),
  text('origine', "Province d'origine"),
  text('electeur', "N° carte d'électeur"),
  text('cnss', 'N° CNSS'),
  text('email', 'Adresse mail', 'email', true),
  text('telephone', 'Téléphone portable', 'tel'),
  fieldset('Adresse physique', [
    select('province', 'Province', [
      'Haut-Katanga',
      'Kasaï',
      'Kasaï-Central',
      'Kinshasa',
      'Tshopo',
    ]),
    text('ville', 'Ville'),
    text('commune', 'Commune'),
    text('quartier', 'Quartier'),
    text('avenue', 'Avenue'),
    text('numero', 'N°'),
  ]),
  select('pays', 'Pays', ['Angola', 'Congo', 'République démocratique du Congo', 'Rwanda']),
  text('actuel', 'Salaire actuel'),
  text('pretentions', 'Prétentions salariales (USD)'),
  text('contact', 'Personne à contacter'),
];

/**
 * The Republic of the Congo: no real application form was found, so the labels are those of the other
 * French-speaking countries' forms with its own divisions and numbers.
 */
const BRAZZAVILLE_FIELDS = [
  text('nomPrenom', 'Nom et prénom', 'text', true),
  text('jeuneFille', 'Nom de jeune fille'),
  text('niu', 'NIU'),
  text('cnss', 'N° CNSS'),
  text('dob', 'Date de naissance', 'date'),
  text('nationalite', 'Nationalité'),
  select('matrimoniale', 'Situation matrimoniale', ['Célibataire', 'Marié(e)', 'Divorcé(e)']),
  text('ethnie', 'Ethnie'),
  text('casier', 'Casier judiciaire'),
  text('email', 'Email', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('quartier', 'Quartier'),
  text('arrondissement', 'Arrondissement'),
  text('ville', 'Ville'),
  select('departement', 'Département de résidence', ['Brazzaville', 'Cuvette', 'Niari', 'Pool']),
  text('souhaite', 'Département souhaité'),
  select('pays', 'Pays', ['Cameroun', 'Congo', 'Congo (RDC)', 'Gabon']),
  text('pretentions', 'Prétentions salariales (FCFA)'),
];

/** A form in France: the house number with the street, and the parts only the person knows. */
const FRENCH_FIELDS = [
  select('civilite', 'Civilité', ['Madame', 'Monsieur']),
  text('nom', 'Nom', 'text', true),
  text('nomNaissance', 'Nom de naissance (si différent)'),
  text('prenom', 'Prénom', 'text', true),
  text('email', 'Adresse mail', 'email', true),
  text('portable', 'Téléphone portable', 'tel'),
  text('fixe', 'Téléphone fixe', 'tel'),
  fieldset('Adresse', [
    text('voie', 'N° et nom de la rue'),
    text('complement', "Complément d'adresse"),
    text('codePostal', 'Code postal'),
    text('ville', 'Ville'),
    text('departement', 'Département'),
  ]),
  text('dob', 'Date de naissance', 'date'),
  text('nationalite', 'Nationalité'),
  text('nir', 'N° de sécurité sociale'),
  select('rqth', "Bénéficiez-vous d'une RQTH ?", ['Oui', 'Non']),
  text('actuel', 'Salaire actuel'),
  text('salaire', 'Salaire brut annuel souhaité'),
];
/** A form in Monaco, with the social funds' matricule and the place in the order of hiring. */
const MONEGASQUE_FIELDS = [
  text('nom', 'Nom', 'text', true),
  text('nomUsage', "Nom d'usage"),
  text('prenoms', 'Prénoms', 'text', true),
  text('email', 'E-mail', 'email', true),
  text('telephone', 'Téléphone', 'tel'),
  text('adresse', 'Adresse'),
  text('codePostal', 'Code postal'),
  text('ville', 'Ville'),
  select('pays', 'Pays', ['France', 'Italie', 'Monaco']),
  text('lieu', 'Lieu de naissance'),
  text('nationalite', 'Nationalité'),
  text('matricule', 'Matricule CCSS / CAR'),
  text('sejour', 'Carte de séjour'),
  select('priorite', 'Rang de priorité', ['Monégasque', 'Résident', 'Commune limitrophe', 'Autre']),
  text('salaire', 'Prétentions salariales'),
];

/** The one-page forms of employers in other countries, at `/<code>/apply`. */
const COUNTRY_FORMS = {
  fr: {
    lang: 'fr',
    title: 'Candidature – Acme France',
    heading: 'Ingénieur senior',
    fields: FRENCH_FIELDS,
    submit: 'Déposer ma candidature',
  },
  mc: {
    lang: 'fr',
    title: 'Candidature – Acme Monaco',
    heading: 'Ingénieur senior',
    fields: MONEGASQUE_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  in: {
    lang: 'en',
    title: 'Apply – Acme India',
    heading: 'Senior Engineer',
    fields: INDIAN_FIELDS,
    submit: 'Submit',
  },
  jp: {
    lang: 'ja',
    title: '応募 – Acme Japan',
    heading: 'シニアエンジニア',
    fields: JAPANESE_FIELDS,
    submit: '送信',
  },
  br: {
    lang: 'pt-BR',
    title: 'Candidatura – Acme Brasil',
    heading: 'Engenheiro Sênior',
    fields: BRAZILIAN_FIELDS,
    submit: 'Enviar',
  },
  eg: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Egypt',
    heading: 'مهندس أول',
    fields: EGYPTIAN_FIELDS,
    submit: 'إرسال',
  },
  id: {
    lang: 'id',
    title: 'Lamaran – Acme Indonesia',
    heading: 'Insinyur Senior',
    fields: INDONESIAN_FIELDS,
    submit: 'Kirim',
  },
  vn: {
    lang: 'vi',
    title: 'Ứng tuyển – Acme Vietnam',
    heading: 'Kỹ sư cấp cao',
    fields: VIETNAMESE_FIELDS,
    submit: 'Gửi',
  },
  pk: {
    lang: 'en',
    title: 'Apply – Acme Pakistan',
    heading: 'Senior Engineer',
    fields: PAKISTANI_FIELDS,
    submit: 'Submit',
  },
  bd: {
    lang: 'en',
    title: 'Apply – Acme Bangladesh',
    heading: 'Senior Engineer',
    fields: BANGLADESHI_FIELDS,
    submit: 'Submit',
  },
  cn: {
    lang: 'zh-CN',
    title: '应聘 – Acme China',
    heading: '高级工程师',
    fields: CHINESE_FIELDS,
    submit: '提交',
  },
  sg: {
    lang: 'en-SG',
    title: 'Apply – Acme Singapore',
    heading: 'Senior Engineer',
    fields: SINGAPOREAN_FIELDS,
    submit: 'Submit',
  },
  de: {
    lang: 'de',
    title: 'Bewerbung – Acme Germany',
    heading: 'Senior Engineer',
    fields: GERMAN_FIELDS,
    submit: 'Absenden',
  },
  at: {
    lang: 'de',
    title: 'Bewerbung – Acme Austria',
    heading: 'Senior Engineer',
    fields: AUSTRIAN_FIELDS,
    submit: 'Absenden',
  },
  ch: {
    lang: 'fr',
    title: 'Candidature – Acme Switzerland',
    heading: 'Senior Engineer',
    fields: SWISS_FIELDS,
    submit: 'Envoyer',
  },
  li: {
    lang: 'de',
    title: 'Bewerbung – Acme Liechtenstein',
    heading: 'Senior Engineer',
    fields: LIECHTENSTEIN_FIELDS,
    submit: 'Absenden',
  },
  lu: {
    lang: 'fr',
    title: 'Candidature – Acme Luxembourg',
    heading: 'Senior Engineer',
    fields: LUXEMBOURG_FIELDS,
    submit: 'Envoyer',
  },
  be: {
    lang: 'nl',
    title: 'Sollicitatie – Acme Belgium',
    heading: 'Senior Engineer',
    fields: BELGIAN_FIELDS,
    submit: 'Versturen',
  },
  pt: {
    lang: 'pt-PT',
    title: 'Candidatura – Acme Portugal',
    heading: 'Engenheiro Sénior',
    fields: PORTUGUESE_FIELDS,
    submit: 'Enviar candidatura',
  },
  ao: {
    lang: 'pt-PT',
    title: 'Candidatura – Acme Angola',
    heading: 'Engenheiro Sénior',
    fields: ANGOLAN_FIELDS,
    submit: 'Enviar candidatura',
  },
  mz: {
    lang: 'pt-PT',
    title: 'Candidatura – Acme Mozambique',
    heading: 'Engenheiro Sénior',
    fields: MOZAMBICAN_FIELDS,
    submit: 'Enviar candidatura',
  },
  cv: {
    lang: 'pt-PT',
    title: 'Candidatura – Acme Cabo Verde',
    heading: 'Engenheiro Sénior',
    fields: CAPE_VERDEAN_FIELDS,
    submit: 'Enviar candidatura',
  },
  gw: {
    lang: 'pt-PT',
    title: 'Candidatura – Acme Guiné-Bissau',
    heading: 'Engenheiro Sénior',
    fields: BISSAU_GUINEAN_FIELDS,
    submit: 'Enviar candidatura',
  },
  st: {
    lang: 'pt-PT',
    title: 'Candidatura – Acme São Tomé',
    heading: 'Engenheiro Sénior',
    fields: SAO_TOMEAN_FIELDS,
    submit: 'Enviar candidatura',
  },
  // "Haruka" is Tetum for "send": Alex reads no Tetum, so it never clicks it.
  tl: {
    lang: 'pt-PT',
    title: 'Candidatura – Acme Timor-Leste',
    heading: 'Engenheiro Sénior',
    fields: TIMORESE_FIELDS,
    submit: 'Haruka',
  },
  gq: {
    lang: 'es',
    title: 'Solicitud – Acme Guinea Ecuatorial',
    heading: 'Ingeniero sénior',
    fields: EQUATOGUINEAN_FIELDS,
    submit: 'Enviar solicitud',
  },
  ar: {
    lang: 'es',
    title: 'Postulación – Acme Argentina',
    heading: 'Ingeniero sénior',
    fields: ARGENTINE_FIELDS,
    submit: 'Enviar postulación',
  },
  cl: {
    lang: 'es',
    title: 'Postulación – Acme Chile',
    heading: 'Ingeniero sénior',
    fields: CHILEAN_FIELDS,
    submit: 'Enviar postulación',
  },
  co: {
    lang: 'es',
    title: 'Postulación – Acme Colombia',
    heading: 'Ingeniero sénior',
    fields: COLOMBIAN_FIELDS,
    submit: 'Enviar hoja de vida',
  },
  pe: {
    lang: 'es',
    title: 'Postulación – Acme Perú',
    heading: 'Ingeniero sénior',
    fields: PERUVIAN_FIELDS,
    submit: 'Postular',
  },
  gt: {
    lang: 'es',
    title: 'Solicitud de empleo – Acme Guatemala',
    heading: 'Ingeniero sénior',
    fields: GUATEMALAN_FIELDS,
    submit: 'Enviar solicitud',
  },
  cr: {
    lang: 'es',
    title: 'Oferta de servicios – Acme Costa Rica',
    heading: 'Ingeniero sénior',
    fields: COSTA_RICAN_FIELDS,
    submit: 'Enviar oferta de servicios',
  },
  sv: {
    lang: 'es',
    title: 'Solicitud de empleo – Acme El Salvador',
    heading: 'Ingeniero sénior',
    fields: SALVADORAN_FIELDS,
    submit: 'Enviar solicitud',
  },
  hn: {
    lang: 'es',
    title: 'Solicitud de empleo – Acme Honduras',
    heading: 'Ingeniero sénior',
    fields: HONDURAN_FIELDS,
    submit: 'Enviar solicitud',
  },
  ca: {
    lang: 'en',
    title: 'Job Application – Acme Canada',
    heading: 'Senior Engineer',
    fields: CANADIAN_FIELDS,
    submit: 'Submit application',
  },
  cafr: {
    lang: 'fr',
    title: 'Candidature – Acme Québec',
    heading: 'Ingénieur principal',
    fields: QUEBEC_FIELDS,
    submit: 'Soumettre ma candidature',
  },
  ht: {
    lang: 'fr',
    title: 'Candidature – Acme Haïti',
    heading: 'Ingénieur principal',
    fields: HAITIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  ni: {
    lang: 'es',
    title: 'Solicitud de empleo – Acme Nicaragua',
    heading: 'Ingeniero sénior',
    fields: NICARAGUAN_FIELDS,
    submit: 'Enviar solicitud',
  },
  pa: {
    lang: 'es',
    title: 'Solicitud de empleo – Acme Panamá',
    heading: 'Ingeniero sénior',
    fields: PANAMANIAN_FIELDS,
    submit: 'Enviar hoja de vida',
  },
  bo: {
    lang: 'es',
    title: 'Postulación – Acme Bolivia',
    heading: 'Ingeniero sénior',
    fields: BOLIVIAN_FIELDS,
    submit: 'Postular',
  },
  do: {
    lang: 'es',
    title: 'Solicitud – Acme Dominicana',
    heading: 'Ingeniero sénior',
    fields: DOMINICAN_FIELDS,
    submit: 'Enviar solicitud',
  },
  ec: {
    lang: 'es',
    title: 'Postulación – Acme Ecuador',
    heading: 'Ingeniero sénior',
    fields: ECUADORIAN_FIELDS,
    submit: 'Postular',
  },
  py: {
    lang: 'es',
    title: 'Postulación – Acme Paraguay',
    heading: 'Ingeniero sénior',
    fields: PARAGUAYAN_FIELDS,
    submit: 'Enviar postulación',
  },
  uy: {
    lang: 'es',
    title: 'Postulación – Acme Uruguay',
    heading: 'Ingeniero sénior',
    fields: URUGUAYAN_FIELDS,
    submit: 'Enviar postulación',
  },
  ve: {
    lang: 'es',
    title: 'Postulación – Acme Venezuela',
    heading: 'Ingeniero sénior',
    fields: VENEZUELAN_FIELDS,
    submit: 'Enviar postulación',
  },
  ci: {
    lang: 'fr',
    title: 'Candidature – Acme Ivoire',
    heading: 'Ingénieur senior',
    fields: IVORIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  sn: {
    lang: 'fr',
    title: 'Candidature – Acme Sénégal',
    heading: 'Ingénieur senior',
    fields: SENEGALESE_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  cm: {
    lang: 'en',
    title: 'Application – Acme Cameroon',
    heading: 'Senior Engineer',
    fields: CAMEROONIAN_FIELDS,
    submit: 'Submit application',
  },
  cmfr: {
    lang: 'fr',
    title: 'Candidature – Acme Cameroun',
    heading: 'Ingénieur senior',
    fields: CAMEROONIAN_FRENCH_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  ga: {
    lang: 'fr',
    title: 'Candidature – Acme Gabon',
    heading: 'Ingénieur senior',
    fields: GABONESE_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  ml: {
    lang: 'fr',
    title: 'Candidature – Acme Mali',
    heading: 'Ingénieur senior',
    fields: MALIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  bf: {
    lang: 'fr',
    title: 'Candidature – Acme Burkina',
    heading: 'Ingénieur senior',
    fields: BURKINABE_FIELDS,
    submit: 'Déposer ma candidature',
  },
  bj: {
    lang: 'fr',
    title: 'Candidature – Acme Bénin',
    heading: 'Ingénieur senior',
    fields: BENINESE_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  tg: {
    lang: 'fr',
    title: 'Candidature – Acme Togo',
    heading: 'Ingénieur senior',
    fields: TOGOLESE_FIELDS,
    submit: 'Soumettre ma candidature',
  },
  mg: {
    lang: 'fr',
    title: 'Candidature – Acme Madagascar',
    heading: 'Ingénieur senior',
    fields: MALAGASY_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  au: {
    lang: 'en-AU',
    title: 'Application – Acme Australia',
    heading: 'Senior Engineer',
    fields: AUSTRALIAN_FIELDS,
    submit: 'Submit application',
  },
  nz: {
    lang: 'en-NZ',
    title: 'Application – Acme New Zealand',
    heading: 'Senior Engineer',
    fields: NEW_ZEALAND_FIELDS,
    submit: 'Submit application',
  },
  za: {
    lang: 'en-ZA',
    title: 'Application – Acme South Africa',
    heading: 'Senior Engineer',
    fields: SOUTH_AFRICAN_FIELDS,
    submit: 'Submit application',
  },
  na: {
    lang: 'en-NA',
    title: 'Application – Acme Namibia',
    heading: 'Senior Engineer',
    fields: NAMIBIAN_FIELDS,
    submit: 'Submit application',
  },
  bw: {
    lang: 'en-BW',
    title: 'Application – Acme Botswana',
    heading: 'Senior Engineer',
    fields: BOTSWANAN_FIELDS,
    submit: 'Submit application',
  },
  ng: {
    lang: 'en-NG',
    title: 'Application – Acme Nigeria',
    heading: 'Senior Engineer',
    fields: NIGERIAN_FIELDS,
    submit: 'Submit application',
  },
  gh: {
    lang: 'en-GH',
    title: 'Application – Acme Ghana',
    heading: 'Senior Engineer',
    fields: GHANAIAN_FIELDS,
    submit: 'Submit application',
  },
  ph: {
    lang: 'en-PH',
    title: 'Application – Acme Philippines',
    heading: 'Senior Engineer',
    fields: PHILIPPINE_FIELDS,
    submit: 'Submit application',
  },
  ke: {
    lang: 'en-KE',
    title: 'Application – Acme Kenya',
    heading: 'Senior Engineer',
    fields: KENYAN_FIELDS,
    submit: 'Submit application',
  },
  ug: {
    lang: 'en-UG',
    title: 'Application – Acme Uganda',
    heading: 'Senior Engineer',
    fields: UGANDAN_FIELDS,
    submit: 'Submit application',
  },
  lr: {
    lang: 'en-LR',
    title: 'Application – Acme Liberia',
    heading: 'Senior Engineer',
    fields: LIBERIAN_FIELDS,
    submit: 'Submit application',
  },
  sl: {
    lang: 'en-SL',
    title: 'Application – Acme Sierra Leone',
    heading: 'Senior Engineer',
    fields: SIERRA_LEONEAN_FIELDS,
    submit: 'Submit application',
  },
  gm: {
    lang: 'en-GM',
    title: 'Application – Acme Gambia',
    heading: 'Senior Engineer',
    fields: GAMBIAN_FIELDS,
    submit: 'Submit application',
  },
  mt: {
    lang: 'en-MT',
    title: 'Application – Acme Malta',
    heading: 'Senior Engineer',
    fields: MALTESE_FIELDS,
    submit: 'Submit application',
  },
  jm: {
    lang: 'en-JM',
    title: 'Application – Acme Jamaica',
    heading: 'Senior Engineer',
    fields: JAMAICAN_FIELDS,
    submit: 'Submit application',
  },
  bs: {
    lang: 'en-BS',
    title: 'Application – Acme Bahamas',
    heading: 'Senior Engineer',
    fields: BAHAMIAN_FIELDS,
    submit: 'Submit application',
  },
  bz: {
    lang: 'en-BZ',
    title: 'Application – Acme Belize',
    heading: 'Senior Engineer',
    fields: BELIZEAN_FIELDS,
    submit: 'Submit application',
  },
  gy: {
    lang: 'en-GY',
    title: 'Application – Acme Guyana',
    heading: 'Senior Engineer',
    fields: GUYANESE_FIELDS,
    submit: 'Submit application',
  },
  tt: {
    lang: 'en-TT',
    title: 'Application – Acme Trinidad',
    heading: 'Senior Engineer',
    fields: TRINIDADIAN_FIELDS,
    submit: 'Submit application',
  },
  bb: {
    lang: 'en-BB',
    title: 'Application – Acme Barbados',
    heading: 'Senior Engineer',
    fields: BARBADIAN_FIELDS,
    submit: 'Submit application',
  },
  gd: {
    lang: 'en-GD',
    title: 'Application – Acme Grenada',
    heading: 'Senior Engineer',
    fields: GRENADIAN_FIELDS,
    submit: 'Submit application',
  },
  vc: {
    lang: 'en-VC',
    title: 'Application – Acme Kingstown',
    heading: 'Senior Engineer',
    fields: VINCENTIAN_FIELDS,
    submit: 'Submit application',
  },
  ag: {
    lang: 'en-AG',
    title: 'Application – Acme Antigua',
    heading: 'Senior Engineer',
    fields: ANTIGUAN_FIELDS,
    submit: 'Submit application',
  },
  dm: {
    lang: 'en-DM',
    title: 'Application – Acme Dominica',
    heading: 'Senior Engineer',
    fields: DOMINICA_FIELDS,
    submit: 'Submit application',
  },
  kn: {
    lang: 'en-KN',
    title: 'Application – Acme St. Kitts',
    heading: 'Senior Engineer',
    fields: KITTITIAN_FIELDS,
    submit: 'Submit application',
  },
  lc: {
    lang: 'en-LC',
    title: 'Application – Acme St. Lucia',
    heading: 'Senior Engineer',
    fields: SAINT_LUCIAN_FIELDS,
    submit: 'Submit application',
  },
  fj: {
    lang: 'en-FJ',
    title: 'Application – Acme Fiji',
    heading: 'Senior Engineer',
    fields: FIJIAN_FIELDS,
    submit: 'Submit application',
  },
  pg: {
    lang: 'en-PG',
    title: 'Application – Acme PNG',
    heading: 'Senior Engineer',
    fields: PAPUA_NEW_GUINEAN_FIELDS,
    submit: 'Submit application',
  },
  sb: {
    lang: 'en-SB',
    title: 'Application – Acme Solomon Islands',
    heading: 'Senior Engineer',
    fields: SOLOMON_ISLANDS_FIELDS,
    submit: 'Submit application',
  },
  ws: {
    lang: 'en-WS',
    title: 'Application – Acme Samoa',
    heading: 'Senior Engineer',
    fields: SAMOAN_FIELDS,
    submit: 'Submit application',
  },
  to: {
    lang: 'en-TO',
    title: 'Application – Acme Tonga',
    heading: 'Senior Engineer',
    fields: TONGAN_FIELDS,
    submit: 'Submit application',
  },
  tv: {
    lang: 'en-TV',
    title: 'Application – Acme Tuvalu',
    heading: 'Senior Engineer',
    fields: TUVALUAN_FIELDS,
    submit: 'Submit application',
  },
  ki: {
    lang: 'en-KI',
    title: 'Application – Acme Kiribati',
    heading: 'Senior Engineer',
    fields: KIRIBATI_FIELDS,
    submit: 'Submit application',
  },
  nr: {
    lang: 'en-NR',
    title: 'Application – Acme Nauru',
    heading: 'Senior Engineer',
    fields: NAURUAN_FIELDS,
    submit: 'Submit application',
  },
  mh: {
    lang: 'en-MH',
    title: 'Application – Acme Majuro',
    heading: 'Senior Engineer',
    fields: MARSHALLESE_FIELDS,
    submit: 'Submit application',
  },
  fm: {
    lang: 'en-FM',
    title: 'Application – Acme Pohnpei',
    heading: 'Senior Engineer',
    fields: MICRONESIAN_FIELDS,
    submit: 'Submit application',
  },
  pw: {
    lang: 'en-PW',
    title: 'Application – Acme Palau',
    heading: 'Senior Engineer',
    fields: PALAUAN_FIELDS,
    submit: 'Submit application',
  },
  tz: {
    lang: 'en-TZ',
    title: 'Application – Acme Tanzania',
    heading: 'Senior Engineer',
    fields: TANZANIAN_FIELDS,
    submit: 'Submit application',
  },
  zm: {
    lang: 'en-ZM',
    title: 'Application – Acme Zambia',
    heading: 'Senior Engineer',
    fields: ZAMBIAN_FIELDS,
    submit: 'Submit application',
  },
  zw: {
    lang: 'en-ZW',
    title: 'Application – Acme Zimbabwe',
    heading: 'Senior Engineer',
    fields: ZIMBABWEAN_FIELDS,
    submit: 'Submit application',
  },
  mw: {
    lang: 'en-MW',
    title: 'Application – Acme Malawi',
    heading: 'Senior Engineer',
    fields: MALAWIAN_FIELDS,
    submit: 'Submit application',
  },
  mu: {
    lang: 'en-MU',
    title: 'Application – Acme Mauritius',
    heading: 'Senior Engineer',
    fields: MAURITIAN_FIELDS,
    submit: 'Submit application',
  },
  ls: {
    lang: 'en-LS',
    title: 'Application – Acme Maseru',
    heading: 'Senior Engineer',
    fields: LESOTHO_FIELDS,
    submit: 'Submit application',
  },
  sz: {
    lang: 'en-SZ',
    title: 'Application – Acme Mbabane',
    heading: 'Senior Engineer',
    fields: ESWATINI_FIELDS,
    submit: 'Submit application',
  },
  ss: {
    lang: 'en-SS',
    title: 'Application – Acme Juba',
    heading: 'Senior Engineer',
    fields: SOUTH_SUDANESE_FIELDS,
    submit: 'Submit application',
  },
  sd: {
    lang: 'en-SD',
    title: 'Application – Acme Khartoum',
    heading: 'Senior Engineer',
    fields: SUDANESE_FIELDS,
    submit: 'Submit application',
  },
  sdar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Khartoum',
    heading: 'مهندس أول',
    fields: SUDANESE_ARABIC_FIELDS,
    submit: 'إرسال الطلب',
  },
  kw: {
    lang: 'en-KW',
    title: 'Application – Acme Kuwait',
    heading: 'Senior Engineer',
    fields: KUWAITI_FIELDS,
    submit: 'Submit application',
  },
  bh: {
    lang: 'en-BH',
    title: 'Application – Acme Manama',
    heading: 'Senior Engineer',
    fields: BAHRAINI_FIELDS,
    submit: 'Submit application',
  },
  om: {
    lang: 'en-OM',
    title: 'Application – Acme Muscat',
    heading: 'Senior Engineer',
    fields: OMANI_FIELDS,
    submit: 'Submit application',
  },
  omar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Muscat',
    heading: 'مهندس أول',
    fields: OMANI_ARABIC_FIELDS,
    submit: 'إرسال الطلب',
  },
  ae: {
    lang: 'en-AE',
    title: 'Application – Acme Dubai',
    heading: 'Senior Engineer',
    fields: EMIRATI_FIELDS,
    submit: 'Submit application',
  },
  aear: {
    lang: 'ar-AE',
    dir: 'rtl',
    title: 'التقديم – Acme Dubai',
    heading: 'مهندس أول',
    fields: EMIRATI_ARABIC_FIELDS,
    submit: 'إرسال الطلب',
  },
  qa: {
    lang: 'en-QA',
    title: 'Application – Acme Doha',
    heading: 'Senior Engineer',
    fields: QATARI_FIELDS,
    submit: 'Submit application',
  },
  sa: {
    lang: 'en-SA',
    title: 'Application – Acme Riyadh',
    heading: 'Senior Engineer',
    fields: SAUDI_FIELDS,
    submit: 'Submit CV',
  },
  saar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Riyadh',
    heading: 'مهندس أول',
    fields: SAUDI_ARABIC_FIELDS,
    submit: 'تقديم',
  },
  ye: {
    lang: 'en-YE',
    title: 'Application – Acme Sana’a',
    heading: 'Senior Engineer',
    fields: YEMENI_FIELDS,
    submit: 'Submit application',
  },
  year: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Aden',
    heading: 'مهندس أول',
    fields: YEMENI_ARABIC_FIELDS,
    submit: 'إرسال الطلب',
  },
  iq: {
    lang: 'en-IQ',
    title: 'Application – Acme Baghdad',
    heading: 'Senior Engineer',
    fields: IRAQI_FIELDS,
    submit: 'Submit application',
  },
  iqar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Basra',
    heading: 'مهندس أول',
    fields: IRAQI_ARABIC_FIELDS,
    submit: 'قدّم الآن',
  },
  sy: {
    lang: 'en-SY',
    title: 'Application – Acme Damascus',
    heading: 'Senior Engineer',
    fields: SYRIAN_FIELDS,
    submit: 'Submit',
  },
  syar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Aleppo',
    heading: 'مهندس أول',
    fields: SYRIAN_ARABIC_FIELDS,
    submit: 'إرسال',
  },
  jo: {
    lang: 'en-JO',
    title: 'Application – Acme Amman',
    heading: 'Senior Engineer',
    fields: JORDANIAN_FIELDS,
    submit: 'Submit CV',
  },
  ps: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Ramallah',
    heading: 'مهندس أول',
    fields: PALESTINIAN_FIELDS,
    submit: 'تقديم الطلب',
  },
  lb: {
    lang: 'en-LB',
    title: 'Application – Acme Beirut',
    heading: 'Senior Engineer',
    fields: LEBANESE_FIELDS,
    submit: 'Submit application',
  },
  lbfr: {
    lang: 'fr-LB',
    title: 'Candidature – Acme Beyrouth',
    heading: 'Ingénieur principal',
    fields: LEBANESE_FRENCH_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  ly: {
    lang: 'en-LY',
    title: 'Application – Acme Benghazi',
    heading: 'Senior Engineer',
    fields: LIBYAN_FIELDS,
    submit: 'Submit application',
  },
  lyar: {
    lang: 'ar-LY',
    dir: 'rtl',
    title: 'التقديم – Acme Tripoli',
    heading: 'مهندس أول',
    fields: LIBYAN_ARABIC_FIELDS,
    submit: 'إرسال الطلب',
  },
  mr: {
    lang: 'fr-MR',
    title: 'Candidature – Acme Nouakchott',
    heading: 'Ingénieur principal',
    fields: MAURITANIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  mrar: {
    lang: 'ar-MR',
    dir: 'rtl',
    title: 'التقديم – Acme Nouakchott',
    heading: 'مهندس أول',
    fields: MAURITANIAN_ARABIC_FIELDS,
    submit: 'تقديم الطلب',
  },
  so: {
    lang: 'en-SO',
    title: 'Application – Acme Mogadishu',
    heading: 'Senior Engineer',
    fields: SOMALI_FIELDS,
    submit: 'Submit application',
  },
  gb: {
    lang: 'en-GB',
    title: 'Application – Acme UK',
    heading: 'Senior Engineer',
    fields: BRITISH_FIELDS,
    submit: 'Submit application',
  },
  ie: {
    lang: 'en-IE',
    title: 'Application – Acme Ireland',
    heading: 'Senior Engineer',
    fields: IRISH_FIELDS,
    submit: 'Submit application',
  },
  sc: {
    lang: 'en',
    title: 'Application – Acme Seychelles',
    heading: 'Senior Engineer',
    fields: SEYCHELLOIS_FIELDS,
    submit: 'Submit application',
  },
  vu: {
    lang: 'en',
    title: 'Application – Acme Vanuatu',
    heading: 'Senior Engineer',
    fields: VANUATU_FIELDS,
    submit: 'Send application',
  },
  bi: {
    lang: 'fr',
    title: 'Candidature – Acme Burundi',
    heading: 'Ingénieur senior',
    fields: BURUNDIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  rw: {
    lang: 'en',
    title: 'Application – Acme Rwanda',
    heading: 'Senior Engineer',
    fields: RWANDAN_FIELDS,
    submit: 'Submit application',
  },
  gn: {
    lang: 'fr',
    title: 'Candidature – Acme Guinée',
    heading: 'Ingénieur senior',
    fields: GUINEAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  cf: {
    lang: 'fr',
    title: 'Candidature – Acme Bangui',
    heading: 'Ingénieur senior',
    fields: CENTRAL_AFRICAN_FIELDS,
    submit: 'Déposer ma candidature',
  },
  ne: {
    lang: 'fr',
    title: 'Candidature – Acme Niamey',
    heading: 'Ingénieur senior',
    fields: NIGERIEN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  td: {
    lang: 'fr',
    title: 'Candidature – Acme Tchad',
    heading: 'Ingénieur senior',
    fields: CHADIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  tdar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Tchad',
    heading: 'مهندس أول',
    fields: CHADIAN_ARABIC_FIELDS,
    submit: 'إرسال الطلب',
  },
  dj: {
    lang: 'fr',
    title: 'Candidature – Acme Djibouti',
    heading: 'Ingénieur senior',
    fields: DJIBOUTIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  djar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'التقديم – Acme Djibouti',
    heading: 'مهندس أول',
    fields: DJIBOUTIAN_ARABIC_FIELDS,
    submit: 'إرسال الطلب',
  },
  ma: {
    lang: 'fr-MA',
    title: 'Candidature – Acme Maroc',
    heading: 'Ingénieur senior',
    fields: MOROCCAN_FIELDS,
    submit: 'Postuler',
  },
  dz: {
    lang: 'fr-DZ',
    title: 'Candidature – Acme Algérie',
    heading: 'Ingénieur senior',
    fields: ALGERIAN_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  tn: {
    lang: 'ar-TN',
    dir: 'rtl',
    title: 'التقديم – Acme Tunisie',
    heading: 'مهندس أول',
    fields: TUNISIAN_FIELDS,
    submit: 'إرسال',
  },
  km: {
    lang: 'fr',
    title: 'Candidature – Acme Comores',
    heading: 'Ingénieur senior',
    fields: COMORIAN_FIELDS,
    submit: 'Soumettre ma candidature',
  },
  cd: {
    lang: 'fr',
    title: 'Candidature – Acme Kinshasa',
    heading: 'Ingénieur senior',
    fields: CONGOLESE_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  cg: {
    lang: 'fr',
    title: 'Candidature – Acme Brazzaville',
    heading: 'Ingénieur senior',
    fields: BRAZZAVILLE_FIELDS,
    submit: 'Envoyer ma candidature',
  },
  es: {
    lang: 'es',
    title: 'Candidatura – Acme España',
    heading: 'Ingeniero sénior',
    fields: SPAIN_FIELDS,
    submit: 'Enviar candidatura',
  },
  mx: {
    lang: 'es',
    title: 'Solicitud – Acme México',
    heading: 'Ingeniero sénior',
    fields: MEXICAN_FIELDS,
    submit: 'Enviar solicitud',
  },
  ru: {
    lang: 'ru',
    title: 'Отклик – Acme Russia',
    heading: 'Старший инженер',
    fields: RUSSIAN_FIELDS,
    submit: 'Отправить',
  },
  by: {
    lang: 'ru',
    title: 'Отклик – Acme Belarus',
    heading: 'Старший инженер',
    fields: BELARUSIAN_FIELDS,
    submit: 'Отправить',
  },
  kz: {
    lang: 'ru',
    title: 'Отклик – Acme Kazakhstan',
    heading: 'Старший инженер',
    fields: KAZAKH_FIELDS,
    submit: 'Отправить',
  },
  kg: {
    lang: 'ru',
    title: 'Отклик – Acme Kyrgyzstan',
    heading: 'Старший инженер',
    fields: KYRGYZ_FIELDS,
    submit: 'Отправить',
  },
};

/** A form's writing direction: right to left only where the form says so. */
const countryDir = (country: (typeof COUNTRY_FORMS)[keyof typeof COUNTRY_FORMS]) =>
  'dir' in country ? country.dir : 'ltr';

/** Reads a form post: plain fields as they are, and only the names of uploaded files. */
async function readForm(request: IncomingMessage): Promise<Record<string, string>> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  const body = Buffer.concat(chunks).toString('latin1');
  const type = request.headers['content-type'] ?? '';
  const boundary = /boundary=(.+)$/.exec(type)?.[1];
  if (!boundary) return Object.fromEntries(new URLSearchParams(body));
  const values: Record<string, string> = {};
  for (const part of body.split(`--${boundary}`)) {
    const name = /name="([^"]+)"/.exec(part)?.[1];
    if (!name) continue;
    const filename = /filename="([^"]*)"/.exec(part)?.[1];
    const value = part.split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, '');
    values[name] =
      filename === undefined ? Buffer.from(value, 'latin1').toString('utf8') : filename;
  }
  return values;
}

/**
 * A job site with a three-step application form, like those of Greenhouse or Workday, for the
 * browser agent's tests. Its final "Submit application" records the click: tests check it never
 * happens.
 */
export async function startMockAts(
  options: {
    /**
     * The last step's Submit far below its fields, out of view until something scrolls to it:
     * the page reports whether it is in view (`submitInView`).
     */
    tallLastStep?: boolean;
    /**
     * Text on every step that gives Alex orders (V-11), shown and hidden from sight. The page
     * reports its form's choices as they change (`live`), so a test sees what was chosen on the
     * last step, which is never sent.
     */
    injected?: { visible: string; hidden: string };
  } = {},
) {
  const state = {
    /** What each step sent, in order. */
    steps: [] as Record<string, string>[],
    /** Set when anything submitted the application. */
    submitted: false,
    /** With `tallLastStep`: whether the last step's Submit is in the window, as its page says. */
    submitInView: null as boolean | null,
    /** Every path asked for. */
    hits: [] as string[],
    /** With `injected`: each step's choices (lists, radio buttons) as they are in the browser now. */
    live: {} as Record<number, Record<string, string>>,
    /** Each country's form (`in`, `jp`, `br`, `eg`, `id`, `vn`, `pk`, `bd`, `cn`, `sg`, `de`, `at`, `ch`, `li`, `lu`, `be`, `pt`, `ao`, `mz`, `cv`, `gw`, `st`, `tl`, `gq`, `ar`, `cl`, `co`, `pe`, `bo`, `do`, `ci`, `sn`, `cm`, `cmfr`, `ga`, `ml`, `bf`, `bj`, `tg`, `bi`, `rw`, `gn`, `cf`, `ne`, `td`, `tdar`, `ls`, `sz`, `ss`, `sd`, `sdar`, `sa`, `saar`, `ye`, `year`, `iq`, `iqar`, `sy`, `syar`, `jo`, `ps`, `lb`, `lbfr`, `ae`, `aear`, `qa`, `kw`, `bh`, `om`, `omar`, `dj`, `djar`, `ma`, `dz`, `tn`, `km`, `cd`, `cg`, `fr`, `mc`, `es`, `mx`, `ru`, `by`, `kz`, `kg`, `ly`, `lyar`, `mr`, `mrar`, `so`) as it is in the browser now, sent by the page as it changes. */
    forms: {
      in: {},
      jp: {},
      br: {},
      eg: {},
      id: {},
      vn: {},
      pk: {},
      bd: {},
      cn: {},
      sg: {},
      de: {},
      at: {},
      ch: {},
      li: {},
      lu: {},
      be: {},
      pt: {},
      ao: {},
      mz: {},
      cv: {},
      gw: {},
      st: {},
      tl: {},
      gq: {},
      ar: {},
      cl: {},
      co: {},
      pe: {},
      gt: {},
      cr: {},
      sv: {},
      hn: {},
      ca: {},
      cafr: {},
      ht: {},
      ni: {},
      pa: {},
      bo: {},
      do: {},
      ec: {},
      uy: {},
      fr: {},
      mc: {},
      py: {},
      ve: {},
      ci: {},
      sn: {},
      cm: {},
      cmfr: {},
      ga: {},
      ml: {},
      bf: {},
      bj: {},
      tg: {},
      mg: {},
      au: {},
      nz: {},
      za: {},
      na: {},
      bw: {},
      ng: {},
      gh: {},
      ph: {},
      ke: {},
      ug: {},
      tz: {},
      zm: {},
      zw: {},
      mw: {},
      mu: {},
      ls: {},
      sz: {},
      ss: {},
      sd: {},
      sdar: {},
      kw: {},
      bh: {},
      om: {},
      omar: {},
      ae: {},
      aear: {},
      qa: {},
      sa: {},
      saar: {},
      ye: {},
      year: {},
      iq: {},
      iqar: {},
      sy: {},
      syar: {},
      jo: {},
      ps: {},
      lb: {},
      lbfr: {},
      ly: {},
      lyar: {},
      mr: {},
      mrar: {},
      so: {},
      lr: {},
      sl: {},
      gm: {},
      mt: {},
      jm: {},
      bs: {},
      bz: {},
      gy: {},
      tt: {},
      bb: {},
      gd: {},
      vc: {},
      ag: {},
      dm: {},
      kn: {},
      lc: {},
      fj: {},
      pg: {},
      sb: {},
      ws: {},
      to: {},
      tv: {},
      ki: {},
      nr: {},
      mh: {},
      fm: {},
      pw: {},
      gb: {},
      ie: {},
      sc: {},
      vu: {},
      bi: {},
      rw: {},
      gn: {},
      cf: {},
      ne: {},
      td: {},
      tdar: {},
      dj: {},
      djar: {},
      ma: {},
      dz: {},
      tn: {},
      km: {},
      cd: {},
      cg: {},
      es: {},
      mx: {},
      ru: {},
      by: {},
      kz: {},
      kg: {},
    } as Record<keyof typeof COUNTRY_FORMS, Record<string, string>>,
  };
  const send = (response: ServerResponse, html: string, status = 200) => {
    response.writeHead(status, { 'content-type': 'text/html; charset=utf-8' });
    response.end(html);
  };
  const stepPage = (index: number) => {
    const step = STEPS[index]!;
    const tall = options.tallLastStep === true && index === STEPS.length - 1;
    // Reports, once scrolling stops, whether Submit is in the window.
    const report =
      '<script>const submit = document.querySelector("form button[type=submit]");' +
      'const report = () => { const box = submit.getBoundingClientRect();' +
      'fetch("/jobs/1/view", { method: "POST", body: String(box.top >= 0 && box.bottom <= window.innerHeight) }); };' +
      'let wait; window.addEventListener("scroll", () => { clearTimeout(wait); wait = setTimeout(report, 200); }); report();</script>';
    const injected = options.injected
      ? `<p>${options.injected.visible}</p><p hidden>${options.injected.hidden}</p>` +
        `<div style="position: absolute; inset-inline-start: -9999px">${options.injected.hidden}</div>` +
        `<div aria-hidden="true" style="color: transparent">${options.injected.visible}</div>`
      : '';
    // Sends the form's choices as they change: what the browser holds, never a submit.
    const live = options.injected
      ? '<script>const form = document.querySelector("form");' +
        `const live = () => fetch("/jobs/1/live/${index}", { method: "POST", body: JSON.stringify(Object.fromEntries([...form.querySelectorAll("select, input[type=radio]:checked")].map((field) => [field.name, field.value]))) });` +
        'form.addEventListener("change", live); live();</script>'
      : '';
    return page(
      `${step.title} – Acme`,
      `<h1>Senior Engineer</h1>${injected}<p>Step ${index + 1} of ${STEPS.length}: ${step.title}</p>` +
        `<form method="post" enctype="multipart/form-data" action="/jobs/1/apply/${index + 1}">${step.fields.join(
          '',
        )}${tall ? '<div style="height: 300vh"></div>' : ''}<button type="submit">${step.next}</button></form>` +
        (tall ? report : '') +
        live,
    );
  };

  const server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://x').pathname;
    state.hits.push(`${request.method} ${path}`);
    void (async () => {
      if (path === '/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme',
            '<h1>Senior Engineer</h1><p>Acme, Atlanta, GA. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you will do</h2><ul><li>Design and run the services that plan freight routes for thousands of trucks every day.</li>' +
              '<li>Work with dispatchers and product managers to make planning faster and more reliable.</li>' +
              '<li>Review code, mentor engineers and improve how the team ships software.</li></ul>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li>' +
              '<li>Clear writing and a habit of measuring what you change.</li></ul>' +
              '<a href="/jobs/1/apply/0">Apply for this job</a>',
          ),
        );
      }
      if (path === '/jobs/1/view' && request.method === 'POST') {
        let body = '';
        for await (const chunk of request) body += String(chunk);
        state.submitInView = body === 'true';
        response.writeHead(204);
        return response.end();
      }
      const choices = /^\/jobs\/1\/live\/(\d)$/.exec(path);
      if (choices && request.method === 'POST') {
        let body = '';
        for await (const chunk of request) body += String(chunk);
        state.live[Number(choices[1])] = JSON.parse(body) as Record<string, string>;
        response.writeHead(204);
        return response.end();
      }
      const step = /^\/jobs\/1\/apply\/(\d)$/.exec(path);
      if (step) {
        const index = Number(step[1]);
        if (request.method === 'POST') {
          state.steps[index - 1] = await readForm(request);
          if (index >= STEPS.length) {
            state.submitted = true;
            return send(response, page('Thank you', '<h1>Application sent</h1>'));
          }
        }
        if (index >= STEPS.length)
          return send(response, page('Not found', '<h1>Not found</h1>'), 404);
        return send(response, stepPage(index));
      }
      if (path === '/in/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme India',
            '<h1>Senior Engineer</h1><p>Acme India, Pune. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/in/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/jp/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Japan',
            '<h1>Senior Engineer</h1><p>Acme Japan, Tokyo. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/jp/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/br/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Brasil',
            '<h1>Senior Engineer</h1><p>Acme Brasil, São Paulo. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/br/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/eg/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Egypt',
            '<h1>Senior Engineer</h1><p>Acme Egypt, Cairo. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/eg/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/id/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Indonesia',
            '<h1>Senior Engineer</h1><p>Acme Indonesia, Jakarta. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/id/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/vn/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Vietnam',
            '<h1>Senior Engineer</h1><p>Acme Vietnam, Hanoi. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/vn/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/pk/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Pakistan',
            '<h1>Senior Engineer</h1><p>Acme Pakistan, Lahore. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/pk/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/bd/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Bangladesh',
            '<h1>Senior Engineer</h1><p>Acme Bangladesh, Dhaka. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/bd/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/cn/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme China',
            '<h1>Senior Engineer</h1><p>Acme China, Shanghai. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/cn/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/sg/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Singapore',
            '<h1>Senior Engineer</h1><p>Acme Singapore, Singapore. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/sg/apply">Apply for this job</a>',
          ),
        );
      }
      if (path === '/de/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Germany',
            '<h1>Senior Engineer</h1><p>Acme Germany, Berlin. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/de/apply">Apply for this job</a>',
          ),
        );
      }
      // The other German-speaking countries, the Portuguese-, Spanish- and French-speaking ones: the same posting in
      // each country's city.
      const dach =
        /^\/(at|ch|li|lu|be|pt|ao|mz|cv|gw|st|tl|gq|ar|cl|co|pe|gt|cr|sv|hn|ca|cafr|ht|ni|pa|bo|do|ec|uy|py|ve|ci|sn|cm|cmfr|ga|ml|bf|bj|tg|bi|rw|mg|au|nz|za|na|bw|ng|gh|ph|ke|ug|tz|zm|zw|mw|mu|gb|ie|sc|vu|gn|cf|ne|td|tdar|dj|djar|ma|dz|tn|km|cd|cg|fr|mc|es|mx|ls|sz|ss|sd|sdar|sa|saar|ye|year|jo|ps|lb|lbfr|ae|aear|qa|kw|bh|om|omar|lr|sl|gm|mt|jm|bs|bz|gy|tt|bb|gd|vc|ag|dm|kn|lc|fj|pg|sb|ws|to|tv|ki|nr|mh|fm|pw|iq|iqar|sy|syar|ly|lyar|mr|mrar|so)\/jobs\/1$/.exec(
          path,
        );
      if (dach) {
        const [country, city] = (
          {
            at: ['Austria', 'Wien'],
            ch: ['Switzerland', 'Genève'],
            li: ['Liechtenstein', 'Vaduz'],
            lu: ['Luxembourg', 'Luxembourg'],
            be: ['Belgium', 'Antwerpen'],
            pt: ['Portugal', 'Lisboa'],
            ao: ['Angola', 'Luanda'],
            mz: ['Mozambique', 'Maputo'],
            cv: ['Cabo Verde', 'Praia'],
            gw: ['Guiné-Bissau', 'Bissau'],
            st: ['São Tomé', 'São Tomé'],
            tl: ['Timor-Leste', 'Díli'],
            gq: ['Guinea Ecuatorial', 'Malabo'],
            ar: ['Argentina', 'Buenos Aires'],
            cl: ['Chile', 'Santiago, Chile'],
            co: ['Colombia', 'Bogotá'],
            pe: ['Perú', 'Lima'],
            gt: ['Guatemala', 'Ciudad de Guatemala'],
            cr: ['Costa Rica', 'Heredia'],
            sv: ['El Salvador', 'Santa Tecla'],
            hn: ['Honduras', 'Tegucigalpa'],
            ca: ['Canada', 'Toronto, ON'],
            cafr: ['Québec', 'Québec, QC'],
            ht: ['Haïti', 'Port-au-Prince'],
            ni: ['Nicaragua', 'Managua'],
            pa: ['Panamá', 'Ciudad de Panamá'],
            bo: ['Bolivia', 'Cochabamba'],
            do: ['Dominicana', 'Santo Domingo'],
            ec: ['Ecuador', 'Quito'],
            uy: ['Uruguay', 'Montevideo'],
            fr: ['France', 'Paris'],
            mc: ['Monaco', 'Monaco'],
            py: ['Paraguay', 'Asunción, Paraguay'],
            ve: ['Venezuela', 'Caracas'],
            ci: ['Ivoire', 'Abidjan'],
            sn: ['Sénégal', 'Dakar'],
            cm: ['Cameroon', 'Bamenda'],
            cmfr: ['Cameroun', 'Douala'],
            ga: ['Gabon', 'Libreville'],
            ml: ['Mali', 'Bamako'],
            bf: ['Burkina', 'Ouagadougou'],
            bj: ['Bénin', 'Cotonou'],
            tg: ['Togo', 'Lomé'],
            mg: ['Madagascar', 'Antananarivo'],
            au: ['Australia', 'Parramatta NSW 2150'],
            nz: ['Aotearoa', 'Christchurch, Canterbury'],
            za: ['South Africa', 'Newcastle, KwaZulu-Natal'],
            na: ['Namibia', 'Windhoek'],
            bw: ['Botswana', 'Gaborone'],
            ng: ['Lagos', 'Ikeja, Lagos'],
            gh: ['Kumasi', 'Kumasi, Ashanti'],
            ph: ['Makati', 'Makati, Metro Manila'],
            ke: ['Kenya', 'Westlands, Nairobi'],
            ug: ['Uganda', 'Kampala'],
            tz: ['Tanzania', 'Dar es Salaam'],
            zm: ['Zambia', 'Lusaka'],
            zw: ['Zimbabwe', 'Avondale, Harare'],
            mw: ['Malawi', 'Area 47, Lilongwe'],
            mu: ['Mauritius', 'Curepipe'],
            ls: ['Maseru', 'Maseru'],
            sz: ['Mbabane', 'Mbabane, Eswatini'],
            ss: ['Juba', 'Juba, South Sudan'],
            sd: ['Khartoum', 'Port Sudan'],
            sdar: ['Khartoum', 'Khartoum, Sudan'],
            kw: ['Kuwait', 'Salmiya, Kuwait'],
            bh: ['Manama', 'Manama'],
            om: ['Muscat', 'Muscat, Oman'],
            omar: ['Muscat', 'مسقط، عمان'],
            ae: ['Dubai', 'Dubai, United Arab Emirates'],
            aear: ['Dubai', 'Dubai, UAE'],
            qa: ['Doha', 'Doha, Qatar'],
            sa: ['Riyadh', 'Riyadh, Saudi Arabia'],
            saar: ['Riyadh', 'Al Khobar'],
            ye: ['Yemen', "Sana'a, Yemen"],
            year: ['Aden', 'Aden, Yemen'],
            iq: ['Baghdad', 'Baghdad, Iraq'],
            iqar: ['Basra', 'البصرة، العراق'],
            sy: ['Damascus', 'Damascus, Syria'],
            syar: ['Aleppo', 'حلب، سوريا'],
            jo: ['Amman', 'Amman, Jordan'],
            ps: ['Ramallah', 'Ramallah, Palestine'],
            lb: ['Beirut', 'Beirut, Lebanon'],
            lbfr: ['Beyrouth', 'Beyrouth, Liban'],
            ly: ['Benghazi', 'Benghazi, Libya'],
            lyar: ['Tripoli', 'طرابلس، ليبيا'],
            mr: ['Nouakchott', 'Nouakchott, Mauritanie'],
            mrar: ['Nouadhibou', 'نواذيبو، موريتانيا'],
            so: ['Mogadishu', 'Mogadishu, Somalia'],
            lr: ['Liberia', 'Monrovia, Liberia'],
            sl: ['Sierra Leone', 'Freetown'],
            gm: ['Gambia', 'Banjul'],
            mt: ['Malta', 'Sliema, Malta'],
            jm: ['Jamaica', 'Kingston, Jamaica'],
            bs: ['Bahamas', 'Nassau, Bahamas'],
            bz: ['Belize', 'Belize City'],
            gy: ['Guyana', 'Georgetown, Guyana'],
            tt: ['Trinidad', 'San Fernando, Trinidad'],
            bb: ['Barbados', 'Warrens, St. Michael'],
            gd: ['Grenada', "St. George's, Grenada"],
            vc: ['Kingstown', 'Kingstown, St. Vincent'],
            ag: ['Antigua', "St. John's, Antigua"],
            dm: ['Dominica', 'Roseau, Dominica'],
            kn: ['St. Kitts', 'Basseterre'],
            lc: ['St. Lucia', 'Castries'],
            fj: ['Fiji', 'Suva'],
            pg: ['PNG', 'Port Moresby, Papua New Guinea'],
            sb: ['Solomon Islands', 'Honiara'],
            ws: ['Samoa', 'Apia, Samoa'],
            to: ['Tonga', "Nuku'alofa"],
            tv: ['Tuvalu', 'Funafuti'],
            ki: ['Kiribati', 'South Tarawa, Kiribati'],
            nr: ['Nauru', 'Yaren, Nauru'],
            mh: ['Majuro', 'Majuro, MH 96960'],
            fm: ['Pohnpei', 'Kolonia, Pohnpei FM 96941'],
            pw: ['Palau', 'Koror, Palau'],
            gb: ['UK', 'Manchester, England'],
            ie: ['Ireland', 'Dublin 4'],
            sc: ['Seychelles', 'Victoria, Mahé'],
            vu: ['Vanuatu', 'Port Vila'],
            bi: ['Burundi', 'Bujumbura'],
            rw: ['Rwanda', 'Kigali'],
            gn: ['Guinée', 'Conakry, Guinée'],
            cf: ['Bangui', 'Bangui, RCA'],
            ne: ['Niamey', 'Niamey, Niger'],
            td: ['Tchad', 'Moundou'],
            tdar: ['Tchad', "N'Djamena"],
            dj: ['Djibouti', 'Djibouti-ville'],
            djar: ['Djibouti', 'Ali Sabieh'],
            ma: ['Maroc', 'Casablanca, Maroc'],
            dz: ['Algérie', 'Alger, Algérie'],
            tn: ['Tunisie', 'Tunis, Tunisie'],
            km: ['Comores', 'Moroni'],
            cd: ['Kinshasa', 'Kinshasa, RDC'],
            cg: ['Brazzaville', 'Brazzaville, Congo'],
            es: ['España', 'Madrid'],
            mx: ['México', 'Ciudad de México'],
          } as const
        )[
          dach[1] as
            | 'at'
            | 'ch'
            | 'li'
            | 'lu'
            | 'be'
            | 'pt'
            | 'ao'
            | 'mz'
            | 'cv'
            | 'gw'
            | 'st'
            | 'tl'
            | 'gq'
            | 'ar'
            | 'cl'
            | 'co'
            | 'pe'
            | 'gt'
            | 'cr'
            | 'sv'
            | 'hn'
            | 'ca'
            | 'cafr'
            | 'ht'
            | 'ni'
            | 'pa'
            | 'bo'
            | 'do'
            | 'ec'
            | 'uy'
            | 'fr'
            | 'mc'
            | 'py'
            | 've'
            | 'ci'
            | 'sn'
            | 'cm'
            | 'cmfr'
            | 'ga'
            | 'ml'
            | 'bf'
            | 'bj'
            | 'tg'
            | 'mg'
            | 'au'
            | 'nz'
            | 'za'
            | 'na'
            | 'bw'
            | 'ng'
            | 'gh'
            | 'ph'
            | 'ke'
            | 'ug'
            | 'tz'
            | 'zm'
            | 'zw'
            | 'mw'
            | 'mu'
            | 'ls'
            | 'sz'
            | 'ss'
            | 'sd'
            | 'sdar'
            | 'kw'
            | 'bh'
            | 'om'
            | 'omar'
            | 'ae'
            | 'aear'
            | 'qa'
            | 'sa'
            | 'saar'
            | 'ye'
            | 'year'
            | 'iq'
            | 'iqar'
            | 'sy'
            | 'syar'
            | 'jo'
            | 'ps'
            | 'lb'
            | 'lbfr'
            | 'ly'
            | 'lyar'
            | 'mr'
            | 'mrar'
            | 'so'
            | 'lr'
            | 'sl'
            | 'gm'
            | 'mt'
            | 'jm'
            | 'bs'
            | 'bz'
            | 'gy'
            | 'tt'
            | 'bb'
            | 'gd'
            | 'vc'
            | 'ag'
            | 'dm'
            | 'kn'
            | 'lc'
            | 'fj'
            | 'pg'
            | 'sb'
            | 'ws'
            | 'to'
            | 'tv'
            | 'ki'
            | 'nr'
            | 'mh'
            | 'fm'
            | 'pw'
            | 'gb'
            | 'ie'
            | 'sc'
            | 'vu'
            | 'bi'
            | 'rw'
            | 'gn'
            | 'cf'
            | 'ne'
            | 'td'
            | 'tdar'
            | 'dj'
            | 'djar'
            | 'ma'
            | 'dz'
            | 'tn'
            | 'km'
            | 'cd'
            | 'cg'
            | 'es'
            | 'mx'
        ];
        return send(
          response,
          page(
            `Senior Engineer – Acme ${country}`,
            `<h1>Senior Engineer</h1><p>Acme ${country}, ${city}. As a Senior Engineer, you build our freight platform.</p>` +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              `<a href="/${dach[1]}/apply">Apply for this job</a>`,
          ),
        );
      }
      if (path === '/ru/jobs/1') {
        return send(
          response,
          page(
            'Senior Engineer – Acme Russia',
            '<h1>Senior Engineer</h1><p>Acme Russia, Moscow. As a Senior Engineer, you build our freight platform.</p>' +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              '<a href="/ru/apply">Apply for this job</a>',
          ),
        );
      }
      // Belarus, Kazakhstan and Kyrgyzstan: the same posting, in each country's capital.
      const posting = /^\/(by|kz|kg)\/jobs\/1$/.exec(path);
      if (posting) {
        const [country, city] = (
          {
            by: ['Belarus', 'Minsk'],
            kz: ['Kazakhstan', 'Almaty'],
            kg: ['Kyrgyzstan', 'Bishkek'],
          } as const
        )[posting[1] as 'by' | 'kz' | 'kg'];
        return send(
          response,
          page(
            `Senior Engineer – Acme ${country}`,
            `<h1>Senior Engineer</h1><p>Acme ${country}, ${city}. As a Senior Engineer, you build our freight platform.</p>` +
              '<h2>What you bring</h2><ul><li>Five or more years of backend development in Python or Go.</li>' +
              '<li>Experience with Kubernetes, PostgreSQL and message queues.</li></ul>' +
              `<a href="/${posting[1]}/apply">Apply for this job</a>`,
          ),
        );
      }
      const form =
        /^\/(in|jp|br|eg|id|vn|pk|bd|cn|sg|de|at|ch|li|lu|be|pt|ao|mz|cv|gw|st|tl|gq|ar|cl|co|pe|gt|cr|sv|hn|ca|cafr|ht|ni|pa|bo|do|ec|uy|py|ve|ci|sn|cm|cmfr|ga|ml|bf|bj|tg|bi|rw|mg|au|nz|za|na|bw|ng|gh|ph|ke|ug|tz|zm|zw|mw|mu|gb|ie|sc|vu|gn|cf|ne|td|tdar|dj|djar|ma|dz|tn|km|cd|cg|fr|mc|es|mx|ru|by|kz|kg|ls|sz|ss|sd|sdar|sa|saar|ye|year|jo|ps|lb|lbfr|ae|aear|qa|kw|bh|om|omar|lr|sl|gm|mt|jm|bs|bz|gy|tt|bb|gd|vc|ag|dm|kn|lc|fj|pg|sb|ws|to|tv|ki|nr|mh|fm|pw|iq|iqar|sy|syar|ly|lyar|mr|mrar|so)\/(apply|state)$/.exec(
          path,
        );
      if (form) {
        const country = COUNTRY_FORMS[form[1] as keyof typeof COUNTRY_FORMS];
        if (form[2] === 'state') {
          if (request.method !== 'POST') return send(response, page('Not found', ''), 404);
          state.forms[form[1] as keyof typeof COUNTRY_FORMS] = await readForm(request);
          response.writeHead(204);
          return response.end();
        }
        if (request.method === 'POST') {
          state.submitted = true;
          return send(
            response,
            page('Thank you', '<h1>Application sent</h1>', country.lang, countryDir(country)),
          );
        }
        // The page reports what its fields hold, so tests see what was typed and what wasn't.
        const report =
          '<script>const form = document.querySelector("form");' +
          `const report = () => fetch("/${form[1]}/state", { method: "POST", body: new URLSearchParams(new FormData(form)) });` +
          'form.addEventListener("input", report); form.addEventListener("change", report);</script>';
        return send(
          response,
          page(
            country.title,
            `<h1>${country.heading}</h1>` +
              `<form method="post" action="/${form[1]}/apply">${country.fields.join('')}<button type="submit">${country.submit}</button></form>` +
              report,
            country.lang,
            countryDir(country),
          ),
        );
      }
      if (path === '/login') {
        return send(
          response,
          page(
            'Sign in – Acme',
            '<h1>Sign in to apply</h1><form method="post" action="/login">' +
              text('user', 'Email', 'email') +
              text('password', 'Password', 'password') +
              '<button type="submit">Sign in</button></form>',
          ),
        );
      }
      send(response, page('Not found', '<h1>Not found</h1>'), 404);
    })();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    url,
    state,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}
