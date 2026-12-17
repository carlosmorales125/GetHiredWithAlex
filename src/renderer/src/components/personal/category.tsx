import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { packFor } from '@shared/countries';
import { createFormatters } from '@shared/format';
import {
  isSingle,
  PERSONAL_CATEGORIES,
  personalKinds,
  type PersonalCategory,
  type PersonalData,
  type PersonalItem,
  type PersonalKind,
} from '@shared/personal';
import { ConfirmButton } from '@/components/confirm-dialog';
import { EditingForm } from '@/components/editing';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { isolate } from '@/lib/words';
import { usePersonal, useResumes } from '@/lib/queries';
import { DraftWithAlex } from './draft';
import { itemName } from './field-specs';
import { ItemFields } from './item-fields';

type ListKind = Exclude<
  PersonalKind,
  | 'person'
  | 'address'
  | 'employment'
  | 'education'
  | 'qualifications'
  | 'availability'
  | 'screening'
  | 'eeo'
>;

/** Saves through main, and says when main refused. */
async function save(
  id: string | null,
  kind: PersonalKind,
  data: PersonalData,
): Promise<{ id: string | null; problem: 'forbidden' | 'error' | null }> {
  const result = id
    ? await window.api.personal.update({ id, data: data })
    : await window.api.personal.add({ kind, data });
  if (result.ok) return { id: result.id, problem: null };
  return { id, problem: result.problem === 'forbidden' ? 'forbidden' : 'error' };
}

/** One page of Your details: its kinds, each a form or a list of forms. */
export function CategoryPage({ category }: { category: PersonalCategory }) {
  const { t } = useTranslation('personal');
  const kinds = PERSONAL_CATEGORIES[category] as readonly PersonalKind[];
  return (
    <section aria-labelledby="details-page" className="mt-8">
      <h2 id="details-page" tabIndex={-1} className="text-2xl font-bold outline-none">
        {t(`category.${category}.title`)}
      </h2>
      <p className="mt-2">{t(`category.${category}.lead`)}</p>
      {kinds.map((kind) =>
        kind === 'address' ? (
          <Addresses key={kind} titled={kinds.length > 1} />
        ) : isSingle(kind) ? (
          <SingleItem key={kind} kind={kind} titled={kinds.length > 1} />
        ) : (
          <ItemList key={kind} kind={kind as ListKind} />
        ),
      )}
    </section>
  );
}

/** A kind there is one of, such as the EEO answers: a form, saved the first time it changes. */
function SingleItem({ kind, titled }: { kind: PersonalKind; titled: boolean }) {
  const { t } = useTranslation('personal');
  const items = usePersonal().data;
  if (!items) return null;
  const item = items.find((one) => one.kind === kind) ?? null;
  const form = <SingleForm kind={kind} item={item} />;
  if (!titled) return form;
  // Among lists, a form of its own needs a heading too.
  return (
    <section aria-labelledby={`kind-${kind}`} className="mt-8">
      <h3 id={`kind-${kind}`} className="border-b border-border pb-2 text-xl font-bold">
        {t(`kind.${kind}` as never)}
      </h3>
      {form}
    </section>
  );
}

function SingleForm({
  kind,
  item,
  empty = {},
  registeredMark,
  onSaved,
}: {
  kind: PersonalKind;
  item: PersonalItem | null;
  /** What a new item starts with. */
  empty?: Record<string, unknown>;
  /** For an address: whether "This is the address on my ID card" may show. */
  registeredMark?: boolean;
  onSaved?: (id: string | null) => void;
}) {
  const id = useRef(item?.id ?? null);
  const [data, setData] = useState<PersonalData>(
    () => item?.data ?? personalKinds[kind].parse(empty),
  );
  const [problem, setProblem] = useState<'forbidden' | 'error' | null>(null);
  return (
    <div className="mt-4">
      <EditingForm
        value={data}
        onSave={async (next) => {
          const result = await save(id.current, kind, next);
          id.current = result.id;
          setProblem(result.problem);
          onSaved?.(result.id);
        }}
      >
        <Problem problem={problem} />
        <ItemFields
          kind={kind}
          data={data}
          onChange={setData}
          {...(registeredMark === undefined ? {} : { registeredMark })}
        />
      </EditingForm>
    </div>
  );
}

const isRegistered = (item: PersonalItem | undefined) =>
  (item?.data as PersonalData<'address'> | undefined)?.registered === true;

/**
 * The home address, and where the home country's forms ask for it apart (Indonesia, Vietnam), the
 * address on the ID card when it differs: an address item marked registered of its own. Each form
 * keeps the item it opened with, so typing in one never moves it to the other.
 */
function Addresses({ titled }: { titled: boolean }) {
  const { t } = useTranslation('personal');
  const { homeCountry } = useAppearance();
  const items = usePersonal().data;
  const [ids, setIds] = useState<{ home: string | null; card: string | null } | null>(null);
  // A new, empty form for the ID card's address after its item is deleted.
  const [cardForm, setCardForm] = useState(0);
  const announce = useAnnounce();
  // After a delete, the focus goes to the ID card's heading, or the home address's when the
  // second form is gone too.
  const focusAfterDelete = useRef(false);
  useLayoutEffect(() => {
    if (!focusAfterDelete.current) return;
    focusAfterDelete.current = false;
    (
      document.getElementById('kind-address-card') ?? document.getElementById('kind-address')
    )?.focus();
  });
  if (!items) return null;
  const addresses = items.filter((item) => item.kind === 'address');
  // Which item each form holds, chosen once: where the person lives, else the only address.
  let chosen = ids;
  if (!chosen) {
    const home = addresses.find((item) => !isRegistered(item)) ?? addresses[0];
    const card = addresses.find((item) => isRegistered(item) && item.id !== home?.id);
    chosen = { home: home?.id ?? null, card: card?.id ?? null };
  }
  const home = addresses.find((item) => item.id === chosen.home) ?? null;
  const card = addresses.find((item) => item.id === chosen.card) ?? null;
  const asked = homeCountry !== null && packFor(homeCountry)?.address.registered === true;
  // The second form shows while the home address isn't marked as the one on the ID card.
  const showCard = chosen.card !== null || (asked && !isRegistered(home ?? undefined));
  const keep = (next: Partial<{ home: string | null; card: string | null }>) =>
    setIds((before) => ({ ...(before ?? chosen), ...next }));

  const homeForm = (
    <SingleForm
      kind="address"
      item={home}
      registeredMark={chosen.card === null}
      onSaved={(id) => keep({ home: id })}
    />
  );
  return (
    <>
      {titled ? (
        <section aria-labelledby="kind-address" className="mt-8">
          <h3
            id="kind-address"
            tabIndex={-1}
            className="border-b border-border pb-2 text-xl font-bold outline-none"
          >
            {t('kind.address')}
          </h3>
          {homeForm}
        </section>
      ) : (
        homeForm
      )}
      {showCard && (
        <section aria-labelledby="kind-address-card" className="mt-8">
          <h3
            id="kind-address-card"
            tabIndex={-1}
            className="border-b border-border pb-2 text-xl font-bold outline-none"
          >
            {t('registeredAddress.title')}
          </h3>
          {chosen.card === null && <p className="mt-2">{t('registeredAddress.lead')}</p>}
          <SingleForm
            key={cardForm}
            kind="address"
            item={card}
            empty={{ registered: true }}
            registeredMark={false}
            onSaved={(id) => keep({ card: id })}
          />
          {chosen.card !== null && (
            <div className="mt-4">
              <ConfirmButton
                tone="danger"
                about="kind-address-card"
                title={t('delete.title')}
                message={t('delete.message')}
                confirmLabel={t('delete.confirm')}
                cancelLabel={t('delete.cancel')}
                onConfirm={() => {
                  const id = chosen.card!;
                  // Deleting, not emptying, so main forgets the old values too.
                  void window.api.personal.remove(id).then(() => {
                    focusAfterDelete.current = true;
                    keep({ card: null });
                    setCardForm((count) => count + 1);
                    announce(t('delete.done'));
                  });
                }}
              >
                {t('delete.button')}
              </ConfirmButton>
            </div>
          )}
        </section>
      )}
    </>
  );
}

function Problem({ problem }: { problem: 'forbidden' | 'error' | null }) {
  const { t } = useTranslation('personal');
  if (!problem) return null;
  return (
    <div className="mt-3" role="alert">
      <ProblemText>{t(problem === 'forbidden' ? 'forbidden' : 'saveError')}</ProblemText>
    </div>
  );
}

/** A kind with many items, such as jobs. */
function ItemList({ kind }: { kind: ListKind }) {
  const { t } = useTranslation('personal');
  const items = (usePersonal().data ?? []).filter((item) => item.kind === kind);
  const announce = useAnnounce();
  // Where the focus goes once the change is on the page.
  const nextFocus = useRef<string | null>(null);
  const setFocus = (id: string) => {
    nextFocus.current = id;
  };
  useLayoutEffect(() => {
    const target = nextFocus.current && document.getElementById(nextFocus.current);
    if (!target) return;
    target.focus();
    nextFocus.current = null;
  });
  return (
    <section aria-labelledby={`kind-${kind}`} className="mt-8">
      <h3 id={`kind-${kind}`} className="border-b border-border pb-2 text-xl font-bold">
        {t(`kind.${kind}`)}
      </h3>
      <ul>
        {items.map((item, index) => (
          <li key={item.id} className="border-b border-border py-5">
            <ItemCard
              item={item}
              index={index}
              count={items.length}
              onMoved={(to) => setFocus(`${item.id}-${to < index ? 'up' : 'down'}`)}
              onRemoved={() => {
                announce(t('delete.done'));
                setFocus(`add-${kind}`);
              }}
            />
          </li>
        ))}
      </ul>
      <Button
        id={`add-${kind}`}
        variant="outline"
        className="mt-4"
        onClick={() =>
          void (async () => {
            const result = await window.api.personal.add({
              kind,
              data: personalKinds[kind].parse({}),
            });
            if (result.ok) setFocus(`${result.id}-heading`);
          })()
        }
      >
        {t(`add.${kind}`)}
      </Button>
    </section>
  );
}

function ItemCard(props: {
  item: PersonalItem;
  index: number;
  count: number;
  onMoved: (to: number) => void;
  onRemoved: () => void;
}) {
  const { item, index } = props;
  const { t } = useTranslation('personal');
  const [data, setData] = useState<PersonalData>(item.data);
  const [problem, setProblem] = useState<'forbidden' | 'error' | null>(null);
  const name =
    itemName(item.kind, data) || t(`item.${item.kind as ListKind}`, { number: index + 1 });
  const heading = `${item.id}-heading`;
  const move = async (to: number) => {
    await window.api.personal.move({ id: item.id, to });
    props.onMoved(to);
  };
  return (
    <article id={`${item.id}-card`} aria-labelledby={heading}>
      <h4 id={heading} tabIndex={-1} className="text-lg font-bold outline-none">
        <bdi>{name}</bdi>
      </h4>
      <Origin item={item} />
      <EditingForm
        value={data}
        onSave={async (next) => setProblem((await save(item.id, item.kind, next)).problem)}
      >
        <Problem problem={problem} />
        <ItemFields kind={item.kind} data={data} onChange={setData} />
      </EditingForm>
      {item.kind === 'answer' && 'question' in data && (
        <DraftWithAlex
          id={item.id}
          question={data.question}
          about={heading}
          onUse={(answer) => {
            setData({ ...data, answer });
            document.querySelector<HTMLElement>(`[id="${item.id}-card"] textarea`)?.focus();
          }}
        />
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {props.count > 1 && (
          <>
            <Button
              id={`${item.id}-up`}
              variant="outline"
              aria-describedby={heading}
              disabled={index === 0}
              onClick={() => void move(index - 1)}
            >
              {t('move.up')}
            </Button>
            <Button
              id={`${item.id}-down`}
              variant="outline"
              aria-describedby={heading}
              disabled={index === props.count - 1}
              onClick={() => void move(index + 1)}
            >
              {t('move.down')}
            </Button>
          </>
        )}
        <ConfirmButton
          tone="danger"
          about={heading}
          title={t('delete.title')}
          message={t('delete.message')}
          confirmLabel={t('delete.confirm')}
          cancelLabel={t('delete.cancel')}
          onConfirm={() => {
            void window.api.personal.remove(item.id).then(props.onRemoved);
          }}
        >
          {t('delete.button')}
        </ConfirmButton>
      </div>
    </article>
  );
}

/** Where an item came from, and when Alex last used it. */
function Origin({ item }: { item: PersonalItem }) {
  const { t } = useTranslation('personal');
  const { language } = useAppearance();
  const resumes = useResumes().data ?? [];
  const { date } = createFormatters(language);
  let source: string;
  if (item.source === 'typed') source = t('source.typed');
  else if (item.source.startsWith('application:')) source = t('source.application');
  else {
    const resume = resumes.find(({ id }) => `resume:${id}` === item.source);
    source = resume ? t('source.resume', { name: isolate(resume.name) }) : t('source.resumeGone');
  }
  return (
    <div className="mt-1 text-muted-foreground">
      <p>{source}</p>
      <p>
        {item.lastUsedAt === null
          ? t('neverUsed')
          : t('lastUsed', { date: date(new Date(item.lastUsedAt)) })}
      </p>
    </div>
  );
}
