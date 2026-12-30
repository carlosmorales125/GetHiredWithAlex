import { describe, expect, it } from 'vitest';
import type { FormLanguage } from '@shared/languages';
import { YES_NO } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { asksOnlyKept } from '../../src/main/fill/yes-no-questions';
import { fullProfile } from '../fixtures/forms/common-fields';

const now = new Date('2026-12-15T12:00:00Z');
const kind = (label: string, language: FormLanguage, jobCountry: string | null) => {
  const { yes, no } = YES_NO[language];
  const field = {
    ref: 'e1',
    label,
    type: 'radio' as const,
    required: true,
    options: [yes[0]!, no[0]!],
  };
  return resolveField(field, { items: fullProfile, bank: () => null, language, now, jobCountry })
    .kind;
};
type Labels = Partial<Record<FormLanguage, string[]>>;

/** "Do you need a permit?", "Have you none?", "Is it temporary?", "Do you refuse to move?", two questions in one. */
const NEVER: Labels = {
  de: [
    'Benötigen Sie eine Arbeitserlaubnis?',
    'Fehlt Ihnen eine Arbeitserlaubnis?',
    'Ist Ihre Arbeitserlaubnis befristet?',
    'Benötigen Sie Unterstützung beim Umzug?',
    'Ist ein Umzug für Sie ausgeschlossen?',
    'Haben Sie eine Arbeitserlaubnis sowie einen Führerschein?',
    'Haben Sie eine Arbeitserlaubnis oder einen deutschen Pass?',
    'Sind Sie bereit umzuziehen oder zu reisen?',
    'Brauchen Sie kein Visumsponsoring?',
  ],
  'pt-BR': [
    'Você precisa de autorização de trabalho?',
    'Você está disposto a mudar de cidade ou viajar?',
  ],
  'pt-PT': [
    'Necessita de autorização de trabalho?',
    'Nunca teve autorização de trabalho em Portugal?',
    'A sua autorização de trabalho é temporária?',
  ],
  id: [
    'Apakah Anda memerlukan izin kerja?',
    'Apakah Anda belum memiliki izin kerja?',
    'Apakah izin kerja Anda sementara?',
    'Apakah Anda keberatan pindah?',
    'Apakah Anda bersedia pindah atau bepergian?',
  ],
  vi: [
    'Bạn có cần giấy phép lao động không?',
    'Bạn chưa có giấy phép lao động?',
    'Bạn không muốn chuyển nơi ở?',
    'Bạn không cần bảo lãnh visa?',
  ],
  ru: [
    'Нужно ли вам разрешение на работу?',
    'Вам требуется разрешение на работу?',
    'Переезд невозможен?',
    'Есть ли у вас разрешение на работу, а также медкнижка?',
  ],
  ar: [
    'هل تحتاج إلى تصريح العمل؟',
    'هل أنت غير مصرح لك بالعمل في مصر؟',
    'هل ليس لديك تصريح العمل؟',
    'هل ترفض الانتقال؟',
    'هل أنت مصرح لك بالعمل في مصر وعمرك فوق 21 سنة؟',
    'هل أنت مصرح لك بالعمل في مصر ولديك سيارة؟',
    'هل أنت مستعد للانتقال أو السفر؟',
  ],
  hi: ['क्या आपको वर्क परमिट की आवश्यकता है?', 'क्या आप स्थानांतरण या यात्रा के लिए तैयार हैं?'],
  mr: ['तुम्हाला वर्क परमिटची गरज आहे का?', 'तुमच्याकडे वर्क परमिट नाही का?'],
  bn: ['আপনার কি ওয়ার্ক পারমিট দরকার?', 'আপনার কি ওয়ার্ক পারমিট নেই?'],
  te: ['మీకు వర్క్ పర్మిట్ అవసరమా?', 'మీకు వర్క్ పర్మిట్ లేదా?'],
  ur: ['کیا آپ کو ورک پرمٹ کی ضرورت ہے؟', 'کیا آپ کے پاس ورک پرمٹ نہیں ہے؟'],
  ja: [
    '就労許可が必要ですか？',
    '就労資格がありませんか？',
    'ビザスポンサーは不要ですか？',
    '転居は不可能ですか？',
    '就労許可と運転免許はありますか？',
    '転居や出張は可能ですか？',
  ],
  'zh-Hans': [
    '您需要工作许可吗？',
    '您是否没有工作许可？',
    '您是否拒绝异地工作？',
    '您是否不接受调动？',
    '是否接受搬迁和出差？',
    '您是否持有工作许可和驾照？',
    '您是否不需要签证担保？',
  ],
  es: [
    '¿Carece de permiso de trabajo?',
    '¿Nunca ha tenido permiso para trabajar en los Estados Unidos?',
    '¿Su permiso de trabajo es temporal?',
    '¿Requiere ayuda para reubicarse?',
    '¿Tiene permiso de trabajo, además de carné de conducir?',
    '¿Necesita permiso de trabajo?',
    '¿Está dispuesto a mudarse o viajar?',
  ],
  fr: [
    'Refusez-vous de déménager ?',
    "Avez-vous besoin d'une aide pour déménager ?",
    'Êtes-vous prêt à déménager à vos frais ?',
    'Êtes-vous prêt à déménager ou à voyager ?',
    'Avez-vous besoin d’un permis de travail ?',
  ],
  nl: ['Weiger je te verhuizen?', 'Ben je bereid om te verhuizen of te reizen?'],
  en: [
    'Can you work in the US if no sponsorship is offered?',
    'Can you legally work for us if no visa sponsorship is offered?',
    'Would you work for us if no sponsorship is offered?',
    'Do you have a green card, or do you require sponsorship?',
    'Do you have H-1B sponsorship now?',
    'Do you reside in the US now, or are you authorized to work in the US?',
    'Do you live in the US? Are you authorized to work in the US?',
    'Can you be in the office or would you have to relocate?',
    'Are you ready to move now or would you have to relocate for the job?',
    'Do you have to relocate for this position?',
    'Is relocation necessary?',
    'Is relocation required for you?',
    'Would you be willing to move if no relocation is offered?',
    'Is your employer authorized to work in the US?',
    'Are you willing to relocate at Your Own Cost?',
    'Are you willing to relocate at Short Notice?',
    'Are you willing to relocate for Lower Pay?',
    'Are you willing to relocate for Half Your Salary?',
    'Are you willing to relocate for Night Shift?',
    'Are you willing to relocate for Bond Period?',
    'Are you willing to relocate to Austin Before January?',
    'Are you willing to relocate to Dallas Self Funded?',
    'Are you willing to relocate to Dallas Self-Funded?',
    'Are you willing to relocate to Dallas, TX. Own Car?',
    'Are you willing to relocate to Dallas, Own Car?',
    'Are you authorized to work in the United States Permanently?',
    'Are you authorized to work in the United States Indefinitely?',
    'Are you authorized to work in the United States Unrestricted?',
    'Are you authorized to work at Heights?',
    'Are you authorized to work in Confined Spaces?',
    'Are you authorized to work for Government Contractors?',
    'Are you legally eligible to work in Canada Permanently?',
    'Are you legally authorized to work in the United States without restriction?',
    'Are you required to relocate?',
    'Do you need a work permit?',
    'Is your work authorization temporary?',
    'Will your work authorization expire?',
    'Are you authorized to work in the US through OPT?',
    'Are you able to work in Extreme Heat?',
    'Do you require no sponsorship?',
    'Do you currently have employer sponsorship?',
    'Are you able to move heavy loads for this position?',
    'Are you ok to relocate every year?',
    'Are you willing to relocate to Remote Areas?',
    'Are you willing to relocate to Texas on Your Dime?',
  ],
};
/** Plain questions as forms put them: they fill. */
const PLAIN: Labels = {
  en: [
    'Are you at least 18 years of age? (Yes/No)',
    'Are you 18 years of age or older? Yes or No',
    'Are you at least eighteen (18) years of age?',
    'Are you at least 18 years of age at the time of application?',
    'Are you at least 18 years of age as of today?',
    'Are you at least 18 years of age (required for this position)?',
    'Are you at least 18 years of age to work in this position?',
    'Do you meet the minimum age requirement of 18 years?',
    'Age Verification: Are you at least 18 years old?',
    'Have you completed 18 years of age?',
    'Are you legally authorized to work in the United States on a full-time basis?',
    'Are you legally authorized to work in the United States for our company?',
    'Are you legally authorized to work in the United States for Acme Corp?',
    'Are you legally authorized to work in the United States? (Yes/No)',
    'Please select whether you are authorized to work in the United States.',
    'Will you now or in the future require sponsorship for employment visa status (e.g. H-1B, TN, O-1, E-3)?',
    'Will you now or in the future require immigration sponsorship from Acme?',
    'Do you or will you require visa sponsorship to be employed in the United States?',
    'Will you ever require sponsorship?',
    'Do you require Skilled Worker visa sponsorship?',
    'Do you need sponsorship for a Skilled Worker visa?',
    'Do you require Tier 2 sponsorship?',
    'Do you require LMIA sponsorship?',
    'Are you willing to relocate within the United States?',
    'Are you willing to relocate within Canada?',
    'Are you willing to relocate anywhere in the US?',
    'Are you willing to relocate to another city?',
    'Are you willing to relocate for the right opportunity?',
    'Are you able and willing to relocate?',
    'Are you interested in relocation?',
    'Are you currently located in or willing to relocate to Austin, TX?',
    'Are you able to relocate to Seattle, Washington for this role?',
    'Are you willing to relocate to bangalore?',
    'Are you ready to relocate to Hyderabad / Pune?',
    'Are you open to relocate to Gurgaon/Noida?',
    'Are you ok to relocate to Chennai?',
    'Willing to relocate (Y/N)',
    'Are you willing to relocate PAN India?',
    'Ready to relocate anywhere in India?',
    'Is visa sponsorship required?',
    'Are you willing to relocate to the San Francisco Bay Area?',
  ],
  de: [
    'Sind Sie mindestens 18 Jahre alt? (Ja/Nein)',
    'Haben Sie eine gültige Arbeitserlaubnis?',
    'Benötigen Sie jetzt oder in der Zukunft ein Visumsponsoring?',
    'Sind Sie bereit zu einem Umzug?',
  ],
  es: [
    '¿Eres mayor de 18 años? (Sí/No)',
    '¿Tienes permiso de trabajo? Sí / No',
    '¿Está autorizado para trabajar en los Estados Unidos?',
    '¿Necesita patrocinio de visa?',
    '¿Está dispuesto a reubicarse?',
  ],
  fr: [
    'Avez-vous plus de 18 ans ? Oui / Non',
    "Êtes-vous âgé(e) d'au moins 18 ans ?",
    'Êtes-vous âgé de 18 ans et plus ?',
    'Êtes-vous autorisé à travailler aux États-Unis ?',
    'Êtes-vous prêt à déménager ?',
  ],
  'pt-BR': [
    'Tem 18 anos ou mais? (Sim/Não)',
    'Você tem autorização de trabalho?',
    'Você precisa de patrocínio de visto?',
    'Você está disposto a mudar de cidade?',
  ],
  id: [
    'Apakah Anda berusia 18 tahun ke atas?',
    'Apakah Anda memiliki izin kerja?',
    'Apakah Anda bersedia pindah?',
  ],
  vi: [
    'Bạn từ 18 tuổi trở lên phải không?',
    'Bạn có giấy phép lao động không?',
    'Bạn có sẵn sàng chuyển nơi ở không?',
  ],
  ru: [
    'Вам больше 18 лет? (Да/Нет)',
    'Есть ли у вас разрешение на работу?',
    'Готовы ли вы на переезд?',
  ],
  ar: [
    'هل يزيد عمرك عن 18 سنة؟',
    'هل يبلغ عمرك 18 عاما على الأقل؟',
    'هل لديك تصريح العمل؟',
    'هل يمكنك الانتقال؟',
  ],
  hi: ['क्या आपने 18 वर्ष पूरे कर लिए हैं?', 'क्या आपके पास वर्क परमिट है?', 'क्या आप स्थानांतरण के लिए तैयार हैं?'],
  mr: ['तुमच्याकडे वर्क परमिट आहे का?'],
  bn: ['আপনার কি ওয়ার্ক পারমিট আছে?'],
  te: ['మీకు 18 సంవత్సరాలు నిండాయా?', 'మీకు వర్క్ పర్మిట్ ఉందా?'],
  ur: ['کیا آپ کے پاس ورک پرمٹ ہے؟'],
  ja: [
    '満18歳以上ですか？（はい・いいえ）',
    '就労許可をお持ちですか？',
    'ビザスポンサーは必要ですか？',
    '転居は可能ですか？',
  ],
  'zh-Hans': [
    '您年满18岁了吗？',
    '您是否持有工作许可？',
    '您是否需要签证担保？',
    '您是否愿意搬迁？',
  ],
  nl: ['Ben je 18 jaar of ouder? (Ja/Nee)', 'Ben je bereid om te verhuizen?'],
};
const rows = (labels: Labels) =>
  Object.entries(labels).map(([language, all]) => [language as FormLanguage, all] as const);

describe('yes or no questions the review found', () => {
  it.each(rows(NEVER))('asks more or the opposite, never answered (%s)', (language, labels) => {
    for (const country of ['US', 'DE', 'EG', null])
      expect(
        labels.filter((label) => kind(label, language, country) === 'fill'),
        String(country),
      ).toEqual([]);
  });
  it.each(rows(PLAIN))('plain ones still fill (%s)', (language, labels) => {
    expect(labels.filter((label) => kind(label, language, 'US') !== 'fill')).toEqual([]);
  });
  // `fullProfile` saves the permission for the US alone, so on these only the reading is tested.
  it.each([
    'Will you require visa sponsorship to work in the UK, now or in the future?',
    'Do you require a Certificate of Sponsorship to work in the UK?',
  ])('plain ones on another country are read: %s', (label) => {
    expect(asksOnlyKept('sponsorship', label)).toBe(true);
  });
});
