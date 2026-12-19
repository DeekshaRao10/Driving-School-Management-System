import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  FileCheck2,
  CalendarClock,
  IdCard,
  ShieldCheck,
  Car,
  ArrowRight,
} from 'lucide-react';

const STUDENT_STEPS = [
  {
    num: '01',
    title: 'Sign up',
    desc: 'Create an account with your name, email, phone number, and password.',
    icon: UserPlus,
  },
  {
    num: '02',
    title: 'Complete your profile',
    desc: 'Log in, add your Pune address, and choose the course that fits.',
    icon: FileCheck2,
  },
  {
    num: '03',
    title: 'Book lessons',
    desc: 'Pick free slots, get a reminder the day before, and track your progress.',
    icon: CalendarClock,
  },
  {
    num: '04',
    title: 'Get your licence',
    desc: "Take practice tests, get learner's licence & RTO help, and use our car on test day.",
    icon: IdCard,
  },
];

const INSTRUCTOR_STEPS = [
  {
    num: '01',
    title: 'Create an account',
    desc: 'Register on FirstGear with your name, phone number, and email.',
    icon: UserPlus,
  },
  {
    num: '02',
    title: 'Complete your profile',
    desc: 'Add your driving licence number, years of experience, vehicle types, and shift.',
    icon: FileCheck2,
  },
  {
    num: '03',
    title: 'Get approved',
    desc: 'The school office verifies your profile before lessons are assigned.',
    icon: ShieldCheck,
  },
  {
    num: '04',
    title: 'Teach',
    desc: 'View daily lessons with pick-ups, submit quick feedback, and track hours and pay.',
    icon: Car,
  },
];

export default function HomeHowItWorks() {
  const [role, setRole] = useState('student');
  const steps = role === 'student' ? STUDENT_STEPS : INSTRUCTOR_STEPS;

  return (
    <section id="how-it-works" className="py-24 md:py-32 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="label">HOW IT WORKS</p>
            <h2 className="headline text-4xl sm:text-5xl mt-3">
              Four steps to the driver&apos;s seat.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choose role workflow"
            className="glass-pill inline-flex p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => setRole('student')}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                role === 'student'
                  ? 'bg-crimson text-white shadow-[0_0_24px_rgba(229,50,45,0.45)]'
                  : 'text-subtle hover:text-text'
              }`}
            >
              For students
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'instructor'}
              onClick={() => setRole('instructor')}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                role === 'instructor'
                  ? 'bg-crimson text-white shadow-[0_0_24px_rgba(229,50,45,0.45)]'
                  : 'text-subtle hover:text-text'
              }`}
            >
              For instructors
            </button>
          </div>
        </div>

        {/* 4 Steps connected by hairline crimson rule on desktop */}
        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-12 right-12 h-px bg-gradient-to-r from-crimson/10 via-crimson/60 to-crimson/10"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="dark-card relative flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-graphite border border-[var(--color-line)] text-subtle">
                        <Icon className="h-5 w-5 text-crimson" strokeWidth={1.5} />
                      </span>
                      <span className="font-[family-name:var(--font-display-home)] text-3xl font-extrabold italic text-white/10 leading-none select-none">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="mt-6 font-[family-name:var(--font-display-home)] text-xl font-bold text-text">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm text-subtle leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10">
          <Link to={`/signup?role=${role}`} className="btn-red">
            {role === 'student' ? 'Sign up as a student' : 'Sign up as an instructor'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
