import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No records match your current view.',
  action,
}) {
  return (
    <div className="nb-card flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-md border-[3px] border-ink bg-primary shadow-[3px_3px_0_0_#000]">
        <Icon className="h-7 w-7 text-ink" />
      </div>
      <h3 className="font-display text-lg font-extrabold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink/70">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
