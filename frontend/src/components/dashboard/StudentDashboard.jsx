import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, ClipboardCheck, IndianRupee, AlertTriangle } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useMutation from '../../hooks/useMutation';
import useLookups from '../../hooks/useLookups';
import {
  learnersApi,
  lessonsApi,
  progressApi,
  practiceTestsApi,
} from '../../services/api';
import { formatDate, formatTime, formatINR } from '../../services/format';
import { getLessonCountdown, isLateCancel, isTestReady } from '../../services/rules';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';
import LicenceStepper from '../common/LicenceStepper';
import ConfirmDialog from '../common/ConfirmDialog';
import StatCard from './StatCard';
import Skeleton from '../common/Skeleton';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { courseById, instructorById, vehicleById } = useLookups({ includeLearners: false });
  const learnerId = user?.learner_id;

  const learnerRes = useFetch(() => learnersApi.get(learnerId), [learnerId], {
    enabled: Boolean(learnerId),
  });
  const lessonsRes = useFetch(() => lessonsApi.list({ learner_id: learnerId }), [learnerId], {
    enabled: Boolean(learnerId),
  });
  const progressRes = useFetch(() => progressApi.getLearnerProgress(learnerId), [learnerId], {
    enabled: Boolean(learnerId),
  });
  const attemptsRes = useFetch(
    () => practiceTestsApi.listAttempts({ learner_id: learnerId }),
    [learnerId],
    { enabled: Boolean(learnerId) }
  );

  const [cancelTarget, setCancelTarget] = useState(null);

  const cancelMut = useMutation(
    (lesson) =>
      lessonsApi.update(lesson.id, {
        status: 'cancelled',
        cancelled_by: 'student',
      }),
    {
      successMessage: 'Lesson cancelled',
      onSuccess: () => {
        setCancelTarget(null);
        lessonsRes.refetch();
      },
    }
  );

  if (learnerRes.loading) return <Skeleton variant="cards" rows={4} />;

  const learner = learnerRes.data;
  const course = courseById[Number(learner?.course_id)];
  const lessons = lessonsRes.data?.items || [];
  const countdown = getLessonCountdown(course, lessons);
  const nextLesson = [...lessons]
    .filter((l) => l.status === 'scheduled')
    .sort((a, b) => `${a.lesson_date} ${a.start_time}`.localeCompare(`${b.lesson_date} ${b.start_time}`))[0];

  const balanceDue = (learner?.invoices || []).reduce((s, i) => s + (i.balance || 0), 0);
  const attempts = attemptsRes.data?.items || [];
  const ready = isTestReady(attempts);
  const latestFeedback = progressRes.data?.feedback?.[0];
  const weakSkills = progressRes.data?.weak_skills || [];

  return (
    <div className="space-y-6">
      {/* Mint Hero */}
      <div className="rounded-md border-[3px] border-ink bg-accent p-5 sm:p-6 shadow-[6px_6px_0_0_#000] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider">My Driving Journey</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome, {user.full_name}!
          </h1>
          <p className="text-sm font-bold text-ink/80 mt-1">
            Course: {course?.name || 'Enrolled'} · Lesson {countdown.used} of {countdown.total} completed
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/lessons?tab=book')}>
          Book Next Lesson
        </Button>
      </div>

      <Card title="Course Progress" accent>
        <ProgressBar
          value={countdown.used}
          max={countdown.total || 1}
          label={`Lesson ${countdown.used} of ${countdown.total}`}
        />
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Next Lesson"
          value={nextLesson ? formatTime(nextLesson.start_time) : 'None'}
          hint={nextLesson ? formatDate(nextLesson.lesson_date) : 'Book a slot anytime'}
          icon={CalendarClock}
          color="bg-info text-white"
        />
        <StatCard
          label="Practice Test Readiness"
          value={ready ? 'READY' : `${attempts.length} taken`}
          hint={ready ? 'Last 3 tests ≥ 80%' : 'Need 3 tests ≥ 80%'}
          icon={ClipboardCheck}
          color={ready ? 'bg-accent' : 'bg-primary'}
          onClick={() => navigate('/learners/me?tab=tests')}
        />
        <StatCard
          label="Balance Due"
          value={formatINR(balanceDue)}
          hint={balanceDue > 0 ? 'Due before RTO test' : 'All bills paid'}
          icon={IndianRupee}
          color={balanceDue > 0 ? 'bg-warn' : 'bg-white'}
          onClick={() => navigate('/payments')}
        />
      </div>

      {nextLesson && (
        <Card
          title="Upcoming Lesson"
          accent
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => navigate('/lessons?tab=book')}>
                Move
              </Button>
              <Button size="sm" variant="danger" onClick={() => setCancelTarget(nextLesson)}>
                Cancel
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Date & Time</p>
              <p className="font-mono font-bold">
                {formatDate(nextLesson.lesson_date)} · {formatTime(nextLesson.start_time)}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Instructor</p>
              <p className="font-bold">
                {instructorById[Number(nextLesson.instructor_id)]?.name || 'Assigned'}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Vehicle & Pickup</p>
              <p className="font-bold">
                {vehicleById[Number(nextLesson.vehicle_id)]?.vehicle_number} · {nextLesson.pickup_address}
              </p>
            </div>
          </div>
        </Card>
      )}

      {learner?.licence && (
        <Card title="My Licence Status" accent>
          <LicenceStepper licence={learner.licence} />
        </Card>
      )}

      <Card
        title="Latest Instructor Feedback & Focus Areas"
        accent
        action={
          <Button size="sm" variant="secondary" onClick={() => navigate('/learners/me?tab=progress')}>
            Full Progress
          </Button>
        }
      >
        {weakSkills.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase text-danger">Needs work:</span>
            {weakSkills.map((s) => (
              <Badge key={s} color="danger">{s}</Badge>
            ))}
          </div>
        )}
        {latestFeedback ? (
          <div className="rounded border-2 border-ink bg-paper p-3.5 text-sm">
            <p className="font-bold">{latestFeedback.instructor_name}</p>
            <p className="text-ink/80 mt-1">{latestFeedback.comment || 'Keep practicing!'}</p>
          </div>
        ) : (
          <p className="text-sm text-ink/60">Feedback will appear after your first completed lesson.</p>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelMut.mutate(cancelTarget)}
        loading={cancelMut.loading}
        title="Cancel Lesson?"
        confirmLabel="Confirm Cancel"
        message={
          cancelTarget && isLateCancel(cancelTarget.lesson_date, cancelTarget.start_time)
            ? 'Warning: This is less than 3 hours before your lesson start! Under school rules, a late cancellation still counts toward your course lessons.'
            : 'This lesson is more than 3 hours away, so it will NOT deduct from your course count.'
        }
      >
        {cancelTarget && isLateCancel(cancelTarget.lesson_date, cancelTarget.start_time) && (
          <div className="flex items-center gap-2 rounded border-2 border-ink bg-warn/30 p-2.5 text-xs font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Late cancellation rule (&lt; 3 hours) applies.</span>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
