import { useState } from 'react';
import { Check, Edit3, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useMutation from '../hooks/useMutation';
import { coursesApi, publicApi, learnersApi } from '../services/api';
import { can } from '../services/roles';
import { ROLES } from '../services/constants';
import { formatINR, toPaise, toRupees } from '../services/format';
import heroStudent from '../assets/hero-student.svg';
import heroInstructor from '../assets/hero-instructor.svg';
import spotCar from '../assets/spot-car.svg';
import spotScooter from '../assets/spot-scooter.svg';
import spotLicence from '../assets/spot-licence.svg';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Skeleton from '../components/common/Skeleton';

export default function Courses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = can(user?.role, 'manage_courses');
  const coursesRes = useFetch(
    () => (isAdmin ? coursesApi.list() : publicApi.getCourses()),
    [isAdmin]
  );
  const learnerRes = useFetch(
    () => learnersApi.get(user.learner_id),
    [user?.learner_id],
    { enabled: Boolean(user?.role === ROLES.STUDENT && user?.learner_id) }
  );

  const [editing, setEditing] = useState(null);
  const [feeRupees, setFeeRupees] = useState('');
  const [lessonsCount, setLessonsCount] = useState('');
  const [durationMins, setDurationMins] = useState('');

  const updateMut = useMutation(
    ({ id, payload }) => coursesApi.update(id, payload),
    {
      successMessage: 'Course pricing updated',
      onSuccess: () => {
        setEditing(null);
        coursesRes.refetch();
      },
    }
  );

  const enrollNextMut = useMutation(
    (courseId) => learnersApi.update(user.learner_id, { course_id: courseId }),
    {
      successMessage: 'Enrolled in next course!',
      onSuccess: () => learnerRes.refetch(),
    }
  );

  const courses = coursesRes.data?.items || [];
  const enrolledCourseId = learnerRes.data?.course_id;
  const isStudent = user?.role === ROLES.STUDENT;

  const openEdit = (course) => {
    setEditing(course);
    setFeeRupees(String(toRupees(course.fee)));
    setLessonsCount(String(course.total_lessons));
    setDurationMins(String(course.lesson_duration));
  };

  if (coursesRes.loading) return <Skeleton variant="cards" rows={4} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Driving Courses"
        subtitle="Clear, transparent Pune training packages — dual-control cars & scooters."
        illustration={heroStudent}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map((course, idx) => {
          const headerAccents = [
            'bg-blush text-ink',
            'bg-ink text-white',
            'bg-peach/60 text-ink',
            'bg-paper text-ink',
          ];
          const bg = headerAccents[idx % headerAccents.length];
          const isDarkHeader = bg.includes('text-white');
          const courseSpot =
            course.vehicle_type === 'scooter'
              ? spotScooter
              : course.name.toLowerCase().includes('licence')
              ? spotLicence
              : spotCar;
          const isEnrolled = isStudent && Number(enrolledCourseId) === Number(course.id);
          const isSuggestedNext =
            isStudent && !isEnrolled && (course.id === 4 || (enrolledCourseId === 1 && course.id === 3));

          return (
            <div
              key={course.id}
              className="relative rounded-3xl border border-ink/10 bg-card shadow-[0_12px_32px_-10px_rgba(24,24,27,0.09)] overflow-hidden flex flex-col justify-between"
            >
              {isEnrolled && (
                <div className="absolute right-4 top-4 rounded-full bg-white text-primary px-3 py-1 font-display text-xs font-extrabold uppercase shadow-sm">
                  ENROLLED
                </div>
              )}

              <div>
                <div className={`${bg} border-b border-ink/10 p-6 flex items-center justify-between gap-4`}>
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-paper border border-ink/12 p-1.5 shadow-xs">
                        <img src={courseSpot} alt="" className="h-full w-full object-contain" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-extrabold">{course.name}</h3>
                        <p className={`text-xs font-semibold uppercase ${isDarkHeader ? 'text-white/75' : 'text-ink/60'}`}>
                          {course.total_lessons} lessons × {course.lesson_duration} min
                        </p>
                      </div>
                    </div>
                    <p className="font-mono text-3xl font-extrabold mt-4">{formatINR(course.fee)}</p>
                  </div>
                  <img
                    src={course.vehicle_type === 'scooter' ? heroInstructor : heroStudent}
                    alt={course.name}
                    className="hidden sm:block h-20 w-24 object-contain shrink-0 fg-float"
                  />
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-ink/50">Inclusions</span>
                    {isAdmin && (
                      <Badge color="muted">{course.enrolled_count ?? 0} active learners</Badge>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {(course.inclusions || []).map((inc) => (
                      <li key={inc} className="flex items-center gap-2.5 text-sm font-medium">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-ink/10 bg-paper px-6 py-4 flex flex-wrap items-center justify-between gap-2">
                {isAdmin ? (
                  <Button size="sm" variant="secondary" onClick={() => openEdit(course)}>
                    <Edit3 className="h-4 w-4" /> Edit Price & Lessons
                  </Button>
                ) : isEnrolled ? (
                  <Button size="sm" variant="accent" onClick={() => navigate('/lessons?tab=book')}>
                    Book Lesson <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : isStudent ? (
                  <Button
                    size="sm"
                    variant={isSuggestedNext ? 'primary' : 'secondary'}
                    loading={enrollNextMut.loading}
                    onClick={() => enrollNextMut.mutate(course.id)}
                  >
                    {isSuggestedNext ? 'Upgrade / Enroll Next Course' : 'Switch to Course'}
                  </Button>
                ) : (
                  <span className="text-xs font-bold text-ink/70 uppercase">
                    {course.vehicle_type} training
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit ${editing?.name}`} size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMut.mutate({
              id: editing.id,
              payload: {
                fee: toPaise(feeRupees),
                total_lessons: Number(lessonsCount),
                lesson_duration: Number(durationMins),
              },
            });
          }}
          className="space-y-4"
        >
          <Input label="Course Fee (₹)" type="number" required value={feeRupees} onChange={(e) => setFeeRupees(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Total Lessons" type="number" required value={lessonsCount} onChange={(e) => setLessonsCount(e.target.value)} />
            <Input label="Minutes / Lesson" type="number" required value={durationMins} onChange={(e) => setDurationMins(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={updateMut.loading}>Save Course</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
