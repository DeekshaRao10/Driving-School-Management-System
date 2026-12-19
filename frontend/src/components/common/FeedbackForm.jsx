import { useState } from 'react';
import { SKILLS_LIST } from '../../services/constants';
import Textarea from './Textarea';
import Button from './Button';

export default function FeedbackForm({ lesson, onSubmit, onCancel, loading = false }) {
  const [ratings, setRatings] = useState({
    Steering: 4,
    Clutch: 3,
    'Gear change': 3,
    Braking: 4,
    'Reverse parking': 3,
    'Hill start': 3,
  });
  const [comment, setComment] = useState('');

  const toggleRating = (skill, val) => {
    setRatings((prev) => ({ ...prev, [skill]: val }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const skills = Object.entries(ratings)
      .filter(([, rating]) => rating > 0)
      .map(([skill, rating]) => ({ skill, rating }));
    onSubmit({
      instructor_id: lesson?.instructor_id,
      skills,
      comment,
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <p className="text-xs font-bold text-ink/70 uppercase">
        Tap 1 (Needs work) to 5 (Confident) — quick mobile feedback
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[45vh] overflow-y-auto pr-1">
        {SKILLS_LIST.map((skill) => {
          const current = ratings[skill] || 0;
          return (
            <div key={skill} className="rounded-md border-2 border-ink bg-white p-2.5 flex items-center justify-between gap-2">
              <span className="text-xs font-bold">{skill}</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => toggleRating(skill, n)}
                    className={`h-8 w-8 rounded border-2 border-ink font-mono text-xs font-extrabold cursor-pointer ${
                      current === n
                        ? n <= 2
                          ? 'bg-danger text-white'
                          : n === 3
                          ? 'bg-warn text-ink'
                          : 'bg-accent text-ink'
                        : 'bg-muted/60 text-ink'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Textarea
        label="Instructor Note (shared with learner & next instructor)"
        placeholder="e.g. Practice clutch bite point on slopes..."
        rows={2}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <div className="flex justify-end gap-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="accent" loading={loading}>
          Complete Lesson & Save Feedback
        </Button>
      </div>
    </form>
  );
}
