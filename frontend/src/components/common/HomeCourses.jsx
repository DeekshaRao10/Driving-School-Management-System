import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import spotCar from '../../assets/spot-car.svg';
import spotScooter from '../../assets/spot-scooter.svg';
import spotLicence from '../../assets/spot-licence.svg';

function formatCourseRupees(fee) {
  const rupees = fee >= 50000 ? Math.round(fee / 100) : Number(fee || 0);
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export default function HomeCourses({ courses = [], loading, onAskCourse }) {
  return (
    <section id="courses" className="py-20 md:py-28 scroll-mt-24 bg-paper border-t border-ink/10">
      <div className="max-w-6xl mx-auto px-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">COURSES</p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mt-2">
            Pick your ride.
          </h2>
          <p className="mt-3 text-sm sm:text-base font-medium text-ink/65 max-w-xl">
            Structured courses for first-time scooter riders, car beginners, and licence renewals
            across Pune.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-ink/12 bg-card h-80 animate-pulse"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {courses.map((course) => {
              const isScooter = course.vehicle_type === 'scooter';
              const isFeatured = course.name?.toLowerCase().includes('licence');
              const isPerLesson =
                course.total_lessons === 1 || course.name?.toLowerCase().includes('refresher');
              const art = isScooter ? spotScooter : isFeatured ? spotLicence : spotCar;

              return (
                <div
                  key={course.id}
                  className={`group rounded-3xl border p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${
                    isFeatured
                      ? 'bg-blush/40 border-primary shadow-[0_14px_34px_-12px_rgba(165,42,42,0.22)]'
                      : 'bg-card border-ink/15 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] hover:border-primary/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-ink/12 bg-paper p-1.5 transition-transform duration-200 group-hover:scale-105">
                        <img src={art} alt="" className="h-full w-full object-contain" />
                      </div>
                      {isFeatured && (
                        <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white fg-pulse-ring">
                          Most complete
                        </span>
                      )}
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-extrabold text-ink">
                      {course.name}
                    </h3>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="font-mono text-3xl font-extrabold text-primary">
                        {formatCourseRupees(course.fee)}
                      </span>
                      {isPerLesson && <span className="text-xs font-bold text-ink/55">/ lesson</span>}
                    </div>

                    <p className="mt-1.5 text-xs font-bold uppercase tracking-wide text-ink/55">
                      {isPerLesson
                        ? `${course.lesson_duration} min session`
                        : `${course.total_lessons} × ${course.lesson_duration} min · ${course.vehicle_type}`}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-ink/10 pt-4 text-sm font-medium text-ink/75">
                      {(course.inclusions || []).map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" strokeWidth={2.2} />
                          <span className="leading-snug">{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 space-y-2.5 pt-2">
                    <Link
                      to={`/signup?role=student&course_id=${course.id}`}
                      className="ed-btn-primary w-full justify-center py-2.5 text-xs"
                    >
                      Enroll <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onAskCourse?.(course.id)}
                      className="ed-btn-secondary w-full justify-center py-2.5 text-xs"
                    >
                      Ask about this
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-xs font-semibold text-ink/55">
          GST and government licence fees are shown separately on your bill.
        </p>
      </div>
    </section>
  );
}
