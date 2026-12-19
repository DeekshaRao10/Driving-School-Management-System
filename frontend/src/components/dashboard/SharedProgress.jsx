import { useParams } from 'react-router-dom';
import { progressApi } from '../../services/api';
import { formatDateTime } from '../../services/format';
import useFetch from '../../hooks/useFetch';
import logoSvg from '../../assets/logo.svg';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import SkillChart from '../common/SkillChart';
import Badge from '../common/Badge';
import Skeleton from '../common/Skeleton';
import ErrorPage from '../common/ErrorPage';

export default function SharedProgress() {
  const { token } = useParams();
  const { data, loading, error } = useFetch(() => progressApi.getPublicProgress(token), [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper p-6 max-w-3xl mx-auto">
        <Skeleton variant="cards" rows={3} />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorPage code={404} title="Progress link unavailable" message={error || 'Invalid share link.'} />;
  }

  return (
    <div className="min-h-screen bg-paper p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-md border-[3px] border-ink bg-primary p-5 shadow-[6px_6px_0_0_#000] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logoSvg} alt="FirstGear logo" className="h-10 w-10" />
            <div>
              <p className="text-xs font-extrabold uppercase">FirstGear Parent Progress View</p>
              <h1 className="font-display text-2xl font-extrabold">{data.learner_name}</h1>
              <p className="text-xs font-bold text-ink/75">{data.course_name}</p>
            </div>
          </div>
          <Badge status={data.licence_stage} />
        </div>

        <Card title="Course Completion" accent>
          <ProgressBar
            value={data.countdown?.used || 0}
            max={data.countdown?.total || 1}
            label={`Lessons Completed: ${data.countdown?.used || 0} of ${data.countdown?.total || 0}`}
          />
        </Card>

        <Card title="Driving Skills Summary" accent>
          <SkillChart skillAverages={data.skill_averages} weakSkills={data.weak_skills} />
        </Card>

        <Card title="Recent Instructor Notes" accent>
          {data.feedback?.length ? (
            <div className="space-y-3">
              {data.feedback.map((fb) => (
                <div key={fb.id} className="rounded border-2 border-ink bg-paper p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{fb.instructor_name}</span>
                    <span className="font-mono text-xs text-ink/60">{formatDateTime(fb.created_at)}</span>
                  </div>
                  <p className="mt-1 text-ink/80">{fb.comment || 'Session completed.'}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink/60">No feedback notes yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
