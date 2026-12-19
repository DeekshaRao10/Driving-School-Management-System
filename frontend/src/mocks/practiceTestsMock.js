import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { isTestReady } from '../services/rules';

export const practiceTestsMock = {
  async list() {
    await mockDelay(150);
    const db = getDb();
    return {
      items: db.practice_tests.map((t) => ({
        id: t.id,
        title: t.title,
        category: t.category,
        duration_minutes: t.duration_minutes,
        question_count: t.questions.length,
      })),
      total: db.practice_tests.length,
    };
  },

  async get(id) {
    await mockDelay(150);
    const db = getDb();
    const test = db.practice_tests.find((t) => Number(t.id) === Number(id));
    if (!test) throwApiError(404, 'Practice test not found');
    return test;
  },

  async submitAttempt(testId, { learner_id, answers = [] }) {
    await mockDelay();
    const db = getDb();
    const test = db.practice_tests.find((t) => Number(t.id) === Number(testId));
    if (!test) throwApiError(404, 'Practice test not found');

    let correct = 0;
    const review = test.questions.map((q, idx) => {
      const selected = answers[idx] ?? null;
      const isCorrect = selected === q.answer_index;
      if (isCorrect) correct += 1;
      return {
        question_id: q.id,
        text: q.text,
        image_url: q.image_url,
        options: q.options,
        selected_index: selected,
        answer_index: q.answer_index,
        is_correct: isCorrect,
      };
    });

    const score_percent = Math.round((correct / Math.max(1, test.questions.length)) * 100);
    const attempt = {
      id: nextId(db.practice_attempts),
      learner_id: Number(learner_id),
      test_id: Number(testId),
      score_percent,
      answers,
      taken_at: new Date().toISOString(),
    };
    db.practice_attempts.unshift(attempt);
    saveDb(db);
    return { attempt, correct, total: test.questions.length, review };
  },

  async listAttempts(params = {}) {
    await mockDelay(150);
    const db = getDb();
    let items = [...db.practice_attempts];
    if (params.learner_id) {
      items = items.filter((a) => Number(a.learner_id) === Number(params.learner_id));
    }
    items = items.map((a) => {
      const test = db.practice_tests.find((t) => Number(t.id) === Number(a.test_id));
      return { ...a, test_title: test?.title || 'Practice Test' };
    });
    return { items, total: items.length };
  },

  async readiness(params = {}) {
    await mockDelay(180);
    const db = getDb();
    let learners = [...db.learners];
    if (params.instructor_id) {
      const myIds = new Set(
        db.lessons
          .filter((l) => Number(l.instructor_id) === Number(params.instructor_id))
          .map((l) => Number(l.learner_id))
      );
      learners = learners.filter((l) => myIds.has(Number(l.id)));
    }

    const items = learners.map((l) => {
      const attempts = db.practice_attempts.filter((a) => Number(a.learner_id) === Number(l.id));
      const sorted = [...attempts].sort(
        (a, b) => new Date(b.taken_at).getTime() - new Date(a.taken_at).getTime()
      );
      const upcomingTest = db.rto_tests.find(
        (t) => Number(t.learner_id) === Number(l.id) && t.result === 'pending'
      );
      return {
        learner_id: l.id,
        learner_name: l.name,
        phone: l.phone,
        attempts_count: attempts.length,
        last_three_scores: sorted.slice(0, 3).map((a) => a.score_percent),
        ready: isTestReady(attempts),
        upcoming_test_date: upcomingTest?.test_date || null,
        upcoming_test_type: upcomingTest?.test_type || null,
      };
    });

    items.sort((a, b) => {
      if (a.upcoming_test_date && !b.upcoming_test_date) return -1;
      if (!a.upcoming_test_date && b.upcoming_test_date) return 1;
      return b.attempts_count - a.attempts_count;
    });

    return { items, total: items.length };
  },
};
