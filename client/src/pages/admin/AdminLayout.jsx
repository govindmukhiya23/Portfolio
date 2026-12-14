import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, User, FolderKanban, Cpu, Briefcase, GraduationCap, Award,
  Trophy, BookOpen, RefreshCw, Palette, FileText, Mail, Shield, LogOut, Sun, Moon, ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile & Branding', icon: User },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills', icon: Cpu },
  { to: '/admin/experiences', label: 'Experience', icon: Briefcase },
  { to: '/admin/educations', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/achievements', label: 'Achievements', icon: Trophy },
  { to: '/admin/publications', label: 'Research', icon: BookOpen },
  { to: '/admin/activities', label: 'Activity Feed', icon: RefreshCw },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/integrations', label: 'Integrations & Sync', icon: RefreshCw },
  { to: '/admin/media', label: 'Media & Resumes', icon: FileText },
  { to: '/admin/appearance', label: 'Theme & Animations', icon: Palette },
  { to: '/admin/security', label: 'Security & Backup', icon: Shield }
];

export default function AdminLayout() {
  const { admin, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm opacity-70">Verifying session...</div>;
  }
  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r p-4 space-y-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="flex items-center justify-between px-2">
          <div>
            <p className="font-display font-bold text-base">Portfolio Admin</p>
            <p className="text-[11px] truncate opacity-65">{admin.email}</p>
          </div>
          <button type="button" onClick={toggleTheme} className="p-2 rounded-lg surface-card cursor-pointer" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
          {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'text-white' : 'hover:bg-white/5 opacity-80'
                }`
              }
              style={({ isActive }) => (isActive ? { backgroundColor: 'var(--accent-primary)' } : undefined)}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <Link to="/" className="text-xs inline-flex items-center gap-1 opacity-75 hover:opacity-100">
            <ExternalLink className="w-3.5 h-3.5" /> Public Site
          </Link>
          <button type="button" onClick={logout} className="text-xs inline-flex items-center gap-1 text-red-400 hover:underline cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
