import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Leaf,
  Home,
  LogOut,
  MapPinned,
  Menu,
  Plus,
  ShieldCheck,
  Sprout,
  Users,
  Wheat,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { apiGet } from '../../lib/api';
import { queryKeys } from '../../lib/queries';
import type { DashboardSummary } from '../../lib/types';
import { cn, formatDate, initials, todayISO } from '../../lib/utils';

interface NavItemDef {
  to: string;
  label: string;
  icon: typeof Sprout;
  end?: boolean;
  count?: 'plantings' | 'tasks' | 'farms';
}

const NAV_ITEMS: NavItemDef[] = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/plantings', label: 'Plantings', icon: Sprout, count: 'plantings' },
  { to: '/tasks', label: 'Tasks', icon: ClipboardList, count: 'tasks' },
  { to: '/harvests', label: 'Harvests', icon: Wheat },
];

const LIBRARY_ITEMS: NavItemDef[] = [
  { to: '/crops', label: 'Crop library', icon: Leaf },
  { to: '/farms', label: 'Farms', icon: MapPinned, count: 'farms' },
];

const SYSTEM_ITEMS: NavItemDef[] = [
  { to: '/users', label: 'Accounts', icon: Users },
];

const TITLES: Array<{ match: (path: string) => boolean; title: string }> = [
  { match: (path) => path.startsWith('/dashboard'), title: 'Overview' },
  { match: (path) => path.startsWith('/calendar'), title: 'Calendar' },
  { match: (path) => path.startsWith('/plantings'), title: 'Plantings' },
  { match: (path) => path.startsWith('/tasks'), title: 'Tasks' },
  { match: (path) => path.startsWith('/harvests'), title: 'Harvests' },
  { match: (path) => path.startsWith('/crops'), title: 'Crop library' },
  { match: (path) => path.startsWith('/farms'), title: 'Farms' },
  { match: (path) => path.startsWith('/users'), title: 'Accounts' },
];

export const AppShell = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const summary = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => apiGet<DashboardSummary>('/dashboard/summary'),
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isAdmin = user?.role === 'admin';
  const counts: Record<string, number> = {
    plantings: summary.data?.stats.activePlantings ?? 0,
    tasks: summary.data?.stats.pendingTasks ?? 0,
    farms: summary.data?.stats.farms ?? 0,
  };

  const title = TITLES.find((item) => item.match(location.pathname))?.title ?? 'Mavuno';

  const navItem = (item: NavItemDef) => {
    const Icon = item.icon;
    const count = item.count ? counts[item.count] : undefined;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end ?? false}
        className={({ isActive }) => cn('nav-item', isActive && 'active')}
      >
        <Icon size={18} strokeWidth={2} />
        <span>{item.label}</span>
        {count !== undefined && count > 0 && <span className="nav-count">{count}</span>}
      </NavLink>
    );
  };

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={cn('sidebar', mobileOpen && 'open')}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Sprout size={23} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-name">Mavuno</div>
            <div className="brand-sub">Plant · Tend · Harvest</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <p className="nav-label">Workspace</p>
          {NAV_ITEMS.map(navItem)}
          <p className="nav-label nav-label-spaced">Library</p>
          {LIBRARY_ITEMS.map(navItem)}
          {isAdmin && (
            <>
              <p className="nav-label nav-label-spaced">System</p>
              {SYSTEM_ITEMS.map(navItem)}
            </>
          )}
        </nav>

        <div className="sidebar-foot">
          <Link to="/" className="back-home">
            <ArrowLeft size={15} />
            <span>Back to homepage</span>
          </Link>
          <div className="season-card">
            <p>{isAdmin ? 'System overview' : 'Current season'}</p>
            <strong>{isAdmin ? 'Whole farm network' : 'Plan the next harvest'}</strong>
            <span>
              {isAdmin
                ? `${summary.data?.system?.users ?? '—'} accounts on Mavuno.`
                : 'Every great harvest starts with a date.'}
            </span>
          </div>
          <button type="button" className="user-chip" onClick={logout} title="Sign out">
            <span className="avatar">{initials(user?.name ?? 'Farmer')}</span>
            <span className="user-meta">
              <strong>{user?.name}</strong>
              <span>{isAdmin ? 'Administrator' : 'Farmer account'}</span>
            </span>
            <LogOut size={17} className="text-muted" />
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <button
              type="button"
              className="menu-button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <h2>{title}</h2>
              <span className="topbar-date">
                {formatDate(todayISO(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="icon-button home-button"
              aria-label="Back to homepage"
              title="Back to homepage"
              onClick={() => navigate('/')}
            >
              <Home size={19} />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Open calendar"
              onClick={() => navigate('/calendar')}
            >
              <CalendarDays size={19} />
            </button>
            <Button size="sm" icon={<Plus size={16} />} onClick={() => navigate('/plantings?new=1')}>
              Plan a crop
            </Button>
            {isAdmin && (
              <button
                type="button"
                className="icon-button"
                aria-label="Account settings"
                title="Accounts"
                onClick={() => navigate('/users')}
              >
                <ShieldCheck size={19} />
              </button>
            )}
            <button
              type="button"
              className="icon-button mobile-only-logout"
              aria-label="Sign out"
              onClick={logout}
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="icon-button mobile-nav-close"
          onClick={() => setMobileOpen(false)}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
};
