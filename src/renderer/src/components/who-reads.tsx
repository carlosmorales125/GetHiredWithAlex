import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@/lib/navigation';
import { useModels } from '@/lib/queries';

/** Says which model will read what the user adds, and where, before anything is sent. */
export function WhoReads({ what }: { what: 'resumes' | 'jobs' | 'letters' }) {
  const { t } = useTranslation(['resumes', 'jobs', 'letters']);
  const navigate = useNavigate();
  const { data: overview } = useModels();
  if (!overview) return null;
  const { ref } = overview.tasks[what === 'letters' ? 'cover_letter' : 'resume'];
  if (!ref) {
    return (
      <p className="mt-3">
        {t(`${what}:add.noModel`)}{' '}
        <Button variant="link" onClick={() => navigate({ screen: 'settings' })}>
          {t(`${what}:add.setUp`)}
        </Button>
      </p>
    );
  }
  const models = ref.provider === 'local' ? overview.local.models : overview.openRouter.models;
  const model = models.find(({ id }) => id === ref.model);
  const place = model?.runs === 'this_computer' ? 'local' : 'remote';
  return <p className="mt-3">{t(`${what}:add.${place}`, { model: model?.name ?? ref.model })}</p>;
}
