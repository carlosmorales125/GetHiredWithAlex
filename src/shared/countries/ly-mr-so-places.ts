/**
 * The districts of Libya (شعبيات), the wilayas of Mauritania and the regions of Somalia: ISO 3166-2 and Wikipedia, read
 * 2026-12-29. The usual name first, then the Arabic one, then other spellings, some written from general knowledge. A
 * list's option counts only when it is one of them whole (`regionOption` in `address.ts`), so "Bay" is never "Bari"; the
 * word for the part itself ("Wilaya du", "Gobolka", "شعبية") is taken away first (`PART_WORDS`).
 */
type Names = readonly (readonly string[])[];

/**
 * The twenty-two districts of 2007, still the main division. The municipalities (بلدية), more than a hundred, are other
 * places, though several share a name: a field for one is asked (`fill/ly-mr-so.ts`).
 */
export const LIBYAN_DISTRICTS: Names = [
  ['Al Wahat', 'الواحات', 'Al-Wahat', 'Al Wahat (Oases)', 'Oases'],
  ['Benghazi', 'بنغازي', 'Banghazi', 'Bengasi', 'بنغازى'],
  ['Butnan', 'البطنان', 'Al Butnan', 'Al-Butnan', 'بطنان'],
  ['Derna', 'درنة', 'Darnah', 'Darna', 'درنه'],
  ['Ghat', 'غات'],
  ['Jabal al Akhdar', 'الجبل الأخضر', 'Al Jabal al Akhdar', 'Jebel Akhdar', 'Green Mountain'],
  ['Jabal al Gharbi', 'الجبل الغربي', 'Al Jabal al Gharbi', 'Western Mountain', 'Jebel Gharbi'],
  ['Jafara', 'الجفارة', 'Al Jafarah', 'Al Jfara', 'Jfara', 'Jifarah', 'Al Jifarah', 'جفارة'],
  ['Jufra', 'الجفرة', 'Al Jufrah', 'Al Jufra', 'Jofra', 'جفرة'],
  ['Kufra', 'الكفرة', 'Al Kufrah', 'Al Kufra', 'Kufrah', 'كفرة'],
  ['Marj', 'المرج', 'Al Marj', 'Al-Marj'],
  ['Misrata', 'مصراتة', 'Misurata', 'Misratah', 'Misratha', 'مصراته'],
  ['Murqub', 'المرقب', 'Al Marqab', 'Al Murqub', 'Al Margab', 'Margib', 'Marqab'],
  ['Murzuq', 'مرزق', 'Murzuk', 'Murzug'],
  ['Nalut', 'نالوت', 'Nalout'],
  ['Nuqat al Khams', 'النقاط الخمس', 'An Nuqat al Khams', 'Nuqat al-Khams', 'Al Niqat al Khams'],
  ['Sabha', 'سبها', 'Sebha'],
  ['Sirte', 'سرت', 'Surt', 'Sirt'],
  ['Tripoli', 'طرابلس', 'Tarabulus', 'Tarablus', 'Tripoli (Tarabulus)'],
  ['Wadi al Hayat', 'وادي الحياة', 'Wadi al Hayaa', "Wadi al Haya'a", 'Wadi Al Hayat'],
  ['Wadi al Shati', 'وادي الشاطئ', 'Wadi ash Shati', 'Wadi Ash Shati', 'وادي الشاطي'],
  ['Zawiya', 'الزاوية', 'Az Zawiyah', 'Al Zawiya', 'Zawia', 'Az-Zawiya', 'Al Zawia', 'زاوية'],
];

/** The fifteen wilayas: twelve and the three of Nouakchott, since 2014. */
export const MAURITANIAN_WILAYAS: Names = [
  ['Adrar', 'أدرار', 'آدرار'],
  ['Assaba', 'العصابة', "L'Assaba", 'لعصابة', 'لعصابه'],
  ['Brakna', 'البراكنة', 'Le Brakna', 'لبراكنة', 'لبراكنه'],
  [
    ...['Dakhlet Nouadhibou', 'داخلة نواذيبو', 'Dakhlet-Nouadhibou', 'داخلت نواذيبو'],
    ...['داخلت انواذيبو', 'داخلة انواذيبو', 'Dakhla Nouadhibou', 'Dakhlet Nouâdhibou'],
  ],
  ['Gorgol', 'كوركول', 'Le Gorgol', 'غورغول', 'گورگول', 'كوركل'],
  ['Guidimaka', 'غيديماغا', 'Guidimakha', 'Le Guidimakha', 'كيديماغا', 'كيدي ماغا', 'گيديماغا'],
  [
    ...['Hodh Ech Chargui', 'الحوض الشرقي', 'Hodh ech-Chargui', 'Hodh Charghi', 'Hodh El Chargui'],
    ...['Hodh Chargui', 'Hodh Ech-Chargui', 'Hodh Oriental'],
  ],
  [
    ...['Hodh El Gharbi', 'الحوض الغربي', 'Hodh el-Gharbi', 'Hodh Gharbi', 'Hodh El-Gharbi'],
    'Hodh Occidental',
  ],
  ['Inchiri', 'إينشيري', 'Inchiri (Akjoujt)', 'انشيري', 'إنشيري', 'اينشيري'],
  [
    ...['Nouakchott Nord', 'نواكشوط الشمالية', 'Nouakchott-Nord', 'انواكشوط الشمالية'],
    ...['Nouakchott North', 'North Nouakchott'],
  ],
  [
    ...['Nouakchott Ouest', 'نواكشوط الغربية', 'Nouakchott-Ouest', 'انواكشوط الغربية'],
    ...['Nouakchott West', 'West Nouakchott'],
  ],
  [
    ...['Nouakchott Sud', 'نواكشوط الجنوبية', 'Nouakchott-Sud', 'انواكشوط الجنوبية'],
    ...['Nouakchott South', 'South Nouakchott'],
  ],
  ['Tagant', 'تكانت', 'Le Tagant', 'تكانة', 'تگانت'],
  ['Tiris Zemmour', 'تيرس زمور', 'Tiris-Zemmour', 'Tiris Zemour', 'تيرس الزمور'],
  ['Trarza', 'الترارزة', 'Le Trarza', 'اترارزة', 'اترارزه', 'ترارزة'],
];

/**
 * The eighteen regions of ISO 3166-2:SO, by their Somali names, which forms use, then the Arabic and English ones. Which
 * states or administrations they belong to is no question Alex answers: a federal member state is asked.
 */
export const SOMALI_REGIONS: Names = [
  ['Awdal', 'أودال', 'Awdaal'],
  ['Bakool', 'باكول', 'Bakol'],
  ['Banaadir', 'بنادر', 'Banadir', 'Benadir', 'Benaadir'],
  ['Bari', 'بري', 'باري'],
  ['Bay', 'باي'],
  ['Galguduud', 'جلجدود', 'Galgadud', 'Galgaduud', 'Galgudud', 'غلغدود'],
  ['Gedo', 'جدو', 'غدو'],
  ['Hiiraan', 'هيران', 'Hiran', 'Hiraan'],
  ['Jubbada Dhexe', 'جوبا الوسطى', 'Middle Juba', 'Middle Jubba', 'Jubada Dhexe'],
  ['Jubbada Hoose', 'جوبا السفلى', 'Lower Juba', 'Lower Jubba', 'Jubada Hoose'],
  ['Mudug', 'مدق', 'مدغ'],
  ['Nugaal', 'نوغال', 'Nugal', 'نوجال'],
  ['Sanaag', 'سناج', 'Sanag', 'سناغ'],
  ['Shabeellaha Dhexe', 'شبيلي الوسطى', 'Middle Shabelle', 'Middle Shebelle', 'Middle Shabeelle'],
  ['Shabeellaha Hoose', 'شبيلي السفلى', 'Lower Shabelle', 'Lower Shebelle', 'Lower Shabeelle'],
  ['Sool', 'سول'],
  ['Togdheer', 'توجدير', 'Togdher', 'توغدير'],
  ['Woqooyi Galbeed', 'ووقويي جالبيد', 'Northwest', 'North West'],
];
