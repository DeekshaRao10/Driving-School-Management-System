import { Link } from 'react-router-dom';
import { Bike, Car, Check, ArrowRight } from 'lucide-react';

function formatCourseRupees(fee) {
  const rupees = fee >= 50000 ? Math.round(fee / 100) : Number(fee || 0);
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export default function HomeCourses({ courses = [], loading, onAskCourse }) {
  return (
    <section id="courses" className="py-24 md:py-32 scroll-mt-24 border-t border-[var(--color-line)]">
      <div className="max-w-6xl mx-auto px-6">
        <div>
          <p className="label">COURSES</p>
          <h2 className="headline text-4xl sm:text-5xl mt-3">Pick your ride.</h2>
          <p className="mt-4 text-sm sm:text-base text-subtle max-w-xl">
            Structured courses for first-time scooter riders, car beginners, and licence renewals
            across Pune.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="dark-card h-80 animate-pulse bg-coal/70"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {courses.map((course) => {
              const isScooter = course.vehicle_type === 'scooter';
              const Icon = isScooter ? Bike : Car;
              const isFeatured = course.name?.toLowerCase().includes('licence');
              const isPerLesson =
                course.total_lessons === 1 || course.name?.toLowerCase().includes('refresher');

              return (
                <div
                  key={course.id}
                  className={`dark-card flex flex-col justify-between relative ${
                    isFeatured
                      ? 'border-crimson/40 shadow-[0_0_40px_rgba(229,50,45,0.25)] hover:border-crimson/60'
                      : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border ${
                          isFeatured
                            ? 'bg-crimson/15 border-crimson/40 text-crimson'
                            : 'bg-graphite border-[var(--color-line)] text-subtle'
                        }`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.5} />
                      </span>
                      {isFeatured && (
                        <span className="rounded-full bg-crimson/20 border border-crimson/40 px-3 py-0.5 text-[11px] font-semibold text-crimson">
                          Most complete
                        </span>
                      )}
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-display-home)] text-2xl font-extrabold italic text-text">
                      {course.name}
                    </h3>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="font-[family-name:var(--font-display-home)] text-3xl font-extrabold text-text">
                        {formatCourseRupees(course.fee)}
                      </span>
                      {isPerLesson && <span className="text-xs text-faint">/ lesson</span>}
                    </div>

                    <p className="mt-1.5 text-xs font-medium text-faint">
                      {isPerLesson
                        ? `${course.lesson_duration} min session`
                        : `${course.total_lessons} × ${course.lesson_duration} min on a ${course.vehicle_type}`}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-[var(--color-line)] pt-5 text-sm text-subtle">
                      {(course.inclusions || []).map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check className="h-4 w-4 text-crimson shrink-0 mt-0.5" strokeWidth={1.75} />
                          <span className="leading-snug">{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 space-y-2.5 pt-2">
                    <Link
                      to={`/signup?role=student&course_id=${course.id}`}
                      className="btn-red w-full justify-center py-2.5 text-xs"
                    >
                      Enroll <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onAskCourse?.(course.id)}
                      className="btn-ghost w-full justify-center py-2.5 text-xs"
                    >
                      Ask about this
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-xs text-faint">
          GST and government licence fees are shown separately on your bill.
        </p>
      </div>
    </section>
  );
}
