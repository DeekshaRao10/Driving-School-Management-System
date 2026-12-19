import { useState } from 'react';
import { Plus } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I enroll?',
    a: 'Sign up, log in, complete your profile and choose a course.',
  },
  {
    q: "Do I need a learner's licence before joining?",
    a: 'No, we help you get one.',
  },
  {
    q: 'Can I take a trial lesson first?',
    a: 'Yes, tick "Trial lesson" in the enquiry form.',
  },
  {
    q: 'Can I ask for a woman instructor?',
    a: 'Yes, when booking.',
  },
  {
    q: 'Do you offer home pick-up?',
    a: 'Yes, with Car Learner and Car + Licence.',
  },
  {
    q: 'What if I cancel a lesson?',
    a: 'Cancel at least 3 hours before; later cancellations still count.',
  },
  {
    q: 'What if I need more lessons after my course?',
    a: 'Extra lessons are available at a set price.',
  },
  {
    q: 'How do I pay?',
    a: 'Cash, card or UPI; half on joining, the rest before your test.',
  },
  {
    q: "I'm an instructor. How do I join?",
    a: 'Sign up, complete your profile, wait for approval.',
  },
];

export default function HomeFAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-20 md:py-28 scroll-mt-24 bg-paper border-t border-ink/10">
      <div className="max-w-4xl mx-auto px-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">FAQ</p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mt-2">
            Questions, answered.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-ink/12 border-y border-ink/12 bg-card rounded-3xl px-5 sm:px-8 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.06)]">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`transition-colors ${
                  isOpen ? 'border-l-4 border-l-primary pl-4 sm:pl-5' : 'pl-0'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  <span
                    className={`text-base sm:text-lg font-extrabold transition-colors ${
                      isOpen ? 'text-primary' : 'text-ink hover:text-primary'
                    }`}
                  >
                    {item.q}
                  </span>
                  <Plus
                    className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-45 text-primary' : 'text-ink/45'
                    }`}
                    strokeWidth={2}
                  />
                </button>
                {isOpen && (
                  <p className="fg-page pb-5 text-sm sm:text-base font-medium text-ink/70 leading-relaxed max-w-2xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
