import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { MagicBento } from '../../animations';
import { fetchJson } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { ErrorBanner, SkeletonGrid } from '../../components/common/StateFeedback';

export default function AdminDashboardPage() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => fetchJson('/admin/dashboard')
  });

  if (isLoading) return <SkeletonGrid count={6} />;
  if (isError) return <ErrorBanner onRetry={refetch} />;

  const c = data?.counts || {};
  const bentoItems = [
    {
      title: `Projects: ${c.publishedProjects ?? 0} Published`,
      description: `${c.draftProjects ?? 0} drafts in queue`,
      visual: 'analytics',
      onClick: () => navigate('/admin/projects')
    },
    {
      title: `Certifications: ${c.certifications ?? 0}`,
      description: `${c.achievements ?? 0} achievements published`,
      visual: 'dashboard',
      onClick: () => navigate('/admin/certifications')
    },
    {
      title: 'Sync & Integrations',
      description: `${c.pendingApprovals ?? 0} pending approvals • ${c.failedJobs ?? 0} failed jobs`,
      visual: 'automation',
      colSpan: 2,
      rowSpan: 2,
      onClick: () => navigate('/admin/integrations')
    },
    {
      title: `Messages: ${c.unreadMessages ?? 0} Unread`,
      description: `${c.totalVisits ?? 0} tracked page views`,
      visual: 'integration',
      onClick: () => navigate('/admin/messages')
    },
    {
      title: 'Security & Sessions',
      description: 'JWT rotation, rate limits, and audit trail active',
      visual: 'security',
      onClick: () => navigate('/admin/security')
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Admin Control Center</h1>
        <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
          Manage all portfolio content, integrations, theme tokens, and security from one place.
        </p>
      </div>

      <MagicBento
        items={bentoItems}
        columns={4}
        rowHeight={190}
        gap={14}
        radius={20}
        enableBorderGlow
        enableSpotlight
        clickEffect
        theme={theme}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-base">Integration Health</h2>
          <div className="space-y-2 text-xs">
            {(data?.accounts || []).slice(0, 6).map(acc => (
              <div key={acc._id} className="flex items-center justify-between border-b pb-1.5 last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="font-medium">{acc.displayName}</span>
                <span className="capitalize opacity-75">{acc.healthStatus}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-base">Recent Audit Activity</h2>
          <div className="space-y-2 text-xs">
            {(data?.recentAudit || []).slice(0, 6).map(log => (
              <div key={log._id} className="flex items-center justify-between border-b pb-1.5 last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <span>{log.action} • {log.resource}</span>
                <span className="opacity-65">{new Date(log.createdAt).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
