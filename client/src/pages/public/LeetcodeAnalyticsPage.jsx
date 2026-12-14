import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CipherReveal, ShatterType, SpeedingText } from '../../animations';
import { fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

const COLORS = ['#22c55e', '#f59e0b', '#ef4444'];

export default function LeetcodeAnalyticsPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['coding-leetcode'],
    queryFn: () => fetchJson('/coding/leetcode')
  });

  const stat = data?.stat;
  const diffData = stat
    ? [
        { name: 'Easy', value: stat.easySolved || 0 },
        { name: 'Medium', value: stat.mediumSolved || 0 },
        { name: 'Hard', value: stat.hardSolved || 0 }
      ]
    : [];

  return (
    <div className="space-y-12 pb-12">
      <SeoHead title="LeetCode Analytics" description="LeetCode problem solving statistics and recent submissions for govind2304." />

      <Link to="/coding" className="inline-flex items-center gap-2 text-sm hover:underline" style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft className="w-4 h-4" /> Back to Coding Dashboard
      </Link>

      <div className="space-y-2">
        <CipherReveal text="LeetCode Analytics" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Username: {stat?.username || 'govind2304'} • Last sync:{' '}
          {stat?.lastSyncedAt ? new Date(stat.lastSyncedAt).toLocaleString() : 'Not synced yet'}
        </p>
        <div className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/20">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{stat?.disclaimer || 'Unofficial public LeetCode GraphQL endpoint; manual import fallback is available in Admin.'}</span>
        </div>
      </div>

      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : !stat ? (
        <EmptyState title="LeetCode stats not synced yet" description="Trigger a LeetCode sync or manual import from the Admin Panel." />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold"><SpeedingText value={stat.totalSolved ?? 0} /></div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Total Solved</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold text-emerald-400"><SpeedingText value={stat.easySolved ?? 0} /></div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Easy</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold text-amber-400"><SpeedingText value={stat.mediumSolved ?? 0} /></div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Medium</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <div className="font-display text-3xl font-bold text-rose-400"><SpeedingText value={stat.hardSolved ?? 0} /></div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>Hard</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <ShatterType text="Difficulty Breakdown" as="h2" className="font-display text-xl font-bold" />
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={diffData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4}>
                      {diffData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="surface-card rounded-2xl p-6 space-y-4">
              <ShatterType text="Recent Accepted Submissions" as="h2" className="font-display text-xl font-bold" />
              {stat.recentActivity?.length > 0 ? (
                <ul className="space-y-2.5 text-sm">
                  {stat.recentActivity.map((sub, i) => (
                    <li key={sub.id || i} className="flex items-center justify-between gap-3 border-b pb-2 last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="truncate font-medium">{sub.title}</span>
                      <span className="text-xs font-mono opacity-70">{sub.lang}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>No recent public submissions recorded.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
