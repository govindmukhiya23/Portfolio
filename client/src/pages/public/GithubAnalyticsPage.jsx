import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Star, GitFork, ExternalLink } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { CipherReveal, ShatterType, SpeedingText } from '../../animations';
import { fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function GithubAnalyticsPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['coding-github'],
    queryFn: () => fetchJson('/coding/github')
  });

  const stat = data?.stat;
  const repos = data?.repos || [];
  const langs = stat?.languageDistribution || [];

  return (
    <div className="space-y-12 pb-12">
      <SeoHead title="GitHub Analytics" description="GitHub repositories, language distribution, and activity for govindmukhiya23." />

      <Link to="/coding" className="inline-flex items-center gap-2 text-sm hover:underline" style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft className="w-4 h-4" /> Back to Coding Dashboard
      </Link>

      <div className="space-y-2">
        <CipherReveal text="GitHub Analytics" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Username: {stat?.username || 'govindmukhiya23'} • Last sync:{' '}
          {stat?.lastSyncedAt ? new Date(stat.lastSyncedAt).toLocaleString() : 'Not synced yet'}
        </p>
      </div>

      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : !stat && repos.length === 0 ? (
        <EmptyState title="GitHub not synced yet" description="Trigger a GitHub sync from the Admin Panel Sync Center." />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold"><SpeedingText value={stat?.rawSnapshot?.publicRepos ?? repos.length} /></div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Public Repositories</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold"><SpeedingText value={stat?.rawSnapshot?.totalStars ?? 0} /></div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Total Stars</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold"><SpeedingText value={stat?.rawSnapshot?.followers ?? 0} /></div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Followers</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold">
                {stat?.rawSnapshot?.totalContributions != null ? (
                  <SpeedingText value={stat.rawSnapshot.totalContributions} />
                ) : (
                  <span className="text-base opacity-60">Token req.</span>
                )}
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Yearly Contributions</p>
            </div>
          </div>

          {langs.length > 0 && (
            <section className="surface-card rounded-2xl p-6 space-y-4">
              <ShatterType text="Language Distribution" as="h2" className="font-display text-xl font-bold" />
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={langs}>
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <section className="space-y-4">
            <ShatterType text="Public Repositories" as="h2" className="font-display text-2xl font-bold" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {repos.map(repo => (
                <a key={repo._id} href={repo.htmlUrl} target="_blank" rel="noreferrer noopener" className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-transform">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-semibold text-base truncate">{repo.name}</h3>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </div>
                    <p className="text-xs mt-1.5 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {repo.description || 'No description provided.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-2" style={{ color: 'var(--text-secondary)' }}>
                    <span>{repo.language || 'Misc'}</span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1"><Star className="w-3.5 h-3.5" /> {repo.stars}</span>
                      <span className="inline-flex items-center gap-1"><GitFork className="w-3.5 h-3.5" /> {repo.forks}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
