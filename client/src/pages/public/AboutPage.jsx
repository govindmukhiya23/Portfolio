import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BlurHighlight,
  CipherReveal,
  HalftoneReveal,
  RibbonType,
  ShatterType
} from '../../animations';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';
import { fetchJson } from '../../services/api';
import { SeoHead } from '../../components/common/StateFeedback';

export default function AboutPage() {
  const { profile, isAnimEnabled } = usePortfolio();
  const { isDark } = useTheme();
  const { data: experiences = [] } = useQuery({ queryKey: ['experience'], queryFn: () => fetchJson('/experience') });
  const { data: educations = [] } = useQuery({ queryKey: ['education'], queryFn: () => fetchJson('/education') });

  const avatarSrc = profile?.avatarUrl || 'https://avatars.githubusercontent.com/govindmukhiya23';

  return (
    <div className="space-y-16 pb-12">
      <SeoHead title="About Me" description="Biography, engineering philosophy, Android beta testing experience, and career journey of M Govind Mukhiya." />

      <div className="space-y-3">
        <CipherReveal text="About Me" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <ShatterType text="Full-Stack Engineering, AI Tooling & Software Quality" as="p" className="text-lg opacity-80" />
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden surface-card">
            {isAnimEnabled('halftonePortrait') ? (
              <HalftoneReveal
                src={avatarSrc}
                mode="mono"
                inkColor={isDark ? '#f4f4f5' : '#18181b'}
                paperColor={isDark ? '#111118' : '#f7f7fa'}
                revealRadius={150}
              />
            ) : (
              <img src={avatarSrc} alt={profile?.name || 'M Govind Mukhiya'} className="w-full h-full object-cover" />
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <ShatterType text="Introduction & Journey" as="h2" className="font-display text-xl font-bold" />
            <BlurHighlight
              text={
                profile?.aboutStory ||
                'Starting from a Diploma in Computer Engineering and progressing into B.Tech CSE (AI & ML) in Hyderabad, my focus has been shipping full-stack web applications, practical AI/LLM tools, and reliable software. Testing pre-release Android builds for OPPO and OnePlus gave me a sharp eye for edge cases, performance bottlenecks, and user experience.'
              }
              highlights={['Diploma in Computer Engineering', 'B.Tech CSE (AI & ML)', 'OPPO and OnePlus', 'full-stack web applications']}
            />
          </div>

          <div className="surface-card rounded-2xl p-6 space-y-4">
            <ShatterType text="Development Philosophy" as="h2" className="font-display text-xl font-bold" />
            <BlurHighlight
              text={
                profile?.philosophy ||
                'Write clean, maintainable code, validate at every trust boundary, and build tools that solve concrete problems without unnecessary complexity.'
              }
              highlights={['validate at every trust boundary', 'solve concrete problems']}
            />
          </div>

          <div className="surface-card rounded-2xl p-6 space-y-3">
            <ShatterType text="Career Goals & Current Focus" as="h2" className="font-display text-xl font-bold" />
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {profile?.careerGoals}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {(profile?.learningNow || []).map(item => (
                <span key={item} className="text-xs px-3 py-1 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {isAnimEnabled('ribbonType') && (
        <section className="space-y-3 text-center">
          <ShatterType text="Technologies I Build With" as="h2" className="font-display text-2xl font-bold" />
          <RibbonType items={['JavaScript', 'React.js', 'Node.js', 'MongoDB', 'Python', 'Claude & Gemini', 'Flutter', 'PostgreSQL']} />
        </section>
      )}

      {/* Career & Academic Timeline */}
      <section className="space-y-6">
        <ShatterType text="Career & Academic Timeline" as="h2" className="font-display text-2xl font-bold" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-lg">Experience</h3>
            {experiences.map(exp => (
              <div key={exp._id} className="border-l-2 pl-4 space-y-1" style={{ borderColor: 'var(--accent-primary)' }}>
                <p className="font-medium text-sm">{exp.role} — {exp.organization}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{exp.startDate} – {exp.endDate} • {exp.employmentType}</p>
              </div>
            ))}
            <Link to="/experience" className="inline-block text-xs font-medium hover:underline" style={{ color: 'var(--accent-primary)' }}>
              Explore full experience →
            </Link>
          </div>

          <div className="surface-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-lg">Education</h3>
            {educations.map(edu => (
              <div key={edu._id} className="border-l-2 pl-4 space-y-1" style={{ borderColor: 'var(--accent-secondary)' }}>
                <p className="font-medium text-sm">{edu.level} — {edu.institution}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{edu.duration} • CGPA {edu.cgpa}</p>
              </div>
            ))}
            <Link to="/education" className="inline-block text-xs font-medium hover:underline" style={{ color: 'var(--accent-primary)' }}>
              Explore education →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
