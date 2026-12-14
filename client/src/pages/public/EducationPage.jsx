import { useQuery } from '@tanstack/react-query';
import { GraduationCap, Award, MapPin } from 'lucide-react';
import { CipherReveal, ShatterType, SpeedingText } from '../../animations';
import { fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function EducationPage() {
  const { data: items = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['education'],
    queryFn: () => fetchJson('/education')
  });

  return (
    <div className="space-y-12 pb-12 max-w-4xl mx-auto">
      <SeoHead title="Education" description="Academic background of M Govind Mukhiya: B.Tech CSE (AI & ML), Diploma in Computer Engineering, and SSC." />

      <div className="space-y-2">
        <CipherReveal text="Academic Timeline" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Formal Computer Science & Engineering education from Hyderabad, Telangana.
        </p>
      </div>

      {isLoading ? (
        <SkeletonGrid count={3} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-6">
          {items.map(edu => (
            <article key={edu._id} className="surface-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                {edu.logoUrl && (
                  <img src={edu.logoUrl} alt={edu.institution} className="w-14 h-14 rounded-2xl object-cover shrink-0 border" style={{ borderColor: 'var(--border-subtle)' }} />
                )}
                <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{edu.level}</span>
                  <span>•</span>
                  <span>{edu.duration || edu.endYear}</span>
                </div>
                <ShatterType text={edu.degree} as="h2" className="font-display text-xl font-bold" />
                <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{edu.institution}</p>
                {edu.location && (
                  <p className="text-xs inline-flex items-center gap-1 opacity-75">
                    <MapPin className="w-3.5 h-3.5" /> {edu.location}
                  </p>
                )}
                </div>
              </div>

              {edu.cgpa && (
                <div className="shrink-0 text-left sm:text-right surface-card rounded-xl px-5 py-3">
                  <div className="flex items-center gap-1.5 text-xs opacity-70 sm:justify-end">
                    <Award className="w-3.5 h-3.5" /> CGPA
                  </div>
                  <div className="font-display text-2xl font-bold mt-0.5">
                    <SpeedingText value={edu.cgpa} />
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
