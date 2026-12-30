import { asksMaghrebBirthPart, inMoroccoAlgeriaTunisia } from './ma-dz-tn';
import type { AgentAction, FillEntry, FillSetup } from '@shared/apply';
import type { PersonalItem, SavedAnswer } from '@shared/personal';
import type { Fill } from '../harness/guards/fill';
import { clickKind, isApplyName, sendsForm } from '../harness/guards/submit';
import type { PageButton, PageField } from '../mcp/snapshot';
import { normalizeQuestion } from '../services/answer-bank-service';
import { asksMelanesianOriginPart } from './fiji-png-solomons';
import { asksArabicSurname } from './arabic';
import { asksSuburbAlone } from './australasia';
import { asksKenyanOriginPart } from './east-africa';
import { asksVillagePart } from './south-central-africa';
import { asksSouthSudaneseOriginPart } from './lesotho-eswatini-sudans';
import { asksChiefdom } from './liberia-sierra-leone-gambia-malta';
import { countryKey, namesDistrito } from './country-keys';
import {
  asksOneSurname,
  foldedPattern,
  labelKey,
  namesOtherParty,
  normalizeLabel,
  sectionNamesSomeoneElse,
  YES_NO,
} from './field-labels';
import { asksFrenchDocumentKind, asksFrenchDocumentNumber } from './french';
import { mayPlace, resolveField, type FormField, type Placement } from './resolve';
import { labelLanguage, yourselfReason } from './yourself';

/** The page the agent is on, as Alex's code read it. */
export interface PageState {
  url: string;
  title: string | null;
  outline: string[];
  fields: PageField[];
  buttons: PageButton[];
}

/** One action of the plan, with what the review shows and what the fill guard checks. */
export interface Planned {
  action: AgentAction;
  label: string;
  /** The value as the review shows it. Empty for clicks. */
  shown: string;
  source: FillEntry['source'];
  /** `ai`: a model said which of Your details the field asks for (`classify_fields`). */
  via?: 'ai';
  /** For the fill guard. Null for clicks and uploads. */
  check: Fill | null;
}

/**
 * An answer the user gave in this application, a draft they reviewed, or a saved detail they told
 * Alex to use (`personal`, such as their work phone). Null: skipped.
 */
export interface Given {
  value: string | null;
  source: 'user' | 'draft' | 'personal';
}

/**
 * What happens next on this page. `skipped` lists the optional fields Alex has no answer for;
 * `yourself` the fields the person fills in themselves, such as ID numbers, never planned or asked.
 */
export type PagePlan = { skipped: string[]; kept: Kept[]; yourself: string[] } & (
  | { next: 'act'; plan: Planned[] }
  | { next: 'draft'; questions: string[] }
  | { next: 'review_drafts' }
  /** Fields code can't place, for a model to say which of the person's details they ask for. */
  | { next: 'classify'; labels: string[]; keys: string[] }
  | { next: 'ask'; field: PageField; reason: 'missing' | 'unknown' | 'no_option' | 'did_not_stick' }
  | { next: 'choose' }
  | { next: 'review' }
  | { next: 'takeover'; reason: 'sign_in' | 'captcha' | 'stuck' }
);

/** A field already as it should be: done, with nothing to do. */
export interface Kept {
  label: string;
  value: string;
  source: Planned['source'];
  via?: 'ai';
}

/** The same question, however a form writes it. */
export const questionKey = (label: string) => normalizeQuestion(label);

/**
 * The key of a field a model placed (`classify_fields`): its section and its question, so a
 * "Номер" placed as the phone in a "Телефон" section is not also the "Номер" of a "Паспорт"
 * section. Question keys never hold "|", so keys of older runs, by question only, are never found
 * again: those fields are placed anew.
 */
export const placementKey = (field: Pick<PageField, 'label' | 'section'>) =>
  `${questionKey(field.section ?? '')}|${questionKey(field.label)}`;

/**
 * A field as Alex asks and plans it. In a part of the form about someone else ("Emergency
 * contact", "References", "Контактное лицо"), its label holds the section too ("Emergency
 * contact: Phone"), so the someone-else check reads it as it reads such a label, whoever would
 * place the field, and the person sees whose detail it asks for. A "Phone" there is never the
 * "Phone" of the person's own part of the form.
 */
export function asAsked(field: PageField): PageField {
  const section = field.section?.trim();
  if (!section || !sectionNamesSomeoneElse(normalizeLabel(section))) return field;
  if (namesOtherParty(normalizeLabel(field.label))) return field;
  return { ...field, label: `${section}: ${field.label}` };
}

/** Whether `asAsked` put the field in a part of the form about someone else. */
function aboutSomeoneElse(field: PageField): boolean {
  const section = field.section?.trim();
  return !!section && field.label.startsWith(`${section}: `);
}

/**
 * Labels of upload fields, in the languages Alex speaks, folded like the labels they read. The
 * cover letter is checked first.
 */
const COVER_LETTER = foldedPattern(
  /cover ?letter|motivation|carta de presentaci[oó]n|carta de apresenta[cç][aã]o|lettre de motivation|anschreiben|anschreibung|сопроводительн|カバーレター|送付状|求职信|自荐信|cover/iu,
);
const RESUME = foldedPattern(
  /r[eé]sum[eé]|\bcv\b|curr[ií]cul|lebenslauf|резюме|履歴書|職務経歴書|简历|सीवी|बायोडाटा|सारांश|জীবনবৃত্তান্ত|(?:ال)?سيرة (?:ال)?ذاتية|سی وی|riwayat hidup|sơ yếu lý lịch|రెజ్యూమ్/iu,
);

/** Which of the application's files an upload field asks for. */
export function fileFor(label: string): 'resume' | 'cover_letter' | null {
  const text = normalizeLabel(label);
  if (COVER_LETTER.test(text)) return 'cover_letter';
  if (RESUME.test(text)) return 'resume';
  return null;
}

const CAPTCHA = /captcha|i'?m not a robot|verify (?:that )?you(?:'re| are) (?:a )?human/iu;

/** Whether only the user can go on here: a CAPTCHA, or a sign-in. */
export function takeoverOn(page: PageState): 'captcha' | 'sign_in' | null {
  const words = [page.title ?? '', ...page.outline, ...page.buttons.map(({ name }) => name)];
  if (words.some((text) => CAPTCHA.test(text))) return 'captcha';
  if (page.fields.some(({ kind, filled }) => kind === 'password' && !filled)) return 'sign_in';
  return null;
}
const CHECKED = /^(?:yes|true|checked|on)$/i;
/** Whether an answer checks a box, in any language Alex speaks. */
const checks = (value: string) => {
  const word = value.trim().toLocaleLowerCase();
  return CHECKED.test(word) || Object.values(YES_NO).some(({ yes }) => yes.includes(word));
};
const same = (one: string, other: string) =>
  one.trim().toLocaleLowerCase() === other.trim().toLocaleLowerCase();

/** Whether a field already holds the value: nothing to do. */
function already(field: PageField, value: string): boolean {
  if (field.type === 'checkbox') return !field.filled && !checks(value);
  if (field.type === 'select') return typeof field.chosen === 'string' && same(field.chosen, value);
  return false;
}

/** The saved answer to a question, for this company before any company. */
export function bankFor(answers: readonly SavedAnswer[], company: string | null) {
  return (question: string): SavedAnswer | null => {
    const key = questionKey(question);
    const same = answers.filter((answer) => questionKey(answer.question) === key);
    const ours =
      company === null
        ? undefined
        : same.find(
            (answer) =>
              answer.company !== null && questionKey(answer.company) === questionKey(company),
          );
    return ours ?? same.find((answer) => answer.company === null) ?? null;
  };
}

/** The action that puts a value in a field. */
function actionFor(field: PageField, value: string): AgentAction {
  if (field.type === 'select' || field.type === 'radio') {
    return { kind: 'choose', ref: field.ref, option: value };
  }
  if (field.type === 'checkbox') {
    return {
      kind: 'choose',
      ref: field.ref,
      option: checks(value) ? 'checked' : 'unchecked',
    };
  }
  return { kind: 'fill', ref: field.ref, value };
}

/** A list whose options the page shows only while it is searched: Alex can't choose from it. */
const hasNoOptions = (field: PageField) =>
  field.kind === 'value' && field.type === 'select' && !field.options?.length;

const formFieldOf = (field: PageField): FormField => ({
  label: field.label,
  type: field.type,
  ...(field.options ? { options: field.options } : {}),
});

/** "Tipo de documento", "Tipo de identificación": the kind of an ID, whose number comes next. */
const asksDocumentKind = (label: string) =>
  /\btipo (?:de )?(?:doc|identificaci)/iu.test(label) || asksFrenchDocumentKind(label);
/** "Número de documento", "Nº de identificación": an ID's number by its name. */
const asksDocumentNumber = (label: string) =>
  /(?:n[úu]mero|nro\.?|n\.?[º°]) (?:de |del )?(?:doc|identificaci)/iu.test(label) ||
  asksFrenchDocumentNumber(label);

/**
 * Plans what to do on a page, in plain code: fill what Your details, saved answers and the user's
 * answers hold, upload the application's files, draft open questions for review, ask for what
 * is missing, and go on with the one button that sends a step. The model is only asked when it
 * isn't clear how to go on. Nothing is guessed (rule 4f).
 */
export function planPage(input: {
  page: PageState;
  setup: FillSetup;
  given: Readonly<Record<string, Given>>;
  drafted: Readonly<Record<string, { text: string; problems: string[] }>>;
  tries: Readonly<Record<string, number>>;
  /** `<page url>|<question key>` of each upload done. */
  uploaded: readonly string[];
  /** Whether this run filled anything yet, on any page: then an apply word means sending. */
  filledBefore?: boolean;
  /** What a model said fields code couldn't place ask for, by `placementKey`. */
  classified?: Readonly<Record<string, Placement>>;
  /**
   * The user said to skip optional questions: a field the page doesn't mark required is left out,
   * unless the user gave it a value. A required field is never skipped this way. Uploads aren't
   * questions, and still go up.
   */
  skipOptional?: boolean;
  /**
   * Question keys of fields the user gave a new value for while Alex filled ("change the phone
   * to …"): typed again even though the page shows them filled. Only fields with a given value.
   */
  retype?: readonly string[];
}): PagePlan {
  const { page, setup, given, drafted, tries, uploaded } = input;
  const classified = input.classified ?? {};
  const filledBefore = input.filledBefore ?? false;
  const skipped: string[] = [];
  const kept: Kept[] = [];
  const yourself: string[] = [];
  const notes = { skipped, kept, yourself };
  const blocked = takeoverOn(page);
  if (blocked) return { next: 'takeover', reason: blocked, ...notes };

  const plan: Planned[] = [];
  const toDraft: string[] = [];
  const toReview: string[] = [];
  const toClassify: { label: string; key: string }[] = [];
  let ask: Extract<PagePlan, { next: 'ask' }> | null = null;
  const jobCountry = setup.jobCountry ?? null;
  // The parts of an address this page asks for in fields of their own: a one-line address field
  // then leaves them out. A given name of its own makes a German "Name" the family name.
  const labels = page.fields
    .map(asAsked)
    .filter(({ kind }) => kind === 'value')
    .map(({ label }) => label);
  const keys = new Set(
    labels.map((label) =>
      countryKey(
        labelKey(label, labelLanguage(label, setup.language, jobCountry)),
        label,
        jobCountry,
      ),
    ),
  );
  const profile = {
    items: setup.items as PersonalItem[],
    bank: bankFor(setup.answers, setup.company),
    language: setup.language,
    jobCountry,
    page: {
      streetNumber: keys.has('streetNumber'),
      building: keys.has('building'),
      unit: keys.has('unit'),
      firstName: keys.has('firstName'),
      lastName: keys.has('lastName'),
      secondSurname: labels.some((label) => asksOneSurname(label) === 'second'),
      distrito: labels.some(namesDistrito),
      originParts: labels.some((label) =>
        (jobCountry === 'SS'
          ? asksSouthSudaneseOriginPart
          : jobCountry === 'LR' || jobCountry === 'SL'
            ? asksChiefdom
            : jobCountry === 'PG' || jobCountry === 'SB'
              ? asksMelanesianOriginPart
              : inMoroccoAlgeriaTunisia(jobCountry)
                ? asksMaghrebBirthPart
                : asksKenyanOriginPart)(normalizeLabel(label)),
      ),
      villageParts: labels.some((label) => asksVillagePart(normalizeLabel(label))),
      homeTown:
        labels.some((label) => /(?<!\p{L})home ?town(?!\p{L})/iu.test(label)) &&
        !labels.some((label) => /(?<!\p{L})state of origin(?!\p{L})/iu.test(label)),
      suburb: labels.some((label) => asksSuburbAlone(normalizeLabel(label))),
      arabicSurname: labels.some((label) => asksArabicSurname(label, jobCountry)),
      // "Tipo de documento", then a bare "Número": the document's, unless the page asks for that
      // number by name. A page with no street asks for no house number either.
      documentNumber:
        !keys.has('street') || (labels.some(asksDocumentKind) && !labels.some(asksDocumentNumber)),
    },
  };

  for (const field of page.fields.map(asAsked)) {
    const key = questionKey(field.label);
    // Before any answer or upload, even one the user gave: the person fills it in, in the
    // browser (a 写真 upload is their own photo). Listed even when the page already filled it,
    // so the person checks what is there.
    const language = labelLanguage(field.label, setup.language, profile.jobCountry);
    if (
      field.kind !== 'password' &&
      yourselfReason(field.label, language, profile.jobCountry, { field: formFieldOf(field) })
    ) {
      yourself.push(field.label);
      continue;
    }
    // The person picks from it in the browser, whatever they would answer here.
    if (hasNoOptions(field)) {
      if (!field.filled) yourself.push(field.label);
      continue;
    }
    if (field.kind === 'file') {
      const file = fileFor(field.label);
      const done = uploaded.includes(`${page.url}|${key}`);
      if (file && setup.files[file] && !done) {
        plan.push({
          action: { kind: 'upload', ref: field.ref, file },
          label: field.label,
          shown: file,
          source: 'file',
          check: null,
        });
      } else if (!file || !setup.files[file]) {
        skipped.push(field.label);
      }
      continue;
    }
    if (field.kind !== 'value') continue;
    const answer = given[key];
    if (field.filled && !(input.retype?.includes(key) && answer?.value != null)) continue;

    if ((tries[key] ?? 0) >= 2) {
      if (answer?.value === null) continue;
      if (answer) return { next: 'takeover', reason: 'stuck', ...notes };
      ask ??= { next: 'ask', field, reason: 'did_not_stick', ...notes };
      continue;
    }
    if (answer) {
      if (answer.value === null) continue;
      if (already(field, answer.value)) {
        kept.push({ label: field.label, value: answer.value, source: answer.source });
        continue;
      }
      const source =
        answer.source === 'draft'
          ? { kind: 'draft' as const, reviewed: true }
          : { kind: 'user' as const };
      plan.push({
        action: actionFor(field, answer.value),
        label: field.label,
        shown: answer.value,
        source: answer.source,
        check: { field: formFieldOf(field), value: answer.value, source },
      });
      continue;
    }
    if (input.skipOptional && !field.required) {
      skipped.push(field.label);
      continue;
    }

    const placement = placementKey(field);
    const placed = classified[placement];
    const resolved = resolveField(formFieldOf(field), profile, placed);
    // A field in a part of the form about someone else ("Current company: Email") never takes
    // the person's own details, even one its section names ("current company").
    const resolution: typeof resolved =
      resolved.kind === 'fill' && resolved.source.kind === 'personal' && aboutSomeoneElse(field)
        ? { kind: 'ask', key: null, reason: 'unknown' }
        : resolved;
    switch (resolution.kind) {
      case 'fill': {
        const via =
          resolution.source.kind === 'personal' && resolution.source.placed
            ? { via: 'ai' as const }
            : {};
        if (already(field, resolution.value)) {
          kept.push({
            label: field.label,
            value: resolution.value,
            source: resolution.source.kind,
            ...via,
          });
          break;
        }
        plan.push({
          action: actionFor(field, resolution.value),
          label: field.label,
          shown: resolution.value,
          source: resolution.source.kind,
          ...via,
          check: { field: formFieldOf(field), value: resolution.value, source: resolution.source },
        });
        break;
      }
      case 'draft':
        if (drafted[key]) toReview.push(field.label);
        else toDraft.push(field.label);
        break;
      case 'ask':
        // A field code can't place, not placed yet in this run: a model says what it asks for
        // first. Each question once, however often the page holds it.
        if (
          resolution.reason === 'unknown' &&
          placed === undefined &&
          mayPlace(field.label, language, jobCountry)
        ) {
          if (!toClassify.some(({ key }) => key === placement))
            toClassify.push({ label: field.label, key: placement });
          break;
        }
        if (field.required) ask ??= { next: 'ask', field, reason: resolution.reason, ...notes };
        else skipped.push(field.label);
        break;
      case 'yourself':
        yourself.push(field.label);
        break;
    }
  }

  if (toClassify.length > 0)
    return {
      next: 'classify',
      labels: toClassify.map(({ label }) => label),
      keys: toClassify.map(({ key }) => key),
      ...notes,
    };
  if (plan.length > 0) return { next: 'act', plan, ...notes };
  if (toDraft.length > 0) return { next: 'draft', questions: toDraft, ...notes };
  if (toReview.length > 0) return { next: 'review_drafts', ...notes };
  if (ask) return { ...ask, ...notes };
  return { ...goOn(page, filledBefore), ...notes };
}

/** "Back" and "Previous" in the languages Alex speaks. */
const BACK =
  /^(?:<\s*)?(?:back|go back|previous|previous step|prev|zurück|zurueck|vorherige|anterior|volver|atrás|voltar|retroceder|précédent|precedent|retour|kembali|sebelumnya|назад|предыдущий|戻る|前へ|上一步|返回|पीछे|पिछला|मागे|मागील|السابق|رجوع|عودة|پیچھے|واپس|পিছনে|পূর্ববর্তী|trở lại|quay lại|trước|వెనుకకు|మునుపటి)(?:\s*>)?$/i;

export type LeavePlan = { next: 'act'; plan: Planned[] } | { next: 'review' } | { next: 'choose' };

/**
 * The fields of a page still to fill, by their labels as Alex asks them: empty, or an upload not
 * done yet, and not one the person fills in themselves. Labels only, never a value.
 */
export function fieldsLeft(
  page: PageState,
  setup: FillSetup,
  uploaded: readonly string[],
): string[] {
  const jobCountry = setup.jobCountry ?? null;
  const left: string[] = [];
  for (const field of page.fields.map(asAsked)) {
    if (field.kind === 'password') continue;
    const language = labelLanguage(field.label, setup.language, jobCountry);
    if (yourselfReason(field.label, language, jobCountry, { field: formFieldOf(field) })) continue;
    if (hasNoOptions(field)) continue;
    const empty =
      field.kind === 'file'
        ? !uploaded.includes(`${page.url}|${questionKey(field.label)}`)
        : !field.filled;
    if (empty && !left.includes(field.label)) left.push(field.label);
  }
  return left;
}

/**
 * How to leave a page whose fields are all done, or which the user said to leave: the one button
 * that sends this step, the review when only a button that sends the application is left, or a
 * model's choice.
 */
export function goOn(page: PageState, filledBefore: boolean): LeavePlan {
  // Back never leads on: going back and forth would only use up the steps.
  const shown = page.buttons.filter(({ inMain, name }) => inMain && !BACK.test(name.trim()));
  const filledOnPage = filledBefore || page.fields.some(({ filled }) => filled);
  const kinds = shown.map((button) => ({
    button,
    kind: clickKind({
      role: button.role,
      name: button.name,
      href: button.href,
      filledOnPage,
      ...(button.control ? { control: button.control } : {}),
    }),
  }));
  const click = (button: PageButton) => ({
    next: 'act' as const,
    plan: [
      {
        action: { kind: 'click' as const, ref: button.ref },
        label: button.name,
        shown: '',
        source: null,
        check: null,
      },
    ],
  });
  // The one button that sends this step of the form, such as "Next".
  const steps = kinds.filter(
    ({ button, kind }) =>
      kind === 'go_on' && button.role === 'button' && button.control && sendsForm(button.control),
  );
  if (steps.length === 1) return click(steps[0]!.button);
  if (steps.length === 0 && kinds.some(({ kind }) => kind === 'submit')) return { next: 'review' };
  // A posting with one way to the form, before anything was filled.
  if (page.fields.length === 0 && !filledBefore) {
    const apply = kinds.filter(
      ({ button, kind }) => kind === 'go_on' && button.role === 'link' && isApplyName(button.name),
    );
    if (apply.length === 1) return click(apply[0]!.button);
  }
  return { next: 'choose' };
}
