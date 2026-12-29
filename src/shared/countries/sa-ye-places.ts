/**
 * The regions of Saudi Arabia and the governorates of Yemen (ISO 3166-2 and Wikipedia, read 2026-12-28): the
 * usual English name, the Arabic one, then other spellings of both. A list's option counts only when it is one of
 * them whole (`regionOption` in `address.ts`), so "Riyadh" is never "Riyadh Al Khabra".
 */
type Names = readonly (readonly string[])[];

/**
 * Each name with the word for the part itself before it ("منطقة الرياض", "محافظة عدن") and with a curly apostrophe
 * ("Ma’rib"), as lists write them.
 */
const after = (list: Names, ...parts: readonly string[]): Names =>
  list.map((names) => [
    ...new Set([
      ...names,
      ...names.flatMap((name) => [name.replace(/'/g, '’'), name.replace(/'/g, '‘')]),
      ...names
        .filter((name) => /\p{Script=Arabic}/u.test(name))
        .flatMap((name) =>
          parts.filter((part) => !name.startsWith(part)).map((part) => `${part} ${name}`),
        ),
    ]),
  ]);

export const SAUDI_REGIONS: Names = after(
  [
    ['Riyadh', 'الرياض', 'Ar Riyadh', 'Ar-Riyadh', 'Al Riyadh', 'Riyad', 'Riyadh Region'],
    [
      ...['Makkah', 'مكة المكرمة', 'Mecca', 'Makkah Al Mukarramah', 'Makkah Al-Mukarramah', 'مكة'],
      ...['Makkah Al Mokarramah', 'Makkah Al-Mukarama', 'Holy Makkah', 'Makka'],
    ],
    [
      ...[
        'Madinah',
        'المدينة المنورة',
        'Medina',
        'Al Madinah',
        'Al-Madinah',
        'Al Madinah Al Munawwarah',
      ],
      ...['Al-Madinah Al-Munawarah', 'Al Madinah Al Munawarah', 'Al-Madinah Al-Munawwarah'],
      ...['Madinah Al Munawwarah', 'Al Medina', 'Al Madina', 'Madina'],
    ],
    [
      ...['Eastern Province', 'المنطقة الشرقية', 'Eastern', 'Eastern Region', 'الشرقية'],
      ...['Ash Sharqiyah', 'Ash-Sharqiyah', 'Al Sharqiyah', 'Al-Sharqiyah', 'Sharqiyah'],
      ...['Al Sharqia', 'Eastern Provence'],
    ],
    ['Al Qassim', 'القصيم', 'Al-Qassim', 'Qassim', 'Al Qasim', 'Al-Qasim', 'Qasim', 'Al Gassim'],
    ['Asir', 'عسير', 'Aseer', "'Asir", 'Asir (Aseer)'],
    ['Tabuk', 'تبوك', 'Tabouk'],
    ['Hail', 'حائل', "Ha'il", 'Hayil', "Ha'il Region"],
    [
      ...['Northern Borders', 'الحدود الشمالية', 'منطقة الحدود الشمالية', 'Northern Border'],
      ...['Northern Borders Region', 'Al Hudud ash Shamaliyah', 'Al-Hudud ash-Shamaliyah'],
      ...['Al Hudud Al Shamaliyah', 'Northern Frontier'],
    ],
    ['Jazan', 'جازان', 'Jizan', 'Gizan', 'Jasan', 'جيزان'],
    ['Najran', 'نجران', 'Nejran'],
    ['Al Bahah', 'الباحة', 'Al-Bahah', 'Al Baha', 'Al-Baha', 'Bahah', 'Baha', 'Albaha'],
    [
      ...['Al Jawf', 'الجوف', 'Al-Jawf', 'Al Jouf', 'Al-Jouf', 'Jouf', 'Jawf', 'Al Jof', 'Al-Jof'],
      'Aljouf',
    ],
  ],
  'منطقة',
  'إمارة منطقة',
  'إمارة',
);

/** Yemen's twenty-one governorates and the capital's own area. "Sana'a" alone may be the city or the one around it. */
export const YEMENI_GOVERNORATES: Names = after(
  [
    [
      ...['Amanat Al Asimah', 'أمانة العاصمة', 'Amanat al-Asimah', "Sana'a City"],
      ...['Sanaa City', 'Amanat Al Asima', 'Amanat Al-Asemah', 'Amanah', 'Capital Secretariat'],
      ...['Capital Municipality', "Amanat Al Asimah (Sana'a City)", 'أمانة العاصمة صنعاء'],
      ...["Sana'a (City)", 'صنعاء (الأمانة)', 'الأمانة'],
    ],
    ["Sana'a", 'صنعاء', 'Sanaa', 'Sana', "Sana'a Governorate"],
    ['Aden', 'عدن', 'Adan', "'Adan"],
    ['Taiz', 'تعز', "Ta'izz", 'Taizz', "Ta'iz", 'Ta’iz'],
    [
      ...['Al Hudaydah', 'الحديدة', 'Al-Hudaydah', 'Hodeidah', 'Al Hodeidah', 'Al-Hodeidah'],
      ...['Hudaydah', 'Hodeida', 'Al Hudaidah', 'Al Hodeida', 'Hudaidah'],
    ],
    ['Ibb', 'إب'],
    [
      ...['Hadramaut', 'حضرموت', 'Hadhramaut', 'Hadramawt', 'Hadhramout', 'Hadramout'],
      'Hadhramawt',
    ],
    ['Dhamar', 'ذمار', 'Thamar', 'Damar'],
    ['Hajjah', 'حجة', 'Hajja'],
    ['Amran', 'عمران', "'Amran"],
    ['Saada', 'صعدة', "Sa'dah", 'Sadah', "Sa'ada", 'Saadah', "Sa'da", 'Sada'],
    ['Al Mahwit', 'المحويت', 'Al-Mahwit', 'Al Mahweet', 'Mahwit', 'Al-Mahweet'],
    ['Raymah', 'ريمة', 'Rayma', 'Raima', 'Reimah', 'Raimah'],
    [
      'Al Bayda',
      'البيضاء',
      'Al-Bayda',
      'Al Baydha',
      "Al Bayda'",
      'Al-Baydha',
      'Al Beidha',
      'Al Baida',
    ],
    ["Ma'rib", 'مأرب', 'Marib', 'Mareb'],
    ['Al Jawf', 'الجوف', 'Al-Jawf', 'Al Jouf', 'Al-Jouf', 'Jawf'],
    ['Shabwah', 'شبوة', 'Shabwa'],
    ['Abyan', 'أبين'],
    ['Lahij', 'لحج', 'Lahj', 'Lahej'],
    [
      ...["Ad Dali'", 'الضالع', "Ad-Dali'", 'Ad Dali', 'Ad-Dali', 'Al Dhale', "Al Dhale'", 'Dhale'],
      ...["Al-Dhale'e", "Al Dhale'e", "Dhale'e", 'Ad Dhale', "Ad Dhale'", 'Al-Dhale', 'Al Dhalea'],
    ],
    ['Al Mahrah', 'المهرة', 'Al-Mahrah', 'Al Mahra', 'Al-Mahra', 'Mahra', 'Mahrah'],
    [
      'Socotra',
      'سقطرى',
      'Soqotra',
      'Suqutra',
      'Socotra Archipelago',
      'أرخبيل سقطرى',
      'جزيرة سقطرى',
    ],
  ],
  'محافظة',
);
