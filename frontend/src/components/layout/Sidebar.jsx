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
import Badge from '../common/Badge';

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
      {/* Brand header */}
      <div className="border-b border-ink/10 p-5">
        <div className="flex items-center gap-3">
          <img src={logoSvg} alt="FirstGear logo" className="h-10 w-10 shrink-0" />
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-ink">
              FirstGear
            </p>
            <p className="text-[11px] font-semibold text-ink/55 mt-1">
              Driving School · Pune
            </p>
          </div>
        </div>
      </div>

      {/* Pill nav links */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto p-3.5 space-y-1">
        {items.map((item) => {
          const Icon = ICONS[item.icon] || LayoutDashboard;
          const active = isNavActive(item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-all min-h-[44px] ${
                active
                  ? 'bg-primary text-white shadow-[0_6px_14px_-4px_rgba(15,118,110,0.28)]'
                  : 'text-ink/75 hover:text-ink hover:bg-muted/70'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User card + logout */}
      <div className="border-t border-ink/10 p-4 bg-paper/70">
        <div className="flex items-center gap-2.5 mb-3">
          <Avatar name={user?.full_name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold truncate">{user?.full_name}</p>
            <Badge
              color={user?.role === 'admin' ? 'primary' : user?.role === 'instructor' ? 'lilac' : 'accent'}
              className="mt-0.5"
            >
              {user?.role}
            </Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="nb-btn bg-white text-ink w-full py-2 text-xs"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
