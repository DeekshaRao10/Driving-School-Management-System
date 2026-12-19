import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import Badge from './Badge';

export default function SkillChart({ skillAverages = [], weakSkills = [] }) {
  if (!skillAverages.length) {
    return (
      <div className="rounded-md border-2 border-dashed border-ink p-6 text-center text-sm text-ink/60">
        No skill ratings recorded yet. Feedback appears here after lessons.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {weakSkills.length > 0 && (
        <div className="rounded-md border-[2.5px] border-ink bg-danger/15 p-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase text-danger">Needs Work:</span>
          {weakSkills.map((sk) => (
            <Badge key={sk} color="danger">
              {sk}
            </Badge>
          ))}
        </div>
      )}

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={skillAverages} margin={{ top: 10, right: 16, left: -16, bottom: 20 }}>
            <XAxis
              dataKey="skill"
              tick={{ fontSize: 11, fontWeight: 700, fill: '#000' }}
              interval={0}
              angle={-18}
              textAnchor="end"
              height={55}
            />
            <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#000' }} />
            <Tooltip
              contentStyle={{
                border: '3px solid #000',
                borderRadius: '6px',
                boxShadow: '4px 4px 0 0 #000',
                fontWeight: 700,
              }}
            />
            <Bar dataKey="average" radius={[4, 4, 0, 0]} stroke="#000" strokeWidth={2}>
              {skillAverages.map((entry) => (
                <Cell
                  key={entry.skill}
                  fill={entry.average <= 2.5 ? '#EE4266' : entry.average < 4 ? '#FFD23F' : '#3BCEAC'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
