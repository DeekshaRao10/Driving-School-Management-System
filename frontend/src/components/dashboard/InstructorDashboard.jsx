import { useState } from 'react';
import { Phone, MapPin, AlertTriangle, CheckCircle2, Clock, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useLookups from '../../hooks/useLookups';
import useMutation from '../../hooks/useMutation';
import { lessonsApi, payrollApi, progressApi, vehiclesApi, licencesApi } from '../../services/api';
import { formatTime, formatINR, todayISO, formatDate } from '../../services/format';
import heroInstructor from '../../assets/hero-instructor.svg';
import spotCalendar from '../../assets/spot-calendar.svg';
import spotCar from '../../assets/spot-car.svg';
import spotRupee from '../../assets/spot-rupee.svg';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import FeedbackForm from '../common/FeedbackForm';
import BreakdownForm from '../common/BreakdownForm';
import StatCard from './StatCard';
import Skeleton from '../common/Skeleton';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const today = todayISO();
  const currMonth = today.slice(0, 7);
  const { learnerById, vehicleById, vehicles } = useLookups();

  const lessonsRes = useFetch(
    () => lessonsApi.list({ instructor_id: user.instructor_id }),
    [user?.instructor_id],
    { enabled: Boolean(user?.instructor_id) }
  );
  const payRes = useFetch(
    () => payrollApi.getInstructor(user.instructor_id, { month: currMonth }),
    [user?.instructor_id, currMonth],
    { enabled: Boolean(user?.instructor_id) }
  );
  const testsRes = useFetch(() => licencesApi.listTests(), []);

  const [feedbackLesson, setFeedbackLesson] = useState(null);
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const feedbackMut = useMutation(
    ({ lessonId, data }) => progressApi.addLessonFeedback(lessonId, data),
    {
      successMessage: 'Lesson completed & feedback saved',
      onSuccess: () => {
        setFeedbackLesson(null);
        lessonsRes.refetch();
      },
    }
  );

  const breakdownMut = useMutation(
    (vals) =>
      vehiclesApi.reportBreakdown({
        ...vals,
        vehicle_id: Number(vals.vehicle_id),
        reported_by: user.full_name,
      }),
    {
      successMessage: 'Breakdown reported — office alerted!',
      onSuccess: () => setBreakdownOpen(false),
    }
  );

  if (lessonsRes.loading) return <Skeleton variant="cards" rows={4} />;

  const allLessons = lessonsRes.data?.items || [];
  const todayLessons = allLessons
    .filter((l) => l.lesson_date === today && l.status !== 'cancelled')
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const monthPay = payRes.data?.items?.[0];
  const myLearnerIds = new Set(allLessons.map((l) => Number(l.learner_id)));
  const upcomingTests = (testsRes.data?.items || []).filter(
    (t) => t.result === 'pending' && myLearnerIds.has(Number(t.learner_id))
  );

  const firstName = user?.full_name?.split(' ')[0] || 'Instructor';

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-ink/15 bg-card p-6 sm:p-8 shadow-[0_10px_32px_-10px_rgba(28,25,23,0.08)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-blush px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            Instructor Day View · {formatDate(today)}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink leading-tight">
            Hello, {firstName}.
          </h1>
          <p className="text-sm sm:text-base font-medium text-ink/65">
            You have {todayLessons.length} driving session(s) scheduled today.
          </p>
          <div className="pt-1">
            <Button variant="primary" size="sm" onClick={() => setBreakdownOpen(true)}>
              <AlertTriangle className="h-4 w-4" /> Report Vehicle Breakdown
            </Button>
          </div>
        </div>
        <img
          src={heroInstructor}
          alt="Instructor steering wheel editorial illustration"
          className="h-36 w-48 object-contain shrink-0 self-center lg:self-auto fg-float"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Lessons Today" value={todayLessons.length} icon={Clock} art={spotCalendar} color="bg-ink text-white" />
        <StatCard
          label="Hours This Month"
          value={`${monthPay?.hours_taught ?? 0} hrs`}
          hint={`${monthPay?.lessons_count ?? 0} completed lessons`}
          icon={CheckCircle2}
          art={spotCar}
        />
        <StatCard
          label="Estimated Pay"
          value={formatINR(monthPay?.amount ?? 0)}
          hint={monthPay?.status === 'paid' ? 'Paid' : 'Pending month-end'}
          icon={Wallet}
          art={spotRupee}
          color="bg-blush/60"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Today's Lessons Timeline" accent>
            {todayLessons.length === 0 ? (
              <p className="text-sm font-semibold text-ink/55 py-6">No lessons assigned for today.</p>
            ) : (
              <div className="space-y-4">
                {todayLessons.map((lesson) => {
                  const learner = learnerById[Number(lesson.learner_id)];
                  const vehicle = vehicleById[Number(lesson.vehicle_id)];
                  const learnerTotal = allLessons.filter(
                    (x) => Number(x.learner_id) === Number(lesson.learner_id) && x.status === 'completed'
                  ).length;

                  return (
                    <div
                      key={lesson.id}
                      className="rounded-2xl border border-ink/10 bg-paper p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-primary">
                            {formatTime(lesson.start_time)} – {formatTime(lesson.end_time)}
                          </span>
                          <h3 className="font-display text-lg font-extrabold mt-0.5">
                            {learner?.name || `Learner #${lesson.learner_id}`}
                          </h3>
                          <p className="text-xs font-semibold text-ink/60">
                            {vehicle?.vehicle_number} · Lesson {learnerTotal + 1} · {lesson.lesson_type}
                          </p>
                        </div>
                        <Badge status={lesson.status} />
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs font-semibold">
                        {learner?.phone && (
                          <a
                            href={`tel:${learner.phone}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-card px-3.5 py-1.5 hover:bg-muted/60"
                          >
                            <Phone className="h-3.5 w-3.5 text-primary" /> {learner.phone}
                          </a>
                        )}
                        {lesson.pickup_address && (
                          <a
                            href={`https://maps.google.com/?q=${encodeURIComponent(lesson.pickup_address)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-card px-3.5 py-1.5 hover:bg-muted/60"
                          >
                            <MapPin className="h-3.5 w-3.5 text-accent" /> {lesson.pickup_address} · Maps
                          </a>
                        )}
                      </div>

                      {lesson.status === 'scheduled' && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={() => setFeedbackLesson(lesson)}
                          >
                            Complete + Feedback
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setBreakdownOpen(true);
                              toast('Select the vehicle with the issue');
                            }}
                          >
                            Report Issue
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <Card title="Learners with Upcoming RTO Tests" accent>
          {upcomingTests.length === 0 ? (
            <p className="text-sm text-ink/55 py-4">No upcoming tests for your learners.</p>
          ) : (
            <div className="space-y-3">
              {upcomingTests.map((t) => (
                <div key={t.id} className="rounded-xl border border-ink/10 bg-paper p-3 text-sm">
                  <p className="font-bold">{t.learner_name}</p>
                  <p className="text-xs font-mono font-semibold text-ink/65 mt-0.5">
                    {t.test_type.toUpperCase()} Test · {formatDate(t.test_date)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={Boolean(feedbackLesson)}
        onClose={() => setFeedbackLesson(null)}
        title="Quick Mobile Feedback"
        subtitle={
          feedbackLesson
            ? learnerById[Number(feedbackLesson.learner_id)]?.name
            : ''
        }
      >
        {feedbackLesson && (
          <FeedbackForm
            lesson={feedbackLesson}
            loading={feedbackMut.loading}
            onCancel={() => setFeedbackLesson(null)}
            onSubmit={(data) =>
              feedbackMut.mutate({ lessonId: feedbackLesson.id, data })
            }
          />
        )}
      </Modal>

      <Modal
        open={breakdownOpen}
        onClose={() => setBreakdownOpen(false)}
        title="Report Vehicle Breakdown"
      >
        <BreakdownForm
          vehicles={vehicles}
          loading={breakdownMut.loading}
          onCancel={() => setBreakdownOpen(false)}
          onSubmit={(vals) => breakdownMut.mutate(vals)}
        />
      </Modal>
    </div>
  );
}
