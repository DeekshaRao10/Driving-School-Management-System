import spotEmpty from '../../assets/spot-empty.svg';

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'No records match your current view.',
  action,
}) {
  return (
    <div className="nb-card flex flex-col items-center justify-center text-center py-12 px-6">
      <img
        src={spotEmpty}
        alt="No records illustration"
        className="mb-3 h-28 w-32 object-contain fg-float"
      />
      <h3 className="font-display text-lg font-extrabold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink/60">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
