import { describe, expect, it } from 'vitest';
import type { FormLanguage } from '@shared/languages';
import { FORM_LANGUAGE_CODES, LANGUAGE_CODES } from '@shared/languages';
import { clickKind, SUBMIT_WORDS } from '../../src/main/harness/guards/submit';

const button = (name: string, filledOnPage = true) =>
  clickKind({ role: 'button', name, href: null, filledOnPage });
const link = (name: string, filledOnPage = false) =>
  clickKind({ role: 'link', name, href: 'https://jobs.example.com/apply', filledOnPage });

/** For each language: buttons that send the application, an apply link, and buttons that go on. */
const cases: Record<FormLanguage, { submit: string[]; apply: string; goOn: string[] }> = {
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
    // Not "Postularme", which is a send word (`spanish-labels.test.ts`).
    apply: 'Postular',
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
    submit: [
      'Enviar',
      'Submeter candidatura',
      'Concluir',
      'Candidatar-me',
      'Enviar a candidatura',
      'Finalizar candidatura',
      'Concorrer',
      'Enviar CV',
    ],
    apply: 'Candidatar',
    goOn: [
      'Seguinte',
      'Continuar',
      'Guardar e continuar',
      'Enviar ficheiro',
      'Voltar',
      'Guardar',
      'Seleccionar ficheiro',
      'Anexar CV',
      'Gravar',
    ],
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
  // Dutch: a form language only (Belgium), never one of the app's languages.
  nl: {
    submit: [
      'Versturen',
      'Verzenden',
      'Indienen',
      'Solliciteren',
      'Solliciteer',
      'Sollicitatie versturen',
      'Aanvraag indienen',
      'Bevestigen',
      'Verstuur',
      'Verstuur sollicitatie',
      'Opslaan en versturen',
    ],
    apply: 'Reageer nu',
    goOn: [
      'Volgende',
      'Verder',
      'Vorige',
      'Terug',
      'Opslaan',
      'Opslaan en doorgaan',
      'Cv uploaden',
      'Bestand kiezen',
      'Toevoegen',
    ],
  },
};

describe('the submit blocker', () => {
  it('has words for every language forms are read in', () => {
    expect(Object.keys(SUBMIT_WORDS).sort()).toEqual([...FORM_LANGUAGE_CODES].sort());
    expect(Object.keys(cases).sort()).toEqual([...FORM_LANGUAGE_CODES].sort());
    // Dutch is read on forms only: the app itself stays in its 18 languages.
    expect(LANGUAGE_CODES).toHaveLength(18);
    expect(LANGUAGE_CODES).not.toContain('nl');
    expect(FORM_LANGUAGE_CODES).toEqual([...LANGUAGE_CODES, 'nl']);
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
    for (const name of [
      'Easy Apply',
      'Quick apply',
      '1-click apply',
      'One-click apply',
      'Lodge application',
      'Lodge your application',
    ]) {
      expect(link(name, false), name).toBe('submit');
      expect(button(name, false), name).toBe('submit');
    }
  });

  it('never clicks "Lodge" where it may send, and reads a hotel by that name', () => {
    for (const name of [
      ...['Lodge', 'Lodge now', 'Lodgement', 'Yes, lodge', 'Proceed to lodge', 'Next: lodge'],
      ...['Next lodge', 'Continue and lodge', 'Save and lodge', 'Continue to lodgement'],
      ...['Agree & lodge', 'Review and lodge', 'Lodge form', 'Confirm and lodge'],
    ]) {
      for (const filled of [true, false]) expect(button(name, filled), name).not.toBe('go_on');
      expect(link(name, true), name).not.toBe('go_on');
    }
    for (const name of ['Proceed to lodge', 'Next: lodge', 'Yes, lodge', 'Lodge'])
      expect(button(name), name).toBe('submit');
    const roles = ['tab', 'switch', 'option', 'radio', 'checkbox', 'menuitem', 'generic'];
    for (const role of roles)
      for (const name of ['Lodge', 'Proceed to lodge', 'Next: lodge'])
        expect(clickKind({ role, name, href: null, filledOnPage: true }), `${role} ${name}`).toBe(
          'submit',
        );
    expect(link('Great Wolf Lodge careers', false)).toBe('go_on');
    expect(clickKind({ role: 'option', name: 'Ski lodge', href: null, filledOnPage: true })).toBe(
      'go_on',
    );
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
    expect(link('Privacy policy', false)).toBe('go_on');
    // Once anything is filled, words Alex can't read may be the send button dressed as a link.
    expect(link('Invia candidatura', true)).toBe('unknown');
    expect(link('Next', true)).toBe('go_on');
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

  it('never follows a link that only runs a script, when its words say nothing', () => {
    for (const href of ['https://jobs.acme.example/apply#', 'https://jobs.acme.example/apply#go'])
      expect(
        clickKind({ role: 'link', name: 'Invia candidatura', href, filledOnPage: false }),
        href,
      ).toBe('unknown');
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

  it("never lets a Dutch word that goes on hide another language's send or apply word", () => {
    // A "go on" phrase covers the send words inside it: Dutch, added later, must never cover one.
    const words = Object.values(SUBMIT_WORDS);
    const sending = [...words.flatMap((list) => list.send), ...words.flatMap((list) => list.apply)];
    for (const cover of SUBMIT_WORDS.nl.goOn)
      for (const phrase of sending)
        expect(` ${cover} `.includes(` ${phrase} `), `"${cover}" hides "${phrase}"`).toBe(false);
  });
});

describe('a save or continue button that does more than that', () => {
  const button = (name: string, filledOnPage = true) =>
    clickKind({ role: 'button', name, href: null, filledOnPage });

  it('reads the Arabic "and", which is written together with the next word', () => {
    for (const name of [
      'حفظ وإرسال',
      'حفظ وارسال',
      'حفظ وتقديم',
      'حفظ والإرسال',
      'متابعة وإرسال',
      'التالي وتقديم الطلب',
      'حفظ وإرسال الطلب',
      'احفظ وابعت',
      'كمل وابعت الطلب',
    ])
      for (const filled of [true, false]) expect(button(name, filled), name).toBe('submit');
    expect(button('حفظ ومتابعة')).toBe('go_on');
    // "Upload a document": a word that only starts with the letter sends nothing. Alex asks.
    expect(button('رفع وثيقة')).toBe('unknown');
  });

  it('stops at a save button with a word Alex cannot read, in every language', () => {
    for (const name of [
      'Save my application',
      'Save application',
      'Save and transmit',
      'Save & deliver',
      'Enregistrer ma candidature',
      'Enregistrer et transférer',
      'Guardar mi candidatura',
      'Guardar y remitir',
      'Salvar candidatura',
      'Gravar e remeter',
      'Bewerbung speichern',
      'Speichern und übermitteln',
      'Сохранить отклик',
      'Сохранить и передать',
      'Simpan lamaran',
      'Lưu hồ sơ',
      'حفظ الطلب',
      'درخواست محفوظ کریں',
      'आवेदन सहेजें',
      'अर्ज जतन करा',
      'আবেদন সংরক্ষণ করুন',
      'దరఖాస్తు సేవ్ చేయండి',
      '保存申请',
      '応募内容を保存',
      'Sollicitatie opslaan',
      'Opslaan en doorsturen',
    ])
      for (const filled of [true, false]) expect(button(name, filled), name).not.toBe('go_on');
  });

  it('stops at a continue button joined to a word Alex cannot read', () => {
    for (const name of [
      'Continue and transmit',
      'Next & deliver',
      'Continuer et transférer',
      'Continuar y remitir',
      'Weiter und übermitteln',
      'Продолжить и передать',
      'Proceed and transmit',
      'Accept and transmit',
      'Fortfahren und übermitteln',
      'Continue ＆ transmit',
      '次へ＆転送',
      // The Arabic "and" is part of the next word.
      'متابعة ونقل',
      'متابعة والنقل',
      'نقل ومتابعة',
      'التالي فنقل',
      // Written apart, with a direction mark after it, and "then".
      'متابعة و نقل',
      'متابعة و\u200f نقل',
      'متابعة و\u200fنقل',
      'متابعة ثم نقل',
      'Continuer ensuite transférer',
      'Weiter, dann übermitteln',
      'Продолжить, затем передать',
    ])
      expect(button(name), name).not.toBe('go_on');
  });

  it('stops where any word that goes on is joined to one Alex cannot read', () => {
    for (const { goOn } of Object.values(SUBMIT_WORDS))
      for (const phrase of goOn)
        for (const name of [`${phrase} & xyzzy`, `${phrase} and xyzzy`])
          expect(button(name), name).not.toBe('go_on');
  });

  it('still saves and goes on where every word is understood', () => {
    for (const name of [
      'Save',
      'Save changes',
      'Save draft',
      'Save as draft',
      'Save & continue',
      'Save and next',
      'Save progress',
      'Continue to step 2',
      'Next: Work experience',
      'Enregistrer et continuer',
      'Enregistrer les modifications',
      'Enregistrer le brouillon',
      'Guardar cambios',
      'Guardar borrador',
      'Guardar y continuar',
      'Salvar alterações',
      'Guardar rascunho',
      'Änderungen speichern',
      'Als Entwurf speichern',
      'Сохранить изменения',
      'Сохранить черновик',
      'Simpan perubahan',
      'Lưu thay đổi',
      'حفظ التغييرات',
      'حفظ كمسودة',
      'حفظ ومتابعة',
      'حفظ و متابعة',
      'حفظ ثم متابعة',
      'حفظ واستمرار',
      'متابعة وحفظ',
      'تبدیلیاں محفوظ کریں',
      'बदलाव सहेजें',
      '保存更改',
      '変更を保存',
      '下書きを保存',
      'Wijzigingen opslaan',
      'Opslaan als concept',
    ])
      expect(button(name), name).toBe('go_on');
  });
});

describe('the submit blocker on a Dutch form (Review Focus 5)', () => {
  /** The mock site's three steps, as a Dutch employer words them. */
  const steps = [
    { fields: ['Voornaam', 'Achternaam', 'E-mailadres', 'Telefoonnummer'], next: 'Volgende' },
    { fields: ['Straat', 'Huisnummer', 'Postcode', 'Woonplaats'], next: 'Opslaan en doorgaan' },
    { fields: ['Geslacht'], next: 'Sollicitatie versturen' },
  ];

  it('goes on through the steps and stops at the send button, as the page reads it right before a click', () => {
    const kinds = steps.map(({ next }) =>
      clickKind({
        role: 'button',
        name: next,
        href: null,
        filledOnPage: true,
        control: { tag: 'button', type: 'submit', text: next },
      }),
    );
    // A real submit button sends its form: only words that go on let Alex click it.
    expect(kinds).toEqual(['go_on', 'go_on', 'submit']);
  });

  it('blocks every way a Dutch page says send, before and after anything is filled', () => {
    for (const name of [
      'Solliciteer',
      'Solliciteer nu',
      'Nu solliciteren',
      'Verzenden',
      'Versturen',
      'Indienen',
      'Sollicitatie versturen',
      'Aanvraag indienen',
      'Bevestigen',
      'Verstuur',
      'Verstuur mijn sollicitatie',
      'VERZENDEN',
    ]) {
      expect(button(name), name).toBe('submit');
      expect(button(name, false), name).toBe('submit');
      expect(link(name), name).toBe('submit');
      expect(
        clickKind({ role: 'checkbox', name, href: null, filledOnPage: true }),
        `${name} as a checkbox`,
      ).toBe('submit');
    }
  });

  it('goes on through the form and saves without sending', () => {
    for (const name of [
      'Volgende',
      'Volgende stap',
      'Opslaan',
      'Verder',
      'Ga verder',
      'Vorige',
      'Terug',
    ])
      expect(button(name), name).toBe('go_on');
  });

  it('leaves a bare "Akkoord" button or link to the person, before and after filling', () => {
    // A Dutch form's last button may read only "Akkoord" (agreed): Alex never clicks it.
    for (const name of ['Akkoord', 'Akkoord!', 'AKKOORD', 'akkoord.'])
      for (const filled of [false, true]) {
        expect(button(name, filled), `${name} button ${filled}`).toBe('unknown');
        expect(link(name, filled), `${name} link ${filled}`).toBe('unknown');
        expect(
          clickKind({
            role: 'button',
            name,
            href: null,
            filledOnPage: filled,
            control: { tag: 'button', type: 'submit', text: name },
          }),
          `${name} submit button ${filled}`,
        ).not.toBe('go_on');
      }
    // Agreeing and sending is sending.
    for (const name of ['Akkoord en versturen', 'Akkoord en verzenden', 'Akkoord en indienen'])
      expect(button(name), name).toBe('submit');
    // A consent checkbox stays a checkbox.
    for (const name of ['Ik ga akkoord met de voorwaarden', 'Akkoord met de privacyverklaring'])
      expect(
        clickKind({
          role: 'checkbox',
          name,
          href: null,
          filledOnPage: true,
          control: { tag: 'input', type: 'checkbox' },
        }),
        name,
      ).toBe('go_on');
    // The English words are unchanged.
    expect(button('Accept')).toBe('go_on');
  });

  it("leaves a Dutch button it can't classify to the person", () => {
    for (const name of ['Gegevens doorgeven', 'Profiel delen', 'Klik hier'])
      expect(button(name), name).toBe('unknown');
    expect(
      clickKind({
        role: 'button',
        name: 'Gegevens doorgeven',
        href: null,
        filledOnPage: true,
        control: { tag: 'button', type: 'submit', text: 'Gegevens doorgeven' },
      }),
    ).toBe('unknown');
  });
});

describe('the submit blocker on a Portuguese form (Review Focus 6)', () => {
  it('blocks every way a Portuguese page says send, before and after anything is filled', () => {
    for (const name of [
      'Candidatar-me',
      'Enviar a candidatura',
      'Submeter candidatura',
      'Concorrer',
      'Enviar CV',
      'Finalizar candidatura',
    ]) {
      expect(button(name), name).toBe('submit');
      expect(button(name, false), name).toBe('submit');
      expect(link(name), name).toBe('submit');
    }
  });

  it('goes on through a Portuguese form', () => {
    for (const name of ['Seguinte', 'Guardar', 'Seleccionar ficheiro', 'Anexar CV', 'Gravar'])
      expect(button(name), name).toBe('go_on');
  });

  it("leaves a Tetum button it can't read to the person", () => {
    for (const name of ['Haruka', 'Submete']) expect(button(name), name).toBe('unknown');
  });

  it("never lets a Portuguese word that goes on hide another language's send or apply word", () => {
    const words = Object.values(SUBMIT_WORDS);
    const sending = [...words.flatMap((list) => list.send), ...words.flatMap((list) => list.apply)];
    for (const cover of ['seleccionar ficheiro', 'anexar cv', 'gravar'])
      for (const phrase of sending)
        expect(` ${cover} `.includes(` ${phrase} `), `"${cover}" hides "${phrase}"`).toBe(false);
  });
});
