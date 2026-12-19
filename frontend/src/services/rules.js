import { addMonths, addDays, parseISO, format, differenceInMinutes } from 'date-fns';
import { DEFAULT_SETTINGS } from './constants';
import { daysBetweenISO, todayISO } from './format';

export function isLateCancel(lessonDate, startTime, now = new Date()) {
  if (!lessonDate || !startTime) return false;
  const lessonStart = parseISO(`${lessonDate}T${startTime}:00`);
  const diffMins = differenceInMinutes(lessonStart, now);
  return diffMins < 180; // < 3 hours before start
}

export function getLessonCountdown(course, learnerLessons = []) {
  const total = Number(course?.total_lessons) || 0;
  const used = learnerLessons.filter(
    (l) =>
      l.lesson_type !== 'trial' &&
      (l.status === 'completed' || (l.status === 'cancelled' && l.is_late_cancel))
  ).length;
  const scheduled = learnerLessons.filter(
    (l) => l.lesson_type !== 'trial' && l.status === 'scheduled'
  ).length;
  const remaining = Math.max(0, total - used);
  return {
    total,
    used,
    scheduled,
    remaining,
    isCourseUsedUp: total > 0 && used >= total,
  };
}

export function computeLlDates(llIssueDate) {
  if (!llIssueDate) return { dl_eligible_from: null, ll_expiry_date: null };
  const issue = parseISO(llIssueDate);
  return {
    dl_eligible_from: format(addDays(issue, 30), 'yyyy-MM-dd'),
    ll_expiry_date: format(addMonths(issue, 6), 'yyyy-MM-dd'),
  };
}

export function getLlStatus(licence, refDate = todayISO()) {
  if (!licence?.ll_issue_date) {
    return {
      dlEligibleFrom: null,
      llExpiryDate: null,
      daysToExpiry: null,
      alertLevel: 'none',
      canBookDlTest: false,
      blockReason: 'Learner Licence (LL) not issued yet',
    };
  }
  const computed = computeLlDates(licence.ll_issue_date);
  const dlEligibleFrom = licence.dl_eligible_from || computed.dl_eligible_from;
  const llExpiryDate = licence.ll_expiry_date || computed.ll_expiry_date;
  const daysToExpiry = daysBetweenISO(llExpiryDate, refDate);
  const daysSinceEligible = daysBetweenISO(refDate, dlEligibleFrom);

  let alertLevel = 'ok';
  if (daysToExpiry < 0) alertLevel = 'expired';
  else if (daysToExpiry <= 7) alertLevel = 'critical';
  else if (daysToExpiry <= 15) alertLevel = 'warn';
  else if (daysToExpiry <= 30) alertLevel = 'due_soon';

  let canBookDlTest = true;
  let blockReason = null;
  if (daysToExpiry < 0) {
    canBookDlTest = false;
    blockReason = 'LL has expired — renew LL before booking DL test';
  } else if (daysSinceEligible < 0) {
    canBookDlTest = false;
    blockReason = `DL test allowed only ≥ 30 days after LL issue (eligible from ${dlEligibleFrom})`;
  }

  return {
    dlEligibleFrom,
    llExpiryDate,
    daysToExpiry,
    alertLevel,
    canBookDlTest,
    blockReason,
  };
}

export function getExpiryAlertLevel(expiryDate, refDate = todayISO()) {
  if (!expiryDate) return { daysLeft: null, level: 'none' };
  const daysLeft = daysBetweenISO(expiryDate, refDate);
  if (daysLeft < 0) return { daysLeft, level: 'expired' };
  if (daysLeft <= 7) return { daysLeft, level: 'critical' };
  if (daysLeft <= 15) return { daysLeft, level: 'warn' };
  if (daysLeft <= 30) return { daysLeft, level: 'due_soon' };
  return { daysLeft, level: 'ok' };
}

export function calculateInvoiceTotals(items = [], gstPercent = DEFAULT_SETTINGS.gst_percent) {
  let subtotal = 0;
  let govt_fees = 0;
  for (const item of items) {
    const amt = Number(item.amount) || 0;
    if (item.gst_applicable) subtotal += amt;
    else govt_fees += amt;
  }
  const gst_amount = Math.round((subtotal * Number(gstPercent)) / 100);
  const total = subtotal + gst_amount + govt_fees;
  return { subtotal, gst_amount, govt_fees, total };
}

export function isTestReady(attempts = []) {
  if (attempts.length < 3) return false;
  const sorted = [...attempts].sort(
    (a, b) => new Date(b.taken_at).getTime() - new Date(a.taken_at).getTime()
  );
  return sorted.slice(0, 3).every((a) => Number(a.score_percent) >= 80);
}

export function getMostUsedVehicleId(learnerId, lessons = []) {
  const counts = {};
  for (const l of lessons) {
    if (Number(l.learner_id) === Number(learnerId) && l.vehicle_id && l.status !== 'cancelled') {
      counts[l.vehicle_id] = (counts[l.vehicle_id] || 0) + 1;
    }
  }
  let bestId = null;
  let bestCount = 0;
  for (const [vid, c] of Object.entries(counts)) {
    if (c > bestCount) {
      bestId = Number(vid);
      bestCount = c;
    }
  }
  return bestId;
}

export function getWeakSkills(feedbackList = []) {
  const recent = [...feedbackList]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 2);
  const weakSet = new Set();
  for (const fb of recent) {
    for (const s of fb.skills || []) {
      if (Number(s.rating) <= 2) weakSet.add(s.skill);
    }
  }
  return Array.from(weakSet);
}

export function getExtraLessonPrice(course, settings = DEFAULT_SETTINGS) {
  const cfg = settings || DEFAULT_SETTINGS;
  if (course?.name?.toLowerCase().includes('refresher')) {
    return Number(cfg.refresher_price) || DEFAULT_SETTINGS.refresher_price;
  }
  return Number(cfg.extra_lesson_price) || DEFAULT_SETTINGS.extra_lesson_price;
}
