import { useMutation } from '@tanstack/react-query';
import { useReviewRequests } from '@/features/voice/review-requests';
import { useReportContext } from '@/features/voice/screen-context';
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  REWRITTEN_SECTIONS,
  type ApplicationAnswer,
  type ApplicationQuestion,
  type ClaimProblem,
  type DocumentVersion,
  type Letter,
  type TailoredResume,
} from '@shared/application';
import { countryName } from '@shared/countries/home';
import { resumeConventions } from '@shared/countries/resume';
import type { CountryCode } from '@shared/countries/schema';
import { createFormatters } from '@shared/format';
import { LANGUAGE_CODES, LANGUAGES, type LanguageCode } from '@shared/languages';
import { diffDocuments, type DocumentChange, type DocumentKind } from '@shared/document-edits';
import { SECTIONS, type Resume } from '@shared/resume';
import { Changes, useChangesHeading } from '@/components/applications/changes';
import { useResumeNames } from '@/components/applications/fit';
import { EditingForm, Field, Points } from '@/components/editing';
import { useStyleName } from '@/components/letters/style-text';
import { SectionForm } from '@/components/resumes/editor';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useDocuments, useLetters, useResume } from '@/lib/queries';
import { sectionsToSave, type Entry } from '@/lib/resume-edit';
import { isolate } from '@/lib/words';

type Review = Extract<ApplicationQuestion, { kind: 'review_documents' }>;
interface Documents {
  resume: TailoredResume;
  letter: Letter;
}

const cleaned = ({ resume, letter }: Documents): Documents => ({
  resume: sectionsToSave(resume),
  letter: { ...letter, paragraphs: letter.paragraphs.filter((text) => text.trim() !== '') },
});

function Problems({ review }: { review: Review }) {
  const { t } = useTranslation('applications');
  const id = useId();
  const parts = [
    ['resume', review.resumeProblems],
    ['letter', review.letterProblems],
  ] as const;
  if (parts.every(([, problems]) => problems.length === 0)) return null;
  // A language is shown by its own name, as in the language menu.
  const shown = (kind: ClaimProblem['kind'], text: string) =>
    kind === 'language' ? (LANGUAGES.find(({ code }) => code === text)?.name ?? text) : text;
  const line = ({ kind, text }: ClaimProblem) =>
    t(`review.problems.${kind}`, { text: isolate(shown(kind, text)) });
  return (
    <section aria-labelledby={id} className="mt-6 border-s-4 border-primary bg-background p-5">
      <h3 id={id} className="text-xl font-bold">
        {t('review.problems.heading')}
      </h3>
      <p className="mt-1">{t('review.problems.lead')}</p>
      {parts.map(
        ([part, problems]) =>
          problems.length > 0 && (
            <div key={part} className="mt-3">
              <p className="font-semibold">{t(`review.problems.${part}`)}</p>
              <ul className="list-disc ps-6">
                {problems.map((problem) => (
                  <li key={`${problem.kind}:${problem.text}`}>{line(problem)}</li>
                ))}
              </ul>
            </div>
          ),
      )}
    </section>
  );
}

function Notes({ title, hint, items }: { title: string; hint?: string; items: string[] }) {
  const id = useId();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="text-xl font-bold">
        {title}
      </h3>
      {hint && <p className="mt-1 text-muted-foreground">{hint}</p>}
      <ul className="mt-2 list-disc ps-6">
        {items.map((item, index) => (
          <li key={index} dir="auto">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The resume Alex started from, to compare. Read only, and closed until the user wants it. */
function BaseResume({ id }: { id: string }) {
  const { t } = useTranslation(['applications', 'resumes']);
  const { data } = useResume(id);
  const resume: Resume | null | undefined = data?.resume;
  return (
    <details className="mt-4">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {t('review.base')}
      </summary>
      {resume === undefined ? null : resume === null ? (
        <p className="mt-2">{t('review.baseGone')}</p>
      ) : (
        <div className="mt-3 space-y-3 border-s-4 border-border ps-4">
          {resume.basics.label && (
            <p dir="auto" className="font-semibold">
              {resume.basics.label}
            </p>
          )}
          {resume.basics.summary && <p dir="auto">{resume.basics.summary}</p>}
          {resume.work.map((job, index) => (
            <div key={index}>
              <p dir="auto" className="font-semibold">
                {[job.position, job.company].filter(Boolean).join(', ')}
              </p>
              <ul className="list-disc ps-6">
                {job.highlights.map((point, at) => (
                  <li key={at} dir="auto">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {resume.skills.length > 0 && (
            <div>
              <p className="font-semibold">{t('resumes:section.skills')}</p>
              <ul className="list-disc ps-6">
                {resume.skills.map((group, index) => (
                  <li key={index} dir="auto">
                    {[group.name, group.keywords.join(', ')].filter(Boolean).join(': ')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </details>
  );
}

function Rewrite({
  part,
  onSend,
  busy,
}: {
  part: 'resume' | 'letter';
  onSend: (answer: ApplicationAnswer) => void;
  busy: boolean;
}) {
  const { t } = useTranslation('applications');
  const id = useId();
  const [wish, setWish] = useState('');
  const [section, setSection] = useState<'whole' | (typeof REWRITTEN_SECTIONS)[number]>('whole');
  return (
    <form
      aria-labelledby={id}
      className="mt-6 rounded-md border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSend({
          action: 'rewrite',
          part,
          wish,
          ...(part === 'resume' && section !== 'whole' ? { section } : {}),
        });
      }}
    >
      <h3 id={id} className="text-xl font-bold">
        {t(`review.rewrite.${part}Title`)}
      </h3>
      <div className="mt-3 grid gap-3">
        {part === 'resume' && (
          <div>
            <label htmlFor={`${id}-part`} className="font-semibold">
              {t('review.rewrite.part')}
            </label>
            <select
              id={`${id}-part`}
              value={section}
              onChange={(event) => setSection(event.target.value as typeof section)}
              className="mt-1 block min-h-10 rounded-md border border-input bg-background px-3"
            >
              {(['whole', ...REWRITTEN_SECTIONS] as const).map((option) => (
                <option key={option} value={option}>
                  {t(`review.rewrite.${option}`)}
                </option>
              ))}
            </select>
          </div>
        )}
        <Field
          id={`${id}-wish`}
          label={t('review.rewrite.wish')}
          multiline
          value={wish}
          onChange={setWish}
        />
      </div>
      <p className="mt-2 text-muted-foreground">{t('review.rewrite.keeps')}</p>
      <Button type="submit" variant="outline" className="mt-3" disabled={busy}>
        {t(`review.rewrite.${part}`)}
      </Button>
    </form>
  );
}

/** Every saved version, newest first, to put back in the form. */
function Versions({
  id,
  round,
  onUse,
}: {
  id: string;
  round: number;
  onUse: (version: DocumentVersion) => void;
}) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const announce = useAnnounce();
  const { data: versions = [], refetch } = useDocuments(id, round);
  const format = createFormatters(language);
  return (
    <details
      className="mt-6"
      onToggle={(event) => {
        if (event.currentTarget.open) void refetch();
      }}
    >
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {t('review.versions.title')}
      </summary>
      <ul className="mt-3 space-y-2">
        {versions.toReversed().map((version) => {
          const words = { kind: t(`review.versions.${version.kind}`), number: version.version };
          const name = t(`review.versions.${version.author}`, {
            ...words,
            time: format.dateTime(new Date(version.createdAt)),
          });
          return (
            <li key={version.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span id={`version-${version.id}`}>{name}</span>
              {version.cause !== null && (
                // Why the edit service made it, in the user's own words.
                <span className="order-last w-full text-muted-foreground">
                  {t('review.versions.cause', { cause: isolate(version.cause) })}
                </span>
              )}
              <Button
                variant="outline"
                id={`use-${version.id}`}
                aria-labelledby={`use-${version.id} version-${version.id}`}
                onClick={() => {
                  onUse(version);
                  announce(t('review.versions.used', words));
                }}
              >
                {t('review.versions.use')}
              </Button>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

/** Both documents again, from another of the resumes or in another language. */
function Switch({
  review,
  resumeIds,
  language,
  onSend,
  busy,
}: {
  review: Review;
  resumeIds: string[];
  language: LanguageCode;
  onSend: (answer: ApplicationAnswer) => void;
  busy: boolean;
}) {
  const { t } = useTranslation('applications');
  const id = useId();
  const nameOf = useResumeNames();
  const [resumeId, setResumeId] = useState(review.resumeId);
  const [chosen, setChosen] = useState(language);
  const selectClass = 'mt-1 block min-h-10 rounded-md border border-input bg-background px-3';
  return (
    <form
      aria-labelledby={id}
      className="mt-8 rounded-md border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSend({ action: 'switch', resumeId, language: chosen });
      }}
    >
      <h3 id={id} className="text-xl font-bold">
        {t('review.switch.title')}
      </h3>
      <p className="mt-1">{t('review.switch.lead')}</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
        {resumeIds.length > 1 && (
          <div>
            <label htmlFor={`${id}-resume`} className="font-semibold">
              {t('review.switch.resume')}
            </label>
            <select
              id={`${id}-resume`}
              value={resumeId}
              onChange={(event) => setResumeId(event.target.value)}
              className={selectClass}
            >
              {resumeIds.map((option) => (
                <option key={option} value={option}>
                  {nameOf(option)}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor={`${id}-language`} className="font-semibold">
            {t('review.switch.language')}
          </label>
          <select
            id={`${id}-language`}
            value={chosen}
            onChange={(event) => setChosen(event.target.value as LanguageCode)}
            className={selectClass}
          >
            {LANGUAGES.map((option) => (
              <option key={option.code} value={option.code} lang={option.code}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Button type="submit" variant="outline" className="mt-3" disabled={busy}>
        {t('review.switch.button')}
      </Button>
    </form>
  );
}

const KINDS: readonly DocumentKind[] = ['resume', 'letter'];
type Seen = Record<DocumentKind, { id: string; version: number } | null>;

const newestOf = (versions: DocumentVersion[] | undefined, kind: DocumentKind) =>
  versions?.findLast((version) => version.kind === kind);

/**
 * Edits the edit service makes, as a voice command will: the form takes each new one in, so
 * approving never writes older text back, and Undo and Redo take them back and bring them again.
 */
function useEdits(
  id: string,
  round: number,
  documents: Documents,
  setDocuments: (update: (now: Documents) => Documents) => void,
) {
  const { t } = useTranslation('applications');
  const announce = useAnnounce();
  const heading = useChangesHeading();
  const { data: versions, refetch } = useDocuments(id, round);
  // The newest version of each kind the form knows of.
  const seen = useRef(seenIn(versions));
  // Each document as last taken from a saved version, to tell it from the user's own typing.
  const saved = useRef<Documents>(documents);
  const lastKind = useRef<DocumentKind | null>(null);
  const redoing = useRef<DocumentKind | null>(null);
  const [redoable, setRedoable] = useState<Record<DocumentKind, boolean>>({
    resume: false,
    letter: false,
  });
  // Undo, Redo and edits not yet taken into the form: approving or sending now would write the
  // text from before them back.
  const [pending, setPending] = useState(0);
  const track = async (work: () => Promise<void>) => {
    setPending((now) => now + 1);
    try {
      await work();
    } finally {
      setPending((now) => now - 1);
    }
  };
  const adopt = async () => {
    const { data } = await refetch();
    if (data) take(data);
  };

  // Plain state math on the form's newest documents, so it can run after an awaited call.
  const take = (fresh: DocumentVersion[]) => {
    let taken: Partial<Documents> = {};
    for (const kind of KINDS) {
      const newest = newestOf(fresh, kind);
      const was = seen.current[kind];
      if (!newest || newest.id === was?.id) continue;
      seen.current[kind] = { id: newest.id, version: newest.version };
      const undone = was !== null && newest.version < was.version;
      // The user's own saves are already in the form.
      if (newest.cause === null && !undone) continue;
      lastKind.current = kind;
      taken = { ...taken, [kind]: newest.content };
      saved.current = { ...saved.current, [kind]: newest.content };
      if (undone) {
        setRedoable((now) => ({ ...now, [kind]: true }));
        announce(t('review.edits.undone'));
      } else {
        // A new edit leaves nothing to bring back; a Redo may leave more.
        if (redoing.current !== kind) setRedoable((now) => ({ ...now, [kind]: false }));
        redoing.current = null;
        const below = fresh.filter((version) => version.kind === kind).at(-2);
        const changes = below ? diffDocuments(kind, below.content, newest.content) : [];
        if (changes.length > 0) announce(heading(changes, newest.content));
      }
    }
    if (Object.keys(taken).length > 0) setDocuments((now) => ({ ...now, ...taken }));
  };

  const changed = useEffectEvent(() => void track(adopt));
  useEffect(
    () =>
      window.api.documents.onChanged(({ id: which }) => {
        if (which === id) changed();
      }),
    [id],
  );

  const shown = KINDS.flatMap((kind) => {
    const newest = newestOf(versions, kind);
    const edited = newest !== undefined && newest.cause !== null;
    if (!edited && !redoable[kind]) return [];
    const below = versions?.filter((version) => version.kind === kind).at(-2);
    const changes = edited && below ? diffDocuments(kind, below.content, newest.content) : [];
    return [{ kind, edited, redoable: redoable[kind], changes, doc: newest?.content }];
  });

  const failed = (reason: 'busy' | 'nothing', action: 'undo' | 'redo') =>
    announce(t(reason === 'busy' ? 'review.edits.busy' : `review.edits.${action}Nothing`));
  // A call main refused (the app closing, say) reads as busy: nothing changed.
  const call = (action: 'undo' | 'redo', kind: DocumentKind) =>
    window.api.documents[action]({ id, kind }).catch(
      () => ({ ok: false, reason: 'busy' }) as const,
    );
  // Each takes the version it leaves into the form before anything can be sent.
  const undo = (kind: DocumentKind) =>
    track(async () => {
      const result = await call('undo', kind);
      if (!result.ok) failed(result.reason, 'undo');
      else await adopt();
    });
  const redo = (kind: DocumentKind) =>
    track(async () => {
      redoing.current = kind;
      const result = await call('redo', kind);
      if (!result.ok) {
        redoing.current = null;
        setRedoable((now) => ({ ...now, [kind]: false }));
        failed(result.reason, 'redo');
      } else await adopt();
    });
  // The kind changed last, or the only one there is to undo or redo.
  const pick = (can: (entry: (typeof shown)[number]) => boolean) =>
    shown.find((entry) => entry.kind === lastKind.current && can(entry))?.kind ??
    shown.find(can)?.kind;

  return {
    shown,
    /** True until an Undo, a Redo or an edit is in the form. */
    busy: pending > 0,
    undo,
    redo,
    /** False when there is nothing to undo. */
    undoLast: () => {
      const kind = pick((entry) => entry.edited);
      if (kind) void undo(kind);
      return kind !== undefined;
    },
    /** False when there is nothing to redo. */
    redoLast: () => {
      const kind = pick((entry) => entry.redoable);
      if (kind) void redo(kind);
      return kind !== undefined;
    },
    /** True when both documents are as saved versions hold them: nothing of the user's is new. */
    isSaved: (value: Documents) =>
      value.resume === saved.current.resume && value.letter === saved.current.letter,
  };
}

const seenIn = (versions: DocumentVersion[] | undefined): Seen => {
  const of = (kind: DocumentKind) => {
    const newest = newestOf(versions, kind);
    return newest ? { id: newest.id, version: newest.version } : null;
  };
  return { resume: of('resume'), letter: of('letter') };
};

const isTextField = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/** What `EditChanges` needs of `useEdits`. */
export interface EditsView {
  shown: {
    kind: DocumentKind;
    edited: boolean;
    redoable: boolean;
    changes: DocumentChange[];
    doc: TailoredResume | Letter | undefined;
  }[];
  undo: (kind: DocumentKind) => Promise<void>;
  redo: (kind: DocumentKind) => Promise<void>;
  undoLast: () => boolean;
  redoLast: () => boolean;
}

/**
 * What Alex changed last in each document, with Undo and Redo, also on Cmd/Ctrl+Z. Each `show`
 * (a request to show the changes) brings them into view with the focus on the first heading, or on
 * the review's title when Alex changed nothing.
 */
export function EditChanges({ edits, show = 0 }: { edits: EditsView; show?: number }) {
  const { t } = useTranslation('applications');
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (show === 0) return;
    const heading =
      root.current?.querySelector<HTMLElement>('h3') ?? document.getElementById('review-title');
    heading?.focus();
    heading?.scrollIntoView({ block: 'start' });
  }, [show]);
  const keys = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || !(event.metaKey || event.ctrlKey)) return;
    if (event.key.toLowerCase() !== 'z' || isTextField(event.target)) return;
    // Outside a text field, Undo means the documents; inside one, the field's own text. Taken
    // only when there is something to undo or redo; otherwise the key is left to the page.
    if (event.shiftKey ? edits.redoLast() : edits.undoLast()) event.preventDefault();
  });
  useEffect(() => {
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, []);
  if (edits.shown.length === 0) return null;
  return (
    <div ref={root} className="mt-6 space-y-4">
      {edits.shown.map(({ kind, edited, redoable, changes, doc }) => (
        <div key={kind}>
          {changes.length > 0 && (
            <Changes changes={changes} doc={doc} headingId={`${id}-${kind}`} focusable />
          )}
          <div className="mt-3 flex flex-wrap gap-3">
            {/* Both stay, so the focus stays on the one just used. */}
            <Button
              variant="outline"
              aria-describedby={changes.length > 0 ? `${id}-${kind}` : undefined}
              aria-disabled={!edited}
              className="aria-disabled:cursor-default aria-disabled:opacity-60"
              aria-label={t(
                kind === 'resume' ? 'review.edits.undoResume' : 'review.edits.undoLetter',
              )}
              onClick={() => edited && void edits.undo(kind)}
            >
              {t('review.edits.undo')}
            </Button>
            <Button
              variant="outline"
              aria-disabled={!redoable}
              className="aria-disabled:cursor-default aria-disabled:opacity-60"
              aria-label={t(
                kind === 'resume' ? 'review.edits.redoResume' : 'review.edits.redoLetter',
              )}
              onClick={() => redoable && void edits.redo(kind)}
            >
              {t('review.edits.redo')}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Editor({
  id,
  review,
  start,
  resumeIds,
  language,
  jobCountry,
}: {
  id: string;
  review: Review;
  start: Documents;
  resumeIds: string[];
  language: LanguageCode;
  jobCountry: CountryCode | null;
}) {
  const { t } = useTranslation(['applications', 'resumes']);
  const nameOf = useResumeNames();
  const [documents, setDocuments] = useState(start);
  const { resume, letter } = documents;
  const edits = useEdits(id, review.round, documents, setDocuments);
  // Which part of the documents has focus, for voice commands: names only, never the text.
  const [focus, setFocus] = useState<{ document: 'resume' | 'letter'; section: string } | null>(
    null,
  );
  useReportContext({ document: focus?.document ?? null, section: focus?.section ?? null });
  const focused = (document: 'resume' | 'letter', section: string) => () =>
    setFocus((now) =>
      now?.document === document && now.section === section ? now : { document, section },
    );
  const changeResume = (patch: Partial<TailoredResume>) =>
    setDocuments({ letter, resume: { ...resume, ...patch } });
  const changeLetter = (patch: Partial<Letter>) =>
    setDocuments({ resume, letter: { ...letter, ...patch } });
  // A request to approve or write again waits for this: the typing not saved yet is saved now.
  const shown = useReviewRequests(id, () =>
    edits.isSaved(documents)
      ? Promise.resolve()
      : window.api.applications.saveDocuments({ id, round: review.round, ...cleaned(documents) }),
  );
  const answer = useMutation({
    mutationFn: async (given: ApplicationAnswer) => {
      // Kept as the user's own version first, while this review is still open.
      await window.api.applications.saveDocuments({
        id,
        round: review.round,
        ...cleaned(documents),
      });
      return window.api.applications.answer({ id, answer: given });
    },
  });
  const send = (given: ApplicationAnswer) => {
    const now = cleaned(documents);
    if (given.action === 'rewrite') answer.mutate({ ...given, ...now });
    else if (given.action === 'switch' && given.styleId !== undefined) {
      // A new style writes only the letter: the resume goes on as the user left it.
      answer.mutate({ ...given, resume: now.resume });
    } else if (given.action === 'approve') answer.mutate({ action: 'approve', ...now });
    else answer.mutate(given);
  };

  return (
    <section aria-labelledby="review-title" className="mt-8 border-t border-border pt-6">
      <div
        role="presentation"
        onBlur={(event) => {
          // Focus left the review: nothing in the documents is focused any more.
          if (!event.currentTarget.contains(event.relatedTarget)) setFocus(null);
        }}
      >
        <h2 id="review-title" tabIndex={-1} className="text-2xl font-bold">
          {t('review.title')}
        </h2>
        <p className="mt-2">{t('review.lead', { resume: isolate(nameOf(review.resumeId)) })}</p>
        <Conventions jobCountry={jobCountry} />
        <Problems review={review} />
        <EditChanges edits={edits} show={shown} />
        <div className="mt-6 grid gap-6 @3xl:grid-cols-2">
          <StyleUsed review={review} />
          <Notes title={t('review.changes')} items={review.changes} />
          <Notes title={t('review.gaps')} hint={t('review.gapsHint')} items={review.gaps} />
        </div>
        <EditingForm
          value={documents}
          onSave={(value) =>
            // Taken from saved versions: saving them again would make versions of their own.
            edits.isSaved(value)
              ? Promise.resolve()
              : window.api.applications.saveDocuments({
                  id,
                  round: review.round,
                  ...cleaned(value),
                })
          }
        >
          <section aria-labelledby="tailored-title" className="mt-10">
            <h2 id="tailored-title" className="text-2xl font-bold">
              {t('review.resume')}
            </h2>
            <BaseResume id={review.resumeId} />
            <div className="mt-4">
              <div>
                <div
                  className="grid gap-3"
                  role="presentation"
                  onFocus={focused('resume', 'summary')}
                >
                  <Field
                    label={t('review.label')}
                    value={resume.label}
                    onChange={(label) => changeResume({ label })}
                  />
                  <Field
                    label={t('review.summary')}
                    multiline
                    value={resume.summary}
                    onChange={(summary) => changeResume({ summary })}
                  />
                </div>
                {SECTIONS.map((section) => (
                  <div key={section} role="presentation" onFocus={focused('resume', section)}>
                    <SectionForm
                      heading="h3"
                      section={section}
                      entries={resume[section] as Entry[]}
                      onChange={(entries) => changeResume({ [section]: entries })}
                    />
                  </div>
                ))}
              </div>
            </div>
            <Rewrite part="resume" onSend={send} busy={answer.isPending || edits.busy} />
          </section>
          <section aria-labelledby="letter-title" className="mt-10 border-t border-border pt-6">
            <h2 id="letter-title" className="text-2xl font-bold">
              {t('review.letter')}
            </h2>
            <div
              className="mt-4 grid max-w-prose gap-3"
              role="presentation"
              onFocus={focused('letter', 'greeting')}
            >
              <Field
                label={t('review.greeting')}
                value={letter.greeting}
                onChange={(greeting) => changeLetter({ greeting })}
              />
            </div>
            <div
              className="max-w-prose"
              role="presentation"
              onFocus={focused('letter', 'paragraphs')}
            >
              <Points
                list="letter-paragraphs"
                label={t('review.paragraphs')}
                itemLabel={(number) => t('review.paragraph', { number })}
                addLabel={t('review.addParagraph')}
                max={8}
                items={letter.paragraphs}
                onChange={(paragraphs) => changeLetter({ paragraphs })}
              />
            </div>
            <div
              className="mt-4 grid max-w-prose gap-3"
              role="presentation"
              onFocus={focused('letter', 'closing')}
            >
              <Field
                label={t('review.closing')}
                value={letter.closing}
                onChange={(closing) => changeLetter({ closing })}
              />
            </div>
            <Rewrite part="letter" onSend={send} busy={answer.isPending || edits.busy} />
          </section>
        </EditingForm>
        <Versions
          id={id}
          round={review.round}
          onUse={(version) =>
            setDocuments(
              version.kind === 'resume'
                ? { letter, resume: version.content }
                : { resume, letter: version.content },
            )
          }
        />
        <StyleSwitch review={review} onSend={send} busy={answer.isPending || edits.busy} />
        <Switch
          review={review}
          resumeIds={resumeIds}
          language={language}
          onSend={send}
          busy={answer.isPending || edits.busy}
        />
        <div className="mt-8 border-t border-border pt-6">
          <Button
            disabled={answer.isPending || edits.busy}
            onClick={() => send({ action: 'approve', ...documents })}
          >
            {t('review.approve')}
          </Button>
          {answer.isError && (
            <div className="mt-3" role="alert">
              <ProblemText>{t('error')}</ProblemText>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * The documents Alex wrote, to read, change, have written again or approve. Starts from the latest
 * saved version, so changes made before a restart are still there.
 */
export function ReviewDocuments({
  id,
  review,
  resumeIds,
  language,
  jobCountry,
}: {
  id: string;
  review: Review;
  /** The resumes this application started with. */
  resumeIds: string[];
  language: string;
  jobCountry: CountryCode | null;
}) {
  const { data: versions, isPending } = useDocuments(id, review.round);
  if (isPending) return null;
  const latest = <K extends 'resume' | 'letter'>(kind: K) =>
    versions?.findLast((version) => version.kind === kind)?.content as
      (K extends 'resume' ? TailoredResume : Letter) | undefined;
  const start = {
    resume: latest('resume') ?? review.resume,
    letter: latest('letter') ?? review.letter,
  };
  const known = LANGUAGE_CODES.find((code) => code === language) ?? 'en';
  return (
    <Editor
      key={review.round}
      id={id}
      review={review}
      start={start}
      resumeIds={resumeIds}
      language={known}
      jobCountry={jobCountry}
    />
  );
}

/**
 * For a job in a country whose resumes often hold a photo or date of birth: Alex leaves these out,
 * since it never keeps them, and says so. Where employers expect them, the exported resume has a
 * labelled empty space for each, which the note names.
 */
function Conventions({ jobCountry }: { jobCountry: CountryCode | null }) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const { note, spots } = resumeConventions(jobCountry);
  if (!note || jobCountry === null) return null;
  const country = countryName(jobCountry, language);
  return (
    <p className="mt-2" data-testid="country-conventions">
      {spots.length > 0
        ? t('review.country.spots', {
            country,
            spots: spots.length === 1 ? spots[0] : 'both',
          })
        : t('review.country.note', { country })}
    </p>
  );
}

/** The styles the user has now, with the built-in one, numbered as in Settings. */
function useStyleOptions() {
  const nameOf = useStyleName();
  const styles = useLetters().data?.styles ?? [];
  const options: { id: string | null; name: string }[] = styles.map((style, index) => ({
    id: style.id,
    name: nameOf(style, index + 1),
  }));
  return [...options, { id: null, name: nameOf(null, 0) }];
}

/** Which style the letter is in, and why Alex picked it. */
function StyleUsed({ review }: { review: Review }) {
  const { t } = useTranslation('applications');
  const options = useStyleOptions();
  if (options.length < 2) return null;
  const style = options.find(({ id }) => id === review.letterStyleId)?.name;
  if (!style) return null;
  return (
    <p className="mt-3">
      {review.styleReason
        ? t('review.style.reason', { style: isolate(style), reason: review.styleReason })
        : t('review.style.used', { style: isolate(style) })}
    </p>
  );
}

/** Writes the letter again in another of the user's styles. */
function StyleSwitch({
  review,
  onSend,
  busy,
}: {
  review: Review;
  onSend: (answer: ApplicationAnswer) => void;
  busy: boolean;
}) {
  const { t } = useTranslation('applications');
  const id = useId();
  const options = useStyleOptions();
  const [chosen, setChosen] = useState(review.letterStyleId ?? '');
  if (options.length < 2) return null;
  return (
    <form
      aria-labelledby={id}
      className="mt-8 rounded-md border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSend({ action: 'switch', styleId: chosen || null });
      }}
    >
      <h3 id={id} className="text-xl font-bold">
        {t('review.style.title')}
      </h3>
      <p className="mt-1">{t('review.style.lead')}</p>
      <label htmlFor={`${id}-style`} className="mt-3 block font-semibold">
        {t('review.style.label')}
      </label>
      <select
        id={`${id}-style`}
        value={chosen}
        onChange={(event) => setChosen(event.target.value)}
        className="mt-1 block min-h-10 rounded-md border border-input bg-background px-3"
      >
        {options.map((option) => (
          <option key={option.id ?? ''} value={option.id ?? ''}>
            {option.name}
          </option>
        ))}
      </select>
      <Button
        type="submit"
        variant="outline"
        className="mt-3"
        disabled={busy || chosen === (review.letterStyleId ?? '')}
      >
        {t('review.style.button')}
      </Button>
    </form>
  );
}
