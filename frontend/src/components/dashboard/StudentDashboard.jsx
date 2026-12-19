import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, ClipboardCheck, IndianRupee, AlertTriangle, ArrowUpRight } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useMutation from '../../hooks/useMutation';
import useLookups from '../../hooks/useLookups';
import {
  learnersApi,
  lessonsApi,
  progressApi,
  practiceTestsApi,
  paymentsApi,
} from '../../services/api';
import { formatDate, formatTime, formatRupees } from '../../services/format';
import { getLessonCountdown, isLateCancel, isTestReady } from '../../services/rules';
import heroStudent from '../../assets/hero-student.svg';
import spotCalendar from '../../assets/spot-calendar.svg';
import spotLicence from '../../assets/spot-licence.svg';
import spotRupee from '../../assets/spot-rupee.svg';
import spotEnquiry from '../../assets/spot-enquiry.svg';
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
  const paymentOverviewRes = useFetch(() => paymentsApi.getStudentOverview(), [], {
    enabled: Boolean(learnerId),
  });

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

  const balanceDue = Number(paymentOverviewRes.data?.outstanding_balance ?? 0);
  const attempts = attemptsRes.data?.items || [];
  const ready = isTestReady(attempts);
  const latestFeedback = progressRes.data?.feedback?.[0];
  const weakSkills = progressRes.data?.weak_skills || [];
  const firstName = user?.full_name?.split(' ')[0] || 'Driver';

  const quickTiles = [
    {
      label: 'Book Slot',
      sub: 'Pick a time',
      art: spotCalendar,
      featured: true,
      to: '/lessons?tab=book',
    },
    {
      label: 'Practice Tests',
      sub: ready ? 'Ready!' : `${attempts.length} taken`,
      art: spotLicence,
      to: '/learners/me?tab=tests',
    },
    {
      label: 'My Progress',
      sub: 'Skill chart',
      art: spotEnquiry,
      to: '/learners/me?tab=progress',
    },
    {
      label: 'Billing',
      sub: formatRupees(balanceDue),
      art: spotRupee,
      to: '/payments',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Split Editorial Showcase */}
      <div className="rounded-3xl border border-ink/15 bg-card overflow-hidden shadow-[0_14px_40px_-14px_rgba(28,25,23,0.1)] grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-blush/45 border-b lg:border-b-0 lg:border-r border-ink/12 p-6 sm:p-8 flex flex-col items-center justify-center text-center">
          <img
            src={heroStudent}
            alt="Learner driving car editorial illustration"
            className="w-full max-w-[260px] h-auto object-contain fg-float"
          />
          <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-primary">
            {course?.name || 'Enrolled'} · Lesson {countdown.used} of {countdown.total}
          </p>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-blush/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              Learner Journey · Pune RTO
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink leading-tight mt-3">
              Hello, {firstName}.
            </h1>
            <p className="text-sm sm:text-base font-medium text-ink/65 mt-1.5">
              Track your lessons, driving skill ratings, mock test readiness, and permanent licence status.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-ink/45 mb-3">
              Where to Next
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickTiles.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => navigate(tile.to)}
                  className={`group flex flex-col items-center justify-between rounded-2xl border p-3 text-center transition-all duration-200 cursor-pointer hover:-translate-y-1 ${
                    tile.featured
                      ? 'bg-primary border-primary text-white shadow-[0_10px_24px_-8px_rgba(165,42,42,0.45)]'
                      : 'bg-paper/75 border-ink/12 text-ink hover:bg-card hover:border-primary/40 hover:shadow-sm'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border p-1.5 transition-transform duration-200 group-hover:scale-105 ${
                      tile.featured ? 'bg-card border-white/40' : 'bg-card border-ink/10'
                    }`}
                  >
                    <img src={tile.art} alt="" className="h-full w-full object-contain" />
                  </div>
                  <div className="mt-2.5">
                    <p className="text-xs font-extrabold leading-tight flex items-center justify-center gap-0.5">
                      {tile.label}
                      <ArrowUpRight className="h-3 w-3 opacity-70" />
                    </p>
                    <p
                      className={`text-[10px] font-medium mt-0.5 ${
                        tile.featured ? 'text-white/80' : 'text-ink/55'
                      }`}
                    >
                      {tile.sub}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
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
          art={spotCalendar}
          tone="auburn"
        />
        <StatCard
          label="Practice Test Readiness"
          value={ready ? 'READY' : `${attempts.length} taken`}
          hint={ready ? 'Last 3 tests ≥ 80%' : 'Need 3 tests ≥ 80%'}
          icon={ClipboardCheck}
          art={spotLicence}
          onClick={() => navigate('/learners/me?tab=tests')}
        />
        <StatCard
          label="Balance Due"
          value={formatRupees(balanceDue)}
          hint={balanceDue > 0 ? 'Due before RTO test' : 'All bills paid'}
          icon={IndianRupee}
          art={spotRupee}
          tone={balanceDue > 0 ? 'blush' : 'paper'}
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
