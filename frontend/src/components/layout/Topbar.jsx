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
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink/10 bg-white/90 backdrop-blur-md px-4 sm:px-6 py-3 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white shadow-sm cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h2 className="font-display text-lg sm:text-xl font-extrabold truncate">{pageTitle}</h2>
      </div>

      {user?.role === ROLES.ADMIN && (
        <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center max-w-xs w-full relative">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search learners, phone, LL..."
            aria-label="Global learner search"
            className="w-full rounded-full border border-ink/15 bg-paper pl-10 pr-4 py-2 text-sm font-medium focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </form>
      )}

      <div className="flex items-center gap-3 shrink-0">
        <NotificationBell />
        <Badge
          color={user?.role === 'admin' ? 'primary' : user?.role === 'instructor' ? 'lilac' : 'accent'}
          className="hidden sm:inline-flex"
        >
          {user?.role}
        </Badge>
        <button
          type="button"
          onClick={onAvatarClick}
          aria-label="Open profile modal"
          className="cursor-pointer rounded-full focus:outline-none"
        >
          <Avatar name={user?.full_name} size="md" />
        </button>
      </div>
    </header>
  );
}
