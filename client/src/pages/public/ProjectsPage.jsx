import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Github, ArrowRight } from 'lucide-react';
import { CipherReveal, CircularGallery, CurvedInput, ShatterType } from '../../animations';
import { fetchJson } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';
import { resolveAssetUrl } from '../../components/common/ImageUploadField';
import { PROJECT_FALLBACK_COVERS as FALLBACK_COVERS } from '../../utils/showcaseData';

export default function ProjectsPage() {
  const { theme, isDark } = useTheme();
  const { isAnimEnabled } = usePortfolio();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const { data: projects = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchJson('/projects')
  });

  const categories = useMemo(() => ['All', ...new Set(projects.map(p => p.category))], [projects]);

  const filtered = useMemo(() => {
    return projects.filter(p => {
      const matchCat = category === 'All' || p.category === category;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.tagline || '').toLowerCase().includes(q) ||
        (p.techStack || []).some(t => t.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [projects, category, search]);

  const galleryItems = useMemo(
    () =>
      projects.map((p, idx) => ({
        image: resolveAssetUrl(p.coverImage) || FALLBACK_COVERS[idx % FALLBACK_COVERS.length],
        text: p.title,
        description: p.tagline || p.overview,
        slug: p.slug
      })),
    [projects]
  );

  return (
    <div className="space-y-12 pb-12">
      <SeoHead title="Projects" description="Full-stack, AI/ML, and mobile engineering projects built by M Govind Mukhiya." />

      <div className="space-y-2">
        <CipherReveal text="Engineering Projects" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Interactive 3D showcase and detailed case studies across Full-Stack, Agentic AI, Computer Vision, and Mobile.
        </p>
      </div>

      {isAnimEnabled('circularGallery') && galleryItems.length > 0 && (
        <section className="surface-card rounded-3xl overflow-hidden h-[440px] relative">
          <CircularGallery
            items={galleryItems}
            bend={2.5}
            textColor={isDark ? '#f4f4f6' : '#14141b'}
            borderRadius={0.05}
            scrollEase={0.05}
            openOnClick={false}
            onItemClick={item => {
              if (item?.slug) navigate(`/projects/${item.slug}`);
            }}
          />
        </section>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-md w-full">
          <CurvedInput
            value={search}
            onChange={setSearch}
            placeholder="Search projects or tech stack..."
            type="search"
            theme={theme}
            bend={10}
            height={52}
            width="100%"
            showButton={false}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer border"
              style={{
                backgroundColor: category === cat ? 'var(--accent-primary)' : 'transparent',
                color: category === cat ? '#fff' : 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonGrid count={6} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No projects match your filter" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(project => (
            <article key={project._id} className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                {resolveAssetUrl(project.coverImage) && (
                  <img src={resolveAssetUrl(project.coverImage)} alt={project.title} className="w-full h-40 object-cover rounded-xl" />
                )}
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                    {project.category}
                  </span>
                  <span className="opacity-70">{project.status}</span>
                </div>
                <ShatterType text={project.title} as="h2" className="font-display text-xl font-bold" />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {project.tagline || project.overview}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(project.techStack || []).slice(0, 6).map(t => (
                    <span key={t} className="text-[11px] px-2 py-0.5 rounded bg-white/5 border" style={{ borderColor: 'var(--border-subtle)' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <Link to={`/projects/${project.slug}`} className="text-xs font-semibold inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
                  Case Study <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <div className="flex items-center gap-2">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer noopener" aria-label="GitHub repository" className="p-1.5 rounded-lg hover:bg-white/10">
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer noopener" aria-label="Live demo" className="p-1.5 rounded-lg hover:bg-white/10">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
