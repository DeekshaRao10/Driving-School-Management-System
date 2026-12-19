const COLORS = ['bg-primary', 'bg-accent', 'bg-lilac', 'bg-info', 'bg-warn'];

export default function Avatar({ name = '?', size = 'md', colorClass, className = '' }) {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?';

  const hash = String(name)
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const bg = colorClass || COLORS[hash % COLORS.length];

  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-md border-[2.5px] border-ink font-display font-extrabold text-ink shadow-[2px_2px_0_0_#000] ${bg} ${
        sizes[size] || sizes.md
      } ${className}`}
      aria-label={name}
    >
      {initials}
    </span>
  );
}
