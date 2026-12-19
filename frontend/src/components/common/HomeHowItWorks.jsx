import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import spotEnquiry from '../../assets/spot-enquiry.svg';
import spotCalendar from '../../assets/spot-calendar.svg';
import spotLicence from '../../assets/spot-licence.svg';
import spotCar from '../../assets/spot-car.svg';
import spotRupee from '../../assets/spot-rupee.svg';

const STUDENT_STEPS = [
  {
    num: '01',
    title: 'Sign up',
    desc: 'Create an account with your name, email, phone number, and password.',
    art: spotEnquiry,
  },
  {
    num: '02',
    title: 'Complete your profile',
    desc: 'Log in, add your Pune address, and choose the course that fits.',
    art: spotCar,
  },
  {
    num: '03',
    title: 'Book lessons',
    desc: 'Pick free slots, get a reminder the day before, and track your progress.',
    art: spotCalendar,
  },
  {
    num: '04',
    title: 'Get your licence',
    desc: "Take practice tests, get learner's licence & RTO help, and use our car on test day.",
    art: spotLicence,
  },
];

const INSTRUCTOR_STEPS = [
  {
    num: '01',
    title: 'Create an account',
    desc: 'Register on FirstGear with your name, phone number, and email.',
    art: spotEnquiry,
  },
  {
    num: '02',
    title: 'Complete your profile',
    desc: 'Add your driving licence number, years of experience, vehicle types, and shift.',
    art: spotLicence,
  },
  {
    num: '03',
    title: 'Get approved',
    desc: 'The school office verifies your profile before lessons are assigned.',
    art: spotCalendar,
  },
  {
    num: '04',
    title: 'Teach',
    desc: 'View daily lessons with pick-ups, submit quick feedback, and track hours and pay.',
    art: spotRupee,
  },
];

export default function HomeHowItWorks() {
  const [role, setRole] = useState('student');
  const steps = role === 'student' ? STUDENT_STEPS : INSTRUCTOR_STEPS;

  return (
    <section id="how-it-works" className="py-20 md:py-28 scroll-mt-24 bg-card/55 border-t border-ink/10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              HOW IT WORKS
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mt-2">
              Four steps to the driver&apos;s seat.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choose role workflow"
            className="inline-flex rounded-full border border-ink/15 bg-card p-1 shadow-xs self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => setRole('student')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                role === 'student'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink/65 hover:text-ink'
              }`}
            >
              For students
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'instructor'}
              onClick={() => setRole('instructor')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                role === 'instructor'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink/65 hover:text-ink'
              }`}
            >
              For instructors
            </button>
          </div>
        </div>

        {/* 4 Illustrated Cards connected by animated editorial dashed route SVG */}
        <div className="relative mt-12">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 12"
            preserveAspectRatio="none"
            className="hidden lg:block absolute top-11 left-12 right-12 w-[calc(100%-6rem)] h-3 text-primary/45"
          >
            <line
              x1="0"
              y1="6"
              x2="1000"
              y2="6"
              stroke="currentColor"
              strokeWidth="2"
              className="fg-dash-flow"
            />
          </svg>

          <div key={role} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step, idx) => {
              const isSignUpStep = step.num === '01';
              const cardClass =
                'fg-page group relative rounded-3xl border border-ink/15 bg-card p-6 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-primary/40';
              const cardStyle = { animationDelay: `${idx * 70}ms` };

              const cardInner = (
                <>
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-ink/12 bg-paper p-1.5 transition-transform duration-200 group-hover:scale-105">
                        <img src={step.art} alt="" className="h-full w-full object-contain" />
                      </span>
                      <span className="font-mono text-2xl font-extrabold text-primary/35 leading-none select-none">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-extrabold text-ink group-hover:text-primary transition-colors">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink/65 font-medium leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                  {isSignUpStep && (
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">
                      Open sign up <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </>
              );

              return isSignUpStep ? (
                <Link
                  key={step.num}
                  to={`/signup?role=${role}`}
                  style={cardStyle}
                  className={`${cardClass} cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2`}
                >
                  {cardInner}
                </Link>
              ) : (
                <div key={step.num} style={cardStyle} className={cardClass}>
                  {cardInner}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10">
          <Link to={`/signup?role=${role}`} className="ed-btn-primary">
            {role === 'student' ? 'Sign up as a student' : 'Sign up as an instructor'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
