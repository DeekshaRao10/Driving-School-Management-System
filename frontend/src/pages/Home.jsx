import { useEffect, useState } from 'react';
import { publicApi } from '../services/api';
import useFetch from '../hooks/useFetch';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import HomeHero from '../components/common/HomeHero';
import HomeTrustStrip from '../components/common/HomeTrustStrip';
import HomeStats from '../components/common/HomeStats';
import HomeHowItWorks from '../components/common/HomeHowItWorks';
import HomeCourses from '../components/common/HomeCourses';
import HomeJourney from '../components/common/HomeJourney';
import HomeFeatures from '../components/common/HomeFeatures';
import PublicEnquiryForm, { EnquiryFormBody } from '../components/common/PublicEnquiryForm';
import HomeFAQ from '../components/common/HomeFAQ';
import HomeContact from '../components/common/HomeContact';
import Modal from '../components/common/Modal';

export default function Home() {
  const infoRes = useFetch(() => publicApi.getInfo(), []);
  const coursesRes = useFetch(() => publicApi.getCourses(), []);
  const [enquiryModal, setEnquiryModal] = useState({ open: false, courseId: '' });

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.home-reveal'));
    if (elements.length === 0) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 60, 240)}ms`;
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const courses = coursesRes.data?.items || [];
  const openModalForCourse = (courseId = '') => {
    setEnquiryModal({ open: true, courseId: courseId ? String(courseId) : '' });
  };

  return (
    <div className="bg-void text-subtle font-sans antialiased min-h-screen selection:bg-crimson/35 selection:text-white">
      <PublicNavbar onOpenEnquiry={() => openModalForCourse('')} />

      <main id="main-content">
        <HomeHero />

        <div className="home-reveal">
          <HomeTrustStrip />
        </div>

        <div className="home-reveal">
          <HomeStats info={infoRes.data} loading={infoRes.loading} />
        </div>

        <div className="home-reveal">
          <HomeHowItWorks />
        </div>

        <div className="home-reveal">
          <HomeCourses
            courses={courses}
            loading={coursesRes.loading}
            onAskCourse={(id) => openModalForCourse(id)}
          />
        </div>

        <div className="home-reveal">
          <HomeJourney />
        </div>

        <div className="home-reveal">
          <HomeFeatures />
        </div>

        <div className="home-reveal">
          <PublicEnquiryForm courses={courses} />
        </div>

        <div className="home-reveal">
          <HomeFAQ />
        </div>

        <div className="home-reveal">
          <HomeContact lessonHours={infoRes.data?.lesson_hours} />
        </div>
      </main>

      <PublicFooter onOpenEnquiry={() => openModalForCourse('')} />

      <Modal
        variant="dark"
        size="lg"
        open={enquiryModal.open}
        onClose={() => setEnquiryModal({ open: false, courseId: '' })}
        title="Ask FirstGear Pune"
        subtitle="Send an enquiry and our team will call you back."
      >
        <EnquiryFormBody
          courses={courses}
          defaultCourseId={enquiryModal.courseId}
          inModal
          onDone={() => setEnquiryModal({ open: false, courseId: '' })}
        />
      </Modal>
    </div>
  );
}
