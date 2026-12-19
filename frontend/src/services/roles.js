import { ROLES } from './constants';

export const PERMISSIONS = {
  // Dashboard
  view_reports: [ROLES.ADMIN],
  manage_settings: [ROLES.ADMIN],
  view_notifications: [ROLES.ADMIN, ROLES.INSTRUCTOR, ROLES.STUDENT],
  // Enquiries
  view_enquiries: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  manage_enquiries: [ROLES.ADMIN],
  // Learners
  view_learners: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  manage_learners: [ROLES.ADMIN],
  view_own_learner: [ROLES.ADMIN, ROLES.INSTRUCTOR, ROLES.STUDENT],
  manage_documents: [ROLES.ADMIN],
  view_progress: [ROLES.ADMIN, ROLES.INSTRUCTOR, ROLES.STUDENT],
  add_feedback: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  share_progress: [ROLES.ADMIN, ROLES.STUDENT],
  // Licences & RTO
  view_licence_pipeline: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  manage_licences: [ROLES.ADMIN],
  // Practice tests
  take_practice_tests: [ROLES.STUDENT],
  view_test_readiness: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  // Courses
  view_courses: [ROLES.ADMIN, ROLES.INSTRUCTOR, ROLES.STUDENT],
  manage_courses: [ROLES.ADMIN],
  enroll_next_course: [ROLES.STUDENT],
  // Instructors
  view_instructors: [ROLES.ADMIN],
  manage_instructors: [ROLES.ADMIN],
  approve_instructors: [ROLES.ADMIN],
  request_leave: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  view_all_payroll: [ROLES.ADMIN],
  view_own_payroll: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  manage_payroll: [ROLES.ADMIN],
  // Lessons
  view_all_lessons: [ROLES.ADMIN],
  reassign_lessons: [ROLES.ADMIN],
  book_any_lesson: [ROLES.ADMIN],
  book_own_lesson: [ROLES.ADMIN, ROLES.STUDENT],
  complete_lesson: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  // Vehicles
  view_vehicles: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  manage_vehicles: [ROLES.ADMIN],
  report_breakdown: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  log_fuel: [ROLES.ADMIN, ROLES.INSTRUCTOR],
  manage_fines: [ROLES.ADMIN],
  // Payments
  manage_payments: [ROLES.ADMIN],
  view_own_payments: [ROLES.ADMIN, ROLES.STUDENT],
};

export function can(role, action) {
  if (!role || !action) return false;
  const allowed = PERMISSIONS[action];
  if (!allowed) return false;
  return allowed.includes(role);
}

export function getHomeRoute(user) {
  if (!user) return '/signin';
  if (user.role === ROLES.ADMIN) return '/dashboard';
  if (!user.profile_completed) return '/complete-profile';
  if (user.role === ROLES.INSTRUCTOR && user.approval_status !== 'approved') {
    return '/pending-approval';
  }
  return '/dashboard';
}

export function getNavItems(role) {
  if (role === ROLES.ADMIN) {
    return [
      { label: 'Dashboard', to: '/dashboard', icon: 'LayoutDashboard', match: '/dashboard', exactTab: null },
      { label: 'Reports', to: '/dashboard?tab=reports', icon: 'BarChart3', match: '/dashboard', exactTab: 'reports' },
      { label: 'Enquiries', to: '/learners?tab=enquiries', icon: 'PhoneCall', match: '/learners', exactTab: 'enquiries' },
      { label: 'Learners', to: '/learners', icon: 'Users', match: '/learners', exactTab: null },
      { label: 'Licences', to: '/learners?tab=licences', icon: 'IdCard', match: '/learners', exactTab: 'licences' },
      { label: 'Lessons', to: '/lessons', icon: 'CalendarClock', match: '/lessons', exactTab: null },
      { label: 'Instructors', to: '/instructors', icon: 'UserCheck', match: '/instructors', exactTab: null },
      { label: 'Vehicles', to: '/vehicles', icon: 'Car', match: '/vehicles', exactTab: null },
      { label: 'Payments', to: '/payments', icon: 'IndianRupee', match: '/payments', exactTab: null },
      { label: 'Payroll', to: '/instructors?tab=payroll', icon: 'Wallet', match: '/instructors', exactTab: 'payroll' },
      { label: 'Courses', to: '/courses', icon: 'BookOpen', match: '/courses', exactTab: null },
      { label: 'Settings', to: '/dashboard?tab=settings', icon: 'Settings', match: '/dashboard', exactTab: 'settings' },
    ];
  }
  if (role === ROLES.INSTRUCTOR) {
    return [
      { label: 'Dashboard', to: '/dashboard', icon: 'LayoutDashboard', match: '/dashboard', exactTab: null },
      { label: 'My Lessons', to: '/lessons', icon: 'CalendarClock', match: '/lessons', exactTab: null },
      { label: 'My Learners', to: '/learners', icon: 'Users', match: '/learners', exactTab: null },
      { label: 'Vehicles', to: '/vehicles', icon: 'Car', match: '/vehicles', exactTab: null },
      { label: 'My Pay', to: '/instructors?tab=payroll', icon: 'Wallet', match: '/instructors', exactTab: 'payroll' },
      { label: 'Notifications', to: '/dashboard?tab=notifications', icon: 'Bell', match: '/dashboard', exactTab: 'notifications' },
    ];
  }
  // Student
  return [
    { label: 'Dashboard', to: '/dashboard', icon: 'LayoutDashboard', match: '/dashboard', exactTab: null },
    { label: 'Book Lessons', to: '/lessons?tab=book', icon: 'CalendarPlus', match: '/lessons', exactTab: 'book' },
    { label: 'My Progress', to: '/learners/me?tab=progress', icon: 'TrendingUp', match: '/learners/me', exactTab: 'progress' },
    { label: 'Practice Tests', to: '/learners/me?tab=tests', icon: 'ClipboardCheck', match: '/learners/me', exactTab: 'tests' },
    { label: 'My Licence', to: '/learners/me?tab=licence', icon: 'IdCard', match: '/learners/me', exactTab: 'licence' },
    { label: 'Bills & Payments', to: '/payments', icon: 'IndianRupee', match: '/payments', exactTab: null },
    { label: 'Courses', to: '/courses', icon: 'BookOpen', match: '/courses', exactTab: null },
    { label: 'Notifications', to: '/dashboard?tab=notifications', icon: 'Bell', match: '/dashboard', exactTab: 'notifications' },
  ];
}
