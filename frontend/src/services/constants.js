export const ROLES = {
  ADMIN: 'admin',
  INSTRUCTOR: 'instructor',
  STUDENT: 'student',
};

export const STATUS_COLOR = {
  // accent (mint)
  active: 'accent',
  available: 'accent',
  paid: 'accent',
  completed: 'accent',
  passed: 'accent',
  ready: 'accent',
  valid: 'accent',
  approved: 'accent',
  verified: 'accent',
  resolved: 'accent',
  converted: 'accent',
  // info (blue)
  scheduled: 'info',
  new: 'info',
  contacted: 'info',
  booked: 'info',
  in_progress: 'info',
  ll_applied: 'info',
  ll_issued: 'info',
  dl_eligible: 'info',
  test_booked: 'info',
  docs_collected: 'info',
  enrolled: 'info',
  // warn (orange)
  pending: 'warn',
  maintenance: 'warn',
  due_soon: 'warn',
  partial: 'warn',
  follow_up: 'warn',
  in_repair: 'warn',
  // danger (red)
  cancelled: 'danger',
  overdue: 'danger',
  expired: 'danger',
  failed: 'danger',
  breakdown: 'danger',
  unpaid: 'danger',
  lost: 'danger',
  rejected: 'danger',
  open: 'danger',
  // lilac
  trial: 'lilac',
  trial_booked: 'lilac',
  // muted
  inactive: 'muted',
  unavailable: 'muted',
  closed: 'muted',
};

export const BADGE_CLASSES = {
  accent: 'bg-accent/15 text-accent border-accent/25',
  info: 'bg-info/15 text-info border-info/25',
  warn: 'bg-warn/20 text-ink border-warn/35',
  danger: 'bg-danger/15 text-danger border-danger/25',
  lilac: 'bg-lilac/15 text-lilac border-lilac/25',
  primary: 'bg-primary text-white border-primary',
  muted: 'bg-muted text-ink/75 border-ink/10',
};

export const SKILLS_LIST = [
  'Steering',
  'Clutch',
  'Gear change',
  'Braking',
  'Reverse parking',
  'Hill start',
  'Lane discipline',
  'Traffic signs',
  'Roundabouts',
  'Parallel parking',
];

export const LICENCE_STAGES = [
  { key: 'enrolled', label: 'Enrolled' },
  { key: 'docs_collected', label: 'Docs Collected' },
  { key: 'll_applied', label: 'LL Applied' },
  { key: 'll_issued', label: 'LL Issued' },
  { key: 'dl_eligible', label: 'DL Eligible' },
  { key: 'test_booked', label: 'Test Booked' },
  { key: 'passed', label: 'Passed' },
  { key: 'failed', label: 'Failed' },
];

export const ENQUIRY_STATUSES = [
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'follow_up', label: 'Follow-up' },
  { key: 'converted', label: 'Converted' },
  { key: 'closed', label: 'Closed' },
];

export const ENQUIRY_SOURCES = [
  { key: 'call', label: 'Phone Call' },
  { key: 'walk_in', label: 'Walk-in' },
  { key: 'whatsapp', label: 'WhatsApp' },
];

export const PAYMENT_METHODS = [
  { key: 'UPI', label: 'UPI' },
  { key: 'cash', label: 'Cash' },
  { key: 'card', label: 'Card' },
];

export const PAYMENT_TYPES = [
  { key: 'course_fee', label: 'Course Fee' },
  { key: 'extra_lesson', label: 'Extra Lesson' },
  { key: 'licence_service', label: 'Licence Service' },
  { key: 'refresher', label: 'Refresher' },
];

export const VEHICLE_DOC_TYPES = [
  { key: 'insurance', label: 'Insurance' },
  { key: 'puc', label: 'PUC' },
  { key: 'rc', label: 'RC Book' },
  { key: 'fitness', label: 'Fitness' },
  { key: 'permit', label: 'Permit' },
];

export const LEARNER_DOC_TYPES = [
  { key: 'id_proof', label: 'ID Proof' },
  { key: 'address_proof', label: 'Address Proof' },
  { key: 'photo', label: 'Passport Photo' },
  { key: 'learner_licence', label: "Learner's Licence" },
  { key: 'other', label: 'Other' },
];

export const COURSE_CARD_COLORS = ['bg-accent', 'bg-primary', 'bg-lilac', 'bg-info'];

export const DEFAULT_SETTINGS = {
  school_name: 'FirstGear Driving School',
  school_address: 'FC Road, Shivajinagar, Pune 411004',
  school_phone: '9822011223',
  gstin: '27AAACF1234A1Z5',
  extra_lesson_price: 45000,
  refresher_price: 70000,
  gst_percent: 18,
  default_hourly_rate: 25000,
  payment_plan_split: 50,
  reminder_hours_before: 24,
  operating_hours: { start: '06:00', end: '20:00' },
  shifts: {
    morning: { start: '06:00', end: '13:00' },
    evening: { start: '13:00', end: '20:00' },
  },
};

export const SCHOOL_INFO = {
  name: 'FirstGear Driving School',
  city: 'Pune',
  phoneDisplay: '+91 XXXXX XXXXX',
  phoneHref: '+919822011223',
  whatsappNumber: '919822011223',
  email: 'hello@firstgearpune.example',
  address: 'FC Road, Shivajinagar, Pune 411004 (Placeholder)',
  timings: '6:00 AM – 8:00 PM · All 7 days',
};
