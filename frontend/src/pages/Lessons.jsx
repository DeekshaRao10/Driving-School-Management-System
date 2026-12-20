import { useState, useMemo } from 'react';
import { CalendarClock, List, CalendarPlus, MessageSquare, Plus, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useLookups from '../hooks/useLookups';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import { lessonsApi, progressApi, learnersApi } from '../services/api';
import { can } from '../services/roles';
import { ROLES } from '../services/constants';
import { formatDate, formatTime, todayISO } from '../services/format';
import { isLateCancel } from '../services/rules';
import heroLessons from '../assets/hero-lessons.svg';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Table from '../components/common/Table';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Select from '../components/common/Select';
import DateRangePicker from '../components/common/DateRangePicker';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TimetableGrid from '../components/common/TimetableGrid';
import SlotPicker from '../components/common/SlotPicker';
import LessonForm from '../components/common/LessonForm';
import FeedbackForm from '../components/common/FeedbackForm';
import Skeleton from '../components/common/Skeleton';

export default function Lessons() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const isInstructor = user?.role === ROLES.INSTRUCTOR;
  const isStudent = user?.role === ROLES.STUDENT;

  const defaultTab = isStudent ? 'list' : 'timetable';
  const [activeTab, setActiveTab] = useTabParam(defaultTab);
  const [gridDate, setGridDate] = useState(todayISO());
  const [statusFilter, setStatusFilter] = useState('');
  const [instFilter, setInstFilter] = useState('');
  const [range, setRange] = useState({ from: '', to: '' });

  const [directBookOpen, setDirectBookOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const {
    courses,
    instructors,
    vehicles,
    learners,
    settings,
    learnerById,
    instructorById,
    vehicleById,
  } = useLookups({ includeLearners: !isStudent });

  const lessonsRes = useFetch(
    () =>
      lessonsApi.list({
        learner_id: isStudent ? user.learner_id : undefined,
        instructor_id: isInstructor ? user.instructor_id : instFilter || undefined,
        status: statusFilter || undefined,
        from: range.from || undefined,
        to: range.to || undefined,
      }),
    [isStudent, isInstructor, user?.learner_id, user?.instructor_id, statusFilter, instFilter, range.from, range.to]
  );

  const studentLearnerRes = useFetch(
    () => learnersApi.get(user.learner_id),
    [user?.learner_id],
    { enabled: Boolean(isStudent && user?.learner_id) }
  );

  const createMut = useMutation((payload) => lessonsApi.create(payload), {
    successMessage: 'Lesson booked!',
    onSuccess: () => {
      setDirectBookOpen(false);
      lessonsRes.refetch();
      setActiveTab('list');
    },
  });

  const updateMut = useMutation(({ id, payload }) => lessonsApi.update(id, payload), {
    successMessage: 'Lesson updated',
    onSuccess: () => {
      setSelectedLesson(null);
      setCancelTarget(null);
      lessonsRes.refetch();
    },
  });

  const feedbackMut = useMutation(
    ({ lessonId, payload }) => (isAdmin
      ? lessonsApi.update(lessonId, { status: 'completed', notes: payload?.comment || undefined })
      : progressApi.addLessonFeedback(lessonId, payload)),
    {
      successMessage: 'Lesson marked completed & feedback saved',
      onSuccess: () => {
        setFeedbackTarget(null);
        lessonsRes.refetch();
      },
    }
  );

  const lessons = useMemo(() => {
    const items = lessonsRes.data?.items || [];
    if (!isAdmin) return items;
    return items.filter((lesson) =>
      (!statusFilter || lesson.status === statusFilter) &&
      (!instFilter || Number(lesson.instructor_id) === Number(instFilter)) &&
      (!range.from || lesson.lesson_date >= range.from) &&
      (!range.to || lesson.lesson_date <= range.to)
    );
  }, [lessonsRes.data, isAdmin, statusFilter, instFilter, range.from, range.to]);
  const currentLearner = useMemo(
    () => (isStudent ? studentLearnerRes.data || null : null),
    [isStudent, studentLearnerRes.data]
  );

  const tabs = [
    ...(!isStudent ? [{ key: 'timetable', label: 'Timetable', icon: CalendarClock }] : []),
    { key: 'list', label: isStudent ? 'My Lessons' : 'Lessons List', icon: List },
    ...(can(user?.role, 'book_own_lesson')
      ? [{ key: 'book', label: 'Book a Lesson', icon: CalendarPlus }]
      : []),
    ...(isAdmin || isInstructor
      ? [{ key: 'feedback', label: isAdmin ? 'Complete Lessons' : 'Quick Feedback', icon: MessageSquare }]
      : []),
  ];

  const handleMoveFromGrid = async (lesson, updates) => {
    try {
      await lessonsApi.update(lesson.id, updates);
      toast.success('Lesson moved!');
      lessonsRes.refetch();
    } catch {
      // error toast handled by axios/api
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isStudent ? 'My Driving Lessons' : isInstructor ? 'My Assigned Lessons' : 'Lessons & Timetable'}
        subtitle="Operating hours 6:00 AM – 8:00 PM · Zero double-booking · <3h cancel counts toward course."
        illustration={heroLessons}
        actions={
          isAdmin && (
            <Button variant="primary" onClick={() => setDirectBookOpen(true)}>
              <Plus className="h-4 w-4" /> Direct Book
            </Button>
          )
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'timetable' && !isStudent && (
        lessonsRes.loading ? (
          <Skeleton rows={6} />
        ) : (
          <TimetableGrid
            date={gridDate}
            onDateChange={setGridDate}
            lessons={lessons}
            instructors={
              isInstructor
                ? instructors.filter((i) => Number(i.id) === Number(user.instructor_id))
                : instructors
            }
            learnerById={learnerById}
            vehicleById={vehicleById}
            settings={settings}
            canDrag={isAdmin}
            onMoveLesson={handleMoveFromGrid}
            onSelectLesson={(l) => setSelectedLesson(l)}
          />
        )
      )}

      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder="All statuses"
              options={[
                { value: 'scheduled', label: 'Scheduled' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
              wrapperClass="min-w-[150px]"
            />
            {isAdmin && (
              <Select
                label="Instructor"
                value={instFilter}
                onChange={(e) => setInstFilter(e.target.value)}
                placeholder="All instructors"
                options={instructors
                  .filter((i) => i.approval_status === 'approved')
                  .map((i) => ({ value: i.id, label: i.name }))}
                wrapperClass="min-w-[180px]"
              />
            )}
            <DateRangePicker from={range.from} to={range.to} onChange={setRange} />
          </div>

          {lessonsRes.loading ? (
            <Skeleton rows={5} />
          ) : (
            <Table
              data={lessons}
              columns={[
                {
                  key: 'lesson_date',
                  label: 'Date & Time',
                  sortable: true,
                  render: (r) => (
                    <div>
                      <p className="font-mono text-xs font-extrabold">{formatDate(r.lesson_date)}</p>
                      <p className="font-mono text-xs text-ink/70">
                        {formatTime(r.start_time)} – {formatTime(r.end_time)}
                      </p>
                    </div>
                  ),
                },
                ...(!isStudent
                  ? [
                      {
                        key: 'learner_id',
                        label: 'Learner',
                        render: (r) => learnerById[Number(r.learner_id)]?.name || `Learner #${r.learner_id}`,
                      },
                    ]
                  : []),
                {
                  key: 'instructor_id',
                  label: 'Instructor',
                  render: (r) => instructorById[Number(r.instructor_id)]?.name || '—',
                },
                {
                  key: 'vehicle_id',
                  label: 'Vehicle',
                  render: (r) => (
                    <span className="font-mono text-xs font-bold">
                      {vehicleById[Number(r.vehicle_id)]?.vehicle_number || '—'}
                    </span>
                  ),
                },
                ...(!isAdmin
                  ? [{
                      key: 'lesson_type',
                      label: 'Type',
                      render: (r) => <Badge status={r.lesson_type === 'trial' ? 'trial' : 'info'}>{r.lesson_type}</Badge>,
                    }]
                  : []),
                {
                  key: 'status',
                  label: 'Status',
                  render: (r) => (
                    <div className="flex items-center gap-1">
                      <Badge status={r.status} />
                      {r.is_late_cancel && <Badge color="warn">Late</Badge>}
                    </div>
                  ),
                },
                {
                  key: 'actions',
                  label: 'Actions',
                  render: (r) =>
                    r.status === 'scheduled' ? (
                      <div className="flex flex-wrap gap-1.5">
                        {(isAdmin || isInstructor) && (
                          <Button size="sm" variant="accent" onClick={() => setFeedbackTarget(r)}>
                            Complete
                          </Button>
                        )}
                        {(isAdmin || isStudent) && (
                          <Button size="sm" variant="danger" onClick={() => setCancelTarget(r)}>
                            Cancel
                          </Button>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-ink/50">—</span>
                    ),
                },
              ]}
            />
          )}
        </div>
      )}

      {activeTab === 'book' && (
        <div className="nb-card">
          <h3 className="font-display text-lg font-extrabold mb-4">
            Find & Book a Clash-Free Slot
          </h3>
          <SlotPicker
            isAdmin={isAdmin}
            learner={currentLearner}
            learners={learners}
            courses={courses}
            learnerLessons={lessons}
            settings={settings}
            loading={createMut.loading}
            onConfirm={(payload) => createMut.mutate(payload)}
          />
        </div>
      )}

      {lessonsRes.error && (
        <Card><p className="text-sm text-danger">{lessonsRes.error}</p></Card>
      )}

      {activeTab === 'feedback' && (isAdmin || isInstructor) && (
        <div className="space-y-3">
          {lessons.filter((l) => l.status === 'scheduled').slice(0, 8).map((l) => (
            <div key={l.id} className="nb-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold">
                  {learnerById[Number(l.learner_id)]?.name || `Learner #${l.learner_id}`}
                </p>
                <p className="font-mono text-xs text-ink/70">
                  {formatDate(l.lesson_date)} · {formatTime(l.start_time)} · {vehicleById[Number(l.vehicle_id)]?.vehicle_number}
                </p>
              </div>
              <Button size="sm" variant="accent" onClick={() => setFeedbackTarget(l)}>
                {isAdmin ? 'Mark Completed' : 'Complete + Rate Skills'}
              </Button>
            </div>
          ))}
          {isAdmin && (
            <p className="text-sm text-ink/60">
              The backend supports lesson completion, but instructor skill assessments and feedback are not available in its current API.
            </p>
          )}
        </div>
      )}

      <Modal open={directBookOpen} onClose={() => setDirectBookOpen(false)} title="Book Lesson (Admin)" size="lg">
        <LessonForm
          learners={learners}
          instructors={instructors}
          vehicles={vehicles}
          courses={courses}
          loading={createMut.loading}
          onCancel={() => setDirectBookOpen(false)}
          onSubmit={(vals) => createMut.mutate(vals)}
        />
      </Modal>

      <Modal
        open={Boolean(selectedLesson)}
        onClose={() => setSelectedLesson(null)}
        title="Lesson Details"
        size="sm"
      >
        {selectedLesson && (
          <div className="space-y-3 text-sm">
            <p><strong>Learner:</strong> {learnerById[Number(selectedLesson.learner_id)]?.name}</p>
            <p><strong>Instructor:</strong> {instructorById[Number(selectedLesson.instructor_id)]?.name}</p>
            <p><strong>Vehicle:</strong> {vehicleById[Number(selectedLesson.vehicle_id)]?.vehicle_number}</p>
            <p className="font-mono">
              {formatDate(selectedLesson.lesson_date)} · {formatTime(selectedLesson.start_time)} – {formatTime(selectedLesson.end_time)}
            </p>
            {selectedLesson.pickup_address && (
              <p><strong>Pickup:</strong> {selectedLesson.pickup_address}</p>
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              {selectedLesson.status === 'scheduled' && (isAdmin || isInstructor) && (
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => {
                    setFeedbackTarget(selectedLesson);
                    setSelectedLesson(null);
                  }}
                >
                  Complete + Feedback
                </Button>
              )}
              {selectedLesson.status === 'scheduled' && isAdmin && (
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    setCancelTarget(selectedLesson);
                    setSelectedLesson(null);
                  }}
                >
                  Cancel Lesson
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title={isAdmin ? 'Mark Lesson Completed' : 'Complete Lesson & Skill Feedback'}
        subtitle={feedbackTarget ? learnerById[Number(feedbackTarget.learner_id)]?.name : ''}
      >
        {feedbackTarget && isAdmin ? (
          <div className="space-y-4">
            <p className="text-sm text-ink/70">
              Mark this scheduled lesson as completed. Skill ratings and written instructor feedback are not stored by the current backend.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setFeedbackTarget(null)}>Cancel</Button>
              <Button
                variant="accent"
                loading={feedbackMut.loading}
                onClick={() => feedbackMut.mutate({ lessonId: feedbackTarget.id, payload: {} })}
              >
                Mark Completed
              </Button>
            </div>
          </div>
        ) : feedbackTarget ? (
          <FeedbackForm
            lesson={feedbackTarget}
            loading={feedbackMut.loading}
            onCancel={() => setFeedbackTarget(null)}
            onSubmit={(payload) => feedbackMut.mutate({ lessonId: feedbackTarget.id, payload })}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() =>
          updateMut.mutate({
            id: cancelTarget.id,
            payload: { status: 'cancelled', cancelled_by: user?.role },
          })
        }
        loading={updateMut.loading}
        title="Cancel Lesson?"
        confirmLabel="Confirm Cancel"
        message={
          cancelTarget && isLateCancel(cancelTarget.lesson_date, cancelTarget.start_time)
            ? 'Less than 3 hours before start! This cancellation will STILL count toward the course total.'
            : 'More than 3 hours before start — lesson count will be preserved.'
        }
      >
        {cancelTarget && isLateCancel(cancelTarget.lesson_date, cancelTarget.start_time) && (
          <div className="flex items-center gap-2 rounded-xl border border-warn/40 bg-warn/15 p-2.5 text-xs font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Late cancellation rule (&lt; 3 hours) applies.</span>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
