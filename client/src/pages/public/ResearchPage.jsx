import { useQuery } from '@tanstack/react-query';
import { BookOpen, ExternalLink, MapPin } from 'lucide-react';
import { CipherReveal, ShatterType } from '../../animations';
import { fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function ResearchPage() {
  const { data: items = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['publications'],
    queryFn: () => fetchJson('/publications')
  });

  return (
    <div className="space-y-12 pb-12 max-w-4xl mx-auto">
      <SeoHead title="Research & Publications" description="IEEE ICCCNT 2025 research paper presentation at IIT Indore by M Govind Mukhiya." />

      <div className="space-y-2">
        <CipherReveal text="Research & Publications" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Academic conference presentations and peer-reviewed publications.
        </p>
      </div>

      {isLoading ? (
        <SkeletonGrid count={1} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-6">
          {items.map(pub => (
            <article key={pub._id} className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                  <BookOpen className="w-3.5 h-3.5" /> {pub.conference}
                </span>
                <span className="px-3 py-1 rounded-full bg-indigo-500/15 font-medium" style={{ color: 'var(--accent-primary)' }}>
                  {pub.status}
                </span>
              </div>

              <ShatterType text={pub.title} as="h2" className="font-display text-2xl font-bold" />

              <div className="flex flex-wrap gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                {pub.authors?.length > 0 && <span>Authors: {pub.authors.join(', ')}</span>}
                {pub.venue && <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {pub.venue}</span>}
                {pub.publicationDate && <span>Date: {pub.publicationDate}</span>}
              </div>

              {pub.abstract && (
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {pub.abstract}
                </p>
              )}

              {pub.presentationDetails && (
                <p className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>{pub.presentationDetails}</p>
              )}

              <div className="flex flex-wrap gap-2">
                {(pub.technologies || []).map(t => (
                  <span key={t} className="text-xs px-2.5 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                    {t}
                  </span>
                ))}
              </div>

              {pub.publisherUrl && (
                <a href={pub.publisherUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-xs font-medium hover:underline" style={{ color: 'var(--accent-primary)' }}>
                  Publisher Link <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
