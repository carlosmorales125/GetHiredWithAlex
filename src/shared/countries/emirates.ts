/**
 * The seven emirates: the English name, the Arabic one, then other spellings of both (the bundled data's, the UPU's
 * and those of the forms read).
 */
export const EMIRATES: readonly (readonly string[])[] = [
  ['Abu Dhabi', 'أبو ظبي', 'أبوظبي', 'Abu Zaby', 'Abu Zabi'],
  ['Dubai', 'دبي', 'دبيّ', 'Dubayy'],
  ['Sharjah', 'الشارقة', 'الشارقةّ', 'Al Sharjah', 'Ash Shariqah', 'Al Shariqah'],
  ['Ajman', 'عجمان'],
  ['Umm Al Quwain', 'أم القيوين', 'ام القيوين', 'أم القوين', 'Umm Al Qaiwain', 'Umm Al Qaywayn'],
  ['Ras Al Khaimah', 'رأس الخيمة', 'Ras Al Khaima', "Ra's Al Khaymah", 'Ras Al-Khaymah'],
  ['Fujairah', 'الفجيرة', 'Al Fujairah', 'Al Fujayrah'],
];

/** The letters lists use for them, which name a place only in a list of emirates. */
export const EMIRATES_IN_LISTS: readonly (readonly string[])[] = EMIRATES.map((names) => {
  const letters: Readonly<Record<string, string[]>> = {
    'Abu Dhabi': ['AUH', 'AD'],
    Dubai: ['DXB'],
    Sharjah: ['SHJ'],
    Ajman: ['AJM'],
    'Umm Al Quwain': ['UAQ'],
    'Ras Al Khaimah': ['RAK'],
    Fujairah: ['FUJ'],
  };
  return [...names, ...letters[names[0]!]!];
});
