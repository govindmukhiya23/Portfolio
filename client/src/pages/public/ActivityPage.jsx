import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity as ActivityIcon, ExternalLink } from 'lucide-react';
import { CipherReveal } from '../../animations';
import { fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function ActivityPage() {
  const [source, setSource] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['activity', source, page],
    queryFn: () => fetchJson('/activity', { source: source || undefined, page, limit: 12 })
  });

  const items = data?.items || [];

  return (
    <div className="space-y-10 pb-12 max-w-4xl mx-auto">
      <SeoHead title="Latest Activity" description="Unified timeline of GitHub repositories, certifications, coding milestones, and portfolio updates." />

      <div className="space-y-2">
        <CipherReveal text="Latest Activity" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Automatically generated from verified synchronization events and portfolio updates.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['', 'github', 'leetcode', 'manual'].map(src => (
          <button
            key={src || 'all'}
            type="button"
            onClick={() => { setSource(src); setPage(1); }}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer border capitalize"
            style={{
              backgroundColor: source === src ? 'var(--accent-primary)' : 'transparent',
              color: source === src ? '#fff' : 'var(--text-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            {src || 'All Sources'}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {items.map(item => (
            <div key={item._id} className="surface-card rounded-2xl p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/15 mt-0.5">
                  <ActivityIcon className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h2 className="font-semibold text-sm">{item.title}</h2>
                  {item.description && <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{item.description}</p>}
                  <div className="flex items-center gap-3 mt-2 text-[11px] opacity-65">
                    <span className="capitalize">{item.sourceProvider}</span>
                    <span>•</span>
                    <span>{new Date(item.occurredAt || item.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              {item.sourceUrl && (
                <a href={item.sourceUrl} target="_blank" rel="noreferrer noopener" aria-label="View source" className="p-2 rounded-lg hover:bg-white/10 shrink-0">
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          ))}

          {data?.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-4 py-1.5 rounded-full text-xs surface-card disabled:opacity-40 cursor-pointer">
                Previous
              </button>
              <span className="text-xs opacity-70">Page {page} of {data.totalPages}</span>
              <button type="button" disabled={page >= data.totalPages} onClick={() => setPage(p => p + 1)} className="px-4 py-1.5 rounded-full text-xs surface-card disabled:opacity-40 cursor-pointer">
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
