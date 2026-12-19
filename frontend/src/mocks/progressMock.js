import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { getWeakSkills, getLessonCountdown } from '../services/rules';

export const progressMock = {
  async getLessonFeedback(lessonId) {
    await mockDelay(120);
    const db = getDb();
    return (
      db.lesson_feedback.find((f) => Number(f.lesson_id) === Number(lessonId)) || null
    );
  },

  async addLessonFeedback(lessonId, payload) {
    await mockDelay();
    const db = getDb();
    const lesson = db.lessons.find((l) => Number(l.id) === Number(lessonId));
    if (!lesson) throwApiError(404, 'Lesson not found');

    const feedback = {
      id: nextId(db.lesson_feedback),
      lesson_id: Number(lessonId),
      learner_id: lesson.learner_id,
      instructor_id: payload.instructor_id || lesson.instructor_id,
      skills: payload.skills || [],
      comment: payload.comment || '',
      created_at: new Date().toISOString(),
    };
    db.lesson_feedback.unshift(feedback);
    lesson.status = 'completed';
    saveDb(db);
    return feedback;
  },

  async getLearnerProgress(learnerId) {
    await mockDelay();
    const db = getDb();
    const learner = db.learners.find((l) => Number(l.id) === Number(learnerId));
    if (!learner) throwApiError(404, 'Learner not found');
    const course = db.courses.find((c) => Number(c.id) === Number(learner.course_id));
    const lessons = db.lessons.filter((l) => Number(l.learner_id) === Number(learnerId));
    const feedback = db.lesson_feedback
      .filter((f) => Number(f.learner_id) === Number(learnerId))
      .map((f) => {
        const inst = db.instructors.find((i) => Number(i.id) === Number(f.instructor_id));
        return { ...f, instructor_name: inst?.name || 'Instructor' };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    // Aggregate average rating per skill
    const skillMap = {};
    for (const fb of feedback) {
      for (const s of fb.skills || []) {
        if (!skillMap[s.skill]) skillMap[s.skill] = { total: 0, count: 0 };
        skillMap[s.skill].total += Number(s.rating);
        skillMap[s.skill].count += 1;
      }
    }
    const skill_averages = Object.entries(skillMap).map(([skill, data]) => ({
      skill,
      average: Number((data.total / data.count).toFixed(1)),
      count: data.count,
    }));

    return {
      learner,
      course,
      countdown: getLessonCountdown(course, lessons),
      weak_skills: getWeakSkills(feedback),
      skill_averages,
      feedback,
    };
  },

  async getPublicProgress(token) {
    await mockDelay();
    const db = getDb();
    const learner = db.learners.find((l) => l.share_token === token);
    if (!learner) throwApiError(404, 'Shared progress link not found or expired');
    const progress = await this.getLearnerProgress(learner.id);
    const licence = db.licences.find((x) => Number(x.learner_id) === Number(learner.id));
    return {
      learner_name: learner.name,
      course_name: progress.course?.name || '',
      countdown: progress.countdown,
      weak_skills: progress.weak_skills,
      skill_averages: progress.skill_averages,
      feedback: progress.feedback.slice(0, 5),
      licence_stage: licence?.stage || 'enrolled',
    };
  },
};
