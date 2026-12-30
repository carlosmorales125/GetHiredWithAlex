/**
 * The regions of Morocco, the wilayas of Algeria and the gouvernorats of Tunisia: the French name, the Arabic one, then
 * other spellings. A list's option counts only when it is one of them whole (`regionOption` in `address.ts`), so
 * "Souss-Massa" is never the old "Souss-Massa-Drâa" and "Sidi Bel Abbès" never "Béni Abbès".
 *
 * Read 2026-12-29: en.wikipedia.org and ar.wikipedia.org on the regions of Morocco and the governorates of Tunisia,
 * en.wikipedia.org on the provinces of Algeria, and algerie-eco.com (5 June 2026) on the names and numbers of the eleven
 * wilayas made in 2026. Spellings after the second are written from general knowledge.
 */
type Names = readonly (readonly [string, string, ...string[]])[];

/** Each name with a curly apostrophe too ("M’Sila"), and with other dashes ("Fès – Meknès"). */
const spelled = (list: Names): Names =>
  list.map(([french, arabic, ...others]) => {
    const all = [french, arabic, ...others];
    return [
      french,
      arabic,
      ...new Set([
        ...others,
        ...all.flatMap((name) => [
          name.replace(/'/g, '’'),
          name.replace(/'/g, ''),
          name.replace(/-/g, ' – '),
          name.replace(/-/g, '–'),
        ]),
      ]),
    ];
  });

export const MOROCCAN_REGIONS: Names = spelled([
  ['Béni Mellal-Khénifra', 'بني ملال خنيفرة', 'بني ملال-خنيفرة', 'Beni Mellal-Khenifra'],
  [
    ...(['Casablanca-Settat', 'الدار البيضاء سطات', 'الدار البيضاء-سطات'] as const),
    ...['Grand Casablanca-Settat', 'الدار البيضاء الكبرى سطات', 'Casablanca - Settat'],
  ],
  [
    ...(['Dakhla-Oued Ed-Dahab', 'الداخلة وادي الذهب', 'الداخلة-وادي الذهب'] as const),
    ...['Dakhla-Oued Eddahab', 'Dakhla-Oued Ed Dahab', 'Ed Dakhla-Oued Ed Dahab'],
  ],
  ['Drâa-Tafilalet', 'درعة تافيلالت', 'درعة-تافيلالت', 'Daraa-Tafilalet', 'Draa-Tafilalt'],
  ['Fès-Meknès', 'فاس مكناس', 'فاس-مكناس', 'Fez-Meknes'],
  [
    ...(['Guelmim-Oued Noun', 'كلميم واد نون', 'كلميم-واد نون', 'كلميم وادي نون'] as const),
    ...['Guelmim-Oued Noune'],
  ],
  ["L'Oriental", 'الشرق', 'Oriental', "Région de l'Oriental", 'الجهة الشرقية', 'Eastern Region'],
  [
    ...(['Laâyoune-Sakia El Hamra', 'العيون الساقية الحمراء', 'العيون-الساقية الحمراء'] as const),
    ...['Laayoune-Sakia Al Hamra', 'Laayoune-Saguia El Hamra', 'Laayoune-Saguia al-Hamra'],
  ],
  ['Marrakech-Safi', 'مراكش آسفي', 'مراكش-آسفي', 'Marrakesh-Safi', 'مراكش أسفي'],
  ['Rabat-Salé-Kénitra', 'الرباط سلا القنيطرة', 'الرباط-سلا-القنيطرة', 'Rabat-Sale-Kenitra'],
  ['Souss-Massa', 'سوس ماسة', 'سوس-ماسة', 'Sous-Massa'],
  [
    ...(['Tanger-Tétouan-Al Hoceïma', 'طنجة تطوان الحسيمة', 'طنجة-تطوان-الحسيمة'] as const),
    ...['Tangier-Tetouan-Al Hoceima', 'Tangier-Tétouan-Al Hoceïma', 'Tanger-Tetouan-El Hoceima'],
  ],
]);

/** In the order of their numbers, 1 to 69, which lists often show ("16 - Alger"). */
export const ALGERIAN_WILAYAS: Names = spelled([
  ['Adrar', 'أدرار'],
  ['Chlef', 'الشلف', 'Ech Cheliff', 'Chélif'],
  ['Laghouat', 'الأغواط'],
  ['Oum El Bouaghi', 'أم البواقي', 'Oum-El-Bouaghi'],
  ['Batna', 'باتنة'],
  ['Béjaïa', 'بجاية', 'Bgayet', 'Bejaia'],
  ['Biskra', 'بسكرة'],
  ['Béchar', 'بشار'],
  ['Blida', 'البليدة'],
  ['Bouïra', 'البويرة'],
  ['Tamanrasset', 'تمنراست', 'تامنراست', 'Tamanghasset'],
  ['Tébessa', 'تبسة'],
  ['Tlemcen', 'تلمسان'],
  ['Tiaret', 'تيارت'],
  ['Tizi Ouzou', 'تيزي وزو', 'Tizi-Ouzou'],
  ['Alger', 'الجزائر', 'Algiers', 'الجزائر العاصمة'],
  ['Djelfa', 'الجلفة'],
  ['Jijel', 'جيجل'],
  ['Sétif', 'سطيف'],
  ['Saïda', 'سعيدة'],
  ['Skikda', 'سكيكدة'],
  ['Sidi Bel Abbès', 'سيدي بلعباس', 'سيدي بالعباس', 'Sidi-Bel-Abbès'],
  ['Annaba', 'عنابة'],
  ['Guelma', 'قالمة'],
  ['Constantine', 'قسنطينة', 'Qacentina'],
  ['Médéa', 'المدية'],
  ['Mostaganem', 'مستغانم'],
  ["M'Sila", 'المسيلة'],
  ['Mascara', 'معسكر'],
  ['Ouargla', 'ورقلة'],
  ['Oran', 'وهران'],
  ['El Bayadh', 'البيض'],
  ['Illizi', 'إليزي', 'اليزي'],
  ['Bordj Bou Arréridj', 'برج بوعريريج', 'BBA', 'B.B.A', 'Bordj Bou Arreridj'],
  ['Boumerdès', 'بومرداس'],
  ['El Tarf', 'الطارف', 'El Taref'],
  ['Tindouf', 'تندوف'],
  ['Tissemsilt', 'تيسمسيلت', 'تسمسيلت'],
  ['El Oued', 'الوادي', 'Oued Souf'],
  ['Khenchela', 'خنشلة'],
  ['Souk Ahras', 'سوق أهراس'],
  ['Tipaza', 'تيبازة', 'Tipasa'],
  ['Mila', 'ميلة'],
  ['Aïn Defla', 'عين الدفلى'],
  ['Naâma', 'النعامة'],
  ['Aïn Témouchent', 'عين تموشنت'],
  ['Ghardaïa', 'غرداية'],
  ['Relizane', 'غليزان', 'Ghilizane'],
  ['Timimoun', 'تيميمون'],
  ['Bordj Badji Mokhtar', 'برج باجي مختار'],
  ['Ouled Djellal', 'أولاد جلال'],
  ['Béni Abbès', 'بني عباس'],
  ['In Salah', 'عين صالح', 'Aïn Salah'],
  ['In Guezzam', 'عين قزام', 'Aïn Guezzam'],
  ['Touggourt', 'تقرت', 'توقرت'],
  ['Djanet', 'جانت'],
  ["El M'Ghair", 'المغير', 'El Meghaier', "El M'Ghaïer"],
  ['El Menia', 'المنيعة', 'El Meniaa', 'El Goléa'],
  ['Aflou', 'آفلو', 'أفلو'],
  ['Barika', 'بريكة'],
  ['El Kantara', 'القنطرة'],
  ['Bir El Ater', 'بئر العاتر'],
  ['El Aricha', 'العريشة'],
  ['Ksar Chellala', 'قصر الشلالة'],
  ['Aïn Oussera', 'عين وسارة', 'Aïn Ouessara'],
  ['Messaad', 'مسعد'],
  ['Ksar El Boukhari', 'قصر البخاري'],
  ['Bou Saâda', 'بوسعادة', 'Boussaâda', 'بو سعادة'],
  ['El Abiodh Sidi Cheikh', 'الأبيض سيدي الشيخ', 'El Abiodh Sid Cheikh'],
]);

export const TUNISIAN_GOVERNORATES: Names = spelled([
  ['Ariana', 'أريانة', "L'Ariana"],
  ['Béja', 'باجة'],
  ['Ben Arous', 'بن عروس'],
  ['Bizerte', 'بنزرت', 'Bizerta'],
  ['Gabès', 'قابس'],
  ['Gafsa', 'قفصة'],
  ['Jendouba', 'جندوبة'],
  ['Kairouan', 'القيروان'],
  ['Kasserine', 'القصرين'],
  ['Kébili', 'قبلي'],
  ['Le Kef', 'الكاف', 'Kef', 'El Kef'],
  ['Mahdia', 'المهدية'],
  ['La Manouba', 'منوبة', 'Manouba'],
  ['Médenine', 'مدنين'],
  ['Monastir', 'المنستير'],
  ['Nabeul', 'نابل'],
  ['Sfax', 'صفاقس'],
  ['Sidi Bouzid', 'سيدي بوزيد', 'Sidi Bou Zid'],
  ['Siliana', 'سليانة'],
  ['Sousse', 'سوسة', 'Susa'],
  ['Tataouine', 'تطاوين'],
  ['Tozeur', 'توزر'],
  ['Tunis', 'تونس', 'Tunis Ville'],
  ['Zaghouan', 'زغوان'],
]);
