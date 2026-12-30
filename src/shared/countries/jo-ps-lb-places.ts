/**
 * The governorates of Jordan, Palestine and Lebanon (Wikipedia, read 2026-12-29; the Arabic names of Jordan's and
 * Palestine's are written from general knowledge): the usual English name, the Arabic one, then other spellings. For
 * Lebanon the third is the French one, not checked against a source. A list's option counts only when it is one of
 * them whole (`regionOption` in `address.ts`), so "North" is never "North Gaza".
 */
type Names = readonly (readonly string[])[];

/** Each name with the word for the part itself before it ("محافظة إربد") and with a curly apostrophe ("Ma’an"). */
const governorates = (list: Names): Names =>
  list.map((names) => [
    ...new Set([
      ...names,
      ...names.flatMap((name) => [name.replace(/'/g, '’'), name.replace(/'/g, '‘')]),
      ...names.filter((name) => /\p{Script=Arabic}/u.test(name)).map((name) => `محافظة ${name}`),
    ]),
  ]);

export const JORDANIAN_GOVERNORATES: Names = governorates([
  ['Ajloun', 'عجلون', 'Ajlun', 'Ajlune'],
  [
    'Amman',
    'عمان',
    'عمّان',
    'العاصمة',
    'Capital',
    'The Capital',
    'Al Asimah',
    'Al-Asimah',
    'Al Asima',
  ],
  ['Aqaba', 'العقبة', 'Al Aqaba', 'Al-Aqaba', "Al 'Aqabah", 'Al Aqabah', 'عقبة'],
  ['Balqa', 'البلقاء', 'Al Balqa', 'Al-Balqa', "Balqa'", "Al Balqa'", 'Balqaa', 'البلقا'],
  ['Irbid', 'إربد', 'Irbed', 'أربد'],
  ['Jerash', 'جرش', 'Jarash', 'Gerash'],
  ['Karak', 'الكرك', 'Al Karak', 'Al-Karak', 'Kerak'],
  ["Ma'an", 'معان', 'Maan', "Ma'n"],
  ['Madaba', 'مادبا', 'مأدبا', "Ma'daba"],
  ['Mafraq', 'المفرق', 'Al Mafraq', 'Al-Mafraq'],
  [
    'Tafilah',
    'الطفيلة',
    'Al Tafilah',
    'Tafileh',
    'At Tafilah',
    'Al-Tafilah',
    'Tafila',
    'Al Tafileh',
  ],
  ['Zarqa', 'الزرقاء', 'Az Zarqa', 'Al Zarqa', 'Al-Zarqa', "Zarqa'", 'Zarqaa', 'الزرقا'],
]);

export const PALESTINIAN_GOVERNORATES: Names = governorates([
  ['Bethlehem', 'بيت لحم', 'Beit Lahm', 'Bethlahem'],
  [
    ...[
      'Deir al-Balah',
      'دير البلح',
      'Deir Al Balah',
      'Deir el-Balah',
      'Deir El Balah',
      'Middle Area',
    ],
    ...['Deir al-Balah (Middle Area)', 'Middle Gaza', 'الوسطى', 'المحافظة الوسطى'],
  ],
  ['Gaza', 'غزة', 'Gaza City', 'مدينة غزة'],
  ['Hebron', 'الخليل', 'Al Khalil', 'Al-Khalil'],
  ['Jenin', 'جنين', 'Jineen', 'Janin'],
  [
    ...[
      'Jericho',
      'أريحا',
      'Jericho and Al Aghwar',
      'Jericho and Al-Aghwar',
      'Jericho & Al Aghwar',
    ],
    ...['Jericho and the Jordan Valley', 'أريحا والأغوار', 'اريحا والاغوار', 'Areeha', 'Ariha'],
  ],
  ['Jerusalem', 'القدس', 'Quds', 'Al Quds', 'Al-Quds', 'Jerusalem (Al-Quds)', 'القدس الشريف'],
  ['Khan Yunis', 'خان يونس', 'Khan Younis', 'Khan Yunus', 'Khanyounis', 'Khan Younes', 'خانيونس'],
  ['Nablus', 'نابلس', 'Nablous'],
  ['North Gaza', 'شمال غزة', 'Gaza North', 'North of Gaza', 'Northern Gaza', 'Jabalia', 'جباليا'],
  ['Qalqilya', 'قلقيلية', 'Qalqiliya', 'Qalqilia', 'Qalqilyah', 'Qalqiliyah', 'قلقيليا'],
  ['Rafah', 'رفح'],
  [
    ...[
      'Ramallah and al-Bireh',
      'رام الله والبيرة',
      'Ramallah',
      'Ramallah and Al Bireh',
      'رام الله',
    ],
    ...['Ramallah & Al-Bireh', 'Ramallah & Al Bireh', 'Ramallah and Albireh', 'Ramallah & Albireh'],
    ...['Ramallah / Al-Bireh', 'Ramallah/Al-Bireh', 'Ramallah Al-Bireh', 'رام الله و البيرة'],
  ],
  ['Salfit', 'سلفيت', 'Salfeet'],
  ['Tubas', 'طوباس', 'طوباس والأغوار الشمالية', 'Tubas and Northern Valleys', 'Toubas'],
  ['Tulkarm', 'طولكرم', 'Tulkarem', 'Tulkaram', 'Tul Karm'],
]);

export const LEBANESE_GOVERNORATES: Names = governorates([
  ['Akkar', 'عكار', 'Akkar', 'Aakkar', "'Akkar"],
  [
    ...['Baalbek-Hermel', 'بعلبك الهرمل', 'Baalbek-Hermel', 'بعلبك - الهرمل', 'بعلبك-الهرمل'],
    ...[
      'Baalbeck-Hermel',
      'Baalbeck Hermel',
      'Baalbek Hermel',
      'Baalbek / Hermel',
      'بعلبك والهرمل',
    ],
    ...['Baalbek El Hermel', 'Baalbek - Hermel', 'Baalbak-Hermel'],
  ],
  ['Beirut', 'بيروت', 'Beyrouth', 'Bayrut', 'Beyrut'],
  ['Beqaa', 'البقاع', 'Békaa', 'Bekaa', 'Bekaa Valley', 'Beqaa Valley', 'Beqa', "Biqa'", 'Bequaa'],
  [
    ...['Keserwan-Jbeil', 'كسروان جبيل', 'Kesrouan-Jbeil', 'كسروان - جبيل', 'كسروان-جبيل'],
    ...['Keserwan Jbeil', 'Kesrwan-Jbeil', 'Keserwan-Byblos', 'Kesserwan-Jbeil', 'Kesrouan Jbeil'],
    ...['Keserwan - Jbeil', 'كسروان وجبيل', 'Kesrouan-Byblos'],
  ],
  ['Mount Lebanon', 'جبل لبنان', 'Mont-Liban', 'Mont Liban', 'Mt. Lebanon', 'Mt Lebanon'],
  [
    ...['Nabatieh', 'النبطية', 'Nabatiyé', 'Nabatiyeh', 'Nabatiye', 'Nabatiyah', 'Al Nabatieh'],
    ...['En Nabatieh', 'Nabatié'],
  ],
  [
    ...['North Lebanon', 'لبنان الشمالي', 'Liban-Nord', 'North', 'الشمال', 'Nord', 'Liban Nord'],
    ...['Northern Lebanon', 'North Governorate', 'شمال لبنان', 'The North'],
  ],
  [
    ...['South Lebanon', 'لبنان الجنوبي', 'Liban-Sud', 'South', 'الجنوب', 'Sud', 'Liban Sud'],
    ...['Southern Lebanon', 'South Governorate', 'جنوب لبنان', 'The South'],
  ],
]);

/** Lebanon's governorates on a form in French, where the name isn't the English one. */
const IN_FRENCH: Readonly<Record<string, string>> = {
  Beirut: 'Beyrouth',
  Beqaa: 'Békaa',
  'Keserwan-Jbeil': 'Kesrouan-Jbeil',
  'Mount Lebanon': 'Mont-Liban',
  Nabatieh: 'Nabatiyé',
  'North Lebanon': 'Liban-Nord',
  'South Lebanon': 'Liban-Sud',
};
export const lebaneseGovernorateInFrench = (name: string): string => IN_FRENCH[name] ?? name;
