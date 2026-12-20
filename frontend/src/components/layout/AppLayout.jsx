import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MobileDrawer from './MobileDrawer';
import ProfileModal from './ProfileModal';

const PAGE_TITLES = [
  { prefix: '/dashboard', title: 'Dashboard' },
  { prefix: '/learners', title: 'Learners & Pipeline' },
  { prefix: '/courses', title: 'Courses' },
  { prefix: '/instructors', title: 'Instructors & Payroll' },
  { prefix: '/lessons', title: 'Lessons & Timetable' },
  { prefix: '/vehicles', title: 'Vehicles & Fleet' },
  { prefix: '/payments', title: 'Payments & GST Billing' },
];

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();

  const match = PAGE_TITLES.find((p) => location.pathname.startsWith(p.prefix));
  const pageTitle = match ? match.title : 'FirstGear Driving School';

  return (
    <div className="min-h-screen bg-paper flex">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-64 shrink-0 border-r border-ink/12 bg-card sticky top-0 h-screen no-print"
      >
        <Sidebar />
      </aside>

      {/* Mobile Drawer */}
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          pageTitle={pageTitle}
          onMenuClick={() => setDrawerOpen(true)}
          onAvatarClick={() => setProfileOpen(true)}
        />
        <main key={location.pathname} className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto fg-page">
          <Outlet />
        </main>
      </div>

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}
