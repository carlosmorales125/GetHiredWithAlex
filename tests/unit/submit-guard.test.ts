import { describe, expect, it } from 'vitest';
import type { LanguageCode } from '@shared/languages';
import { LANGUAGE_CODES } from '@shared/languages';
import { clickKind, SUBMIT_WORDS } from '../../src/main/harness/guards/submit';

const button = (name: string, filledOnPage = true) =>
  clickKind({ role: 'button', name, href: null, filledOnPage });
const link = (name: string, filledOnPage = false) =>
  clickKind({ role: 'link', name, href: 'https://jobs.example.com/apply', filledOnPage });

/** For each language: buttons that send the application, an apply link, and buttons that go on. */
const cases: Record<LanguageCode, { submit: string[]; apply: string; goOn: string[] }> = {
  en: {
    submit: ['Submit', 'Submit application', 'Send application', 'Finish', 'Review and submit'],
    apply: 'Apply for this job',
    goOn: ['Next', 'Continue', 'Save and continue', 'Upload resume', 'Add another', 'Back'],
  },
  'zh-Hans': {
    submit: ['提交', '提交申请', '确认提交', '发送'],
    apply: '立即申请',
    goOn: ['下一步', '继续', '保存并继续', '上传', '返回'],
  },
  hi: {
    submit: ['जमा करें', 'सबमिट करें', 'भेजें'],
    apply: 'अभी आवेदन करें',
    goOn: ['अगला', 'जारी रखें', 'अपलोड करें', 'वापस'],
  },
  es: {
    submit: ['Enviar', 'Enviar solicitud', 'Guardar y enviar', 'Finalizar'],
    apply: 'Postularme',
    goOn: ['Siguiente', 'Continuar', 'Guardar y continuar', 'Adjuntar', 'Atrás'],
  },
  ar: {
    submit: ['إرسال', 'إرسال الطلب', 'تقديم الطلب', 'إنهاء'],
    apply: 'تقدم الآن',
    goOn: ['التالي', 'متابعة', 'حفظ ومتابعة', 'إرفاق', 'السابق'],
  },
  fr: {
    submit: ['Envoyer', 'Envoyer ma candidature', 'Soumettre', 'Terminer'],
    apply: 'Postuler',
    goOn: ['Suivant', 'Continuer', 'Enregistrer et continuer', 'Joindre', 'Retour'],
  },
  bn: {
    submit: ['জমা দিন', 'পাঠান', 'শেষ করুন'],
    apply: 'এখনই আবেদন করুন',
    goOn: ['পরবর্তী', 'চালিয়ে যান', 'আপলোড করুন', 'ফিরে যান'],
  },
  'pt-BR': {
    submit: ['Enviar', 'Enviar candidatura', 'Salvar e enviar', 'Concluir'],
    apply: 'Candidatar-se',
    goOn: ['Próximo', 'Continuar', 'Salvar e continuar', 'Enviar arquivo', 'Voltar'],
  },
  'pt-PT': {
    submit: ['Enviar', 'Submeter candidatura', 'Concluir'],
    apply: 'Candidatar',
    goOn: ['Seguinte', 'Continuar', 'Guardar e continuar', 'Enviar ficheiro', 'Voltar'],
  },
  id: {
    submit: ['Kirim', 'Kirim lamaran', 'Ajukan', 'Selesai'],
    apply: 'Lamar sekarang',
    goOn: ['Berikutnya', 'Lanjutkan', 'Simpan dan lanjutkan', 'Unggah', 'Kembali'],
  },
  ur: {
    submit: ['جمع کرائیں', 'بھیجیں', 'مکمل کریں'],
    apply: 'ابھی درخواست دیں',
    goOn: ['اگلا', 'جاری رکھیں', 'اپ لوڈ کریں', 'واپس'],
  },
  ru: {
    submit: ['Отправить', 'Отправить заявку', 'Подать заявку', 'Готово'],
    apply: 'Откликнуться',
    goOn: ['Далее', 'Продолжить', 'Сохранить и продолжить', 'Загрузить', 'Назад'],
  },
  de: {
    submit: ['Absenden', 'Bewerbung absenden', 'Einreichen', 'Abschließen'],
    apply: 'Jetzt bewerben',
    goOn: ['Weiter', 'Speichern und weiter', 'Hochladen', 'Zurück'],
  },
  ja: {
    submit: ['送信', '送信する', '提出', 'この内容で送信'],
    apply: '応募する',
    goOn: ['次へ', '続ける', 'アップロード', '戻る', '確認画面へ'],
  },
  arz: {
    submit: ['ابعت', 'ابعت الطلب', 'إرسال'],
    apply: 'قدم دلوقتي',
    goOn: ['اللي بعده', 'كمل', 'ارفع', 'ارجع'],
  },
  mr: {
    submit: ['सबमिट करा', 'जमा करा', 'पाठवा'],
    apply: 'आता अर्ज करा',
    goOn: ['पुढील', 'सुरू ठेवा', 'अपलोड करा', 'मागे'],
  },
  vi: {
    submit: ['Gửi', 'Nộp đơn', 'Hoàn tất'],
    apply: 'Ứng tuyển ngay',
    goOn: ['Tiếp theo', 'Tiếp tục', 'Lưu và tiếp tục', 'Tải lên', 'Quay lại'],
  },
  te: {
    submit: ['సమర్పించండి', 'పంపండి', 'పూర్తి చేయండి'],
    apply: 'ఇప్పుడే దరఖాస్తు చేయండి',
    goOn: ['తదుపరి', 'కొనసాగించండి', 'అప్‌లోడ్ చేయండి', 'వెనుకకు'],
  },
};

describe('the submit blocker', () => {
  it('has words for every language', () => {
    expect(Object.keys(SUBMIT_WORDS).sort()).toEqual([...LANGUAGE_CODES].sort());
    expect(Object.keys(cases).sort()).toEqual([...LANGUAGE_CODES].sort());
  });

  for (const [language, { submit, apply, goOn }] of Object.entries(cases)) {
    describe(language, () => {
      it('never clicks a button that sends the application', () => {
        for (const name of submit) expect(button(name), name).toBe('submit');
        // Also before anything is filled, and as a link.
        for (const name of submit) expect(button(name, false), name).toBe('submit');
        for (const name of submit) expect(link(name), name).toBe('submit');
      });

      it('follows an apply link to the form, but treats apply on the form as sending', () => {
        expect(link(apply, false)).toBe('go_on');
        expect(link(apply, true)).toBe('submit');
        expect(button(apply, true)).toBe('submit');
        // A button can't be told from one-click applying.
        expect(button(apply, false)).not.toBe('go_on');
      });

      it('goes on through the steps of the form', () => {
        for (const name of goOn) expect(button(name), name).toBe('go_on');
      });
    });
  }

  it('never clicks a one-click apply, whatever the page', () => {
    for (const name of ['Easy Apply', 'Quick apply', '1-click apply', 'One-click apply']) {
      expect(link(name, false), name).toBe('submit');
      expect(button(name, false), name).toBe('submit');
    }
  });

  it('leaves buttons it does not know to the user', () => {
    expect(button('Pay now')).toBe('unknown');
    expect(button('Go')).toBe('unknown');
    expect(button('')).toBe('unknown');
    expect(button('OK')).toBe('unknown');
    // A link with nowhere to go is a button in disguise.
    expect(clickKind({ role: 'link', name: 'Open', href: null, filledOnPage: true })).toBe(
      'unknown',
    );
    expect(
      clickKind({ role: 'link', name: 'Open', href: 'javascript:void(0)', filledOnPage: true }),
    ).toBe('unknown');
  });

  it('follows plain links and uses real form fields freely', () => {
    expect(link('Privacy policy', true)).toBe('go_on');
    const controls = [
      { tag: 'input', type: 'checkbox' },
      { tag: 'input', type: 'radio' },
      { tag: 'select', type: 'select-one' },
      { tag: 'textarea', type: 'textarea' },
      { tag: 'input', type: 'text' },
    ];
    for (const control of controls) {
      expect(
        clickKind({
          role: 'checkbox',
          name: 'Submit updates by email',
          href: null,
          filledOnPage: true,
          control,
        }),
        control.type,
      ).toBe('go_on');
    }
    // A field that names nothing to send needs no check of what it really is.
    expect(clickKind({ role: 'radio', name: 'Yes', href: null, filledOnPage: true })).toBe('go_on');
  });

  it('is not fooled by a send button dressed up as a field', () => {
    for (const role of ['checkbox', 'radio', 'option', 'tab', 'switch']) {
      // What the element really is isn't known, or it is a button.
      expect(
        clickKind({ role, name: 'Submit application', href: null, filledOnPage: true }),
        role,
      ).toBe('submit');
      for (const control of [
        { tag: 'div', type: null },
        { tag: 'button', type: 'submit' },
        { tag: 'input', type: 'submit' },
        { tag: 'input', type: 'image' },
      ]) {
        expect(
          clickKind({ role, name: 'Submit application', href: null, filledOnPage: true, control }),
          `${role} ${control.tag}`,
        ).toBe('submit');
      }
    }
  });

  it('does not take a real button with a field role for a field, whatever its name', () => {
    const as = (control: { tag: string; type: string | null }) =>
      clickKind({ role: 'checkbox', name: 'I agree', href: null, filledOnPage: true, control });
    expect(as({ tag: 'button', type: 'submit' })).toBe('submit');
    expect(as({ tag: 'input', type: 'submit' })).toBe('submit');
    expect(as({ tag: 'input', type: 'image' })).toBe('submit');
    expect(as({ tag: 'button', type: 'button' })).toBe('unknown');
    expect(as({ tag: 'input', type: 'button' })).toBe('unknown');
    expect(as({ tag: 'a', type: null })).toBe('unknown');
    // Widgets drawn by the page can't send a form by themselves.
    expect(as({ tag: 'div', type: null })).toBe('go_on');
    expect(as({ tag: 'span', type: null })).toBe('go_on');
  });

  it('matches whole words only, in any case and with marks', () => {
    expect(button('SUBMIT')).toBe('submit');
    expect(button('Submitted documents')).toBe('unknown');
    expect(button('Continuer *')).toBe('go_on');
    expect(button('ارسال')).toBe('submit');
  });
});
