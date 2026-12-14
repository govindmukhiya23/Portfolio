import { createContext, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchJson } from '../services/api';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => fetchJson('/profile'),
    staleTime: 60_000
  });

  const { data: publicSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => fetchJson('/settings/public'),
    staleTime: 60_000
  });

  const animations = publicSettings?.animations?.presets || {};
  const globalAnimationsEnabled = publicSettings?.animations?.globalEnabled !== false;

  const isAnimEnabled = key => globalAnimationsEnabled && animations[key] !== false;

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        settings: publicSettings,
        site: publicSettings?.site,
        themeSettings: publicSettings?.theme,
        stats: publicSettings?.stats,
        isAnimEnabled
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
