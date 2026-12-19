import { useState, useEffect, useCallback } from 'react';
import { Clock, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import Button from './Button';
import Badge from './Badge';

export default function PracticeTestRunner({ test, onSubmit, onExit, loading = false }) {
  const questions = test?.questions || [];
  const totalSeconds = (test?.duration_minutes || 10) * 60;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(() => Array(questions.length).fill(null));
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [result, setResult] = useState(null);

  const handleSubmitTest = useCallback(async () => {
    if (result) return;
    const res = await onSubmit(answers);
    setResult(res);
  }, [answers, onSubmit, result]);

  useEffect(() => {
    if (result) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          handleSubmitTest();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [result, handleSubmitTest]);

  if (result) {
    const passed = result.attempt.score_percent >= 80;
    return (
      <div className="space-y-5">
        <div className={`nb-card ${passed ? 'bg-accent' : 'bg-warn'} flex flex-wrap items-center justify-between gap-4`}>
          <div>
            <p className="text-xs font-extrabold uppercase">Test Completed</p>
            <h3 className="font-display text-3xl font-extrabold mt-1">
              {result.attempt.score_percent}% ({result.correct}/{result.total})
            </h3>
            <p className="text-sm font-bold mt-1">
              {passed ? 'Great! Counts toward your 80%+ RTO readiness.' : 'Aim for 80%+ on 3 consecutive tests.'}
            </p>
          </div>
          <Button variant="secondary" onClick={onExit}>
            Back to Practice Tests
          </Button>
        </div>

        <div className="space-y-3">
          {result.review.map((q, i) => (
            <div key={q.question_id} className="nb-card p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold text-sm">
                  Q{i + 1}. {q.text}
                </p>
                {q.is_correct ? (
                  <Badge color="accent">Correct</Badge>
                ) : (
                  <Badge color="danger">Wrong</Badge>
                )}
              </div>
              {q.image_url && (
                <img src={q.image_url} alt="Road sign" className="h-20 w-20 object-contain border-2 border-ink rounded p-1 bg-white" />
              )}
              <div className="text-xs space-y-1">
                <p className="font-bold text-ink">
                  Correct answer: {q.options[q.answer_index]}
                </p>
                {!q.is_correct && q.selected_index != null && (
                  <p className="font-bold text-danger">
                    Your answer: {q.options[q.selected_index]}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white px-5 py-3.5 shadow-sm">
        <div>
          <h3 className="font-display text-lg font-extrabold">{test.title}</h3>
          <p className="text-xs font-semibold text-ink/60">
            Question {currentIdx + 1} of {questions.length}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-3.5 py-1 font-mono text-sm font-bold">
            <Clock className="h-4 w-4 text-primary" />
            {mins}:{secs}
          </span>
          <Button size="sm" variant="secondary" onClick={onExit}>
            Exit
          </Button>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrentIdx(i)}
            aria-label={`Question ${i + 1}`}
            className={`h-8 w-8 rounded-full border font-mono text-xs font-bold cursor-pointer transition-all ${
              i === currentIdx
                ? 'bg-primary border-primary text-white shadow-sm'
                : answers[i] != null
                ? 'bg-accent/15 border-accent/30 text-accent'
                : 'bg-white border-ink/15 text-ink/70'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {q && (
        <div className="nb-card space-y-4">
          {q.image_url && (
            <div className="flex justify-center">
              <img
                src={q.image_url}
                alt="Road sign question"
                className="h-32 w-32 object-contain rounded-2xl border border-ink/10 bg-paper p-3 shadow-xs"
              />
            </div>
          )}
          <h4 className="font-display text-lg sm:text-xl font-extrabold">{q.text}</h4>
          <div className="grid grid-cols-1 gap-3">
            {q.options.map((opt, optIdx) => {
              const chosen = answers[currentIdx] === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => {
                    const next = [...answers];
                    next[currentIdx] = optIdx;
                    setAnswers(next);
                  }}
                  className={`min-h-[52px] text-left rounded-2xl border px-4 py-3 text-sm font-semibold transition-all cursor-pointer flex items-center gap-3 ${
                    chosen
                      ? 'bg-primary border-primary text-white shadow-[0_8px_20px_-6px_rgba(15,118,110,0.35)]'
                      : 'bg-paper border-ink/10 hover:bg-muted/60'
                  }`}
                >
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-extrabold ${
                      chosen ? 'bg-white text-primary' : 'bg-white border border-ink/15 text-ink'
                    }`}
                  >
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((i) => i - 1)}
        >
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>
        {currentIdx < questions.length - 1 ? (
          <Button variant="primary" onClick={() => setCurrentIdx((i) => i + 1)}>
            Next <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="accent" loading={loading} onClick={handleSubmitTest}>
            <CheckCircle2 className="h-4 w-4" /> Submit Test
          </Button>
        )}
      </div>
    </div>
  );
}
