/**
 * The governorates of Iraq and Syria (Wikipedia, read 2026-12-29): the usual English name, the Arabic one, then other
 * spellings of both. A list's option counts only when it is one of them whole (`regionOption` in `address.ts`), so
 * "Damascus" is never "Damascus Countryside".
 */
type Names = readonly (readonly string[])[];

/** Each name with "محافظة" before the Arabic ones, and with a curly apostrophe ("Dara’a"), as lists write them. */
const listed = (list: Names): Names =>
  list.map((names) => [
    ...new Set(
      names.flatMap((name) => [
        name,
        name.replace(/'/g, '’'),
        name.replace(/'/g, '‘'),
        ...(/\p{Script=Arabic}/u.test(name) ? [`محافظة ${name}`] : []),
      ]),
    ),
  ]);

/** Iraq's nineteen, with Halabja, a governorate since April 2025. */
export const IRAQI_GOVERNORATES: Names = listed([
  ['Baghdad', 'بغداد', 'Bagdad'],
  ['Basra', 'البصرة', 'Basrah', 'Al Basrah', 'Al-Basrah', 'Al Basra', 'Al-Basra', 'Albasrah'],
  ['Nineveh', 'نينوى', 'Ninewa', 'Ninawa', 'Ninevah', 'نينوي'],
  ['Erbil', 'أربيل', 'Arbil', 'Irbil', 'Hewler', 'Hewlêr', 'Hawler', 'هەولێر'],
  [
    ...['Sulaymaniyah', 'السليمانية', 'Sulaimaniyah', 'Sulaymaniyyah', 'Sulaimani', 'Slemani'],
    ...['Sulaimaniya', 'Sulaymaniya', 'Sulaymani', 'As Sulaymaniyah', 'As-Sulaymaniyah'],
    ...['Al-Sulaymaniyah', 'Al Sulaymaniyah', 'Suleimaniyah', 'Suleimaniya', 'سليمانية', 'سلێمانی'],
  ],
  ['Duhok', 'دهوك', 'Dohuk', 'Dahuk', 'Dihok', 'دهۆک'],
  ['Halabja', 'حلبجة', 'Halabjah', 'هەڵەبجە'],
  ['Kirkuk', 'كركوك', 'Kerkuk', 'Karkuk', 'At-Tamim', 'التأميم'],
  ['Diyala', 'ديالى', 'ديالي', 'Dyala', 'Diala'],
  ['Al Anbar', 'الأنبار', 'Al-Anbar', 'Anbar', 'انبار', 'أنبار'],
  [
    ...['Saladin', 'صلاح الدين', 'Salah al-Din', 'Salah Al Din', 'Salah ad-Din', 'Salah ad Din'],
    ...['Salahaddin', 'Salahuddin', 'Salahadin', 'Salah al-Deen', 'Salah Al Deen', 'Salaheddin'],
  ],
  ['Karbala', 'كربلاء', 'كربلا', 'Kerbala', 'Kerbela', 'كربلاء المقدسة', 'Holy Karbala'],
  [
    ...['Najaf', 'النجف', 'Al Najaf', 'Al-Najaf', 'An Najaf', 'An-Najaf', 'النجف الأشرف'],
    ...['Al-Najaf Al-Ashraf', 'Najaf Al Ashraf'],
  ],
  ['Babylon', 'بابل', 'Babil', 'Babel'],
  ['Wasit', 'واسط', 'Waset', 'Wassit'],
  [
    ...['Al-Qadisiyah', 'القادسية', 'Al Qadisiyah', 'Al-Qadisiyyah', 'Al-Qādisiyyah', 'Qadisiyah'],
    ...['Al Qadisiyyah', 'Al-Qadissiya', 'Al Qadissiya', 'Qadissiya', 'Qadisiyyah', 'Diwaniyah'],
    ...['Al Diwaniyah', 'Al-Diwaniyah', 'Diwaniya', 'Al-Diwaniya', 'الديوانية'],
  ],
  [
    ...['Dhi Qar', 'ذي قار', 'Thi Qar', 'Thi-Qar', 'Dhi-Qar', 'Dhiqar', 'Thiqar', 'Theqar'],
    'ذيقار',
  ],
  ['Maysan', 'ميسان', 'Missan', 'Misan', 'Meysan', 'Maisan'],
  ['Al Muthanna', 'المثنى', 'المثني', 'Al-Muthanna', 'Muthanna', 'Al Muthana', 'Al-Muthana'],
]);

/** Syria's fourteen. The city of Damascus and the countryside around it are two. */
export const SYRIAN_GOVERNORATES: Names = listed([
  ['Damascus', 'دمشق', 'Damascus City', 'Dimashq', 'مدينة دمشق', 'Damas'],
  [
    ...['Rif Dimashq', 'ريف دمشق', 'Rural Damascus', 'Damascus Countryside', 'Rif Damascus'],
    ...['Rif-Dimashq', 'Rif-Damascus', 'Reef Dimashq', 'Reef Damascus', 'Damascus Rural'],
    'Damascus Suburbs',
  ],
  ['Aleppo', 'حلب', 'Halab', 'Haleb', 'Alep'],
  ['Homs', 'حمص', 'Hims'],
  ['Hama', 'حماة', 'Hamah', 'حماه', 'Hama City'],
  ['Latakia', 'اللاذقية', 'Lattakia', 'Al Ladhiqiyah', 'Al-Ladhiqiyah', 'Ladhiqiyah'],
  ['Tartus', 'طرطوس', 'Tartous', 'Tartos'],
  ['Idlib', 'إدلب', 'Idleb', 'Edleb', 'Idlep'],
  [
    ...['Deir ez-Zor', 'دير الزور', 'Deir ez Zor', 'Deir Ezzor', 'Deir-ez-Zor', 'Deir al-Zour'],
    ...['Dayr az-Zawr', 'Dayr az Zawr', 'Deir Al Zor', 'Deir al-Zor', 'Deir Ezzour', 'ديرالزور'],
    'Deir-Ezzor',
  ],
  ['Raqqa', 'الرقة', 'Ar-Raqqa', 'Ar Raqqa', 'Ar-Raqqah', 'Ar Raqqah', 'Al Raqqa', 'Al-Raqqa'],
  [
    ...['Al-Hasakah', 'الحسكة', 'Al Hasakah', 'Hasakah', 'Al-Hasakeh', 'Al Hasakeh', 'Hasakeh'],
    ...['Hassakeh', 'Al-Hassakeh', 'Al Hassakeh', 'Al-Hassakah', 'Hasaka', 'Hassakah'],
  ],
  ['Daraa', 'درعا', "Dar'a", "Dara'a", 'Dar`a', 'Deraa', "Der'a"],
  [
    ...['As-Suwayda', 'السويداء', 'As Suwayda', "As-Suwayda'", 'Suwayda', 'Sweida', 'As-Sweida'],
    ...['Al-Suwayda', 'Al Suwayda', 'Swaida', 'As Sweida', 'Suweida', 'Al Sweida', 'Sweda'],
  ],
  ['Quneitra', 'القنيطرة', 'Al-Quneitra', 'Al Quneitra', 'Qunaitra', 'Al Qunaytirah'],
]);
