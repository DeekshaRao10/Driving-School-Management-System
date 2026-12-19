export default function NumberPlate({ number = '', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border-2 border-ink bg-primary px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-ink shadow-[2px_2px_0_0_#000] ${className}`}
    >
      <span className="h-2 w-1.5 rounded-xs bg-info border border-ink" aria-hidden="true" />
      {number}
    </span>
  );
}
