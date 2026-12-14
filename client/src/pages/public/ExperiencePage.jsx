import { useQuery } from '@tanstack/react-query';
import { Briefcase, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import { CipherReveal, ShatterType } from '../../animations';
import { fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function ExperiencePage() {
  const { data: items = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['experience'],
    queryFn: () => fetchJson('/experience')
  });

  return (
    <div className="space-y-12 pb-12 max-w-4xl mx-auto">
      <SeoHead title="Experience" description="External Android beta testing with OPPO & OnePlus and Salesforce Developer Virtual Internship." />

      <div className="space-y-2">
        <CipherReveal text="Experience Timeline" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          External testing assignments and virtual internships — clearly distinguished from full-time employment.
        </p>
      </div>

      {isLoading ? (
        <SkeletonGrid count={2} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-white/15">
          {items.map(exp => (
            <article key={exp._id} className="relative pl-12">
              <span
                className="absolute left-2 top-6 w-4 h-4 rounded-full border-2"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--accent-primary)' }}
              />
              <div className="surface-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1" style={{ borderColor: 'var(--border-subtle)' }}>
                      <Briefcase className="w-3 h-3" /> {exp.employmentType}
                    </span>
                    <ShatterType text={exp.role} as="h2" className="font-display text-xl font-bold mt-2" />
                    <p className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>{exp.organization}</p>
                  </div>
                  <div className="text-xs space-y-1 text-right" style={{ color: 'var(--text-secondary)' }}>
                    <div className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {exp.startDate} – {exp.endDate}</div>
                    {exp.location && <div className="flex items-center justify-end gap-1"><MapPin className="w-3.5 h-3.5" /> {exp.location} ({exp.workMode})</div>}
                  </div>
                </div>

                {exp.description && <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{exp.description}</p>}

                {exp.responsibilities?.length > 0 && (
                  <ul className="space-y-1.5 text-sm">
                    {exp.responsibilities.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.highlights?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {exp.highlights.map((h, i) => (
                      <span key={i} className="text-xs px-3 py-1 rounded-full bg-indigo-500/15" style={{ color: 'var(--accent-primary)' }}>
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
