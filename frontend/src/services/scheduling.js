import { DEFAULT_SETTINGS } from './constants';

export function timeToMinutes(hhmm) {
  const [h = 0, m = 0] = String(hhmm || '00:00').split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMins) {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function addMinutesToTime(hhmm, mins) {
  return minutesToTime(timeToMinutes(hhmm) + Number(mins || 0));
}

export function timesOverlap(s1, e1, s2, e2) {
  const a1 = timeToMinutes(s1);
  const b1 = timeToMinutes(e1);
  const a2 = timeToMinutes(s2);
  const b2 = timeToMinutes(e2);
  return a1 < b2 && a2 < b1;
}

export function isWithinOperatingHours(startTime, endTime, settings = DEFAULT_SETTINGS) {
  const op = (settings || DEFAULT_SETTINGS).operating_hours || DEFAULT_SETTINGS.operating_hours;
  return (
    timeToMinutes(startTime) >= timeToMinutes(op.start) &&
    timeToMinutes(endTime) <= timeToMinutes(op.end)
  );
}

export function isWithinShift(startTime, endTime, shift, settings = DEFAULT_SETTINGS) {
  const shifts = (settings || DEFAULT_SETTINGS).shifts || DEFAULT_SETTINGS.shifts;
  const s = shifts[shift];
  if (!s) return true;
  return (
    timeToMinutes(startTime) >= timeToMinutes(s.start) &&
    timeToMinutes(endTime) <= timeToMinutes(s.end)
  );
}

export function isInstructorOnLeave(instructorId, date, leaves = []) {
  return leaves.some(
    (lv) =>
      Number(lv.instructor_id) === Number(instructorId) &&
      lv.status !== 'rejected' &&
      date >= lv.start_date &&
      date <= lv.end_date
  );
}

export function hasValidVehiclePapers(vehicleId, date, vehicleDocs = []) {
  const docs = vehicleDocs.filter((d) => Number(d.vehicle_id) === Number(vehicleId));
  if (docs.length === 0) return true;
  return !docs.some((d) => d.expiry_date && d.expiry_date < date);
}

export function checkBookingClash({
  date,
  startTime,
  endTime,
  instructorId,
  vehicleId,
  learnerId,
  instructors = [],
  vehicles = [],
  lessons = [],
  leaves = [],
  vehicleDocs = [],
  settings = DEFAULT_SETTINGS,
  excludeLessonId = null,
  requiredVehicleType = null,
}) {
  if (!isWithinOperatingHours(startTime, endTime, settings)) {
    return 'Outside operating hours (06:00–20:00)';
  }

  const instructor = instructors.find((i) => Number(i.id) === Number(instructorId));
  if (!instructor) return 'Instructor not found';
  if (instructor.approval_status && instructor.approval_status !== 'approved') {
    return 'Instructor is not approved yet';
  }
  if (instructor.status !== 'available') {
    return `${instructor.name} is currently unavailable`;
  }
  if (isInstructorOnLeave(instructor.id, date, leaves)) {
    return `${instructor.name} is on leave on ${date}`;
  }
  if (!isWithinShift(startTime, endTime, instructor.shift, settings)) {
    return `Outside ${instructor.name}'s ${instructor.shift} shift`;
  }

  const vehicle = vehicles.find((v) => Number(v.id) === Number(vehicleId));
  if (!vehicle) return 'Vehicle not found';
  if (vehicle.status !== 'available') {
    return `${vehicle.vehicle_number} is in ${vehicle.status}`;
  }
  if (requiredVehicleType && vehicle.vehicle_type !== requiredVehicleType) {
    return `${vehicle.vehicle_number} is a ${vehicle.vehicle_type}, needs ${requiredVehicleType}`;
  }
  if (!hasValidVehiclePapers(vehicle.id, date, vehicleDocs)) {
    return `${vehicle.vehicle_number} has expired papers`;
  }

  const activeLessons = lessons.filter(
    (l) =>
      l.lesson_date === date &&
      l.status !== 'cancelled' &&
      Number(l.id) !== Number(excludeLessonId)
  );

  const instClash = activeLessons.find(
    (l) =>
      Number(l.instructor_id) === Number(instructorId) &&
      timesOverlap(startTime, endTime, l.start_time, l.end_time)
  );
  if (instClash) {
    return `Instructor already booked ${instClash.start_time}–${instClash.end_time}`;
  }

  const vehClash = activeLessons.find(
    (l) =>
      Number(l.vehicle_id) === Number(vehicleId) &&
      timesOverlap(startTime, endTime, l.start_time, l.end_time)
  );
  if (vehClash) {
    return `Vehicle ${vehicle.vehicle_number} already booked ${vehClash.start_time}–${vehClash.end_time}`;
  }

  if (learnerId) {
    const learnerClash = activeLessons.find(
      (l) =>
        Number(l.learner_id) === Number(learnerId) &&
        timesOverlap(startTime, endTime, l.start_time, l.end_time)
    );
    if (learnerClash) {
      return `Learner already has a lesson ${learnerClash.start_time}–${learnerClash.end_time}`;
    }
  }

  return null;
}

export function getCourseVehicleType(course) {
  if (!course) return 'car';
  const name = String(course.name || '').toLowerCase();
  return name.includes('two-wheeler') || name.includes('scooter') ? 'scooter' : 'car';
}

export function computeAvailableSlots({
  date,
  course,
  preferGender = '',
  instructors = [],
  vehicles = [],
  lessons = [],
  leaves = [],
  vehicleDocs = [],
  settings = DEFAULT_SETTINGS,
}) {
  const duration = Number(course?.lesson_duration) || 45;
  const requiredType = getCourseVehicleType(course);
  const op = (settings || DEFAULT_SETTINGS).operating_hours || DEFAULT_SETTINGS.operating_hours;
  const startMin = timeToMinutes(op.start);
  const endMin = timeToMinutes(op.end);

  const eligibleInstructors = instructors.filter((i) => {
    if (i.approval_status && i.approval_status !== 'approved') return false;
    if (i.status !== 'available') return false;
    if (isInstructorOnLeave(i.id, date, leaves)) return false;
    if (Array.isArray(i.vehicle_types) && !i.vehicle_types.includes(requiredType)) return false;
    if (preferGender && i.gender !== preferGender) return false;
    return true;
  });

  const eligibleVehicles = vehicles.filter(
    (v) =>
      v.status === 'available' &&
      v.vehicle_type === requiredType &&
      hasValidVehiclePapers(v.id, date, vehicleDocs)
  );

  const dayLessons = lessons.filter(
    (l) => l.lesson_date === date && l.status !== 'cancelled'
  );

  const slots = [];
  for (let m = startMin; m + duration <= endMin; m += 30) {
    const startTime = minutesToTime(m);
    const endTime = minutesToTime(m + duration);

    const freeInstructors = eligibleInstructors.filter((inst) => {
      if (!isWithinShift(startTime, endTime, inst.shift, settings)) return false;
      return !dayLessons.some(
        (l) =>
          Number(l.instructor_id) === Number(inst.id) &&
          timesOverlap(startTime, endTime, l.start_time, l.end_time)
      );
    });

    const freeVehicles = eligibleVehicles.filter(
      (veh) =>
        !dayLessons.some(
          (l) =>
            Number(l.vehicle_id) === Number(veh.id) &&
            timesOverlap(startTime, endTime, l.start_time, l.end_time)
        )
    );

    if (freeInstructors.length > 0 && freeVehicles.length > 0) {
      slots.push({
        start_time: startTime,
        end_time: endTime,
        instructors: freeInstructors,
        vehicles: freeVehicles,
      });
    }
  }

  return slots;
}
