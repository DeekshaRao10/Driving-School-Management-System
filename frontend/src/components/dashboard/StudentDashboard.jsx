import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, ClipboardCheck, IndianRupee, AlertTriangle, CalendarPlus, TrendingUp, IdCard } from 'lucide-react';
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
import heroStudent from '../../assets/hero-student.svg';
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
  const firstName = user?.full_name?.split(' ')[0] || 'Driver';

  const quickTiles = [
    { label: 'Book Slot', icon: CalendarPlus, to: '/lessons?tab=book', active: true },
    { label: 'Progress', icon: TrendingUp, to: '/learners/me?tab=progress' },
    { label: 'Mock Tests', icon: ClipboardCheck, to: '/learners/me?tab=tests' },
    { label: 'My Licence', icon: IdCard, to: '/learners/me?tab=licence' },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Greeting Card with Illustration */}
      <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-[0_12px_36px_-10px_rgba(24,24,27,0.08)] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={heroStudent}
            alt="Learner driving car illustration"
            className="h-28 w-36 object-contain shrink-0 fg-float"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">My Driving Journey</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
              Hello {firstName}
            </h1>
            <p className="text-sm font-medium text-ink/60 mt-1">
              What are you up to today? {course?.name || 'Enrolled'} · Lesson {countdown.used} of {countdown.total} completed
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {quickTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.label}
                type="button"
                onClick={() => navigate(tile.to)}
                className={`flex flex-col items-center justify-center gap-1.5 w-20 h-20 rounded-2xl border transition-all cursor-pointer ${
                  tile.active
                    ? 'bg-primary border-primary text-white shadow-[0_10px_24px_-6px_rgba(229,37,33,0.45)]'
                    : 'bg-paper border-ink/10 text-ink hover:bg-muted/60 hover:-translate-y-0.5'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-bold">{tile.label}</span>
              </button>
            );
          })}
        </div>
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
          color="bg-primary text-white"
        />
        <StatCard
          label="Practice Test Readiness"
          value={ready ? 'READY' : `${attempts.length} taken`}
          hint={ready ? 'Last 3 tests ≥ 80%' : 'Need 3 tests ≥ 80%'}
          icon={ClipboardCheck}
          color="bg-white"
          onClick={() => navigate('/learners/me?tab=tests')}
        />
        <StatCard
          label="Balance Due"
          value={formatINR(balanceDue)}
          hint={balanceDue > 0 ? 'Due before RTO test' : 'All bills paid'}
          icon={IndianRupee}
          color={balanceDue > 0 ? 'bg-peach/45' : 'bg-white'}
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
              <p className="text-xs font-bold uppercase text-ink/50">Date & Time</p>
              <p className="font-mono font-bold mt-0.5">
                {formatDate(nextLesson.lesson_date)} · {formatTime(nextLesson.start_time)}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/50">Instructor</p>
              <p className="font-bold mt-0.5">
                {instructorById[Number(nextLesson.instructor_id)]?.name || 'Assigned'}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/50">Vehicle & Pickup</p>
              <p className="font-bold mt-0.5">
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
            <span className="text-xs font-bold uppercase text-danger">Needs work:</span>
            {weakSkills.map((s) => (
              <Badge key={s} color="danger">{s}</Badge>
            ))}
          </div>
        )}
        {latestFeedback ? (
          <div className="rounded-xl border border-ink/10 bg-paper p-3.5 text-sm">
            <p className="font-bold">{latestFeedback.instructor_name}</p>
            <p className="text-ink/75 mt-1">{latestFeedback.comment || 'Keep practicing!'}</p>
          </div>
        ) : (
          <p className="text-sm text-ink/55">Feedback will appear after your first completed lesson.</p>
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
          <div className="flex items-center gap-2 rounded-xl border border-warn/40 bg-warn/15 p-2.5 text-xs font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0 text-warn" />
            <span>Late cancellation rule (&lt; 3 hours) applies.</span>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
