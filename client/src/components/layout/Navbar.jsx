import { Link, useLocation } from 'react-router-dom';
import { Monitor, Moon, Sun, Shield } from 'lucide-react';
import { PillNav } from '../../animations';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolio } from '../../context/PortfolioContext';

const RouterLink = ({ href, ...props }) => <Link to={href} {...props} />;

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Skills', href: '/skills' },
  { label: 'Projects', href: '/projects' },
  { label: 'Experience', href: '/experience' },
  { label: 'Coding', href: '/coding' },
  { label: 'Resume', href: '/resume' },
  { label: 'Contact', href: '/contact' }
];

export default function Navbar() {
  const location = useLocation();
  const { theme, mode, setMode } = useTheme();
  const { site } = usePortfolio();

  const cycleTheme = () => {
    const order = ['dark', 'light', 'system'];
    const next = order[(order.indexOf(mode) + 1) % order.length];
    setMode(next);
  };

  const activeHref =
    NAV_ITEMS.find(i => i.href !== '/' && location.pathname.startsWith(i.href))?.href ||
    (location.pathname === '/' ? '/' : location.pathname);

  return (
    <header className="sticky top-0 z-50 w-full px-4 pt-3 pb-2 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 pointer-events-auto">
        <div className="flex-1 min-w-0">
          <PillNav
            logo={
              <span className="font-display font-bold text-sm tracking-tight">
                {site?.logoText || 'GM'}
              </span>
            }
            logoAlt={site?.siteName || 'M Govind Mukhiya'}
            logoHref="/"
            items={NAV_ITEMS}
            activeHref={activeHref}
            linkComponent={RouterLink}
            theme={theme}
            layout="split"
            surface="glass"
            itemStyle="pill"
            hoverEffect="fill"
            indicator="dot"
            highlightColor="var(--accent-primary)"
            ariaLabel="Primary navigation"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Theme: ${mode} (click to switch)`}
            title={`Theme: ${mode}`}
            className="h-11 px-3 rounded-full surface-card flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-transform hover:scale-105"
          >
            {mode === 'system' ? (
              <Monitor className="w-4 h-4" />
            ) : theme === 'dark' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
            <span className="hidden sm:inline capitalize">{mode}</span>
          </button>

          <Link
            to="/admin/login"
            aria-label="Admin Panel"
            title="Admin Panel"
            className="h-11 w-11 rounded-full surface-card flex items-center justify-center transition-transform hover:scale-105"
          >
            <Shield className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
