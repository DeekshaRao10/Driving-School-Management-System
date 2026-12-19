import { useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ROLES } from '../../services/constants';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import NotificationBell from './NotificationBell';

export default function Topbar({ pageTitle, onMenuClick, onAvatarClick }) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/learners?search=${encodeURIComponent(query.trim())}`);
    setQuery('');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-[3px] border-ink bg-card px-4 sm:px-6 py-3 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border-[2.5px] border-ink bg-primary shadow-[3px_3px_0_0_#000] cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h2 className="font-display text-lg sm:text-xl font-extrabold truncate">{pageTitle}</h2>
      </div>

      {user?.role === ROLES.ADMIN && (
        <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center max-w-xs w-full relative">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink/60" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search learners, phone, LL..."
            aria-label="Global learner search"
            className="w-full rounded-md border-[2.5px] border-ink bg-paper pl-9 pr-3 py-1.5 text-sm font-medium focus:outline-none focus:shadow-[3px_3px_0_0_#000]"
          />
        </form>
      )}

      <div className="flex items-center gap-3 shrink-0">
        <NotificationBell />
        <Badge
          color={user?.role === 'admin' ? 'primary' : user?.role === 'instructor' ? 'lilac' : 'accent'}
          className="hidden sm:inline-block"
        >
          {user?.role}
        </Badge>
        <button
          type="button"
          onClick={onAvatarClick}
          aria-label="Open profile modal"
          className="cursor-pointer rounded-md focus:outline-none"
        >
          <Avatar name={user?.full_name} size="md" />
        </button>
      </div>
    </header>
  );
}
