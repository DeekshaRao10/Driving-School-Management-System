import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import {
  checkBookingClash,
  computeAvailableSlots,
  getCourseVehicleType,
  addMinutesToTime,
} from '../services/scheduling';
import { isLateCancel, getLessonCountdown, getExtraLessonPrice } from '../services/rules';

export const lessonsMock = {
  async list(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.lessons];
    if (params.learner_id) {
      items = items.filter((l) => Number(l.learner_id) === Number(params.learner_id));
    }
    if (params.instructor_id) {
      items = items.filter((l) => Number(l.instructor_id) === Number(params.instructor_id));
    }
    if (params.vehicle_id) {
      items = items.filter((l) => Number(l.vehicle_id) === Number(params.vehicle_id));
    }
    if (params.status) {
      items = items.filter((l) => l.status === params.status);
    }
    if (params.date) {
      items = items.filter((l) => l.lesson_date === params.date);
    }
    if (params.from) {
      items = items.filter((l) => l.lesson_date >= params.from);
    }
    if (params.to) {
      items = items.filter((l) => l.lesson_date <= params.to);
    }
    items.sort((a, b) =>
      `${b.lesson_date} ${b.start_time}`.localeCompare(`${a.lesson_date} ${a.start_time}`)
    );
    return { items, total: items.length };
  },

  async availability({ date, course_id, prefer_gender }) {
    await mockDelay(180);
    const db = getDb();
    const course = db.courses.find((c) => Number(c.id) === Number(course_id)) || db.courses[1];
    const slots = computeAvailableSlots({
      date,
      course,
      preferGender: prefer_gender || '',
      instructors: db.instructors,
      vehicles: db.vehicles,
      lessons: db.lessons,
      leaves: db.instructor_leaves,
      vehicleDocs: db.vehicle_documents,
      settings: db.settings,
    });
    return { items: slots, total: slots.length };
  },

  async create(payload) {
    await mockDelay();
    const db = getDb();
    const learner = db.learners.find((l) => Number(l.id) === Number(payload.learner_id));
    if (!learner) throwApiError(404, 'Learner not found');
    const course = db.courses.find((c) => Number(c.id) === Number(learner.course_id)) || db.courses[1];
    const duration = Number(payload.duration_minutes) || Number(course.lesson_duration) || 45;
    const endTime = payload.end_time || addMinutesToTime(payload.start_time, duration);
    const requiredType = payload.lesson_type === 'trial' ? null : getCourseVehicleType(course);

    const clashError = checkBookingClash({
      date: payload.lesson_date,
      startTime: payload.start_time,
      endTime,
      instructorId: payload.instructor_id,
      vehicleId: payload.vehicle_id,
      learnerId: payload.learner_id,
      instructors: db.instructors,
      vehicles: db.vehicles,
      lessons: db.lessons,
      leaves: db.instructor_leaves,
      vehicleDocs: db.vehicle_documents,
      settings: db.settings,
      requiredVehicleType: requiredType,
    });
    if (clashError) throwApiError(400, clashError);

    // Check course countdown for extra lesson billing
    const learnerLessons = db.lessons.filter((l) => Number(l.learner_id) === Number(learner.id));
    const countdown = getLessonCountdown(course, learnerLessons);
    let lessonType = payload.lesson_type || 'regular';
    if (lessonType === 'regular' && countdown.isCourseUsedUp) {
      lessonType = 'extra';
      const extraPrice = getExtraLessonPrice(course, db.settings);
      const gst = Math.round((extraPrice * db.settings.gst_percent) / 100);
      let inv = db.invoices.find((i) => Number(i.learner_id) === Number(learner.id));
      if (!inv) {
        inv = {
          id: nextId(db.invoices),
          invoice_no: `FG-INV-2026-${String(db.invoices.length + 1).padStart(3, '0')}`,
          learner_id: learner.id,
          items: [],
          subtotal: 0,
          gst_amount: 0,
          govt_fees: 0,
          total: 0,
          paid: 0,
          balance: 0,
          issued_at: new Date().toISOString(),
        };
        db.invoices.unshift(inv);
      }
      inv.items.push({
        description: `Extra Lesson (${payload.lesson_date} ${payload.start_time})`,
        amount: extraPrice,
        gst_applicable: true,
      });
      inv.subtotal += extraPrice;
      inv.gst_amount += gst;
      inv.total += extraPrice + gst;
      inv.balance += extraPrice + gst;
    }

    const lesson = {
      id: nextId(db.lessons),
      learner_id: Number(payload.learner_id),
      instructor_id: Number(payload.instructor_id),
      vehicle_id: Number(payload.vehicle_id),
      lesson_date: payload.lesson_date,
      start_time: payload.start_time,
      end_time: endTime,
      status: 'scheduled',
      lesson_type: lessonType,
      is_late_cancel: false,
      pickup_address: payload.pickup_address || learner.pickup_address || learner.address,
      notes: payload.notes || '',
    };
    db.lessons.unshift(lesson);

    if (learner.user_id) {
      db.notifications.unshift({
        id: nextId(db.notifications),
        user_id: learner.user_id,
        type: 'reminder',
        title: `Lesson booked for ${lesson.lesson_date}`,
        message: `Your ${lessonType} lesson is confirmed at ${lesson.start_time}.`,
        link: '/lessons',
        read: false,
        created_at: new Date().toISOString(),
      });
    }

    saveDb(db);
    return lesson;
  },

  async update(id, payload) {
    await mockDelay();
    const db = getDb();
    const idx = db.lessons.findIndex((l) => Number(l.id) === Number(id));
    if (idx === -1) throwApiError(404, 'Lesson not found');
    const current = db.lessons[idx];

    const nextDate = payload.lesson_date || current.lesson_date;
    const nextStart = payload.start_time || current.start_time;
    const nextEnd = payload.end_time || current.end_time;
    const nextInst = payload.instructor_id ?? current.instructor_id;
    const nextVeh = payload.vehicle_id ?? current.vehicle_id;
    const nextStatus = payload.status || current.status;

    if (
      nextStatus !== 'cancelled' &&
      (payload.lesson_date || payload.start_time || payload.end_time || payload.instructor_id || payload.vehicle_id)
    ) {
      const clashError = checkBookingClash({
        date: nextDate,
        startTime: nextStart,
        endTime: nextEnd,
        instructorId: nextInst,
        vehicleId: nextVeh,
        learnerId: current.learner_id,
        instructors: db.instructors,
        vehicles: db.vehicles,
        lessons: db.lessons,
        leaves: db.instructor_leaves,
        vehicleDocs: db.vehicle_documents,
        settings: db.settings,
        excludeLessonId: current.id,
      });
      if (clashError) throwApiError(400, clashError);
    }

    const updates = { ...payload };
    if (payload.status === 'cancelled' && current.status !== 'cancelled') {
      updates.is_late_cancel =
        payload.is_late_cancel ?? isLateCancel(current.lesson_date, current.start_time);
      updates.cancelled_at = new Date().toISOString();
    }

    db.lessons[idx] = { ...current, ...updates };
    saveDb(db);
    return db.lessons[idx];
  },

  async remove(id) {
    await mockDelay();
    const db = getDb();
    db.lessons = db.lessons.filter((l) => Number(l.id) !== Number(id));
    saveDb(db);
    return { ok: true };
  },
};
