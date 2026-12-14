import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, Github, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { BlurHighlight, CipherReveal, ShatterType } from '../../animations';
import { fetchJson } from '../../services/api';
import { ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { data: project, isLoading, isError, refetch } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => fetchJson(`/projects/${slug}`)
  });

  if (isLoading) return <SkeletonGrid count={3} />;
  if (isError || !project) return <ErrorBanner message="Project case study not found." onRetry={refetch} />;

  return (
    <div className="space-y-12 pb-12 max-w-5xl mx-auto">
      <SeoHead title={project.title} description={project.tagline || project.overview} />

      <Link to="/projects" className="inline-flex items-center gap-2 text-sm hover:underline" style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft className="w-4 h-4" /> Back to Projects
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>{project.category}</span>
          <span className="px-3 py-1 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>{project.status}</span>
        </div>
        <CipherReveal text={project.title} as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <BlurHighlight text={project.overview || project.tagline} className="text-base sm:text-lg" />

        <div className="flex flex-wrap gap-3 pt-2">
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer noopener" className="px-4 py-2 rounded-full text-sm font-medium surface-card inline-flex items-center gap-2">
              <Github className="w-4 h-4" /> View Source
            </a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer noopener" className="px-4 py-2 rounded-full text-sm font-medium text-white inline-flex items-center gap-2" style={{ backgroundColor: 'var(--accent-primary)' }}>
              <ExternalLink className="w-4 h-4" /> Live Demo
            </a>
          )}
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {(project.techStack || []).map(tech => (
          <span key={tech} className="text-xs px-3 py-1 rounded-full surface-card">{tech}</span>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {project.problemStatement && (
          <section className="surface-card rounded-2xl p-6 space-y-2">
            <ShatterType text="Problem Statement" as="h2" className="font-display text-lg font-bold" />
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{project.problemStatement}</p>
          </section>
        )}
        {project.proposedSolution && (
          <section className="surface-card rounded-2xl p-6 space-y-2">
            <ShatterType text="Proposed Solution" as="h2" className="font-display text-lg font-bold" />
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{project.proposedSolution}</p>
          </section>
        )}
      </div>

      {project.myContribution && (
        <section className="surface-card rounded-2xl p-6 space-y-2">
          <ShatterType text="My Contribution" as="h2" className="font-display text-lg font-bold" />
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{project.myContribution}</p>
        </section>
      )}

      {project.keyFeatures?.length > 0 && (
        <section className="surface-card rounded-2xl p-6 space-y-4">
          <ShatterType text="Key Features" as="h2" className="font-display text-lg font-bold" />
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            {project.keyFeatures.map((feat, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.securityFeatures?.length > 0 && (
        <section className="surface-card rounded-2xl p-6 space-y-4">
          <ShatterType text="Security & Testing" as="h2" className="font-display text-lg font-bold" />
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            {project.securityFeatures.map((sec, i) => (
              <li key={i} className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-indigo-400" />
                <span>{sec}</span>
              </li>
            ))}
          </ul>
          {project.testingApproach && (
            <p className="text-xs pt-2" style={{ color: 'var(--text-secondary)' }}>{project.testingApproach}</p>
          )}
        </section>
      )}

      {project.related?.length > 0 && (
        <section className="space-y-4">
          <ShatterType text="Related Projects" as="h2" className="font-display text-xl font-bold" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {project.related.map(rel => (
              <Link key={rel._id} to={`/projects/${rel.slug}`} className="surface-card rounded-xl p-4 hover:opacity-90">
                <h3 className="font-semibold text-sm">{rel.title}</h3>
                <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{rel.tagline}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
