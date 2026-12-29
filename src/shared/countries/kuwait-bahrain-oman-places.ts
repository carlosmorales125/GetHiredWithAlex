/**
 * The governorates (محافظة) of Kuwait, Bahrain and Oman: the English name, the Arabic one, then other spellings of
 * both. A list's option counts only when it is one of them whole (`regionOption` in `address.ts`): "Capital" is a
 * governorate of two of the countries, and Oman's "North Al Batinah" is never the southern one.
 */
export const KUWAITI_GOVERNORATES: readonly (readonly string[])[] = [
  [
    ...['Al Asimah', 'العاصمة', 'Al Asima', 'Asimah', 'Al Assima', 'Al Asema', 'Capital'],
    ...['The Capital', 'Kuwait Capital', 'Capital (Al Asimah)', 'عاصمة'],
  ],
  ['Hawalli', 'حولي', 'Hawally', 'Hawali'],
  ['Farwaniya', 'الفروانية', 'Al Farwaniya', 'Al Farwaniyah', 'Farwaniyah', 'Farwania'],
  [
    ...['Mubarak Al-Kabeer', 'مبارك الكبير', 'Mubarak Al Kabir', 'Mubarak Al-Kabir'],
    ...['Mubarak Al Kabeer', 'Mubarak Alkabeer', 'Mubarak El Kabeer'],
  ],
  ['Ahmadi', 'الأحمدي', 'Al Ahmadi', 'Al-Ahmadi', 'أحمدي'],
  ['Jahra', 'الجهراء', 'Al Jahra', 'Al-Jahra', 'Jahraa', 'Al Jahraa'],
];

/** Four since 2014, when the Central Governorate was shared out: a list with it is an old one. */
export const BAHRAINI_GOVERNORATES: readonly (readonly string[])[] = [
  ['Capital', 'العاصمة', 'Capital (Al Asimah)', 'Al Asimah', "Al 'Asimah", 'Manama Capital'],
  ['Muharraq', 'المحرق', 'Al Muharraq', 'Al-Muharraq', 'محرق'],
  ['Northern', 'الشمالية', 'Ash Shamaliyah', 'Al Shamaliya', 'North'],
  ['Southern', 'الجنوبية', 'Al Janubiyah', 'Al Janubiya', 'South'],
];

const NORTH = (name: string) => [`${name} North`, `North ${name}`, `Northern ${name}`];
const SOUTH = (name: string) => [`${name} South`, `South ${name}`, `Southern ${name}`];
const BATINAH = ['Al Batinah', 'Batinah', 'Al Batina', 'Batina'];
const SHARQIYAH = [
  ...['Ash Sharqiyah', 'Al Sharqiyah', 'Sharqiyah', 'Ash Sharqiyyah', 'Al Sharqia', 'Al Sharqiya'],
  ...['Sharqiya', 'Sharqia'],
];
/** Eleven since 2011, when Al Batinah and Ash Sharqiyah were each cut in two: neither name alone is one. */
export const OMANI_GOVERNORATES: readonly (readonly string[])[] = [
  ['Muscat', 'مسقط', 'Masqat', 'Maskat'],
  ['Dhofar', 'ظفار', 'Zufar', 'Dhufar'],
  ['Musandam', 'مسندم'],
  ['Al Buraimi', 'البريمي', 'Buraimi', 'Al Buraymi', 'Buraymi'],
  [
    ...['Ad Dakhiliyah', 'الداخلية', 'Al Dakhiliyah', 'Ad Dakhliyah', 'Al Dakhiliya'],
    ...['Al Dakhliya', 'Dakhiliyah', 'Dakhiliya', 'Interior'],
  ],
  ['Al Batinah North', 'شمال الباطنة', ...BATINAH.flatMap(NORTH), 'الباطنة شمال'],
  ['Al Batinah South', 'جنوب الباطنة', ...BATINAH.flatMap(SOUTH), 'الباطنة جنوب'],
  ['Ash Sharqiyah North', 'شمال الشرقية', ...SHARQIYAH.flatMap(NORTH), 'الشرقية شمال'],
  ['Ash Sharqiyah South', 'جنوب الشرقية', ...SHARQIYAH.flatMap(SOUTH), 'الشرقية جنوب'],
  [
    ...['Ad Dhahirah', 'الظاهرة', 'Al Dhahirah', 'Adh Dhahirah', 'Al Dhahira', 'Dhahirah'],
    ...['Al Dahirah', 'Az Zahirah', 'Al Zahirah'],
  ],
  ['Al Wusta', 'الوسطى', 'Al-Wusta', 'Wusta'],
].map((names) => [...new Set(names)]);
