/**
 * The districts of Lesotho, the regions of Eswatini and the states of South Sudan and Sudan, each by its
 * usual name first (ISO 3166-2 as Wikipedia lists it, read 2026-12-27) and by other spellings after it. A list's option
 * counts only when it is one of them whole (`regionOption` in `address.ts`).
 */
export const LESOTHO_DISTRICTS: readonly (readonly string[])[] = [
  ['Berea'],
  ['Butha-Buthe', 'Botha-Bothe'],
  ['Leribe'],
  ['Mafeteng'],
  ['Maseru'],
  ["Mohale's Hoek", 'Mohale’s Hoek', 'Mohales Hoek'],
  ['Mokhotlong'],
  ["Qacha's Nek", 'Qacha’s Nek', 'Qachas Nek', "Qacha's-Nek"],
  ['Quthing'],
  ['Thaba-Tseka'],
];

export const ESWATINI_REGIONS: readonly (readonly string[])[] = [
  ['Hhohho'],
  ['Lubombo'],
  ['Manzini'],
  ['Shiselweni'],
];

/** The ten states and three administrative areas; Abyei's status is disputed with Sudan. */
export const SOUTH_SUDANESE_STATES: readonly (readonly string[])[] = [
  ['Central Equatoria'],
  ['Eastern Equatoria'],
  ['Jonglei'],
  ['Lakes'],
  ['Northern Bahr el Ghazal', 'Northern Bahr el-Ghazal', 'NBeG'],
  ['Unity'],
  ['Upper Nile'],
  ['Warrap'],
  ['Western Bahr el Ghazal', 'Western Bahr el-Ghazal', 'WBeG'],
  ['Western Equatoria'],
  ['Pibor Administrative Area', 'Greater Pibor Administrative Area', 'Pibor'],
  ['Ruweng Administrative Area', 'Ruweng'],
  ['Abyei Administrative Area', 'Abyei Special Administrative Area', 'Abyei'],
];

/** Sudan's eighteen states: the English name, the Arabic one, then other spellings of both. */
export const SUDANESE_STATES: readonly (readonly string[])[] = [
  ['Khartoum', 'الخرطوم'],
  ['Gezira', 'الجزيرة', 'Al Jazirah', 'Al Gezira', 'El Gezira', 'Jazirah'],
  ['White Nile', 'النيل الأبيض'],
  ['Blue Nile', 'النيل الأزرق'],
  ['River Nile', 'نهر النيل', 'Nile'],
  ['Northern', 'الشمالية', 'الولاية الشمالية'],
  ['Red Sea', 'البحر الأحمر'],
  ['Kassala', 'كسلا'],
  ['Gedaref', 'القضارف', 'Al Qadarif', 'El Gadarif', 'Gadarif', 'Gadaref', 'Al Gadarif'],
  ['Sennar', 'سنار', 'Sinnar'],
  ['North Kordofan', 'شمال كردفان'],
  ['South Kordofan', 'جنوب كردفان'],
  ['West Kordofan', 'غرب كردفان'],
  ['North Darfur', 'شمال دارفور'],
  ['South Darfur', 'جنوب دارفور'],
  ['East Darfur', 'شرق دارفور'],
  ['West Darfur', 'غرب دارفور'],
  ['Central Darfur', 'وسط دارفور'],
];
