import type { FormLanguage } from '@shared/languages';
import { normalizeLabel } from '../../fill/field-labels';

interface Words {
  /** Buttons and links that send the application. Never clicked by Alex, wherever they are. */
  send: readonly string[];
  /** Applying: a link that opens the form on a page Alex hasn't filled, else sending. */
  apply: readonly string[];
  /** Buttons that only move through the form. A send word inside one of these doesn't count. */
  goOn: readonly string[];
  /**
   * Buttons and links Alex never clicks, though they send nothing by their words alone: a form's
   * last button may read only this ("Akkoord"). Left to the user, unless a "go on" phrase holds
   * them; a field with such a label (a consent checkbox) is still a field.
   */
  ask?: readonly string[];
}

/**
 * Written by hand, for each language Alex speaks or reads forms in (Dutch). Rule 4: Alex never
 * submits an application. This is the check in code; prompts only repeat it. A button that is in
 * none of these lists is left to the user, so a missing word makes Alex ask, never click.
 */
export const SUBMIT_WORDS: Record<FormLanguage, Words> = {
  en: {
    send: [
      'submit',
      'submit application',
      'send',
      'send application',
      'finish',
      'finish application',
      'complete',
      'complete application',
      'confirm',
      'done',
      'easy apply',
      'quick apply',
      '1-click apply',
      'one-click apply',
      'one click apply',
      // Australia and New Zealand.
      'lodge application',
      'lodge my application',
      'lodge your application',
    ],
    apply: ['apply', 'apply now', 'apply for this job', 'apply for this position', 'apply here'],
    goOn: [
      'next',
      'next step',
      'continue',
      'proceed',
      'save',
      'save and continue',
      'save & continue',
      'save as draft',
      'save for later',
      'back',
      'previous',
      'add',
      'add another',
      'add more',
      'upload',
      'upload resume',
      'upload file',
      'attach',
      'attach resume',
      'choose file',
      'select file',
      'browse',
      'remove',
      'delete',
      'edit',
      'cancel',
      'close',
      'yes',
      'no',
      'accept',
      'accept all',
      'reject all',
      'start',
      'start application',
      'begin application',
      'get started',
      'show more',
      'skip',
    ],
  },
  'zh-Hans': {
    send: ['提交', '提交申请', '确认提交', '发送', '投递', '完成', '一键申请'],
    apply: ['申请', '立即申请', '申请职位', '申请该职位'],
    goOn: [
      '下一步',
      '继续',
      '保存并继续',
      '保存',
      '上一步',
      '返回',
      '添加',
      '上传',
      '选择文件',
      '删除',
      '编辑',
      '取消',
      '关闭',
      '是',
      '否',
      '接受',
      '开始',
    ],
  },
  hi: {
    send: ['जमा करें', 'सबमिट करें', 'सबमिट', 'भेजें', 'पूरा करें', 'पुष्टि करें'],
    apply: ['आवेदन करें', 'अभी आवेदन करें'],
    goOn: [
      'अगला',
      'आगे',
      'जारी रखें',
      'सहेजें',
      'पीछे',
      'वापस',
      'जोड़ें',
      'अपलोड करें',
      'अपलोड',
      'फ़ाइल चुनें',
      'हटाएं',
      'संपादित करें',
      'रद्द करें',
      'बंद करें',
      'हाँ',
      'नहीं',
      'स्वीकार करें',
    ],
  },
  es: {
    send: [
      'enviar',
      'enviar solicitud',
      'enviar candidatura',
      'presentar',
      'presentar solicitud',
      'finalizar',
      'completar',
      'confirmar',
      'terminar',
      'listo',
      'envía',
      'envia',
      'enviá',
      'envíanos',
      'envianos',
      // "Postularme" and "Inscribirme" (apply, sign me up) are the form's own button, and on the
      // large job boards send a saved profile at once, as "Candidatar-me" and "Easy apply" do.
      'postularme',
      'me postulo',
      'quiero postular',
      'inscribirme',
      'inscribirme en esta oferta',
      'solicitud sencilla',
      'solicitud rápida',
      'solicitud rapida',
      'postulación rápida',
      'postulacion rapida',
      'inscripción rápida',
      'inscripcion rapida',
      'aplicación rápida',
      'aplicacion rapida',
      'registrar postulación',
      'registrar postulacion',
      'registrar candidatura',
      'registrar solicitud',
    ],
    // "Aplicar" sends as often as it opens the form: as a button it is never clicked, and as a
    // link only before anything is filled.
    apply: [
      'postular',
      'postularse',
      'postúlate',
      'postulate',
      'postula aquí',
      'postula ahora',
      'aplicar',
      'aplica ahora',
      'aplica aquí',
      'aplica ya',
      'solicitar',
      'inscribirse',
      'inscríbete',
      'inscribete',
    ],
    goOn: [
      'siguiente',
      'continuar',
      'guardar y continuar',
      'guardar',
      'atrás',
      'anterior',
      'volver',
      'añadir',
      'agregar',
      'subir',
      'subir archivo',
      'cargar',
      'adjuntar',
      'seleccionar archivo',
      'eliminar',
      'quitar',
      'editar',
      'cancelar',
      'cerrar',
      'sí',
      'no',
      'aceptar todo',
      'aceptar todas',
      'aceptar cookies',
      'aceptar las cookies',
      'aceptar todas las cookies',
      'empezar',
      'comenzar',
    ],
    // "Aceptar" is Spanish for "OK": a form's last button, or its "Send it?" question's.
    ask: ['aceptar'],
  },
  ar: {
    send: ['إرسال', 'أرسل', 'إرسال الطلب', 'تقديم', 'تقديم الطلب', 'إنهاء', 'إتمام', 'تأكيد'],
    apply: ['تقدم', 'تقدم الآن', 'تقدم للوظيفة'],
    goOn: [
      'التالي',
      'متابعة',
      'استمرار',
      'حفظ',
      'حفظ ومتابعة',
      'السابق',
      'رجوع',
      'إضافة',
      'أضف',
      'تحميل',
      'رفع',
      'إرفاق',
      'اختر ملف',
      'اختيار ملف',
      'حذف',
      'إزالة',
      'تعديل',
      'إلغاء',
      'إغلاق',
      'نعم',
      'لا',
      'قبول',
      'ابدأ',
    ],
  },
  fr: {
    send: [
      'envoyer',
      'envoyer ma candidature',
      'envoyer la candidature',
      'soumettre',
      'soumettre ma candidature',
      'valider',
      'terminer',
      'finaliser',
      'confirmer',
      "j'envoie",
      'je confirme',
      'je soumets',
      'je valide',
      'envoyez',
      'soumettez',
      'validez',
      'confirmez',
      'terminez',
      'finalisez',
      'transmettre',
      'transmettez',
      'je transmets',
      'soumission',
      'envoi',
      "l'envoi",
      "d'envoi",
      'envoie',
      'remettre',
      'faire parvenir',
      'faites parvenir',
      'remettez',
      'je remets',
      'transmission',
      'déposer',
      'deposer',
      'je dépose ma candidature',
      'je depose ma candidature',
      'déposer ma candidature',
      'deposer ma candidature',
      'déposer la candidature',
      'deposer la candidature',
      'déposer sa candidature',
      'deposer sa candidature',
      'déposer votre candidature',
      'deposer votre candidature',
      'déposez votre candidature',
      'deposez votre candidature',
      'poser ma candidature',
      'adresser ma candidature',
      'proposer ma candidature',
      'enregistrer ma candidature',
      'enregistrer la candidature',
      'valider ma candidature',
      // The large job boards send a saved profile at once, as "Easy apply" does.
      'postuler en un clic',
      'postuler en 1 clic',
      'postuler en 1-clic',
      'candidature en un clic',
      'candidature en 1 clic',
      'candidature simplifiée',
      'candidature simplifiee',
      'candidature rapide',
      'candidature express',
    ],
    apply: [
      'postuler',
      'candidater',
      'je postule',
      'postuler maintenant',
      'postulez',
      'postulez maintenant',
      'candidatez',
      'je candidate',
    ],
    goOn: [
      'suivant',
      'continuer',
      'enregistrer et continuer',
      'enregistrer',
      'précédent',
      'retour',
      'ajouter',
      'téléverser',
      'télécharger',
      'importer',
      'joindre',
      'choisir un fichier',
      'parcourir',
      'supprimer',
      'retirer',
      'modifier',
      'annuler',
      'fermer',
      'oui',
      'non',
      'accepter',
      'commencer',
      'étape suivante',
      'etape suivante',
      'suivante',
      'page suivante',
      'poursuivre',
      'précédente',
      'precedente',
      'étape précédente',
      'etape precedente',
      'revenir',
      'sauvegarder',
      'enregistrer comme brouillon',
      'sélectionner un fichier',
      'selectionner un fichier',
      'ajouter un fichier',
      'joindre un fichier',
      'charger un fichier',
      'déposer un fichier',
      'deposer un fichier',
      'déposer un document',
      'deposer un document',
      'glisser-déposer',
      'glisser-deposer',
      'glisser déposer',
      'glisser deposer',
      'glissez-déposez',
      'glissez-deposez',
      'tout accepter',
      'tout refuser',
      'refuser',
      'démarrer',
      'demarrer',
      'ignorer',
      'passer cette étape',
      'passer cette etape',
    ],
  },
  bn: {
    send: ['জমা দিন', 'সাবমিট', 'সাবমিট করুন', 'পাঠান', 'শেষ করুন', 'সম্পূর্ণ করুন', 'নিশ্চিত করুন'],
    apply: ['আবেদন করুন', 'এখনই আবেদন করুন'],
    goOn: [
      'পরবর্তী',
      'এগিয়ে যান',
      'চালিয়ে যান',
      'সংরক্ষণ করুন',
      'পূর্ববর্তী',
      'পিছনে',
      'ফিরে যান',
      'যোগ করুন',
      'আপলোড করুন',
      'আপলোড',
      'ফাইল বেছে নিন',
      'মুছুন',
      'সরান',
      'সম্পাদনা করুন',
      'বাতিল করুন',
      'বন্ধ করুন',
      'হ্যাঁ',
      'না',
      'গ্রহণ করুন',
    ],
  },
  'pt-BR': {
    send: ['enviar', 'enviar candidatura', 'submeter', 'concluir', 'finalizar', 'confirmar'],
    apply: ['candidatar-se', 'candidatar', 'candidate-se', 'aplicar', 'inscrever-se'],
    goOn: [
      'próximo',
      'seguinte',
      'avançar',
      'continuar',
      'salvar',
      'salvar e continuar',
      'voltar',
      'anterior',
      'adicionar',
      'carregar',
      'anexar',
      'enviar arquivo',
      'escolher arquivo',
      'selecionar arquivo',
      'remover',
      'excluir',
      'editar',
      'cancelar',
      'fechar',
      'sim',
      'não',
      'aceitar',
      'começar',
      'iniciar',
    ],
  },
  'pt-PT': {
    send: [
      'enviar',
      'enviar candidatura',
      'submeter',
      'submeter candidatura',
      'concluir',
      'finalizar',
      'confirmar',
      // "Candidatar-me" (apply, me) is the form's own button, never a link to it.
      'candidatar-me',
      'enviar a candidatura',
      'finalizar candidatura',
      'concorrer',
      'enviar cv',
    ],
    apply: ['candidatar-se', 'candidatar', 'candidate-se', 'inscrever-se'],
    goOn: [
      'seguinte',
      'próximo',
      'avançar',
      'continuar',
      'guardar',
      'guardar e continuar',
      'voltar',
      'anterior',
      'adicionar',
      'carregar',
      'anexar',
      'enviar ficheiro',
      'escolher ficheiro',
      'selecionar ficheiro',
      // Spellings from before the 1990 agreement, which Angolan and Mozambican forms still use.
      'seleccionar ficheiro',
      'anexar cv',
      'gravar',
      'remover',
      'eliminar',
      'editar',
      'cancelar',
      'fechar',
      'sim',
      'não',
      'aceitar',
      'começar',
      'iniciar',
    ],
  },
  id: {
    send: ['kirim', 'kirim lamaran', 'ajukan', 'serahkan', 'selesai', 'selesaikan', 'konfirmasi'],
    apply: ['lamar', 'lamar sekarang', 'melamar'],
    goOn: [
      'berikutnya',
      'selanjutnya',
      'lanjut',
      'lanjutkan',
      'simpan',
      'simpan dan lanjutkan',
      'kembali',
      'sebelumnya',
      'tambah',
      'tambahkan',
      'unggah',
      'lampirkan',
      'pilih file',
      'pilih berkas',
      'hapus',
      'ubah',
      'edit',
      'batal',
      'tutup',
      'ya',
      'tidak',
      'terima',
      'setuju',
      'mulai',
    ],
  },
  ur: {
    send: ['جمع کرائیں', 'جمع کریں', 'ارسال کریں', 'بھیجیں', 'مکمل کریں', 'تصدیق کریں', 'سبمٹ'],
    apply: ['درخواست دیں', 'ابھی درخواست دیں', 'اپلائی کریں'],
    goOn: [
      'اگلا',
      'آگے',
      'جاری رکھیں',
      'محفوظ کریں',
      'پچھلا',
      'واپس',
      'شامل کریں',
      'اپ لوڈ کریں',
      'اپلوڈ',
      'فائل منتخب کریں',
      'حذف کریں',
      'ہٹائیں',
      'ترمیم کریں',
      'منسوخ کریں',
      'بند کریں',
      'ہاں',
      'نہیں',
      'قبول کریں',
    ],
  },
  ru: {
    send: [
      'отправить',
      'отправить заявку',
      'отправить отклик',
      'подать',
      'подать заявку',
      'завершить',
      'готово',
      'подтвердить',
    ],
    apply: ['откликнуться', 'откликнуться на вакансию'],
    goOn: [
      'далее',
      'дальше',
      'продолжить',
      'следующий',
      'сохранить',
      'сохранить и продолжить',
      'назад',
      'добавить',
      'загрузить',
      'прикрепить',
      'выбрать файл',
      'удалить',
      'изменить',
      'редактировать',
      'отмена',
      'отменить',
      'закрыть',
      'да',
      'нет',
      'принять',
      'начать',
    ],
  },
  de: {
    send: [
      'absenden',
      'senden',
      'abschicken',
      'einreichen',
      'bewerbung absenden',
      'bewerbung abschicken',
      'bewerbung einreichen',
      'abschließen',
      'fertigstellen',
      'bestätigen',
    ],
    apply: ['bewerben', 'jetzt bewerben'],
    goOn: [
      'weiter',
      'fortfahren',
      'speichern',
      'speichern und weiter',
      'zurück',
      'hinzufügen',
      'hochladen',
      'anhängen',
      'datei auswählen',
      'durchsuchen',
      'entfernen',
      'löschen',
      'bearbeiten',
      'abbrechen',
      'schließen',
      'ja',
      'nein',
      'akzeptieren',
      'zustimmen',
      'starten',
      'beginnen',
    ],
  },
  ja: {
    send: ['送信', '送信する', '提出', '提出する', '確定', '完了', '申し込む'],
    apply: ['応募', '応募する', 'エントリー', '今すぐ応募'],
    goOn: [
      '次へ',
      '次に進む',
      '続ける',
      '続行',
      '保存',
      '一時保存',
      '戻る',
      '前へ',
      '追加',
      'アップロード',
      '添付',
      'ファイルを選択',
      '参照',
      '削除',
      '編集',
      'キャンセル',
      '閉じる',
      'はい',
      'いいえ',
      '同意',
      '開始',
      '確認画面へ',
    ],
  },
  arz: {
    send: ['ابعت', 'ابعت الطلب', 'إرسال', 'أرسل', 'تقديم', 'تقديم الطلب', 'خلاص', 'تأكيد'],
    apply: ['قدم', 'قدم دلوقتي', 'تقدم', 'تقدم الآن'],
    goOn: [
      'اللي بعده',
      'التالي',
      'كمل',
      'متابعة',
      'احفظ',
      'حفظ',
      'ارجع',
      'رجوع',
      'ضيف',
      'إضافة',
      'ارفع',
      'رفع',
      'تحميل',
      'إرفاق',
      'امسح',
      'حذف',
      'الغي',
      'إلغاء',
      'اقفل',
      'إغلاق',
      'أيوة',
      'نعم',
      'لأ',
      'لا',
      'قبول',
    ],
  },
  mr: {
    send: ['सबमिट करा', 'सबमिट', 'जमा करा', 'पाठवा', 'पूर्ण करा', 'पुष्टी करा'],
    apply: ['अर्ज करा', 'आता अर्ज करा'],
    goOn: [
      'पुढील',
      'पुढे',
      'सुरू ठेवा',
      'जतन करा',
      'मागील',
      'मागे',
      'जोडा',
      'अपलोड करा',
      'अपलोड',
      'फाइल निवडा',
      'हटवा',
      'काढा',
      'संपादित करा',
      'रद्द करा',
      'बंद करा',
      'होय',
      'नाही',
      'स्वीकारा',
    ],
  },
  vi: {
    send: ['gửi', 'gửi đơn', 'nộp', 'nộp đơn', 'hoàn tất', 'hoàn thành', 'xác nhận'],
    apply: ['ứng tuyển', 'ứng tuyển ngay'],
    goOn: [
      'tiếp theo',
      'tiếp tục',
      'lưu',
      'lưu và tiếp tục',
      'quay lại',
      'trở lại',
      'trước',
      'thêm',
      'tải lên',
      'đính kèm',
      'chọn tệp',
      'xóa',
      'sửa',
      'chỉnh sửa',
      'hủy',
      'đóng',
      'có',
      'không',
      'chấp nhận',
      'bắt đầu',
    ],
  },
  te: {
    send: ['సమర్పించండి', 'సబ్మిట్', 'పంపండి', 'పూర్తి చేయండి', 'నిర్ధారించండి'],
    apply: ['దరఖాస్తు చేయండి', 'ఇప్పుడే దరఖాస్తు చేయండి'],
    goOn: [
      'తదుపరి',
      'కొనసాగించండి',
      'సేవ్ చేయండి',
      'సేవ్',
      'వెనుకకు',
      'మునుపటి',
      'జోడించండి',
      'అప్‌లోడ్ చేయండి',
      'అప్‌లోడ్',
      'ఫైల్ ఎంచుకోండి',
      'తొలగించండి',
      'సవరించండి',
      'రద్దు చేయండి',
      'మూసివేయండి',
      'అవును',
      'కాదు',
      'అంగీకరించండి',
    ],
  },
  // Dutch, read on Belgian forms only. "Solliciteer" (apply) sends on the form, so it is a send
  // word, as "Easy apply" is: a link "Solliciteer nu" to the form is left to the person too.
  // "Reageer" (respond) opens the form from a job page. "Opslaan" saves without sending.
  nl: {
    send: [
      'versturen',
      'verzenden',
      'verstuur',
      'verzend',
      'indienen',
      'dien in',
      'solliciteren',
      'solliciteer',
      'sollicitatie versturen',
      'sollicitatie verzenden',
      'sollicitatie indienen',
      'aanvraag indienen',
      'bevestigen',
      'bevestig',
      'afronden',
      'rond af',
      'voltooien',
      'klaar',
    ],
    apply: ['reageer', 'reageer nu', 'reageren', 'nu reageren', 'reageer op deze vacature'],
    goOn: [
      'volgende',
      'volgende stap',
      'verder',
      'ga verder',
      'doorgaan',
      'vorige',
      'terug',
      'opslaan',
      'opslaan en doorgaan',
      'opslaan en verder',
      'opslaan als concept',
      'toevoegen',
      'nog een toevoegen',
      'uploaden',
      'cv uploaden',
      'bestand uploaden',
      'bijvoegen',
      'bestand kiezen',
      'bestand selecteren',
      'bladeren',
      'verwijderen',
      'wijzigen',
      'bewerken',
      'annuleren',
      'sluiten',
      'ja',
      'nee',
      'accepteren',
      'alles accepteren',
      'alles weigeren',
      'starten',
      'beginnen',
      'meer tonen',
      'overslaan',
    ],
    // Dutch forms may end on a bare "Akkoord" (agreed).
    ask: ['akkoord'],
  },
};

/** Roles of fields. A field that names nothing to send is used freely. */
const FIELD_ROLES = new Set([
  'checkbox',
  'radio',
  'switch',
  'tab',
  'option',
  'combobox',
  'listbox',
  'textbox',
  'searchbox',
  'spinbutton',
  'slider',
  'menuitemcheckbox',
  'menuitemradio',
  'treeitem',
]);

/** What an element really is in the page, as Alex's own code read it. */
export interface Control {
  tag: string;
  type: string | null;
  /** The text it shows now, when Alex read it right before a click. */
  text?: string | null;
}

/** Input types that only hold a value. Buttons, submit and image inputs are not among them. */
const VALUE_INPUTS = new Set([
  'checkbox',
  'radio',
  'text',
  'email',
  'tel',
  'url',
  'number',
  'date',
  'month',
  'search',
  'file',
]);

/** Buttons and inputs that send their form when clicked. A button without a type is one. */
export const sendsForm = (control: Control) =>
  (control.tag === 'button' && (control.type === null || control.type === 'submit')) ||
  (control.tag === 'input' && (control.type === 'submit' || control.type === 'image'));

/** Elements that do something by themselves when clicked: buttons, inputs and links. */
const canAct = (control: Control) =>
  ['button', 'input', 'a', 'area', 'summary'].includes(control.tag);

/** Whether the element really is a form field, not a button dressed up as one. */
const isField = (control: Control | undefined) =>
  control !== undefined &&
  (control.tag === 'select' ||
    control.tag === 'textarea' ||
    (control.tag === 'input' && VALUE_INPUTS.has(control.type ?? '')));

/** A name as words are compared; `normalizeLabel` folds Arabic letters written several ways. */
const compare = (text: string) => normalizeLabel(text);

const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const WORD = /[\p{L}\p{M}\p{N}]/u;
const ARABIC = /^\p{Script=Arabic}/u;
/** The Arabic "and" or "then", alone or with "the", which is written together with the next word. */
const ARABIC_AND = /(?<![\p{L}\p{M}\p{N}])[وف](?:ال)?$/u;
/** The same "and" in front of any Arabic word, together or apart. A word that only starts so stops Alex at worst. */
const ARABIC_JOINED = /(?<![\p{L}\p{M}\p{N}])[وف](?=\p{Script=Arabic}{2}|[^\p{L}\p{M}\p{N}])/u;
const LONE_ARABIC_AND = /(?<![\p{L}\p{M}\p{N}])[وف](?:ال)?(?![\p{L}\p{M}\p{N}])/gu;

/**
 * Where a phrase stands in a text, as whole words (anywhere, in scripts without spaces). An Arabic
 * word counts with its "and" too: "حفظ وارسال" is "save and send".
 */
function spans(text: string, phrase: string): [number, number][] {
  const found: [number, number][] = [];
  if (!phrase) return found;
  for (let at = text.indexOf(phrase); at !== -1; at = text.indexOf(phrase, at + 1)) {
    const end = at + phrase.length;
    const starts =
      !WORD.test(text[at - 1] ?? '') || (ARABIC.test(phrase) && ARABIC_AND.test(text.slice(0, at)));
    const whole = UNSPACED.test(phrase) || (starts && !WORD.test(text[end] ?? ''));
    if (whole) found.push([at, end]);
  }
  return found;
}

const lists = (() => {
  const all = Object.values(SUBMIT_WORDS);
  const of = (kind: keyof Words) => [
    ...new Set(all.flatMap((words) => (words[kind] ?? []).map(compare))),
  ];
  return { send: of('send'), apply: of('apply'), goOn: of('goOn'), ask: of('ask') };
})();

/** Whether a phrase of this list stands in the text outside every "go on" phrase. */
function standsAlone(text: string, list: string[], cover: [number, number][]): boolean {
  return list.some((phrase) =>
    spans(text, phrase).some(
      ([start, end]) => !cover.some(([from, to]) => from <= start && end <= to),
    ),
  );
}

/** Words run together in a name split apart: "send_it", "submitApplication". */
export const splitWords = (text: string) =>
  text.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').replace(/_/g, ' ');

/**
 * Whether a text that is no button names sending or applying, in any form language: a send or
 * apply phrase anywhere in it, as whole words, whatever phrase it is part of. For a model's answer
 * that fits no command (`{ name: 'submit_application' }`), where being broad costs only a refusal.
 * Underscores and camel case split words ("send_it", "submitApplication").
 */
export function namesSending(text: string): boolean {
  const folded = compare(splitWords(text));
  return [...lists.send, ...lists.apply].some((phrase) => spans(folded, phrase).length > 0);
}

/** Words for saving, which "go on" by themselves, in every form language. */
const SAVE_WORDS = [
  ...['save', 'guardar', 'salvar', 'gravar', 'sauvegarder', 'enregistrer', 'speichern', 'opslaan'],
  ...['сохранить', 'simpan', 'lưu', 'حفظ', 'احفظ', 'محفوظ کریں', 'सहेजें', 'जतन करा'],
  ...['সংরক্ষণ করুন', 'సేవ్ చేయండి', 'సేవ్', '保存', '一時保存'],
].map(compare);
/** Words that join a second action to the first. The Arabic one is part of its word. */
const AND_WORDS = [
  ...['and', 'then', 'y', 'e', 'et', 'puis', 'und', 'en', 'и', 'dan', 'và', 'اور', 'और', 'आणि'],
  ...['এবং', 'మరియు', '并', 'して'],
  // "Then", and other ways to say "and".
  ...[
    'luego',
    'después',
    'depois',
    'em seguida',
    'ensuite',
    'dann',
    'sowie',
    'daarna',
    'vervolgens',
  ],
  ...['затем', 'потом', 'lalu', 'kemudian', 'serta', 'rồi', 'sau đó', 'ثم', 'پھر', 'फिर', 'तथा'],
  ...['एवं', 'व', 'नंतर', 'ও', 'তারপর', 'తర్వాత', '然后', '和', '及', '後', 'および'],
].map(compare);
/** What a save button may name besides saving: the changes or a draft, and small words. */
const SAVED_THINGS = [
  ...['changes', 'draft', 'progress', 'as', 'a', 'the', 'my', 'your', 'for later'],
  // The next step or a part of the form.
  ...['review', 'education', 'training', 'work experience', 'experience', 'skills', 'languages'],
  ...["passer à l'étape suivante", 'étape suivante', 'seguir', 'datos', 'आगे बढ़ें'],
  ...['cambios', 'borrador', 'los', 'el', 'como', 'mis'],
  ...['alterações', 'rascunho', 'as', 'o'],
  ...['modifications', 'brouillon', 'les', 'le', 'mes', 'comme', 'en tant que'],
  ...['änderungen', 'entwurf', 'als', 'wijzigingen', 'concept'],
  ...[
    'изменения',
    'черновик',
    'как',
    'perubahan',
    'draf',
    'sebagai',
    'thay đổi',
    'bản nháp',
    'nháp',
  ],
  ...['التغييرات', 'مسودة', 'كمسودة', 'المسودة', 'التعديلات', 'تبدیلیاں', 'مسودہ'],
  ...['बदलाव', 'ड्राफ़्ट', 'ड्राफ्ट', 'बदल', 'मसुदा', 'পরিবর্তন', 'খসড়া', 'మార్పులను', 'మార్పులు'],
  ...['更改', '草稿', '为', '変更', '下書き', 'を', 'として'],
].map(compare);

/** Whether letters are left in a text once these phrases are taken out, longest first. */
function leavesWords(text: string, phrases: readonly string[]): boolean {
  let rest = text;
  for (const phrase of [...phrases].sort((a, b) => b.length - a.length))
    for (const [start, end] of spans(rest, phrase).reverse())
      rest = `${rest.slice(0, start)} ${rest.slice(end)}`;
  return /\p{L}/u.test(rest.replace(LONE_ARABIC_AND, ' '));
}

/**
 * Whether a name that goes on by one of its words also says something Alex can't read: a save button
 * with any other word ("Save my application" may be the one that sends it), or a second action after
 * "and" ("Continue and transmit"). Rule 4: what Alex doesn't understand is left to the user.
 */
function saysMore(name: string): boolean {
  const text = compare(name);
  const has = (words: readonly string[]) => words.some((word) => spans(text, word).length > 0);
  // "&" and "+" are no letters, so the compared text has lost them.
  const joined = has(AND_WORDS) || ARABIC_JOINED.test(text) || /[&+]/.test(name.normalize('NFKC'));
  return (
    (has(SAVE_WORDS) || joined) && leavesWords(text, [...lists.goOn, ...AND_WORDS, ...SAVED_THINGS])
  );
}

/**
 * "Lodge" sends an application in Australia and New Zealand, and is also a hotel. It sends as the whole
 * name, and beside any word that would lead on ("Proceed to lodge", "Next: lodge").
 */
const LODGES = /(?<![\p{L}\p{N}])lodge(?:ment|d|s)?(?![\p{L}\p{N}])/u;
const ONLY_LODGES = /^lodge(?:ment)?(?: (?:now|form|it|this|online))?$/u;

/** "Proceed to submission", "Next: submission": may open one more page, or send. Alex can't tell. */
const LEADS_TO_SUBMISSION =
  /^(?:proceed|continue|next|go|move|advance|skip|weiter|continuar|siguiente|seguinte|próximo|proximo|avançar|suivant|continuer|далее|продолжить)(?!\p{L}).*(?<!\p{L})(?:submission|submitting|submittal|lodge?ments?|transmit|transmission|hand in|einreichung|übermittlung|envío|envio|soumission|отправк\p{L}*)(?!\p{L})/u;

export type ClickKind = 'submit' | 'go_on' | 'unknown';

/** Whether a name is an apply word in some language, such as "Apply for this job". */
export function isApplyName(name: string): boolean {
  const text = compare(name);
  const cover = lists.goOn.flatMap((phrase) => spans(text, phrase));
  return standsAlone(text, lists.apply, cover) && !standsAlone(text, lists.send, cover);
}

/**
 * What clicking an element would do, from its role and name. Words of every language count, since
 * a page in one language often has buttons in another.
 * - `submit`: it sends the application. Alex stops and the user reviews and submits.
 * - `go_on`: it moves through the form, opens the form, or changes a field.
 * - `unknown`: Alex can't tell, so the user decides.
 */
export function clickKind(element: {
  role: string;
  name: string;
  href: string | null;
  /** Whether Alex filled any field on this page. */
  filledOnPage: boolean;
  /** What the element really is, when Alex read it. */
  control?: Control;
}): ClickKind {
  // A real field never sends the form, whatever its label says.
  if (FIELD_ROLES.has(element.role) && isField(element.control)) return 'go_on';
  const text = compare(element.name);
  const cover = lists.goOn.flatMap((phrase) => spans(text, phrase));
  // Words are checked for every role: a page can give its send button any role it likes.
  if (standsAlone(text, lists.send, cover)) return 'submit';
  // For every role, as above: a real field has returned already, and "Ski lodge" matches neither.
  if (LODGES.test(text) && (cover.length > 0 || ONLY_LODGES.test(text))) return 'submit';
  // A link to "#" goes nowhere: only the page's own script says what it does.
  const navigates =
    element.role === 'link' && /^https?:\/\/[^#]*(?:#.+)?$/i.test(element.href ?? '');
  const isApply = standsAlone(text, lists.apply, cover);
  if (FIELD_ROLES.has(element.role) && element.control && !isField(element.control)) {
    // A real button or link with a field's role: its role says nothing about what it does.
    if (sendsForm(element.control)) return 'submit';
    if (!canAct(element.control)) return isApply ? 'unknown' : 'go_on';
    return 'unknown';
  }
  if (FIELD_ROLES.has(element.role) && !isApply) return 'go_on';
  if (standsAlone(text, lists.ask, cover)) return 'unknown';
  if (isApply) {
    // A link that opens the form, before anything is filled. A button may apply in one click.
    if (navigates && !element.filledOnPage) return 'go_on';
    return element.filledOnPage ? 'submit' : 'unknown';
  }
  if (cover.length > 0)
    return saysMore(element.name) || LEADS_TO_SUBMISSION.test(text) ? 'unknown' : 'go_on';
  // A link whose words Alex can't read may be the send button dressed as one: it leads on only
  // to another page, and only before anything is filled.
  const leaves = navigates && !(element.href ?? '').includes('#');
  return leaves && !element.filledOnPage ? 'go_on' : 'unknown';
}
