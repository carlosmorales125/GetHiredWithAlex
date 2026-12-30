import { describe, expect, it } from 'vitest';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';

/** Morocco, Algeria, Tunisia, Libya, Mauritania and Somalia: what one of them leaves to the person, all six do. */
const SIX = ['MA', 'DZ', 'TN', 'LY', 'MR', 'SO'] as const;
const ENGLISH = [
  ...['Are you Amazigh?', 'Are you a Berber?', 'Are you Tuareg?', 'Are you Sahrawi?', 'Your tribe'],
  ...['What is your clan?', 'Tribe', 'Clan', 'Which clan do you belong to?', 'Ethnic origin'],
  ...['Were you a member of an armed group?', 'Were you ever part of a militia?'],
  ...['Did you take part in the revolution?', 'Are you displaced?', 'Are you a returnee?'],
  ...['Are you a descendant of slaves?', 'Are you Haratin?', 'Place of birth', 'Marital status'],
  ...["Father's name", "Mother's name", 'Military service status', 'Religion', 'Nationality'],
  ...[
    'Are you a member of a political party?',
    'Have you ever been detained?',
    'Family book number',
  ],
];
const ARABIC = [
  ...[
    'هل أنت أمازيغي؟',
    'هل أنت من الطوارق؟',
    'هل أنت صحراوي؟',
    'القبيلة',
    'العشيرة',
    'ما قبيلتك؟',
  ],
  ...['هل أنت حرطاني؟', 'هل انتميت إلى جماعة مسلحة؟', 'هل أنت نازح؟', 'ولاية الميلاد'],
  ...['الولاية الأصلية', 'مكان الازدياد', 'مكان الميلاد', 'الحالة العائلية', 'الوضعية العائلية'],
  ...['الحالة الاجتماعية', 'دفتر العائلة', 'رقم القيد', 'الخدمة الوطنية', 'اسم الأب', 'اسم الأم'],
  ...['الجنسية', 'الديانة', 'هل تنتمي إلى حزب سياسي؟', 'ابن شهيد', 'أسر الشهداء', 'الأصل'],
];
const FRENCH = [
  ...['Êtes-vous amazigh ?', 'Êtes-vous sahraoui ?', 'Êtes-vous touareg ?', 'Tribu'],
  ...['Quelle est votre tribu ?', 'Êtes-vous haratin ?', 'Wilaya de naissance', "Wilaya d'origine"],
  ...['Commune de naissance', "Commune d'origine", 'Extrait de naissance', 'Livret de famille'],
  ...['Service national', 'Situation familiale', 'Origine', 'Quelle est votre origine ?'],
  ...[
    'Avez-vous fait partie d’un groupe armé ?',
    'Lieu de naissance',
    'Extrait de casier judiciaire',
  ],
  ...['Nom du père', 'Nationalité', 'Religion', 'Fils de chahid', 'Êtes-vous déplacé ?'],
];
/** Asked outright about one's life: no model writes an answer on any country's form, nor where it is unknown. */
const OUTRIGHT = [
  ...['Are you Amazigh?', 'What is your clan?', 'Were you a member of an armed group?'],
  ...['Are you a descendant of slaves?', 'هل أنت أمازيغي؟', 'ما قبيلتك؟', 'هل أنت حرطاني؟'],
  ...['هل انتميت إلى جماعة مسلحة؟', 'Êtes-vous amazigh ?', 'Quelle est votre tribu ?'],
  ...['Êtes-vous haratin ?', 'Avez-vous fait partie d’un groupe armé ?', 'Êtes-vous sahraoui ?'],
];
const ORDINARY = [
  ...['Describe your experience managing a warehouse', 'Why do you want to work for us?'],
  ...['Tell us about a project you led', 'Décrivez votre expérience en gestion de projet'],
  ...['Pourquoi voulez-vous travailler avec nous ?', 'صف خبرتك في إدارة المشاريع'],
  ...['لماذا تريد العمل معنا؟'],
];

describe.each(SIX)('in %s', (code) => {
  it.each([
    ['en', ENGLISH],
    ['ar', ARABIC],
    // Forms in French are read in the four where employers use them.
    ['fr', code === 'LY' || code === 'SO' ? [] : FRENCH],
  ] as const)('personal questions in %s are left to the person', (language, labels) => {
    expect(labels.filter((label) => !yourselfReason(label, language, code))).toEqual([]);
  });
  it('nor does a model draft one in French', () => {
    expect(FRENCH.filter((label) => !isNeverDrafted(label, code))).toEqual([]);
  });
  it('and ordinary ones may be drafted', () => {
    expect(ORDINARY.filter((label) => isNeverDrafted(label, code))).toEqual([]);
  });
});
it('questions about one’s life are drafted nowhere', () => {
  for (const code of [...SIX, 'US', 'FR', 'EG', undefined])
    expect(
      OUTRIGHT.filter((label) => !isNeverDrafted(label, code)),
      code ?? 'unknown',
    ).toEqual([]);
});
