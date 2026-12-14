import { useQuery } from '@tanstack/react-query';
import { Trophy, ExternalLink } from 'lucide-react';
import { CipherReveal, ImageTrail, ShatterType } from '../../animations';
import { fetchJson } from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

const TRAIL_IMAGES = [
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=400&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&q=80&auto=format&fit=crop'
];

export default function AchievementsPage() {
  const { isAnimEnabled } = usePortfolio();
  const { data: items = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => fetchJson('/achievements')
  });

  const trailUrls = items.map((a, idx) => a.imageUrl || TRAIL_IMAGES[idx % TRAIL_IMAGES.length]);

  return (
    <div className="space-y-12 pb-12">
      <SeoHead title="Achievements" description="Verified achievements, research presentations, and platform badges of M Govind Mukhiya." />

      <div className="space-y-2">
        <CipherReveal text="Achievements & Recognition" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Verified recognitions, research presentations, and developer badges.
        </p>
      </div>

      {isAnimEnabled('imageTrail') && (
        <section className="surface-card rounded-3xl h-72 relative overflow-hidden flex items-center justify-center">
          <ImageTrail
            items={trailUrls.length ? trailUrls : TRAIL_IMAGES}
            size={150}
            threshold={70}
            appearScale={0}
            zoom={1.8}
            flash={0.4}
          />
          <div className="pointer-events-none text-center px-4 z-10">
            <ShatterType text="Move cursor to explore milestone highlights" as="p" className="font-display text-lg font-semibold opacity-80" />
          </div>
        </section>
      )}

      {isLoading ? (
        <SkeletonGrid count={3} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(ach => (
            <article key={ach._id} className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                {ach.imageUrl && (
                  <img src={ach.imageUrl} alt={ach.title} className="w-full h-36 object-cover rounded-xl" />
                )}
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                    <Trophy className="w-3 h-3 text-amber-400" /> {ach.recordType}
                  </span>
                  <span className="opacity-70">{ach.date}</span>
                </div>
                <h2 className="font-display text-lg font-bold">{ach.title}</h2>
                <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>{ach.issuer}</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{ach.description}</p>
              </div>
              {ach.verificationUrl && (
                <a href={ach.verificationUrl} target="_blank" rel="noreferrer noopener" className="text-xs inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
                  Verify credential <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
