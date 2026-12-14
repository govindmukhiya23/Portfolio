import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CipherReveal, CurvedInput, OrbitImages, ShatterType } from '../../animations';
import { fetchJson } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';
import { ORBIT_BADGES } from '../../utils/showcaseData';

export default function SkillsPage() {
  const { theme } = useTheme();
  const { isAnimEnabled } = usePortfolio();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const { data: skills = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['skills'],
    queryFn: () => fetchJson('/skills')
  });

  const categories = useMemo(() => ['All', ...new Set(skills.map(s => s.category))], [skills]);

  const filtered = useMemo(() => {
    return skills.filter(s => {
      const matchCat = category === 'All' || s.category === category;
      const matchSearch = !search.trim() || s.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [skills, category, search]);

  return (
    <div className="space-y-12 pb-12">
      <SeoHead title="Technical Skills" description="Evidence-based technical and soft skills of M Govind Mukhiya across Full-Stack, AI/ML, Mobile, and Software Testing." />

      <div className="space-y-2">
        <CipherReveal text="Technical & Soft Skills" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Evidence-based skill inventory mapped to real projects and testing experience — no arbitrary percentages.
        </p>
      </div>

      {isAnimEnabled('orbitImages') && (
        <section className="surface-card rounded-3xl p-6 overflow-hidden">
          <OrbitImages
            images={ORBIT_BADGES}
            shape="ellipse"
            radiusX={340}
            radiusY={90}
            rotation={-6}
            duration={28}
            itemSize={68}
            depth={0.6}
            showPath
            centerContent={
              <div className="text-center px-4">
                <ShatterType text="Skill Orbit" as="h2" className="font-display text-xl font-bold" />
                <p className="text-xs opacity-70">Drag or click to focus</p>
              </div>
            }
          />
        </section>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-md w-full">
          <CurvedInput
            value={search}
            onChange={setSearch}
            placeholder="Filter skills (e.g. React, LangChain, QA)..."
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
              className="px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border"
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
        <EmptyState title="No matching skills" description="Try clearing your search or selecting another category." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(skill => (
            <div key={skill._id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-base">{skill.name}</h3>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full border shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
                    {skill.evidenceLevel}
                  </span>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{skill.category}</p>
              </div>
              {skill.relatedProjects?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skill.relatedProjects.map(slug => (
                    <Link
                      key={slug}
                      to={`/projects/${slug}`}
                      className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/15 hover:underline"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {slug}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
