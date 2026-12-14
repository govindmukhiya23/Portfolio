import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Clock, AlertTriangle, ExternalLink } from 'lucide-react';
import { CipherReveal, ShatterType, SpeedingText } from '../../animations';
import { fetchJson } from '../../services/api';
import { ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function CodingDashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['coding-stats'],
    queryFn: () => fetchJson('/coding/stats')
  });

  const stats = data?.stats || [];
  const accounts = data?.accounts || [];
  const byProvider = Object.fromEntries(stats.map(s => [s.provider, s]));

  return (
    <div className="space-y-12 pb-12">
      <SeoHead title="Coding Dashboard" description="Real-time coding analytics across GitHub, LeetCode, and connected developer platforms." />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <CipherReveal text="Coding Profile Dashboard" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Platform-specific metrics with explicit source attribution and sync timestamps. Totals are never merged across platforms.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/coding/github" className="px-4 py-2 rounded-full text-xs font-medium surface-card inline-flex items-center gap-1.5">
            GitHub Analytics <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/coding/leetcode" className="px-4 py-2 rounded-full text-xs font-medium surface-card inline-flex items-center gap-1.5">
            LeetCode Analytics <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map(acc => {
            const st = byProvider[acc.provider];
            return (
              <div key={acc._id} className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <ShatterType text={acc.displayName} as="h2" className="font-display text-xl font-bold" />
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                      {acc.connectionMode.replace('_', ' ')}
                    </span>
                  </div>

                  {acc.username && (
                    <p className="text-xs font-mono" style={{ color: 'var(--accent-primary)' }}>@{acc.username}</p>
                  )}

                  {st ? (
                    <div className="pt-2 space-y-2">
                      <div className="font-display text-3xl font-bold">
                        {st.totalSolved !== null && st.totalSolved !== undefined ? (
                          <SpeedingText value={st.totalSolved} />
                        ) : (
                          <span className="text-base opacity-60">No count</span>
                        )}
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {acc.provider === 'github' ? 'Public repositories' : 'Problems / Rating'}
                      </p>
                      {st.stale && (
                        <div className="flex items-center gap-1.5 text-xs text-amber-400">
                          <AlertTriangle className="w-3.5 h-3.5" /> Cached (last sync failed)
                        </div>
                      )}
                      {st.disclaimer && (
                        <p className="text-[11px] opacity-70">{st.disclaimer}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs pt-2" style={{ color: 'var(--text-secondary)' }}>
                      {acc.connectionMode === 'link_only'
                        ? 'Profile link configured (automated stats not available).'
                        : 'Awaiting initial synchronization from Admin Sync Center.'}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {st?.lastSyncedAt ? new Date(st.lastSyncedAt).toLocaleDateString() : 'Not synced'}
                  </span>
                  {acc.profileUrl && (
                    <a href={acc.profileUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
                      Profile <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
