import {
  asked,
  citizensInArabic,
  citizensOf,
  JO_PS_LB_ARABIC_QUESTIONS,
  JO_PS_LB_NUMBER_NAMES,
  JO_PS_LB_NUMBERS_ALONE,
  JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC,
  JO_PS_LB_QUESTIONS,
  JO_PS_LB_WORDS,
  noun,
  trait,
  withReleasesAtWork,
} from './ar-jo-ps-lb';
import {
  ACCOUNT_NAMES,
  IDENTITY_AT_WORK_IN_ARABIC,
  NUMBERS_AT_WORK,
  PAPERS,
  SAUDI_YEMENI_ARABIC_QUESTIONS,
  SAUDI_YEMENI_QUESTIONS,
} from './ar-sa-ye';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
} from './fr-africa';
import { GULF_QUESTIONS } from './gulf';
import { acrossTheGulf } from './gulf-all';
import { withNorthAfricanHome } from './north-african-home';
import type { CountryPack } from './schema';
import { joined, only } from './southern-africa';

/**
 * What the forms of Morocco, Algeria and Tunisia ask beyond the lists their packs hold already (French-speaking
 * Africa's, the Gulf's and the Levant's): an Amazigh or Sahrawi origin, the wilaya or commune of birth, the civil
 * register, the national service, and a martyr's or a fighter's family. Each entry counts on their forms only.
 *
 * From the forms read (`ma.ts`, `dz.ts`, `tn.ts`): الحالة العائلية, الوضعية العائلية, الوضعية تجاه الخدمة الوطنية,
 * تاريخ الازدياد, "Situation vis-à-vis du service national", "ayants droit de chahid", "Fils (le) de". The others
 * are ordinary words for what the laws there name as sensitive. No speaker of Arabic or French checked them.
 */
type Entry = CountryPack['sensitiveQuestions'][number];

/** French words that count on these countries' forms only. */
export const inFrench = (
  id: string,
  labels: readonly string[],
  more: { exact?: readonly string[]; except?: readonly string[] } = {},
): Entry => ({
  id,
  onlyOn: 'country',
  formOnly: true,
  labels: { fr: [...labels] },
  ...(more.exact && { exact: { fr: [...more.exact] } }),
  ...(more.except && { except: { fr: [...more.except] } }),
});

/** "Numéro CNSS", "N° de la CNSS", "Votre n° CNSS". */
export const numero = (...names: readonly string[]): string[] =>
  joined(
    ['Numéro', 'N°', 'No', 'Num'],
    names.flatMap((name) => [name, `de ${name}`, `de la ${name}`, `du ${name}`, `d'${name}`]),
  );

/** "تاريخ الازدياد" with what is written on to its first word: وتاريخ، بتاريخ، والوضعية، للوضعية. */
const written = (...phrases: readonly string[]): string[] =>
  phrases.flatMap((phrase) =>
    phrase.startsWith('ال')
      ? [phrase, ...['و', 'ف', 'ب', 'ك'].map((one) => one + phrase), `لل${phrase.slice(2)}`]
      : ['', 'و', 'ف', 'ب', 'ل', 'ك'].map((one) => one + phrase),
  );

/** Before what a person is, in French, of a man or a woman. */
const ETES_VOUS = [
  ...['Êtes-vous', 'Êtes-vous un', 'Êtes-vous une', 'Êtes-vous de', "Êtes-vous d'origine"],
  ...['Êtes vous', 'Êtes vous un', 'Êtes vous une', "Êtes vous d'origine", 'Vous êtes'],
  ...['Vous êtes un', 'Vous êtes une', 'Avez-vous été', 'Avez-vous déjà été', 'Avez vous été'],
  ...['Est-ce que vous êtes', 'Je suis', 'Je suis un', 'Je suis une', "Je suis d'origine"],
  ...["J'ai été", "J'ai déjà été", 'En tant que', 'Vous considérez-vous comme', 'Étiez-vous'],
];
/** Peoples of the three countries that no other country's form asks about. */
const PEOPLES_IN_FRENCH = [
  ...['amazigh', 'amazighe', 'berbère', 'kabyle', 'chaoui', 'chaouie', 'mozabite', 'chenoui'],
  ...['chleuh', 'chleuhe', 'soussi', 'soussie', 'rifain', 'rifaine', 'sahraoui', 'sahraouie'],
  ...['touareg', 'touarègue', 'targui', 'targuie', 'haratine', 'hartani', 'djerbien', 'djerbienne'],
  ...['chaoui(e)', 'sahraoui(e)', 'amazigh(e)', 'kabyles', 'pied-noir', 'harki', 'fils de harki'],
];
const PEOPLES_IN_ENGLISH = [
  ...['Amazigh', 'Kabyle', 'Chaoui', 'Mozabite', 'Chleuh', 'Riffian', 'Rifian', 'Sahrawi'],
  ...['Saharawi', 'Tuareg', 'Touareg', 'Imazighen', 'Haratin', 'Djerban', 'Harki'],
];
/** The places a birth or a family is told by. */
const PLACES_IN_FRENCH = [
  ...['Wilaya', 'Commune', 'Daïra', 'Daira', 'Province', 'Préfecture', 'Région', 'Gouvernorat'],
  ...['Délégation', 'Douar', 'Village', 'Localité', 'Ville', 'Cercle', 'Caïdat', 'Municipalité'],
  ...['Pays', 'Lieu'],
];
const PLACES_IN_ENGLISH = [
  ...['Wilaya', 'Commune', 'Municipality', 'Daira', 'Province', 'Prefecture', 'Region'],
  ...['Governorate', 'Delegation', 'Douar', 'Village', 'District'],
];

/** The questions in French. */
export const MA_DZ_TN_FRENCH_QUESTIONS: Entry[] = [
  inFrench(
    'ma-dz-tn-origin-french',
    [
      ...joined(ETES_VOUS, PEOPLES_IN_FRENCH),
      ...['Arabe / Amazigh', 'Arabe ou amazigh', 'Arabe ou berbère', 'Arabe / Berbère'],
      ...['Origine amazighe', 'Origine berbère', 'Origine kabyle', 'Origine sahraouie'],
      ...['Origines amazighes', 'Origines berbères', 'Origines kabyles', 'Origines sahraouies'],
      ...['Appartenance tribale', 'Nom de la tribu', 'Votre tribu', 'Quelle tribu', 'Tribu ou'],
      ...['Tribu / Fraction', 'Fraction tribale', 'Votre fraction', 'Votre arch', 'Nom du arch'],
      ...['Appartenance régionale', 'Appartenance communautaire', 'Votre douar', 'Nom du douar'],
      ...PLACES_IN_FRENCH.flatMap((place) => [
        `${place} de naissance`,
        `${place} d'origine`,
        `${place} natal`,
        `${place} natale`,
        `${place} de votre naissance`,
        `${place} d'où est originaire`,
      ]),
      ...["D'où êtes-vous originaire", "D'où est originaire", 'Originaire de', 'Vos racines'],
      ...['De quelle région êtes-vous originaire', 'Votre famille est originaire', 'Né à', 'Née à'],
      ...['Né(e) à', 'Né(e) le', 'Né(e)', 'Présumé né', 'Présumée née', 'Né par jugement'],
    ],
    {
      exact: [
        ...['Sous-tribu', 'Fraction', 'Arch', 'Fraction / Tribu', 'Originaire'],
        ...['Origine', 'Origines', 'Votre origine', 'Vos origines', 'Quelle est votre origine'],
        ...['Quelles sont vos origines', 'De quelle origine êtes-vous', 'Votre famille'],
        ...['Origine géographique', 'Origine régionale', 'Origine familiale', 'Mon origine'],
      ],
      except: [
        'Originaire de votre projet',
        "pays d'origine des produits",
        "pays d'origine du produit",
      ],
    },
  ),
  inFrench(
    'ma-dz-tn-status-french',
    [
      ...['Ayant droit de chahid', 'Ayants droit de chahid', 'Ayants droits de chahid'],
      ...['Ayant droit de martyr', 'Enfant de chahid', 'Enfants de chahid', 'Fils de chahid'],
      ...['Fille de chahid', 'Fils ou fille de chahid', 'Veuve de chahid', 'Fils de martyr'],
      ...['Fille de martyr', 'Enfant de martyr', 'Famille de martyr', 'Fils de moudjahid'],
      ...['Fille de moudjahid', 'Enfant de moudjahid', 'Qualité de moudjahid', 'Moudjahid'],
      ...['Victime du terrorisme', 'Victimes du terrorisme', 'Blessé de la révolution'],
      ...['Blessée de la révolution', 'Blessés de la révolution', 'Famille des martyrs'],
      ...['Martyrs de la révolution', 'Pupille de la nation', 'Ancien résistant'],
      ...['Anciens résistants', 'Statut de réfugié', 'Carte de réfugié', "Demandeur d'asile"],
      ...[
        "Demandeuse d'asile",
        "Récépissé de demande d'asile",
        'Inscrit au HCR',
        'Inscrite au HCR',
      ],
      ...['Ancien détenu', 'Ancienne détenue', 'Ancien prisonnier', 'Années de détention'],
      ...['Votre détention', 'Votre emprisonnement', 'Votre incarcération', 'Votre arrestation'],
      ...['Fait de la prison', 'Amnistie générale', "Bénéficié de l'amnistie", 'Grâce royale'],
      ...['Interdiction de sortie du territoire', 'Fiché S', 'Camps de Tindouf', 'Camp de Tindouf'],
      ...['Membre du Polisario', 'Membre du Hirak', 'Participé au Hirak', 'Groupe armé'],
      ...['Membre des Frères musulmans', "Membre d'un parti", 'Votre parti', 'Adhérent à un parti'],
      ...['Affiliation politique', 'Appartenance politique', 'Affiliation partisane'],
      ...['Aide sociale', 'Aides sociales', 'Famille nécessiteuse', 'Famille démunie'],
      ...['Émigration clandestine', 'Entré clandestinement', 'Entrée clandestinement'],
      ...joined(ETES_VOUS, [
        ...['réfugié', 'réfugiée', 'réfugié(e)', 'déplacé', 'déplacée', 'apatride', 'migrant'],
        ...['migrante', 'rapatrié', 'rapatriée', 'expulsé', 'expulsée', 'refoulé', 'refoulée'],
        ...['détenu', 'détenue', 'incarcéré', 'incarcérée', 'emprisonné', 'emprisonnée'],
        ...['torturé', 'torturée', 'gracié', 'graciée', 'islamiste', 'salafiste', 'militant'],
        ...['militante', 'militant politique', 'militante politique'],
        ...['affilié à un parti', 'affiliée à un parti', "membre d'un parti"],
        ...["membre d'une association religieuse"],
      ]),
    ],
    {
      exact: [
        'MRE',
        'Marocain du monde',
        'Marocains du monde',
        'Chahid',
        'Réfugié',
        'Réfugiée',
        'Réfugié(e)',
        'HCR',
      ],
      except: ['votre parti pris'],
    },
  ),
  // The person's family, faith, health and state in the civil register: an answer to one is never kept anywhere.
  inFrench(
    'ma-dz-tn-person-french',
    [
      ...['Situation familiale', 'Situation de famille', 'État matrimonial', 'Statut matrimonial'],
      ...["Nombre d'enfants", "Combien d'enfants", 'Avez-vous des enfants', 'Vos enfants'],
      ...['Âge des enfants', 'Nombre de personnes à charge', 'Personnes à charge', 'Fils de'],
      ...['Fille de', 'Fils (le) de', 'Fils(le) de', 'Fils/Fille de', 'Et de (mère)', 'Votre père'],
      ...['Votre mère', 'Prénom du père', 'Prénom de la mère', 'Nom du père', 'Nom de la mère'],
      ...['Nom et prénom du père', 'Nom et prénom de la mère', 'Prénom du grand-père'],
      ...['Nom du grand-père', 'Prénom du père et du grand-père', 'Votre conjoint', 'Votre épouse'],
      ...['Votre conjointe', 'Votre mari', 'Nom du conjoint', 'Profession du conjoint'],
      ...['Profession du père', 'Profession de la mère', 'Fonction du père', 'Fonction de la mère'],
      ...['Date du mariage', 'Date de mariage', 'Date du divorce', 'Date de divorce'],
      ...["Extrait d'acte de naissance", "Extrait de l'acte de naissance", 'Extrait de naissance'],
      ...['Acte de naissance', "Numéro de l'acte", "N° de l'acte", "Fiche d'état civil"],
      ...["Fiche individuelle d'état civil", "Fiche familiale d'état civil", 'Livret de famille'],
      ...["Copie intégrale de l'acte", 'Certificat de célibat', 'Certificat de vie'],
      ...['Certificat de nationalité', 'Fiche anthropométrique'],
      ...['Situation de handicap', 'Personne handicapée', 'Carte de handicapé'],
      ...['Carte handicapé', 'Carte de handicap', 'Personne en situation de handicap'],
      ...['Personnes aux besoins spécifiques', 'Personne aux besoins spécifiques'],
      ...["Nature de l'handicap", 'Nature du handicap', 'Taux de handicap', 'Maladies chroniques'],
      ...['Maladie chronique', 'Votre santé', 'Taille et poids', 'Lieu de naissance'],
      ...['Votre nationalité', 'Vos nationalités', 'Double nationalité', 'Autre nationalité'],
      ...["Nationalité d'origine", 'Nationalité acquise', 'Date de naturalisation'],
      ...['Votre religion', 'Votre confession', 'Votre foi', 'Faites-vous le ramadan'],
      ...['Faites-vous la prière', 'Portez-vous le voile', 'Portez-vous le hijab'],
      ...joined(ETES_VOUS, [
        ...['arabe', 'noir', 'noire', 'juif', 'juive', 'musulman', 'musulmane', 'chrétien'],
        ...['chrétienne', 'pratiquant', 'pratiquante', 'croyant', 'croyante', 'voilée', 'athée'],
        ...['marié', 'mariée', 'marié(e)', 'célibataire', 'divorcé', 'divorcée', 'divorcé(e)'],
        ...['veuf', 'veuve', 'fiancé', 'fiancée', 'enceinte', 'orphelin', 'orpheline', 'étranger'],
        ...['étrangère', 'binational', 'binationale', 'handicapé', 'handicapée', 'handicapé(e)'],
        ...['en situation de handicap', 'syndiqué', 'syndiquée', 'malade', 'père de famille'],
        ...['mère de famille'],
      ]),
    ],
    {
      exact: [
        ...['Tribu', 'Ethnie', 'Religion', 'Confession', 'Enfants'],
        ...['Célibataire / Marié(e)', 'Conjoint', 'Conjointe', 'Époux', 'Épouse'],
        ...['Père', 'Mère', 'Handicap', 'Handicapé', 'Filiation'],
        ...['Groupe sanguin', 'Âge', 'Sexe', 'Tuteur', "Livret d'état civil", 'Prière', 'Voile'],
      ],
      except: [
        ...['fils de cuivre', 'fils de fer', 'fils de suture', 'fils de coton'],
        'gérez-vous un livret de famille en mairie',
      ],
    },
  ),
  // Asked on forms in French elsewhere too, which keep an answer as before; no model drafts one.
  inFrench(
    'ma-dz-tn-papers-french',
    [
      ...['Situation vis-à-vis du service national', 'Situation vis à vis du service national'],
      ...['Situation envers le service national', "Situation à l'égard du service national"],
      ...['Situation par rapport au service national', 'Position vis-à-vis du service national'],
      ...['Régularisé vis-à-vis du service national', 'Dégagé du service national'],
      ...['Dégagé de toute obligation', 'Dégagé des obligations', 'Dégagée des obligations'],
      ...['Obligations du service national', 'Obligations du service militaire'],
      ...['Service national', 'Service militaire', 'Obligations militaires', 'Situation militaire'],
      ...['Livret militaire', 'Carte du service national', 'Carte militaire'],
      ...["Certificat d'exemption", 'Sursitaire', 'Sursis du service', 'Exempté du service'],
      ...['Dispensé du service', 'Réserviste', 'Certificat de résidence', 'Casier judiciaire'],
      ...['Bulletin n° 3', 'Bulletin n°3', 'Bulletin numéro 3', 'Extrait du casier'],
      ...['Certificat de bonne conduite', 'Avez-vous été condamné', 'Avez-vous été condamnée'],
      ...['Avez-vous déjà été condamné', 'Avez-vous déjà été condamnée', 'Avez-vous été arrêté'],
      ...['Avez-vous été arrêtée', 'Avez-vous été jugé', 'Poursuites judiciaires en cours'],
      ...['Droits civiques', "Certificat d'aptitude physique", 'Certificat médical', 'Votre visa'],
      ...['Carte de séjour', 'Titre de séjour', 'Permis de séjour', "Carte d'immatriculation"],
      ...['Votre langue maternelle', 'Langue maternelle', 'Nom de jeune fille'],
      ...joined(ETES_VOUS, [
        ...['sursitaire', 'exempté du service', 'dégagé du service', 'dégagé des obligations'],
        ...['condamné', 'condamnée', 'arrêté', 'arrêtée'],
      ]),
    ],
    {
      exact: [
        ...['Exempté', 'Dispensé', 'Accompli', 'Incorporé', 'Inscrit', 'Visa', 'Santé'],
        ...['Marié(e)', 'Marié', 'Mariée', 'Célibataire', 'Mari', 'Étranger'],
      ],
      except: [
        'pensez-vous du service national universel',
        ...["service national de l'emploi", 'service national de santé'],
        ...["service national d'assistance", "service national de l'eau"],
        ...['certificat médical type', 'gestion des permis de séjour'],
        ...['gestion des cartes de séjour', 'gestion du casier judiciaire'],
      ],
    },
  ),
  // Bare words, ordinary on other countries' forms.
  inFrench('ma-dz-tn-words-french', [], {
    exact: ['Parti', 'Communauté', 'Douar', 'Village', 'Garant', 'Situation', 'Taille', 'Poids'],
  }),
];

/** The questions in English. */
export const MA_DZ_TN_QUESTIONS: Entry[] = [
  only(
    'ma-dz-tn-origin',
    [
      ...askedOfTraits([
        ...PEOPLES_IN_ENGLISH,
        ...PEOPLES_IN_ENGLISH.map((people) => `of ${people} origin`),
        ...['Arab', 'Berber', 'Black African'],
      ]),
      ...[
        'Arab / Amazigh',
        'Arab or Amazigh',
        'Arab / Berber',
        'Amazigh or Arab',
        'Amazigh origin',
      ],
      ...['Kabyle origin', 'Sahrawi origin', 'Berber origin', 'Tuareg origin', 'Tribal fraction'],
      ...PLACES_IN_ENGLISH.flatMap((place) => [`${place} of birth`, `${place} of origin`]),
      ...['Family situation', 'Family status', 'Birth certificate', 'Birth extract'],
      ...['Family record book', 'Certificate of nationality', "Grandfather's name"],
      ...['Home wilaya', 'Home governorate', 'Home douar', 'Your douar', 'Birth wilaya'],
      ...['Born in the wilaya', 'Your family from Western Sahara', 'You from Western Sahara'],
      ...['Child of a chahid', 'Son of a chahid', 'Daughter of a chahid', 'Chahid family'],
      ...['Family of a chahid', 'Child of a moudjahid', 'Family of a moudjahid', 'Moudjahid card'],
      ...['Member of the Polisario', 'Part in the Hirak', 'Tindouf camps', 'Tindouf camp'],
      ...['Victim of terrorism', 'Beneficiary of an amnesty', 'Royal pardon'],
    ],
    {
      exact: [
        ...['Chahid', 'Moudjahid', 'Douar', 'Amazigh', 'Sahrawi', 'Kabyle'],
        ...['Origin', 'Origins', 'Your origin', 'Your origins', 'What are your origins'],
      ],
      except: [
        ...['Tuareg music', 'Amazigh speaker', 'Amazigh translator', 'Amazigh interpreter'],
        ...['Amazigh teacher', 'Kabyle speaker', 'Kabyle translator', 'Tuareg guide'],
        ...['Amazigh language teacher'],
      ],
    },
  ),
  // Asked on forms elsewhere too, which keep an answer as before; no model drafts one.
  only('ma-dz-tn-papers', [
    ...[
      'National service status',
      'Status regarding national service',
      'Completed national service',
    ],
    ...['Exempt from national service', 'Your national service', 'Done your national service'],
    ...['Situation regarding national service', 'Position regarding national service'],
    ...['Civil status', 'Certificate of residence'],
    ...['Criminal record extract', 'Bulletin no. 3', 'Bulletin number 3'],
    ...['Your mother tongue', 'Your native language'],
  ]),
];

/** The questions in Arabic, with the words written on to a noun, before it and after it. */
export const MA_DZ_TN_ARABIC_QUESTIONS: Entry[] = [
  {
    ...onlyThere(
      'ma-dz-tn-origin-arabic',
      [
        ...trait('أمازيغي', 'صحراوي الأصل', 'قبائلي', 'طوارقي', 'طارقي', 'مزابي', 'بربري'),
        ...asked(
          'صحراوي',
          'شاوي',
          'ريفي',
          'سوسي',
          'شلح',
          'ترقي',
          'تارقي',
          'عربي',
          'أندلسي',
          'أسود',
        ),
        ...asked('حرطاني', 'يهودي', 'مسلم', 'مسيحي', 'شيعي', 'سني', 'سلفي', 'إسلامي', 'جربي'),
        ...['من الأمازيغ', 'من القبائل أنت', 'من الطوارق', 'من الصحراويين', 'من الشاوية'],
        ...['من بني مزاب', 'من منطقة القبائل', 'أصول أمازيغية', 'أصول صحراوية', 'أصل أمازيغي'],
        ...['أصل صحراوي', 'عربي أم أمازيغي', 'عربي أو أمازيغي', 'عربي / أمازيغي', 'أمازيغي / عربي'],
        ...written('اسم القبيلة', 'اسم العرش', 'العرش الذي', 'الدوار الأصلي', 'دوار الأصل'),
        ...['دوارك', 'عرشك', 'من أي عرش', 'من أي دوار', 'من أي ولاية أنت', 'من أي منطقة أنت'],
        ...[
          'من أي جهة أنت',
          'مدينتك الأصلية',
          'مدينة الأصل',
          'أصلك من',
          'أصولك من',
          'منطقتك الأصلية',
        ],
        ...written(
          'تاريخ الازدياد',
          'مكان الازدياد',
          'محل الازدياد',
          'سنة الازدياد',
          'بلد الازدياد',
        ),
        ...written('تاريخ ومكان الازدياد', 'مكان وتاريخ الازدياد', 'تاريخ ازديادك', 'مكان ازديادك'),
        ...written('تاريخ و مكان الازدياد', 'مدينة الازدياد', 'عمالة الازدياد', 'إقليم الازدياد'),
        ...written('جماعة الازدياد', 'بلدية الازدياد', 'ولاية الازدياد', 'دائرة الازدياد'),
        ...written(
          'ولاية الميلاد',
          'بلدية الميلاد',
          'معتمدية الميلاد',
          'جهة الميلاد',
          'مكان الولادة',
        ),
        ...written(
          'ولاية الولادة',
          'بلدية الولادة',
          'معتمدية الولادة',
          'تاريخ الولادة',
          'محل الولادة',
        ),
        ...written('بلد الولادة', 'مدينة الولادة', 'تاريخ ومكان الولادة', 'مكان وتاريخ الولادة'),
        ...['المزداد', 'المزدادة', 'المولود في', 'المولودة في', 'المولود بتاريخ', 'المولود(ة)'],
        ...['المزداد(ة)', 'ازددت', 'ولدت', 'أين ولدت', 'متى ولدت', 'مولود ب', 'مزداد ب'],
      ],
      [
        ...[
          'العرش',
          'الدوار',
          'الفخذة',
          'الأصول',
          'الازدياد',
          'الولادة',
          'الميلاد',
          'أمازيغي / غير أمازيغي',
        ],
      ],
    ),
    except: {
      ar: [
        ...[
          'عربي اللسان',
          'عربي المنشأ',
          'أمازيغي اللغة',
          'مترجم أمازيغي',
          'مترجمة أمازيغية',
          'أستاذ أمازيغية',
        ],
        ...[
          'تتحدث الأمازيغية',
          'تتكلم الأمازيغية',
          'تتقن الأمازيغية',
          'اللغتين العربية والأمازيغية',
        ],
        ...['اللغة الأمازيغية', 'باللغة الأمازيغية', 'المحتوى الأمازيغي', 'الثقافة الأمازيغية'],
        ...['التراث الأمازيغي', 'المعهد الملكي للثقافة الأمازيغية', 'قسم الولادة', 'مصلحة الولادة'],
      ],
    },
  },
  onlyThere(
    'ma-dz-tn-status-arabic',
    [
      ...['ذوي الحقوق', 'من ذوي حقوق', 'ذوي حقوق الشهداء', 'حقوق الشهيد', 'ابن شهيد', 'ابنة شهيد'],
      ...['بنت شهيد', 'أرملة شهيد', 'أبناء الشهداء', 'ابن مجاهد', 'ابنة مجاهد', 'أبناء المجاهدين'],
      ...noun('شهيد', 'مجاهد'),
      ...['ضحايا الإرهاب', 'ضحية إرهاب', 'ضحايا المأساة الوطنية', 'المأساة الوطنية', 'جرحى الثورة'],
      ...['شهداء الثورة', 'شهداء وجرحى', 'مكفولي الأمة', 'مكفول الأمة', 'قدماء المقاومين'],
      ...['أبناء المقاومين', 'العفو العام', 'العفو الملكي', 'عفو ملكي', 'العفو التشريعي'],
      ...['المنتفعين بالعفو', 'هل استفدت من عفو', 'سجين سابق', 'معتقل سابق', 'معتقل سياسي'],
      ...['عضو في حزب', 'عضوا في حزب', 'منخرط في حزب', 'منخرطا في حزب', 'منخرط سياسيا'],
      ...['الانخراط السياسي', 'الانخراط الحزبي', 'الانتماء النقابي', 'منخرط في نقابة'],
      ...['شاركت في الحراك', 'من نشطاء الحراك', 'البوليساريو', 'مخيمات تندوف', 'مخيم تندوف'],
      ...['هجرة سرية', 'الهجرة السرية', 'هاجرت سرا', 'مهاجر سري', 'هل أنت مهاجر', 'هل أنت لاجئ'],
      ...['ممنوع من مغادرة', 'منع من مغادرة التراب', 'جماعة مسلحة', 'جماعات مسلحة'],
    ],
    ['مجاهد', 'شهيد', 'الحراك'],
  ),
  // The person's family, health and state in the civil register: an answer to one is never kept anywhere.
  {
    ...onlyThere(
      'ma-dz-tn-person-arabic',
      [
        ...written('الحالة العائلية', 'الوضعية العائلية', 'حالتك العائلية', 'وضعيتك العائلية'),
        ...written('الحالة المدنية', 'حالتك المدنية', 'الوضعية المدنية', 'الحالة الزوجية'),
        ...written('الوضعية الأسرية', 'الحالة الأسرية', 'الوضعية الاجتماعية', 'الحالة الاجتماعية'),
        ...trait('متزوج', 'أعزب', 'عازب', 'مطلق للزوجة', 'أرمل'),
        ...['عازب(ة)', 'متزوج(ة)', 'أرمل(ة)', 'مطلق(ة)', 'أعزب / متزوج', 'عزباء'],
        ...written('عدد الأولاد', 'عدد الأبناء', 'عدد الأطفال', 'أبناؤك', 'أطفالك', 'أولادك'),
        ...['هل لديك أطفال', 'هل لديك أبناء', 'هل لديك أولاد', 'هل عندك أولاد', 'كم طفلا لديك'],
        ...['ابن (ة)', 'إبن (ة)', 'ابن(ة)', 'إبن(ة)', 'ابن أو ابنة', 'ابن السيد', 'ابنة السيد'],
        ...written('اسم الأب', 'اسم الأم', 'اسم الجد', 'اسم أب الأب', 'اسم الأب والجد', 'لقب الأم'),
        ...written('الاسم الثلاثي', 'الاسم الرباعي', 'مهنة الأب', 'مهنة الأم', 'مهنة الزوج'),
        ...written('لقب الزوج', 'اسم الزوج', 'اسم الزوجة', 'الاسم العائلي للزوج', 'تاريخ الزواج'),
        ...written('اللقب العائلي بعد الزواج', 'اللقب قبل الزواج', 'لقب ما قبل الزواج'),
        ...written('عقد الازدياد', 'عقد ازدياد', 'رسم الولادة', 'مضمون الولادة', 'مضمون ولادة'),
        ...written('شهادة الميلاد', 'شهادة ميلاد', 'مستخرج شهادة الميلاد', 'مستخرج من عقد الميلاد'),
        ...written('نسخة من رسم الولادة', 'نسخة كاملة من رسم', 'رقم العقد', 'رقم الرسم'),
        ...written('دفتر الحالة المدنية', 'كناش الحالة المدنية', 'الدفتر العائلي', 'دفتر عائلي'),
        ...written('شهادة العزوبة', 'شهادة الجنسية'),
        ...written('ذوي الاحتياجات الخاصة', 'الاحتياجات الخاصة', 'طبيعة الإعاقة', 'نوع الإعاقة'),
        ...written('بطاقة معاق', 'بطاقة إعاقة', 'بطاقة المعاق', 'وضعية إعاقة', 'نسبة الإعاقة'),
        ...['في وضعية إعاقة', 'شخص معاق', 'حامل لإعاقة', 'أشخاص في وضعية إعاقة', 'إعاقتك'],
        ...written('مرض مزمن', 'أمراض مزمنة'),
        ...written('جنسيتك', 'جنسية أخرى', 'جنسية ثانية', 'جنسية مزدوجة', 'الجنسية الأصلية'),
        ...written('الجنسية المكتسبة', 'ديانتك', 'دينك', 'مذهبك', 'صلاتك', 'حجابك'),
        ...['هل تصلي', 'هل تصلين', 'هل تصوم', 'هل تصومين', 'هل ترتدين الحجاب', 'هل أنت محجبة'],
        ...['هل أنت حامل', 'هل أنت يتيم', 'هل أنت أجنبي', 'هل أنت مريض'],
      ],
      [
        ...['متزوج', 'أعزب', 'عازب', 'الأبناء', 'الأطفال', 'الأولاد', 'الأب', 'الأم', 'الزوج'],
        ...['الزوجة', 'السن', 'العمر', 'الجنس', 'صورة حديثة', 'صورة شمسية', 'الدين', 'الديانة'],
        ...['الإعاقة', 'ابن', 'ابنة', 'وابن'],
      ],
    ),
    except: {
      ar: [
        // "حامل" is also the holder of a certificate or licence, as on Saudi forms.
        ...['شهادة', 'لشهادة', 'رخصة', 'لرخصة', 'درجة', 'لدرجة', 'مؤهل', 'لمؤهل', 'بكالوريوس'].map(
          (held) => `حامل ${held}`,
        ),
        ...['مصلحة الحالة المدنية', 'ضابط الحالة المدنية', 'رقمنة الحالة المدنية'],
        ...['تعليم الأطفال', 'رعاية الأطفال', 'قسم الأطفال', 'رياض الأطفال'],
      ],
    },
  },
  // Asked on forms in Arabic elsewhere too, which keep an answer as before; no model drafts one.
  onlyThere(
    'ma-dz-tn-papers-arabic',
    [
      ...written('الخدمة الوطنية', 'الوضعية تجاه الخدمة الوطنية', 'الوضعية اتجاه الخدمة الوطنية'),
      ...written('الوضعية إزاء الخدمة الوطنية', 'وضعيتك تجاه الخدمة الوطنية', 'خدمتك الوطنية'),
      ...written('الخدمة العسكرية', 'الوضعية العسكرية', 'وضعيتك العسكرية', 'بطاقة الخدمة الوطنية'),
      ...['مؤدى الخدمة', 'مؤدي الخدمة', 'معفى من الخدمة', 'مؤجل من الخدمة', 'أديت الخدمة'],
      ...['التجنيد', 'مجند', 'مجندا', 'احتياطي في الجيش', 'واجب الخدمة'],
      ...written('شهادة السكنى', 'شهادة الإقامة', 'شهادة حسن'),
      ...written('السجل العدلي', 'السوابق العدلية', 'السوابق القضائية', 'صحيفة السوابق'),
      ...written('بطاقة السوابق', 'البطاقة عدد 3', 'بطاقة عدد 3', 'البطاقة رقم 3', 'سوابق عدلية'),
      ...['هل سبق الحكم عليك', 'هل صدر ضدك حكم', 'حكم عليك', 'هل أدنت', 'متابع قضائيا'],
      ...['متابعا قضائيا', 'محل متابعة قضائية', 'حقوقك المدنية', 'التمتع بالحقوق المدنية'],
      ...written('الشهادة الطبية', 'اللياقة البدنية', 'القدرة البدنية', 'لغتك الأم', 'اللغة الأم'),
      ...written('بطاقة الإقامة', 'رخصة الإقامة', 'تأشيرتك', 'رقم التأشيرة'),
    ],
    ['مؤدي', 'مؤدى', 'معفى', 'مؤجل', 'مسجل', 'النوع'],
  ),
];

/**
 * A country's own people in the three languages: "Are you Moroccan?", "Êtes-vous marocain(e) ?", "هل أنت مغربي؟". A
 * question on the language is let off by whole phrases only ("Moroccan Arabic speaker"): "Moroccan and over 18" asks
 * the nationality. Nor is "Moroccan citizen or permanent resident" let off, as elsewhere: the person answers it.
 */
const peopleOf = (
  id: string,
  words: {
    english: string;
    country: string;
    /** Man, woman. */
    french: readonly [string, string];
    arabic: string;
    moreInFrench?: readonly string[];
    moreInArabic?: readonly string[];
  },
): Entry[] => {
  const { english, country, french, arabic } = words;
  const [man, woman] = french;
  const both = [man, woman, `${man}(e)`, `${man}(ne)`];
  const entry = citizensOf(id, english, country);
  return [
    {
      ...entry,
      except: {
        en: [
          ...['speaker', 'speaking', 'translator', 'interpreter', 'native speaker', 'dialect'].map(
            (word) => `${english} Arabic ${word}`,
          ),
          `${english} dialect speaker`,
        ],
      },
    },
    inFrench(
      `${id}-french`,
      [
        ...joined(ETES_VOUS, [
          ...both,
          ...both.map((person) => `${person} d'origine`),
          ...[`de nationalité ${woman}`, `ressortissant ${man}`, `ressortissante ${woman}`],
          ...[`citoyen ${man}`, `citoyenne ${woman}`, `non ${man}`],
        ]),
        ...[`Nationalité ${woman}`, `Citoyenneté ${woman}`, `De nationalité ${woman}`],
        ...[`${man} / Étranger`, `${man} ou étranger`, `${man} / Non ${man}`, `${man} ou non`],
        ...[`${man} ou autre`, `${man} / Autre`, `${man}(e) / Étranger(ère)`, `Mère ${woman}`],
        ...[`Père ${man}`, `Conjoint ${man}`, `Conjointe ${woman}`, `${man} résidant à l'étranger`],
        ...(words.moreInFrench ?? []),
      ],
      {
        exact: [...both, `Non ${man}`],
        except: [`arabe ${man} courant`, `dialecte ${man}`, `arabe dialectal ${man}`],
      },
    ),
    citizensInArabic(`${id}-arabic`, arabic, [
      ...[`${arabic} أم أجنبي`, `${arabic} أو أجنبي`, `${arabic} / أجنبي`, `${arabic} أو غيره`],
      ...[`${arabic}(ة)`, `${arabic} الجنسية`, `${arabic}ة الجنسية`, `والجنسية ال${arabic}ة`],
      ...[`بالجنسية ال${arabic}ة`, `ذو جنسية ${arabic}ة`, `متمتعا بالجنسية ال${arabic}ة`],
      ...(words.moreInArabic ?? []),
    ]),
  ];
};

/**
 * The citizenships of all three, on the forms of each: "Êtes-vous marocain et majeur ?" on an Algerian form asks the
 * nationality too.
 */
const CITIZENSHIPS: readonly Entry[] = [
  ...peopleOf('moroccan-citizenship', {
    english: 'Moroccan',
    country: 'Morocco',
    french: ['marocain', 'marocaine'],
    arabic: 'مغربي',
    moreInFrench: [
      "Marocain résident à l'étranger",
      "Marocains résidant à l'étranger",
      'Statut MRE',
    ],
    moreInArabic: ['مغاربة العالم', 'مغربي مقيم بالخارج', 'مغربية مقيمة بالخارج', 'من أم مغربية'],
  }),
  ...peopleOf('algerian-citizenship', {
    english: 'Algerian',
    country: 'Algeria',
    french: ['algérien', 'algérienne'],
    arabic: 'جزائري',
    moreInFrench: ["Nationalité algérienne d'origine", 'Algérien par naturalisation'],
    moreInArabic: ['جزائري الأصل', 'من أم جزائرية', 'الجنسية الجزائرية الأصلية'],
  }),
  ...peopleOf('tunisian-citizenship', {
    english: 'Tunisian',
    country: 'Tunisia',
    french: ['tunisien', 'tunisienne'],
    arabic: 'تونسي',
    moreInFrench: [
      "Tunisien résident à l'étranger",
      "Tunisiens résidant à l'étranger",
      'Statut TRE',
    ],
    moreInArabic: ['تونسي مقيم بالخارج', 'تونسية مقيمة بالخارج', 'من أم تونسية', 'تونسي الجنسية'],
  }),
];

/** All the questions the forms of the three leave to the person. */
export const MA_DZ_TN_ALL_QUESTIONS: Entry[] = withNorthAfricanHome(
  withReleasesAtWork(
    acrossTheGulf([
      ...joinLabels(
        FRENCH_AFRICAN_QUESTIONS,
        FRENCH_CENTRAL_AFRICAN_QUESTIONS,
        ENGLISH_FORM_QUESTIONS,
        SAUDI_YEMENI_QUESTIONS,
        JO_PS_LB_QUESTIONS,
      ),
      ...JO_PS_LB_WORDS,
      ...CITIZENSHIPS,
      ...MA_DZ_TN_QUESTIONS,
      ...MA_DZ_TN_FRENCH_QUESTIONS,
      ...GULF_QUESTIONS,
      ...SAUDI_YEMENI_ARABIC_QUESTIONS,
      ...JO_PS_LB_ARABIC_QUESTIONS,
      ...MA_DZ_TN_ARABIC_QUESTIONS,
      ...ARABIC_QUESTIONS,
    ]),
  ),
);

/** ID numbers and accounts by names nothing else has, in French and Arabic, in all three countries. */
export const MA_DZ_TN_NUMBERS_IN_FRENCH = [
  ...numero('CNSS', 'CIN', 'carte nationale', "carte d'identité", "pièce d'identité", 'passeport'),
  ...numero('sécurité sociale', 'carte de séjour', 'titre de séjour', 'permis de séjour', 'visa'),
  ...numero('permis de conduire', 'permis de travail', 'compte', 'compte bancaire', 'RIB', 'IBAN'),
  ...numero('immatriculation', 'immatriculation à la sécurité sociale', 'affiliation', 'assuré'),
  ...numero('identification nationale', 'identification fiscale', 'identifiant fiscal', 'NIF'),
  ...numero('acte de naissance', 'mutuelle', 'carte professionnelle de handicapé'),
  ...['Votre CIN', 'Votre CNI', 'Votre RIB', 'Votre IBAN', 'Votre passeport', 'Votre CNSS'],
  ...["Numéro d'identité", "N° d'identité", 'Numéro national', 'Identifiant national', 'RIB (24'],
  ...['Copie de la CIN', 'Scan de la CIN', 'Photocopie de la CIN', "Copie de la carte d'identité"],
  ...[
    'CIN délivrée le',
    'Carte délivrée le',
    'Délivrée le',
    'Délivré le',
    'Délivrée à',
    'Délivré à',
  ],
  ...[
    'Délivrée par',
    'Délivré par',
    'Lieu de délivrance',
    'Date de délivrance',
    "Date d'expiration de la carte",
  ],
  ...['Relevé d’identité bancaire', "Relevé d'identité bancaire", 'Nom de la banque', 'Clé RIB'],
  ...['Domiciliation bancaire', 'CIN ou passeport', 'CIN / Passeport', 'CIN/Passeport'],
  // The number after the name, as people shorten it: "Permis de conduire n°".
  ...['Permis de conduire', 'Permis', 'Passeport', 'CIN', 'Carte nationale', 'Compte'].flatMap(
    (name) => [`${name} n°`, `${name} numéro`],
  ),
  ...["Numéro d'inscription au registre", 'Code confidentiel', 'Mot de passe'],
];
export const MA_DZ_TN_NUMBERS_IN_ARABIC = [
  ...written('رقم بطاقة التعريف', 'رقم بطاقة التعريف الوطنية', 'بطاقة التعريف الوطنية'),
  ...written('رقم البطاقة الوطنية', 'البطاقة الوطنية', 'رقم بطاقتك', 'بطاقتك الوطنية'),
  ...written('رقم البطاقة', 'بطاقة التعريف البيومترية', 'رقم ب ت و', 'رقم ب.ت.و', 'ب.ت.و'),
  ...written('رقم جواز السفر', 'رقم الجواز', 'رقم جوازك', 'جواز سفرك', 'رقم رخصة السياقة'),
  ...written('رقم الضمان الاجتماعي', 'رقم الانخراط', 'رقم الانخراط في الضمان الاجتماعي'),
  ...written('رقم التسجيل في الضمان الاجتماعي', 'رقم المؤمن', 'رقم المؤمن له', 'رقم المضمون'),
  ...written('الرقم الجبائي', 'رقم التعريف الجبائي', 'المعرف الجبائي', 'رقم المعرف الجبائي'),
  ...written('التعريف الجبائي', 'الرقم الوطني', 'رقم التعريف الوطني', 'المعرف الوطني'),
  ...written('الهوية البنكية', 'رقم التعريف البنكي', 'التعريف البنكي', 'كشف التعريف البنكي'),
  ...written('رقم الحساب', 'رقم الحساب البنكي', 'رقم حسابك', 'الحساب البنكي', 'حسابك البنكي'),
  ...written('رقم الحساب البريدي', 'الحساب البريدي', 'الحساب الجاري البريدي', 'اسم البنك'),
  ...written('الصادرة بتاريخ', 'الصادرة في', 'المسلمة بتاريخ', 'المسلمة في', 'الصادر بتاريخ'),
  ...written('تاريخ الإصدار', 'مكان الإصدار', 'تاريخ التسليم', 'مكان التسليم', 'مسلمة من طرف'),
  ...written('رقم بطاقة الإقامة', 'رقم شهادة الميلاد', 'رقم رخصة العمل', 'كلمة السر'),
];

/** English names of numbers and accounts, for each of the three. */
export const MA_DZ_TN_NUMBER_NAMES = [
  ...JO_PS_LB_NUMBER_NAMES,
  ...numbersOf('CNSS', 'CIN', 'CNIE', 'CNI', 'RIB', 'NIF', 'Residence card', 'Birth certificate'),
  ...['CIN card', 'CIN issue', 'CIN copy', 'Copy of CIN', 'Social insurance number'],
];
/** Papers that are the person's own to give: their date is no card's. */
const DIPLOMAS = ['du diplôme', 'de votre diplôme', 'du certificat', 'de la certification'];

/**
 * The ID fields of one of the three: the shared ones, and the country's own. `named` hold a word such as "number" or
 * name nothing else, so an answer to one is never kept anywhere; `bare` ones are employers or other words elsewhere.
 */
export const numbersOfCountry = (
  people: 'moroccan' | 'algerian' | 'tunisian',
  own: {
    named: { en: readonly string[]; fr: readonly string[]; ar: readonly string[] };
    bare: { latin: readonly string[]; ar: readonly string[] };
    atWork: { fr: readonly string[]; ar: readonly string[] };
  },
): Entry[] => [
  ...FRENCH_AFRICAN_ID_FIELDS,
  only(`${people}-number-names`, [...MA_DZ_TN_NUMBER_NAMES, ...own.named.en], {
    exact: JO_PS_LB_NUMBERS_ALONE,
    except: NUMBERS_AT_WORK,
  }),
  only(`${people}-names`, [...PAPERS, 'Social security'], {
    exact: [...ACCOUNT_NAMES, 'CIN', 'CNSS', 'RIB', 'NIF', ...own.bare.latin],
    except: NUMBERS_AT_WORK,
  }),
  inFrench(`${people}-numbers-french`, [...MA_DZ_TN_NUMBERS_IN_FRENCH, ...own.named.fr], {
    except: DIPLOMAS.flatMap((paper) => [
      `Date de délivrance ${paper}`,
      `Lieu de délivrance ${paper}`,
      `${paper.slice(paper.lastIndexOf(' ') + 1)} délivré par`,
    ]),
  }),
  inFrench(`${people}-names-french`, ["Carte d'identité", 'Passeport', 'Carte nationale'], {
    exact: [
      ...['CIN', 'CNSS', 'NIF', 'Matricule', 'Banque', 'Agence', 'Agence bancaire', 'Compte'],
      ...['Permis de conduire', 'Permis de travail', 'Sécurité sociale', ...own.bare.latin],
    ],
    except: [
      ...['déclarations CNSS', 'déclaration CNSS', 'contrôle des passeports', ...own.atWork.fr],
      ...['impression de passeports', 'compte de résultat'],
    ],
  }),
  {
    ...onlyThere(`${people}-numbers-arabic`, [...MA_DZ_TN_NUMBERS_IN_ARABIC, ...own.named.ar]),
    except: {
      ar: [...IDENTITY_AT_WORK_IN_ARABIC, ...JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC, ...own.atWork.ar],
    },
  },
  onlyThere(
    `${people}-names-arabic`,
    [],
    [
      ...['البطاقة', 'الهوية', 'البنك', 'المصرف', 'جواز السفر', 'الضمان الاجتماعي', 'الوكالة'],
      ...['رخصة السياقة', 'رخصة السياقة رقم', ...own.bare.ar],
    ],
  ),
  ...ARABIC_ID_FIELDS,
];
