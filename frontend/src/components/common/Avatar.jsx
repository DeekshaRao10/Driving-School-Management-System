const COLORS = [
  'bg-primary text-white',
  'bg-peach text-ink',
  'bg-accent text-white',
  'bg-lilac text-white',
  'bg-info text-white',
];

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
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-ink/10 font-display font-bold shadow-xs ${bg} ${
        sizes[size] || sizes.md
      } ${className}`}
      aria-label={name}
    >
      {initials}
    </span>
  );
}
