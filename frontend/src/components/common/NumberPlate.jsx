export default function NumberPlate({ number = '', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-paper px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-ink shadow-xs ${className}`}
    >
      <span className="h-2 w-1.5 rounded-xs bg-info" aria-hidden="true" />
      {number}
    </span>
  );
}
