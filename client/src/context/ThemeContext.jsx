import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'portfolio-theme';

function resolveTheme(mode) {
  if (mode === 'light' || mode === 'dark') return mode;
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function ThemeProvider({ children, defaultMode = 'dark', primaryAccent, secondaryAccent }) {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || defaultMode;
    } catch {
      return defaultMode;
    }
  });

  const [resolved, setResolved] = useState(() => resolveTheme(mode));

  useEffect(() => {
    const apply = () => {
      const next = resolveTheme(mode);
      setResolved(next);
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(next);
      document.documentElement.dataset.theme = next;
    };
    apply();
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {}

    if (mode !== 'system') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [mode]);

  useEffect(() => {
    if (primaryAccent) document.documentElement.style.setProperty('--accent-primary', primaryAccent);
    if (secondaryAccent) document.documentElement.style.setProperty('--accent-secondary', secondaryAccent);
  }, [primaryAccent, secondaryAccent]);

  const value = useMemo(
    () => ({
      mode,
      theme: resolved,
      isDark: resolved === 'dark',
      setMode,
      toggleTheme: () => setMode(prev => (resolveTheme(prev) === 'dark' ? 'light' : 'dark'))
    }),
    [mode, resolved]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
