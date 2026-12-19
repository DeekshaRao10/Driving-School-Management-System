import { useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ROLES } from '../../services/constants';
import Avatar from '../common/Avatar';
import NotificationBell from './NotificationBell';

export default function Topbar({
  pageTitle,
  onMenuClick,
  onAvatarClick,
}) {
  const { user } = useAuth();
  const userName = user?.full_name || user?.name;
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/learners?search=${encodeURIComponent(query.trim())}`);
    setQuery('');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-ink/10 bg-paper/85 backdrop-blur-md px-4 sm:px-8 py-3.5 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-card shadow-xs cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="hidden sm:inline-block h-2 w-2 rounded-full bg-primary shrink-0" />
          <h2 className="font-display text-base sm:text-lg font-extrabold truncate text-ink">
            {pageTitle}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {user?.role === ROLES.ADMIN && (
          <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center w-64 relative">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Quick search learners..."
              aria-label="Global learner search"
              className="w-full rounded-full border border-ink/15 bg-card pl-10 pr-4 py-1.5 text-sm font-medium focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
            />
          </form>
        )}

        <NotificationBell />

        <button
          type="button"
          onClick={onAvatarClick}
          aria-label="Open profile modal"
          className="inline-flex items-center gap-2.5 rounded-full border border-ink/12 bg-card pl-1.5 pr-3 py-1 hover:border-primary/40 transition-colors cursor-pointer"
        >
          <Avatar name={userName} size="sm" />
          <span className="hidden sm:inline text-xs font-bold text-ink">
            {userName?.split(' ')[0]}
          </span>
        </button>
      </div>
    </header>
  );
}
