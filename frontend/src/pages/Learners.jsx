import { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Users,
  PhoneCall,
  IdCard,
  ClipboardCheck,
  Plus,
  ArrowLeft,
  Share2,
  Play,
  FileText,
  Copy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useLookups from '../hooks/useLookups';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import useDebounce from '../hooks/useDebounce';
import {
  learnersApi,
  learnerDocumentsApi,
  enquiriesApi,
  licencesApi,
  lessonsApi,
  progressApi,
  practiceTestsApi,
  getApiErrorMessage,
} from '../services/api';
import { adminApi } from '../services/adminApi';
import { can } from '../services/roles';
import { ROLES, ENQUIRY_STATUSES, LICENCE_STAGES } from '../services/constants';
import { formatDate, formatTime, formatINR, formatRupees } from '../services/format';
import { getLessonCountdown, getLlStatus, isTestReady } from '../services/rules';
import heroLearners from '../assets/hero-learners.svg';
import spotLicence from '../assets/spot-licence.svg';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import SearchBar from '../components/common/SearchBar';
import Select from '../components/common/Select';
import Table from '../components/common/Table';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import ProgressBar from '../components/common/ProgressBar';
import KanbanBoard from '../components/common/KanbanBoard';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Timeline from '../components/common/Timeline';
import ErrorPage from '../components/common/ErrorPage';
import Skeleton from '../components/common/Skeleton';
import EnquiryForm from '../components/common/EnquiryForm';
import EnrollWizard from '../components/common/EnrollWizard';
import LearnerForm from '../components/common/LearnerForm';
import DocumentList from '../components/common/DocumentList';
import SkillChart from '../components/common/SkillChart';
import LicenceStepper from '../components/common/LicenceStepper';
import PracticeTestRunner from '../components/common/PracticeTestRunner';

export default function Learners() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const isInstructor = user?.role === ROLES.INSTRUCTOR;
  const isStudent = user?.role === ROLES.STUDENT;

  const resolvedId = routeId === 'me' ? user?.learner_id : routeId ? Number(routeId) : null;
  const isDetail = Boolean(routeId);

  const [activeTab, setActiveTab] = useTabParam(isStudent ? 'tests' : 'learners');
  const [detailTab, setDetailTab] = useTabParam('overview');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 200);
  const [courseFilter, setCourseFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [duesOnly, setDuesOnly] = useState(false);
  const [enqViewMode, setEnqViewMode] = useState('kanban');

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [convertEnq, setConvertEnq] = useState(null);
  const [convertForm, setConvertForm] = useState({ course_id: '', initial_password: '' });
  const [convertedCreds, setConvertedCreds] = useState(null);
  const [enqOpen, setEnqOpen] = useState(false);
  const [editLearnerOpen, setEditLearnerOpen] = useState(false);
  const [llEditForm, setLlEditForm] = useState(null);
  const [activeTest, setActiveTest] = useState(null);
  const [downloadingDocId, setDownloadingDocId] = useState(null);
  const [reviewingDocId, setReviewingDocId] = useState(null);

  const {
    courses,
    settings,
    courseById,
    instructorById,
    vehicleById,
  } = useLookups({ includeLearners: !isStudent });

  // List queries
  const learnersRes = useFetch(
    () => (isAdmin
      ? adminApi.listLearners()
      : learnersApi.list({
        instructor_id: isInstructor ? user.instructor_id : undefined,
        search: debouncedSearch || undefined,
        course_id: courseFilter || undefined,
        stage: stageFilter || undefined,
        has_dues: duesOnly || undefined,
      })),
    isAdmin ? [] : [isInstructor, user?.instructor_id, debouncedSearch, courseFilter, stageFilter, duesOnly],
    { enabled: !isDetail && !isStudent }
  );

  const enquiriesRes = useFetch(() => enquiriesApi.list(), [], {
    enabled: !isDetail && isAdmin,
  });
  const allDocsRes = useFetch(() => learnerDocumentsApi.listAll(), [], {
    enabled: !isDetail && isAdmin,
  });
  const licencesListRes = useFetch(
    () => (isAdmin
      ? adminApi.listLicences()
      : licencesApi.list({ instructor_id: isInstructor ? user.instructor_id : undefined })),
    [isInstructor, user?.instructor_id],
    { enabled: !isDetail && !isStudent }
  );
  const paymentSummariesRes = useFetch(
    () => adminApi.listPaymentSummaries(),
    [],
    { enabled: !isDetail && isAdmin }
  );
  const readinessRes = useFetch(
    () => (isAdmin
      ? adminApi.getLearnerProgressOverview()
      : practiceTestsApi.readiness({ instructor_id: isInstructor ? user.instructor_id : undefined })),
    [isInstructor, user?.instructor_id],
    { enabled: !isDetail && !isStudent }
  );
  const allLessonsRes = useFetch(() => lessonsApi.list(), [], { enabled: !isDetail && !isStudent });

  // Detail queries
  const detailRes = useFetch(() => learnersApi.get(resolvedId), [resolvedId], {
    enabled: isDetail && Boolean(resolvedId),
  });
  const detailDocsRes = useFetch(
    () => learnerDocumentsApi.listByLearner(resolvedId),
    [resolvedId],
    { enabled: isDetail && Boolean(resolvedId) && (isAdmin || isStudent) }
  );
  const detailLessonsRes = useFetch(
    () => lessonsApi.list({ learner_id: resolvedId }),
    [resolvedId],
    { enabled: isDetail && Boolean(resolvedId) }
  );
  const detailProgressRes = useFetch(
    () => (isAdmin
      ? adminApi.getLearnerProgress(resolvedId)
      : progressApi.getLearnerProgress(resolvedId)),
    [resolvedId],
    { enabled: isDetail && Boolean(resolvedId) }
  );
  const detailLicenceRes = useFetch(
    () => adminApi.getLearnerLicence(resolvedId),
    [resolvedId],
    { enabled: isDetail && Boolean(resolvedId) && isAdmin }
  );
  const detailPaymentSummariesRes = useFetch(
    () => adminApi.listPaymentSummaries(),
    [],
    { enabled: isDetail && Boolean(resolvedId) && isAdmin }
  );
  const detailPaymentsRes = useFetch(
    () => adminApi.listPaymentsForAdmin(),
    [],
    { enabled: isDetail && Boolean(resolvedId) && isAdmin }
  );
  const detailHistoryRes = useFetch(
    () => learnersApi.getHistory(resolvedId),
    [resolvedId],
    { enabled: isDetail && Boolean(resolvedId) }
  );

  // Practice tests queries (for Student)
  const testsListRes = useFetch(() => practiceTestsApi.list(), [], { enabled: isStudent });
  const myAttemptsRes = useFetch(
    () => practiceTestsApi.listAttempts({ learner_id: user?.learner_id }),
    [user?.learner_id],
    { enabled: Boolean(isStudent && user?.learner_id) }
  );

  // Mutations
  const enrollMut = useMutation((vals) => learnersApi.create(vals), {
    successMessage: 'Learner enrolled successfully!',
    onSuccess: (created) => {
      setEnrollOpen(false);
      setConvertEnq(null);
      learnersRes.refetch();
      enquiriesRes.refetch();
      navigate(`/learners/${created.id}`);
    },
  });

  const enqCreateMut = useMutation((vals) => enquiriesApi.create(vals), {
    successMessage: 'Enquiry saved!',
    onSuccess: () => {
      setEnqOpen(false);
      enquiriesRes.refetch();
    },
  });

  const enqStatusMut = useMutation(
    ({ id, status }) => enquiriesApi.updateStatus(id, { status }),
    {
      successMessage: 'Enquiry status updated',
      onSuccess: () => enquiriesRes.refetch(),
    }
  );

  const convertEnqMut = useMutation(
    async () => {
      if (!convertEnq?.email?.trim()) {
        throw new Error('Enquiry must have an email address before converting.');
      }
      if (!convertForm.course_id) {
        throw new Error('Select a course to convert this enquiry.');
      }
      if (convertForm.initial_password && convertForm.initial_password.length < 8) {
        throw new Error('Initial password must be at least 8 characters.');
      }
      const res = await enquiriesApi.updateStatus(convertEnq.id, {
        status: 'converted',
        course_id: Number(convertForm.course_id),
        ...(convertForm.initial_password ? { initial_password: convertForm.initial_password } : {}),
      });
      return { res, sourceEnq: convertEnq };
    },
    {
      successMessage: 'Enquiry converted to learner account!',
      onSuccess: ({ res, sourceEnq }) => {
        setConvertEnq(null);
        setConvertForm({ course_id: '', initial_password: '' });
        enquiriesRes.refetch();
        learnersRes.refetch();
        setConvertedCreds({
          name: sourceEnq.name,
          email: sourceEnq.email,
          learner_id: res?.learner_id,
          temporary_password: res?.temporary_password,
        });
      },
    }
  );

  const updateLearnerMut = useMutation(
    (vals) => learnersApi.update(resolvedId, vals),
    {
      successMessage: 'Learner updated',
      onSuccess: () => {
        setEditLearnerOpen(false);
        detailRes.refetch();
      },
    }
  );

  const uploadDocMut = useMutation(
    (payload) =>
      learnerDocumentsApi.upload({
        document_type: payload.document_type,
        file: payload.file,
        learner_id: isAdmin ? payload.learner_id || resolvedId : undefined,
      }),
    {
      successMessage: 'Document uploaded',
      onSuccess: () => {
        if (isDetail) detailDocsRes.refetch();
        if (isAdmin && !isDetail) allDocsRes.refetch();
      },
    }
  );

  const reviewDocMut = useMutation(
    async ({ documentId, payload }) => {
      setReviewingDocId(documentId);
      try {
        return await learnerDocumentsApi.updateStatus(documentId, payload);
      } finally {
        setReviewingDocId(null);
      }
    },
    {
      successMessage: 'Document status updated',
      onSuccess: () => {
        if (isDetail) detailDocsRes.refetch();
        if (isAdmin && !isDetail) allDocsRes.refetch();
      },
    }
  );

  const handleDownloadDoc = async (doc) => {
    setDownloadingDocId(doc.id);
    try {
      await learnerDocumentsApi.downloadFile(
        doc.id,
        doc.file_name || doc.file_url || `document-${doc.id}`
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not download document'));
    } finally {
      setDownloadingDocId(null);
    }
  };

  const updateLicenceMut = useMutation(
    (payload) => adminApi.saveLearnerLicence(resolvedId, payload),
    {
      successMessage: 'Licence details updated',
      onSuccess: () => {
        detailRes.refetch();
        detailLicenceRes.refetch();
      },
    }
  );

  const submitAttemptMut = useMutation(
    ({ testId, answers }) =>
      practiceTestsApi.submitAttempt(testId, {
        learner_id: user.learner_id,
        answers,
      }),
    {
      successMessage: 'Practice test submitted!',
      onSuccess: () => myAttemptsRes.refetch(),
    }
  );

  const startPracticeTest = async (testId) => {
    const fullTest = await practiceTestsApi.get(testId);
    setActiveTest(fullTest);
  };

  // Guard student from viewing other learners
  if (isDetail && isStudent && Number(resolvedId) !== Number(user?.learner_id)) {
    return <ErrorPage code={403} />;
  }

  // Render Practice Tests view (shared by student /learners/me?tab=tests and /learners?tab=tests)
  const renderStudentPracticeTests = () => {
    const attempts = myAttemptsRes.data?.items || [];
    const ready = isTestReady(attempts);

    if (activeTest) {
      return (
        <PracticeTestRunner
          test={activeTest}
          loading={submitAttemptMut.loading}
          onExit={() => setActiveTest(null)}
          onSubmit={(answers) => submitAttemptMut.mutate({ testId: activeTest.id, answers })}
        />
      );
    }

    return (
      <div className="space-y-6">
        <div className={`nb-card ${ready ? 'bg-blush/50' : 'bg-white'} flex flex-wrap items-center justify-between gap-4`}>
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-ink/10 bg-paper p-1.5">
              <img src={spotLicence} alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase text-primary">RTO Test Readiness Rule</p>
              <h3 className="font-display text-xl font-extrabold mt-0.5">
                {ready ? 'READY FOR RTO TEST!' : 'Keep Practicing — Need 3 Recent Tests ≥ 80%'}
              </h3>
              <p className="text-xs font-semibold text-ink/65 mt-1">
                {attempts.length} attempt(s) completed so far.
              </p>
            </div>
          </div>
          <Badge color={ready ? 'accent' : 'warn'}>{ready ? 'READY' : 'IN PROGRESS'}</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(testsListRes.data?.items || []).map((t) => (
            <Card key={t.id} title={t.title} subtitle={`${t.question_count} Qs · ${t.duration_minutes} min`} accent>
              <Button variant="primary" className="w-full" onClick={() => startPracticeTest(t.id)}>
                <Play className="h-4 w-4" /> Start Mock Test
              </Button>
            </Card>
          ))}
        </div>

        {attempts.length > 0 && (
          <Card title="Score History" accent>
            <div className="h-52 w-full mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={[...attempts].reverse().map((a, idx) => ({
                    name: `#${idx + 1}`,
                    score: a.score_percent,
                  }))}
                >
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#A52A2A" strokeWidth={2.5} dot={{ r: 5, fill: '#A52A2A', stroke: '#FCFBF7', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {attempts.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-ink/12 bg-paper px-3.5 py-2.5 text-sm">
                  <span className="font-bold">{a.test_title}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-ink/60">{formatDate(a.taken_at)}</span>
                    <Badge color={a.score_percent >= 80 ? 'accent' : 'warn'}>{a.score_percent}%</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  };

  // DETAIL VIEW (/learners/:id or /learners/me)
  if (isDetail) {
    if (detailRes.loading) return <Skeleton variant="cards" rows={4} />;
    const learner = detailRes.data;
    if (!learner) return <ErrorPage code={404} title="Learner not found" />;

    const course = courseById[Number(learner.course_id)];
    const learnerLessons = detailLessonsRes.data?.items || [];
    const countdown = getLessonCountdown(course, learnerLessons);
    const progress = detailProgressRes.data;
    const learnerLicence = detailLicenceRes.data;
    const initialLicenceForm = {
      application_date: learnerLicence?.application_date || '',
      ll_number: learnerLicence?.ll_number || '',
      ll_issue_date: learnerLicence?.ll_issue_date || '',
      ll_expiry_date: learnerLicence?.ll_expiry_date || '',
      driving_test_date: learnerLicence?.driving_test_date || '',
      driving_license_number: learnerLicence?.driving_license_number || '',
      status: learnerLicence?.status || 'not_applied',
    };
    const licenceForm = llEditForm?.learnerId === Number(resolvedId)
      ? llEditForm.values
      : initialLicenceForm;
    const setLicenceField = (field, value) => {
      setLlEditForm({
        learnerId: Number(resolvedId),
        values: { ...licenceForm, [field]: value },
      });
    };
    const learnerPaymentSummary = (detailPaymentSummariesRes.data || [])
      .find((summary) => summary.learner_id === Number(resolvedId));
    const learnerPayments = (detailPaymentsRes.data?.items || [])
      .filter((payment) => payment.learner_id === Number(resolvedId));

    const dTabs = [
      { key: 'overview', label: 'Overview' },
      { key: 'lessons', label: 'Lessons' },
      { key: 'progress', label: 'Progress' },
      ...(isAdmin || isStudent ? [{ key: 'documents', label: 'Documents' }] : []),
      { key: 'licence', label: 'Licence & RTO' },
      ...(!isInstructor ? [{ key: 'payments', label: 'Payments' }] : []),
      { key: 'activity', label: 'Activity' },
      ...(isStudent ? [{ key: 'tests', label: 'Practice Tests' }] : []),
    ];

    const handleShareLink = async () => {
      const res = await learnersApi.createShareLink(learner.id);
      const url = `${window.location.origin}/p/${res.share_token}`;
      try {
        await navigator.clipboard.writeText(url);
        toast.success(`Parent link copied: /p/${res.share_token}`);
      } catch {
        toast.success(`Parent link ready: /p/${res.share_token}`);
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!isStudent ? (
            <Button size="sm" variant="secondary" onClick={() => navigate('/learners')}>
              <ArrowLeft className="h-4 w-4" /> Back to Learners
            </Button>
          ) : (
            <div />
          )}
          <div className="flex flex-wrap gap-2">
            {can(user?.role, 'share_progress') && (
              <Button size="sm" variant="accent" onClick={handleShareLink}>
                <Share2 className="h-4 w-4" /> Share Progress
              </Button>
            )}
            {can(user?.role, 'share_progress') && learner.share_token && (
              <Button size="sm" variant="secondary" onClick={() => window.open(`/p/${learner.share_token}`, '_blank')}>
                Open Parent View
              </Button>
            )}
            {isAdmin && (
              <Button size="sm" variant="primary" onClick={() => setEditLearnerOpen(true)}>
                Edit Learner
              </Button>
            )}
          </div>
        </div>

        <div className="nb-card bg-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-ink/12 bg-paper p-1.5">
              <img src={spotLicence} alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold">{learner.name}</h1>
                <Badge status={learner.status} />
                <Badge status={learnerLicence?.status || 'not_applied'} />
              </div>
              <p className="font-mono text-xs font-bold text-ink/70 mt-1">
                {learner.phone} · {learner.email} · {course?.name || 'Course'}
              </p>
            </div>
          </div>
          <div className="w-full sm:w-64">
            <ProgressBar value={countdown.used} max={countdown.total || 1} label="Lessons Used" />
          </div>
        </div>

        <Tabs tabs={dTabs} activeTab={detailTab} onChange={setDetailTab} />

        {detailTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="Learner Details" accent>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs font-bold uppercase text-ink/60">Course</dt><dd className="font-bold">{course?.name}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-ink/60">Preferred Slot</dt><dd className="font-mono font-bold">{learner.preferred_time || '—'}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-ink/60">Pickup</dt><dd className="font-bold">{learner.pickup_required ? learner.pickup_address : 'Self arrival'}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-ink/60">Woman Instructor</dt><dd className="font-bold">{learner.prefers_woman_instructor ? 'Preferred' : 'Any'}</dd></div>
                <div className="col-span-2"><dt className="text-xs font-bold uppercase text-ink/60">Address</dt><dd className="font-medium">{learner.address}</dd></div>
              </dl>
            </Card>
            <Card title="Course & Fee Summary" accent>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Used / Total Lessons</span><span className="font-mono font-bold">{countdown.used} / {countdown.total}</span></div>
                <div className="flex justify-between"><span>Remaining</span><span className="font-mono font-bold">{countdown.remaining}</span></div>
                <div className="flex justify-between"><span>Total Course Fee</span><span className="font-mono font-bold">{isAdmin ? formatRupees(learnerPaymentSummary?.total_fee || 0) : formatINR((learner.invoices || []).reduce((s, i) => s + i.total, 0))}</span></div>
                <div className="flex justify-between"><span>Paid</span><span className="font-mono font-bold">{isAdmin ? formatRupees(learnerPaymentSummary?.total_paid || 0) : '—'}</span></div>
                <div className="flex justify-between"><span>Balance Due</span><span className="font-mono font-extrabold text-danger">{isAdmin ? formatRupees(learnerPaymentSummary?.outstanding_balance || 0) : formatINR((learner.invoices || []).reduce((s, i) => s + i.balance, 0))}</span></div>
              </dl>
            </Card>
          </div>
        )}

        {detailTab === 'lessons' && (
          <Table
            data={learnerLessons}
            columns={[
              { key: 'lesson_date', label: 'Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.lesson_date)} {formatTime(r.start_time)}</span> },
              { key: 'instructor_id', label: 'Instructor', render: (r) => instructorById[Number(r.instructor_id)]?.name || '—' },
              { key: 'vehicle_id', label: 'Vehicle', render: (r) => <span className="font-mono text-xs">{vehicleById[Number(r.vehicle_id)]?.vehicle_number || '—'}</span> },
              { key: 'lesson_type', label: 'Type' },
              { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
            ]}
          />
        )}

        {detailTab === 'progress' && (
          <div className="space-y-6">
            {isAdmin ? (
              <>
                {detailProgressRes.error ? (
                  <Card><p className="text-sm text-danger">{detailProgressRes.error}</p></Card>
                ) : (
                  <Card title="Lesson Progress" accent>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {[
                        ['Total Lessons', progress?.total_lessons],
                        ['Completed', progress?.completed_lessons],
                        ['Scheduled', progress?.scheduled_lessons],
                        ['Remaining', progress?.remaining_lessons],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-xl border border-ink/10 bg-paper p-3.5">
                          <p className="text-[11px] font-bold uppercase text-ink/50">{label}</p>
                          <p className="mt-1 font-mono text-xl font-extrabold">{value ?? '—'}</p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 text-sm text-ink/60">
                      Instructor skill assessments and feedback are not included in the current admin progress response.
                    </p>
                  </Card>
                )}
              </>
            ) : (
              <>
                <Card title="Skill Ratings Across Instructors" accent>
                  <SkillChart
                    skillAverages={progress?.skill_averages || []}
                    weakSkills={progress?.weak_skills || []}
                  />
                </Card>
                <Card title="Feedback Timeline" accent>
                  <Timeline
                    items={(progress?.feedback || []).map((f) => ({
                      id: f.id,
                      title: `Session rated by ${f.instructor_name}`,
                      subtitle: f.comment || 'No comment added',
                      time: formatDate(f.created_at),
                      dotColor: 'bg-accent',
                    }))}
                  />
                </Card>
              </>
            )}
          </div>
        )}

        {detailTab === 'documents' && (isAdmin || isStudent) && (
          <DocumentList
            documents={detailDocsRes.data?.items || learner.documents || []}
            canUpload={isAdmin || isStudent}
            canReview={isAdmin}
            uploading={uploadDocMut.loading}
            downloadingId={downloadingDocId}
            reviewingId={reviewingDocId}
            onUpload={(payload) => uploadDocMut.mutate(payload)}
            onReview={(docId, payload) => reviewDocMut.mutate({ documentId: docId, payload })}
            onDownload={handleDownloadDoc}
          />
        )}

        {detailTab === 'licence' && (
          <div className="space-y-6">
            <Card title="Licence Progress & LL Validity" accent>
              <LicenceStepper licence={learnerLicence} />
            </Card>

            {isAdmin && (
              <Card title="Update Licence Details" accent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateLicenceMut.mutate(
                      Object.fromEntries(
                        Object.entries(licenceForm).map(([key, value]) => [key, value === '' ? null : value])
                      )
                    );
                  }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
                >
                  <Input
                    label="Application Date"
                    type="date"
                    value={licenceForm.application_date || ''}
                    onChange={(e) => setLicenceField('application_date', e.target.value || null)}
                  />
                  <Input
                    label="LL Number"
                    placeholder="MH12LL2026..."
                    value={licenceForm.ll_number}
                    onChange={(e) => setLicenceField('ll_number', e.target.value || null)}
                  />
                  <Input
                    label="LL Issue Date"
                    type="date"
                    value={licenceForm.ll_issue_date || ''}
                    onChange={(e) => setLicenceField('ll_issue_date', e.target.value || null)}
                  />
                  <Input
                    label="LL Expiry Date"
                    type="date"
                    value={licenceForm.ll_expiry_date || ''}
                    onChange={(e) => setLicenceField('ll_expiry_date', e.target.value || null)}
                  />
                  <Input
                    label="Driving Test Date"
                    type="date"
                    value={licenceForm.driving_test_date || ''}
                    onChange={(e) => setLicenceField('driving_test_date', e.target.value || null)}
                  />
                  <Input
                    label="Driving Licence Number"
                    value={licenceForm.driving_license_number || ''}
                    onChange={(e) => setLicenceField('driving_license_number', e.target.value || null)}
                  />
                  <Input
                    label="Status"
                    value={licenceForm.status || 'not_applied'}
                    onChange={(e) => setLicenceField('status', e.target.value)}
                  />
                  <Button type="submit" variant="primary" loading={updateLicenceMut.loading}>
                    Save Licence
                  </Button>
                </form>
              </Card>
            )}

            <Card title="Driving Licence Record" accent>
              {detailLicenceRes.error && (
                <p className="mb-3 text-sm text-danger">{detailLicenceRes.error}</p>
              )}
              {learnerLicence ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div><p className="text-xs font-bold uppercase text-ink/50">Driving Test</p><p className="mt-1 font-mono text-sm">{learnerLicence.driving_test_date ? formatDate(learnerLicence.driving_test_date) : 'Not scheduled'}</p></div>
                  <div><p className="text-xs font-bold uppercase text-ink/50">Driving Licence</p><p className="mt-1 font-mono text-sm">{learnerLicence.driving_license_number || 'Not issued'}</p></div>
                  <div><p className="text-xs font-bold uppercase text-ink/50">Record Status</p><p className="mt-1"><Badge status={learnerLicence.status} /></p></div>
                </div>
              ) : (
                <p className="text-sm text-ink/60">No licence record has been created for this learner.</p>
              )}
            </Card>
          </div>
        )}

        {detailTab === 'payments' && !isInstructor && (
          isAdmin ? (
            <Table
              data={learnerPayments}
              columns={[
                { key: 'payment_date', label: 'Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.payment_date)}</span> },
                { key: 'payment_method', label: 'Method' },
                { key: 'amount', label: 'Amount', render: (r) => <span className="font-mono font-bold">{formatRupees(r.amount)}</span> },
                { key: 'total_amount', label: 'Total incl. GST', render: (r) => <span className="font-mono font-bold">{formatRupees(r.total_amount)}</span> },
                { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
              ]}
            />
          ) : (
            <Table
              data={learner.payments || []}
              columns={[
                { key: 'payment_date', label: 'Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.payment_date)}</span> },
                { key: 'payment_type', label: 'Type' },
                { key: 'payment_method', label: 'Method' },
                { key: 'amount', label: 'Amount', render: (r) => <span className="font-mono font-bold">{formatINR(r.amount)}</span> },
                { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
              ]}
            />
          )
        )}

        {detailTab === 'activity' && (
          <Card title="Learner Activity Timeline" accent>
            <Timeline items={detailHistoryRes.data?.items || []} />
          </Card>
        )}

        {detailTab === 'tests' && isStudent && renderStudentPracticeTests()}

        <Modal open={editLearnerOpen} onClose={() => setEditLearnerOpen(false)} title="Edit Learner">
          <LearnerForm
            initialData={learner}
            courses={courses}
            loading={updateLearnerMut.loading}
            onCancel={() => setEditLearnerOpen(false)}
            onSubmit={(vals) => updateLearnerMut.mutate(vals)}
          />
        </Modal>

      </div>
    );
  }

  // LIST / PIPELINE VIEW (/learners)
  const tabs = [
    ...(!isStudent ? [{ key: 'learners', label: 'Learners', icon: Users }] : []),
    ...(can(user?.role, 'view_enquiries')
      ? [{ key: 'enquiries', label: 'Enquiries & Trials', icon: PhoneCall }]
      : []),
    ...(isAdmin ? [{ key: 'documents', label: 'Documents', icon: FileText }] : []),
    ...(can(user?.role, 'view_licence_pipeline')
      ? [{ key: 'licences', label: 'Licence Pipeline', icon: IdCard }]
      : []),
    { key: 'tests', label: isAdmin ? 'Learner Progress' : 'Practice Tests', icon: ClipboardCheck },
  ];

  const allLearnersList = learnersRes.data?.items || [];
  const allLessons = allLessonsRes.data?.items || [];
  const enquiriesList = enquiriesRes.data?.items || [];
  const allDocsList = allDocsRes.data?.items || [];
  const licencesList = licencesListRes.data?.items || [];
  const licenceByLearner = new Map(licencesList.map((licence) => [Number(licence.learner_id), licence]));
  const paymentSummaryByLearner = new Map(
    (paymentSummariesRes.data || []).map((summary) => [Number(summary.learner_id), summary])
  );
  const learnerRows = isAdmin
    ? allLearnersList
      .map((learner) => ({
        ...learner,
        licence_record: licenceByLearner.get(Number(learner.id)),
        licence_stage: licenceByLearner.get(Number(learner.id))?.status || '',
        balance: Number(paymentSummaryByLearner.get(Number(learner.id))?.outstanding_balance || 0),
      }))
      .filter((learner) => !courseFilter || Number(learner.course_id) === Number(courseFilter))
      .filter((learner) =>
        !stageFilter ||
        learner.licence_stage === stageFilter ||
        (stageFilter === 'no_record' && !learner.licence_record)
      )
      .filter((learner) => !duesOnly || learner.balance > 0)
      .filter((learner) => {
        const searchValue = debouncedSearch.trim().toLowerCase();
        return !searchValue || [
          learner.name,
          learner.phone,
          learner.licence_record?.ll_number,
        ].some((value) => String(value || '').toLowerCase().includes(searchValue));
      })
    : allLearnersList;
  const backendLicenceStages = [...new Set(licencesList.map((licence) => licence.stage))]
    .filter(Boolean)
    .map((stage) => ({
      key: stage,
      label: LICENCE_STAGES.find((known) => known.key === stage)?.label || stage.replace(/_/g, ' '),
    }));
  const licenceStages = isAdmin
    ? [{ key: 'no_record', label: 'No Licence Record' }, ...backendLicenceStages]
    : [
        ...LICENCE_STAGES.slice(0, 7),
        ...backendLicenceStages.filter((stage) => !LICENCE_STAGES.some((known) => known.key === stage.key)),
      ];
  const learnersWithoutLicence = isAdmin
    ? allLearnersList
      .filter((learner) => !licenceByLearner.has(Number(learner.id)))
      .map((learner) => ({
        learner_id: learner.id,
        learner_name: learner.name,
        phone: learner.phone,
        stage: 'no_record',
      }))
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isStudent ? 'Practice Tests' : 'Learners, Enquiries & Licences'}
        subtitle="Track every Pune learner from first enquiry phone call to permanent driving licence."
        illustration={heroLearners}
        actions={
          isAdmin && (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setEnqOpen(true)}>
                + Quick Enquiry
              </Button>
              <Button variant="primary" onClick={() => setEnrollOpen(true)}>
                <Plus className="h-4 w-4" /> Enroll Learner
              </Button>
            </div>
          )
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'learners' && !isStudent && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by name, phone or LL number..."
            />
            <Select
              label="Course"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              placeholder="All courses"
              options={courses.map((c) => ({ value: c.id, label: c.name }))}
              wrapperClass="min-w-[160px]"
            />
            <Select
              label="Licence Stage"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              placeholder="All stages"
              options={licenceStages.map((s) => ({ value: s.key, label: s.label }))}
              wrapperClass="min-w-[160px]"
            />
            <label className="flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-ink/15 bg-white cursor-pointer select-none">
              <input type="checkbox" checked={duesOnly} onChange={(e) => setDuesOnly(e.target.checked)} className="h-4 w-4 accent-primary" />
              <span className="text-xs font-bold">Dues &gt; 0</span>
            </label>
          </div>

          {learnersRes.loading ? (
            <Skeleton rows={6} />
          ) : learnersRes.error ? (
            <Card><p className="text-sm text-danger">{learnersRes.error}</p></Card>
          ) : isAdmin && paymentSummariesRes.error ? (
            <Card><p className="text-sm text-danger">Payment balances unavailable: {paymentSummariesRes.error}</p></Card>
          ) : (
            <Table
              data={learnerRows}
              onRowClick={(r) => navigate(`/learners/${r.id}`)}
              columns={[
                {
                  key: 'name',
                  label: 'Learner',
                  sortable: true,
                  render: (r) => (
                    <div>
                      <p className="font-bold">{r.name}</p>
                      <p className="font-mono text-xs text-ink/65">{r.phone}</p>
                    </div>
                  ),
                },
                {
                  key: 'course_id',
                  label: 'Course',
                  render: (r) => courseById[Number(r.course_id)]?.name || '—',
                },
                {
                  key: 'progress',
                  label: 'Progress',
                  render: (r) => {
                    const c = courseById[Number(r.course_id)];
                    const ls = allLessons.filter((l) => Number(l.learner_id) === Number(r.id));
                    const cd = getLessonCountdown(c, ls);
                    return (
                      <div className="w-32">
                        <ProgressBar value={cd.used} max={cd.total || 1} />
                      </div>
                    );
                  },
                },
                {
                  key: 'licence_stage',
                  label: 'Licence',
                  render: (r) => r.licence_stage ? <Badge status={r.licence_stage} /> : 'No record',
                },
                {
                  key: 'balance',
                  label: 'Balance',
                  sortable: true,
                  render: (r) => (
                    <span className={`font-mono font-bold ${r.balance > 0 ? 'text-danger' : 'text-ink'}`}>
                      {isAdmin ? formatRupees(r.balance || 0) : formatINR(r.balance || 0)}
                    </span>
                  ),
                },
              ]}
            />
          )}
        </div>
      )}

      {activeTab === 'enquiries' && (isAdmin || isInstructor) && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button size="sm" variant={enqViewMode === 'kanban' ? 'primary' : 'secondary'} onClick={() => setEnqViewMode('kanban')}>
                Kanban Board
              </Button>
              <Button size="sm" variant={enqViewMode === 'table' ? 'primary' : 'secondary'} onClick={() => setEnqViewMode('table')}>
                Table View
              </Button>
            </div>
            {isAdmin && (
              <Button size="sm" variant="accent" onClick={() => setEnqOpen(true)}>
                <Plus className="h-4 w-4" /> Log Phone / Walk-in Enquiry
              </Button>
            )}
          </div>

          {enquiriesRes.loading ? (
            <Skeleton variant="cards" rows={4} />
          ) : enquiriesRes.error ? (
            <Card><p className="text-sm text-danger">{enquiriesRes.error}</p></Card>
          ) : enqViewMode === 'kanban' ? (
            <KanbanBoard
              columns={ENQUIRY_STATUSES.map((st) => ({
                key: st.key,
                label: st.label,
                items: enquiriesList.filter((e) => e.status === st.key),
              }))}
              renderCard={(enq) => {
                const statusLabel = ENQUIRY_STATUSES.find((s) => s.key === enq.status)?.label || enq.status;
                const courseName =
                  enq.course_interest || courseById[Number(enq.course_id)]?.name || 'General enquiry';
                const notesText = enq.message || enq.notes;
                const isTerminal = ['converted', 'closed'].includes(enq.status);

                return (
                  <div
                    key={enq.id}
                    className="w-full h-[244px] rounded-2xl border border-ink/10 bg-white p-3.5 shadow-sm flex flex-col justify-between overflow-hidden"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-sm leading-tight text-ink truncate" title={enq.name}>
                          {enq.name}
                        </p>
                        <Badge status={enq.status} className="shrink-0">
                          {statusLabel}
                        </Badge>
                      </div>

                      <p className="font-mono text-xs text-ink/80 truncate">{enq.phone}</p>

                      <p
                        className={`text-xs truncate min-h-[1rem] ${
                          enq.email ? 'text-ink/60' : 'text-ink/35 italic'
                        }`}
                        title={enq.email || ''}
                      >
                        {enq.email || 'No email'}
                      </p>

                      <p className="text-xs font-semibold text-ink/80 truncate" title={courseName}>
                        {courseName}
                      </p>

                      <p
                        className={`text-[11px] leading-snug line-clamp-2 min-h-[2rem] ${
                          notesText ? 'text-ink/60' : 'text-ink/35 italic'
                        }`}
                        title={notesText || ''}
                      >
                        {notesText || 'No additional notes.'}
                      </p>
                    </div>

                    <div className="pt-2.5 mt-auto border-t border-ink/8">
                      {isAdmin && !isTerminal ? (
                        <div className="grid grid-cols-2 gap-1.5">
                          {enq.status === 'new' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-full !min-h-[30px] !py-1 !px-2 text-[11px]"
                              onClick={() => enqStatusMut.mutate({ id: enq.id, status: 'contacted' })}
                            >
                              Contacted
                            </Button>
                          )}
                          {enq.status !== 'follow_up' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              className={`w-full !min-h-[30px] !py-1 !px-2 text-[11px] ${
                                enq.status === 'contacted' ? 'col-span-2' : ''
                              }`}
                              onClick={() => enqStatusMut.mutate({ id: enq.id, status: 'follow_up' })}
                            >
                              Follow-up
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="accent"
                            className="w-full !min-h-[30px] !py-1 !px-2 text-[11px]"
                            onClick={() => {
                              setConvertEnq(enq);
                              setConvertForm({
                                course_id: enq.course_id || courses[1]?.id || courses[0]?.id || '',
                                initial_password: '',
                              });
                            }}
                          >
                            Convert
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            className="w-full !min-h-[30px] !py-1 !px-2 text-[11px]"
                            onClick={() => enqStatusMut.mutate({ id: enq.id, status: 'closed' })}
                          >
                            Close
                          </Button>
                        </div>
                      ) : (
                        <div className="flex h-[30px] items-center justify-between text-xs font-semibold">
                          <span className={enq.status === 'converted' ? 'text-accent' : 'text-ink/45'}>
                            {enq.status === 'converted'
                              ? 'Converted to learner'
                              : enq.status === 'closed'
                              ? 'Enquiry closed'
                              : 'Awaiting admin action'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }}
            />
          ) : (
            <Table
              data={enquiriesList}
              columns={[
                { key: 'name', label: 'Name', sortable: true },
                { key: 'phone', label: 'Phone', render: (r) => <span className="font-mono text-xs">{r.phone}</span> },
                { key: 'email', label: 'Email', render: (r) => r.email || '—' },
                { key: 'course_interest', label: 'Course Interest', render: (r) => r.course_interest || courseById[Number(r.course_id)]?.name || '—' },
                { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
                {
                  key: 'actions',
                  label: 'Action',
                  render: (r) =>
                    isAdmin && !['converted', 'closed'].includes(r.status) ? (
                      <Button
                        size="sm"
                        variant="accent"
                        onClick={() => {
                          setConvertEnq(r);
                          setConvertForm({
                            course_id: r.course_id || courses[1]?.id || courses[0]?.id || '',
                            initial_password: '',
                          });
                        }}
                      >
                        Convert
                      </Button>
                    ) : (
                      '—'
                    ),
                },
              ]}
            />
          )}
        </div>
      )}

      {activeTab === 'documents' && isAdmin && (
        allDocsRes.loading ? (
          <Skeleton variant="cards" rows={4} />
        ) : allDocsRes.error ? (
          <Card><p className="text-sm text-danger">{allDocsRes.error}</p></Card>
        ) : (
          <DocumentList
            documents={allDocsList}
            canUpload={isAdmin}
            canReview={isAdmin}
            requireLearnerSelect
            learners={allLearnersList}
            uploading={uploadDocMut.loading}
            downloadingId={downloadingDocId}
            reviewingId={reviewingDocId}
            onUpload={(payload) => uploadDocMut.mutate(payload)}
            onReview={(docId, payload) => reviewDocMut.mutate({ documentId: docId, payload })}
            onDownload={handleDownloadDoc}
          />
        )
      )}

      {activeTab === 'licences' && !isStudent && (
        licencesListRes.error ? (
          <Card><p className="text-sm text-danger">{licencesListRes.error}</p></Card>
        ) : (
        <div className="space-y-6">
          {isAdmin && licencesList.length === 0 && (
            <Card>
              <p className="text-sm text-ink/70">
                The backend has no licence records yet. Existing learners without a record are shown below; open a learner to add their real licence details.
              </p>
            </Card>
          )}
          <KanbanBoard
            columns={licenceStages.map((st) => ({
              key: st.key,
              label: st.label,
              items: st.key === 'no_record'
                ? learnersWithoutLicence
                : licencesList.filter((licence) => licence.stage === st.key),
            }))}
            renderCard={(lic) => {
              const st = getLlStatus(lic);
              return (
                <div
                  key={lic.learner_id}
                  onClick={() => navigate(`/learners/${lic.learner_id}?tab=licence`)}
                  className="w-full h-[104px] rounded-2xl border border-ink/10 bg-white p-3.5 shadow-sm cursor-pointer hover:border-primary/40 flex flex-col justify-between overflow-hidden"
                >
<<<<<<< HEAD
                  <div className="space-y-1 min-w-0">
                    <p className="font-bold text-sm truncate" title={lic.learner_name}>{lic.learner_name}</p>
                    <p className="font-mono text-xs text-ink/70 truncate">{lic.ll_number || lic.phone}</p>
                  </div>
                  <div className="min-h-[22px] flex items-center">
                    {st.alertLevel === 'expired' ? (
                      <Badge color="danger">LL EXPIRED</Badge>
                    ) : ['critical', 'warn', 'due_soon'].includes(st.alertLevel) ? (
                      <Badge color="warn">LL {st.daysToExpiry}d left</Badge>
                    ) : (
                      <span className="text-[11px] font-medium text-ink/45">Click for details →</span>
                    )}
                  </div>
=======
                  <p className="font-bold text-sm">{lic.learner_name}</p>
                  <p className="font-mono text-xs text-ink/70">{lic.ll_number || lic.phone}</p>
                  {lic.stage === 'no_record' && <Badge color="muted">No licence record</Badge>}
                  {st.alertLevel === 'expired' && <Badge color="danger">LL EXPIRED</Badge>}
                  {['critical', 'warn', 'due_soon'].includes(st.alertLevel) && (
                    <Badge color="warn">LL {st.daysToExpiry}d left</Badge>
                  )}
>>>>>>> 9eaa944f4b8ebcd676a5c0700feb7123c48b2981
                </div>
              );
            }}
          />
        </div>
        )
      )}

      {activeTab === 'tests' && (
        isStudent ? (
          renderStudentPracticeTests()
        ) : (
          <Card title="Learner Lesson Progress" accent>
            {readinessRes.error ? (
              <p className="text-sm text-danger">{readinessRes.error}</p>
            ) : (
              <>
                <p className="mb-4 text-sm text-ink/60">
                  Progress is summarized from the learners, courses, and lessons currently returned by the backend. RTO practice-test readiness is not available in this API.
                </p>
                <Table
                  data={readinessRes.data?.items || []}
                  keyField="learner_id"
                  onRowClick={(r) => navigate(`/learners/${r.learner_id}?tab=progress`)}
                  columns={[
                    { key: 'learner_name', label: 'Learner', sortable: true },
                    { key: 'total_lessons', label: 'Lessons Scheduled', sortable: true },
                    { key: 'completed_lessons', label: 'Completed', sortable: true },
                    { key: 'scheduled_lessons', label: 'Upcoming', sortable: true },
                    { key: 'remaining_lessons', label: 'Course Lessons Remaining', render: (r) => r.remaining_lessons ?? '—' },
                  ]}
                />
              </>
            )}
          </Card>
        )
      )}

      <Modal open={enqOpen} onClose={() => setEnqOpen(false)} title="Quick Phone / Walk-in Enquiry (< 30s)" size="lg">
        <EnquiryForm courses={courses} loading={enqCreateMut.loading} onCancel={() => setEnqOpen(false)} onSubmit={(vals) => enqCreateMut.mutate(vals)} />
      </Modal>

      <Modal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        title="Enroll New Learner"
        size="xl"
      >
        <EnrollWizard
          courses={courses}
          settings={settings}
          loading={enrollMut.loading}
          onCancel={() => setEnrollOpen(false)}
          onSubmit={(vals) => enrollMut.mutate(vals)}
        />
      </Modal>

      <Modal
        open={Boolean(convertEnq)}
        onClose={() => setConvertEnq(null)}
        title={`Convert Enquiry: ${convertEnq?.name || ''}`}
        subtitle="Creates a linked learner profile and student login account."
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            convertEnqMut.mutate();
          }}
          className="space-y-4"
        >
          <div className="rounded-2xl border border-ink/10 bg-paper p-3.5 text-xs space-y-1">
            <p className="font-bold text-ink">{convertEnq?.name}</p>
            <p className="font-mono text-ink/70">{convertEnq?.phone}</p>
            <p className="font-mono text-ink/70">
              Email: {convertEnq?.email || <span className="text-danger font-bold">Missing email (required)</span>}
            </p>
          </div>

          <Select
            label="Course"
            required
            value={convertForm.course_id}
            onChange={(e) => setConvertForm((p) => ({ ...p, course_id: e.target.value }))}
            options={courses.map((c) => ({
              value: c.id,
              label: `${c.name} — ${formatINR(c.fee)}`,
            }))}
          />

          <Input
            label="Initial Password (optional, min 8 chars)"
            type="password"
            minLength={8}
            placeholder="Leave blank to auto-generate temporary password"
            value={convertForm.initial_password}
            onChange={(e) => setConvertForm((p) => ({ ...p, initial_password: e.target.value }))}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setConvertEnq(null)}>Cancel</Button>
            <Button
              type="submit"
              variant="primary"
              disabled={!convertEnq?.email?.trim() || !convertForm.course_id}
              loading={convertEnqMut.loading}
            >
              Convert Enquiry
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(convertedCreds)}
        onClose={() => setConvertedCreds(null)}
        title="Student Credentials Created"
        subtitle="Save or share these credentials now — temporary_password is shown only once."
        size="sm"
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-primary/25 bg-blush/45 p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/70">Learner ID</span>
              <span className="font-mono font-extrabold text-ink">#{convertedCreds?.learner_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/70">Login Email</span>
              <span className="font-mono font-bold text-ink">{convertedCreds?.email}</span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-primary/15">
              <span className="text-ink/70">Temporary Password</span>
              <span className="font-mono text-base font-extrabold text-primary">
                {convertedCreds?.temporary_password || 'Set by admin'}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            {convertedCreds?.temporary_password && (
              <Button
                size="sm"
                variant="secondary"
                onClick={async () => {
                  const txt = `Email: ${convertedCreds.email}\nPassword: ${convertedCreds.temporary_password}`;
                  try {
                    await navigator.clipboard.writeText(txt);
                    toast.success('Credentials copied');
                  } catch {
                    toast.success('Copy credentials manually');
                  }
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy Credentials
              </Button>
            )}
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                const targetId = convertedCreds?.learner_id;
                setConvertedCreds(null);
                if (targetId) navigate(`/learners/${targetId}`);
              }}
            >
              Open Learner Profile
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
