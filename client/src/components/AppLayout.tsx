import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Settings2,
  Menu,
  X,
  GraduationCap,
  Inbox,
  Send,
  LineChart,
  Video,
  LogOut,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FacultyClassAlert } from './FacultyClassAlert';

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard };

export function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const nav = useMemo<NavItem[]>(() => {
    if (!user) return [];
    if (user.role === 'management') {
      return [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/management', label: 'Directory', icon: Settings2 },
        { to: '/schedule', label: 'Timetable', icon: CalendarDays },
        { to: '/timetable-requests', label: 'Requests', icon: Inbox },
      ];
    }
    if (user.role === 'faculty') {
      return [
        { to: '/faculty', label: 'Home', icon: LayoutDashboard },
        { to: '/faculty/timetable', label: 'Timetable', icon: CalendarDays },
        { to: '/faculty/requests', label: 'Requests', icon: Send },
        { to: '/faculty/progress', label: 'Progress', icon: LineChart },
        { to: '/faculty/exam-results', label: 'Exam Results', icon: LineChart },
      ];
    }
    return [
      { to: '/student', label: 'Recordings', icon: Video },
      { to: '/student/timetable', label: 'Timetable', icon: CalendarDays },
      { to: '/student/progress', label: 'My progress', icon: LineChart },
      { to: '/student/exam-progress', label: 'Exam Progress', icon: LineChart },
    ];
  }, [user]);

  const subtitle =
    user?.role === 'management'
      ? 'Management'
      : user?.role === 'faculty'
        ? 'Faculty'
        : 'Student';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex bg-slate-50">
      {user?.role === 'faculty' && <FacultyClassAlert />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 min-h-screen flex-col transform border-r border-slate-200 bg-white shadow-lg transition-transform lg:static lg:translate-x-0 lg:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-slate-100 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
              Smart Campus
            </p>
            <p className="truncate text-sm font-semibold text-slate-800">{subtitle}</p>
          </div>
          <button
            type="button"
            className="ml-auto rounded-lg p-2 text-slate-500 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={linkClass}
              onClick={() => setOpen(false)}
              end={to === '/faculty' || to === '/student' || to === '/dashboard'}
            >
              <Icon className="h-5 w-5 shrink-0 opacity-90" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="shrink-0 border-t border-slate-100 p-3">
          <div className="mb-2 truncate px-1 text-xs text-slate-500">{user?.email}</div>
          <button
            type="button"
            onClick={() => {
              logout();
              window.location.href = '/login';
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          aria-label="Close overlay"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-slate-800">Smart Classroom</span>
        </header>
        <main className="flex-1 p-4 pb-24 sm:p-6 lg:p-8">
          <Outlet key={location.pathname} />
        </main>
      </div>
    </div>
  );
}
