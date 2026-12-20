import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  PhoneCall,
  Users,
  IdCard,
  CalendarClock,
  CalendarPlus,
  UserCheck,
  Car,
  IndianRupee,
  Wallet,
  BookOpen,
  Settings,
  TrendingUp,
  ClipboardCheck,
  Bell,
  LogOut,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getNavItems } from '../../services/roles';
import logoSvg from '../../assets/logo.svg';
import Avatar from '../common/Avatar';

const ICONS = {
  LayoutDashboard,
  BarChart3,
  PhoneCall,
  Users,
  IdCard,
  CalendarClock,
  CalendarPlus,
  UserCheck,
  Car,
  IndianRupee,
  Wallet,
  BookOpen,
  Settings,
  TrendingUp,
  ClipboardCheck,
  Bell,
};

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const items = getNavItems(user?.role);
  const userName = user?.full_name || user?.name;
  const currentTab = new URLSearchParams(location.search).get('tab');

  const isNavActive = (item) => {
    if (location.pathname !== item.match) {
      if (item.match === '/learners' && location.pathname.startsWith('/learners/') && !item.exactTab) {
        return true;
      }
      return false;
    }
    return (currentTab || null) === (item.exactTab || null);
  };

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Editorial Brand Header */}
      <div className="border-b border-ink/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <img src={logoSvg} alt="FirstGear logo" className="h-10 w-10 shrink-0" />
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-ink">
              FirstGear
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-primary mt-1">
              Pune · Driving School
            </p>
          </div>
        </div>
      </div>

      {/* Editorial Navigation Rail */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((item) => {
          const Icon = ICONS[item.icon] || LayoutDashboard;
          const active = isNavActive(item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all min-h-[42px] ${
                active
                  ? 'bg-blush text-primary font-bold'
                  : 'text-ink/70 font-medium hover:text-ink hover:bg-muted/60'
              }`}
            >
              {active && (
                <span
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary"
                  aria-hidden="true"
                />
              )}
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-primary' : 'text-ink/50 group-hover:text-ink'}`} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Clean User Footer */}
      <div className="border-t border-ink/10 p-4 bg-paper/50">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar name={userName} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-bold truncate text-ink">{userName}</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/50">
                {user?.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-white text-ink/70 hover:text-primary hover:border-primary/40 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
