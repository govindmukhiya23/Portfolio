import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Award, Download, Github, Linkedin, Mail, MapPin, ShieldCheck, Sparkles, ExternalLink, Trophy } from 'lucide-react';
import {
  BlurHighlight,
  CipherReveal,
  CircularGallery,
  FlexCarousel,
  GridMotion,
  HalftoneReveal,
  ImageTrail,
  LogoLoop,
  OrbitImages,
  RibbonType,
  ShatterType,
  SpeedingText,
  TextReveal3D,
  VaporType
} from '../../animations';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';
import { fetchJson } from '../../services/api';
import { SeoHead } from '../../components/common/StateFeedback';
import { resolveAssetUrl } from '../../components/common/ImageUploadField';
import { CERT_COVERS, ORBIT_BADGES, PROJECT_FALLBACK_COVERS } from '../../utils/showcaseData';

const TECH_LOGOS = [
  { node: <span className="font-mono text-sm font-bold px-2">React 19</span>, title: 'React.js', href: 'https://react.dev', hoverColor: '#61dafb' },
  { node: <span className="font-mono text-sm font-bold px-2">Node.js</span>, title: 'Node.js', href: 'https://nodejs.org', hoverColor: '#68a063' },
  { node: <span className="font-mono text-sm font-bold px-2">MongoDB</span>, title: 'MongoDB', href: 'https://mongodb.com', hoverColor: '#47A248' },
  { node: <span className="font-mono text-sm font-bold px-2">Python</span>, title: 'Python', href: 'https://python.org', hoverColor: '#3776AB' },
  { node: <span className="font-mono text-sm font-bold px-2">Tailwind</span>, title: 'Tailwind CSS', href: 'https://tailwindcss.com', hoverColor: '#38bdf8' },
  { node: <span className="font-mono text-sm font-bold px-2">Express</span>, title: 'Express.js', hoverColor: '#a1a1aa' },
  { node: <span className="font-mono text-sm font-bold px-2">LangChain</span>, title: 'LangChain', hoverColor: '#22d3ee' },
  { node: <span className="font-mono text-sm font-bold px-2">Flutter</span>, title: 'Flutter', hoverColor: '#02569B' }
];

export default function HomePage() {
  const navigate = useNavigate();
  const { profile, site, stats, isAnimEnabled } = usePortfolio();
  const { theme, isDark } = useTheme();

  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: () => fetchJson('/projects') });
  const featuredProjects = projects.filter(p => p.featured);
  const displayProjects = featuredProjects.length ? featuredProjects : projects;
  const projectGalleryItems = projects.map((p, idx) => ({
    image: resolveAssetUrl(p.coverImage) || PROJECT_FALLBACK_COVERS[idx % PROJECT_FALLBACK_COVERS.length],
    text: p.title,
    description: p.tagline || p.overview,
    slug: p.slug
  }));
  const { data: experiences = [] } = useQuery({ queryKey: ['experience'], queryFn: () => fetchJson('/experience') });
  const { data: educations = [] } = useQuery({ queryKey: ['education'], queryFn: () => fetchJson('/education') });
  const { data: certifications = [] } = useQuery({ queryKey: ['certifications'], queryFn: () => fetchJson('/certifications') });
  const { data: achievements = [] } = useQuery({ queryKey: ['achievements'], queryFn: () => fetchJson('/achievements') });
  const { data: codingData } = useQuery({ queryKey: ['coding-stats'], queryFn: () => fetchJson('/coding/stats') });
  const { data: defaultResume } = useQuery({ queryKey: ['resume-default'], queryFn: () => fetchJson('/resumes/default') });

  const ghStat = codingData?.stats?.find(s => s.provider === 'github');
  const lcStat = codingData?.stats?.find(s => s.provider === 'leetcode');
  const achievementTrailUrls = achievements
    .map((a, idx) => a.imageUrl || PROJECT_FALLBACK_COVERS[idx % PROJECT_FALLBACK_COVERS.length]);
  const linkedinItems = (site?.linkedinPosts || []).map((p, idx) => (
    <a
      key={idx}
      href={p.link || profile?.socialLinks?.linkedin || '#'}
      target={p.link || profile?.socialLinks?.linkedin ? '_blank' : undefined}
      rel="noreferrer noopener"
      className="w-full h-full p-3 flex flex-col justify-between text-left pointer-events-auto"
    >
      {p.image && (
        <img src={p.image} alt={p.title || 'LinkedIn post'} className="w-full h-20 object-cover rounded-lg mb-2" />
      )}
      <div className="space-y-1 min-w-0">
        {p.tag && (
          <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-medium">
            {p.tag}
          </span>
        )}
        <p className="text-xs font-semibold line-clamp-2">{p.title}</p>
        {(p.description || p.snippet) && (
          <p className="text-[11px] opacity-75 line-clamp-2">{p.description || p.snippet}</p>
        )}
      </div>
    </a>
  ));

  const avatarSrc =
    profile?.avatarUrl ||
    ghStat?.rawSnapshot?.avatarUrl ||
    '/avatar.png';

  return (
    <div className="space-y-24 pb-12">
      <SeoHead
        title="Home"
        description={profile?.summary || 'M Govind Mukhiya — Full-Stack Developer | AI & Automation Enthusiast'}
      />

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium surface-card">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{profile?.availabilityStatus || 'Open to Full-Time & Internship Opportunities'}</span>
          </div>

          <div className="space-y-2">
            {isAnimEnabled('vaporType') ? (
              <VaporType
                text={profile?.name || 'M Govind Mukhiya'}
                as="h1"
                className="font-display text-4xl sm:text-6xl font-bold tracking-tight"
              />
            ) : (
              <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
                {profile?.name || 'M Govind Mukhiya'}
              </h1>
            )}

            <CipherReveal
              text={profile?.primaryTitle || 'Full-Stack Developer | AI & Automation Enthusiast'}
              as="p"
              className="text-lg sm:text-2xl font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {profile?.location || 'Hyderabad, Telangana, India'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              {profile?.graduation || 'B.Tech CSE (AI & ML), 2026'}
            </span>
          </div>

          <BlurHighlight
            text={
              profile?.summary ||
              'I am a Computer Science and Engineering graduate specializing in Artificial Intelligence and Machine Learning. I build full-stack web applications, AI-powered tools and automation solutions using JavaScript, React.js, Node.js, MongoDB and Python. My experience in Android beta testing with OPPO and OnePlus has strengthened my understanding of software quality, debugging and user experience.'
            }
            highlights={['full-stack web applications', 'AI-powered tools', 'React.js, Node.js, MongoDB and Python', 'OPPO and OnePlus']}
            className="text-base sm:text-lg max-w-2xl"
          />

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/projects"
              className="px-5 py-3 rounded-full font-medium text-sm text-white inline-flex items-center gap-2 transition-transform hover:scale-105"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              View Projects <ArrowRight className="w-4 h-4" />
            </Link>

            {defaultResume ? (
              <a
                href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'}/resumes/${defaultResume._id}/download`}
                className="px-5 py-3 rounded-full font-medium text-sm surface-card inline-flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <Download className="w-4 h-4" /> Download Resume
              </a>
            ) : (
              <Link
                to="/resume"
                className="px-5 py-3 rounded-full font-medium text-sm surface-card inline-flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <Download className="w-4 h-4" /> Resume
              </Link>
            )}

            <Link
              to="/contact"
              className="px-5 py-3 rounded-full font-medium text-sm surface-card inline-flex items-center gap-2 hover:scale-105 transition-transform"
            >
              <Mail className="w-4 h-4" /> Contact Me
            </Link>
          </div>

          <div className="flex items-center gap-3 pt-2">
            {profile?.socialLinks?.github && (
              <a href={profile.socialLinks.github} target="_blank" rel="noreferrer noopener" className="text-xs px-3 py-1.5 rounded-full surface-card inline-flex items-center gap-1.5 hover:opacity-80">
                <Github className="w-3.5 h-3.5" /> GitHub
              </a>
            )}
            {profile?.socialLinks?.linkedin && (
              <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer noopener" className="text-xs px-3 py-1.5 rounded-full surface-card inline-flex items-center gap-1.5 hover:opacity-80">
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </a>
            )}
          </div>
        </div>

        {/* Halftone Portrait */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden surface-card relative">
            {isAnimEnabled('halftonePortrait') ? (
              <HalftoneReveal
                src={avatarSrc}
                mode="duotone"
                shape="dot"
                cellSize={6}
                inkColor={isDark ? '#e4e4e7' : '#18181b'}
                accentColor="#6366f1"
                paperColor={isDark ? '#111118' : '#f7f7fa'}
                revealRadius={140}
                wander
              />
            ) : (
              <img src={avatarSrc} alt={profile?.name || 'M Govind Mukhiya'} className="w-full h-full object-cover" />
            )}
          </div>
        </div>
      </section>

      {/* Real Database-Driven Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Published Projects', value: stats?.publishedProjects ?? projects.length },
          { label: 'Public GitHub Repos', value: ghStat?.totalSolved ?? 'Not Synced' },
          { label: 'LeetCode Solved', value: lcStat?.totalSolved ?? 'Not Synced' },
          { label: 'Certifications', value: stats?.certifications ?? certifications.length }
        ].map(item => (
          <div key={item.label} className="surface-card rounded-2xl p-5">
            <div className="font-display text-3xl font-bold">
              {typeof item.value === 'number' ? <SpeedingText value={item.value} /> : <span className="text-lg opacity-70">{item.value}</span>}
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{item.label}</p>
          </div>
        ))}
      </section>

      {/* Highlight Tech Stack & Skills (RibbonType + LogoLoop + OrbitImages) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <ShatterType text="Core Engineering Stack" as="h2" className="font-display text-2xl sm:text-3xl font-bold" />
          <Link to="/skills" className="text-sm font-medium inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
            All Skills <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {isAnimEnabled('ribbonType') && (
          <RibbonType items={['JavaScript ES6+', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'Python', 'LangChain', 'Tailwind CSS']} />
        )}
        {isAnimEnabled('logoLoop') && (
          <div className="py-2">
            <LogoLoop logos={TECH_LOGOS} speed={90} logoHeight={30} gap={48} scaleOnHover fadeOut ariaLabel="Core technologies" />
          </div>
        )}
        {isAnimEnabled('orbitImages') && (
          <div className="surface-card rounded-3xl p-6 overflow-hidden">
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
                <Link to="/skills" className="text-center px-4 hover:opacity-80 transition-opacity">
                  <ShatterType text="Skill Orbit" as="h3" className="font-display text-xl font-bold" />
                  <p className="text-xs opacity-70">Explore full stack →</p>
                </Link>
              }
            />
          </div>
        )}
      </section>

      {/* Home -> About 3D Text Reveal Transition */}
      {isAnimEnabled('textReveal3D') && (
        <section>
          <TextReveal3D
            lines={[
              'Full-Stack Web Systems',
              'Agentic AI & LLM Tooling',
              'Android Quality & Debugging',
              'Built for Real-World Impact'
            ]}
          />
        </section>
      )}

      {/* Featured Projects (CircularGallery + Cards) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <ShatterType text="Featured Projects" as="h2" className="font-display text-2xl sm:text-3xl font-bold" />
          <Link to="/projects" className="text-sm font-medium inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
            All Projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {isAnimEnabled('circularGallery') && projectGalleryItems.length > 0 && (
          <div className="surface-card rounded-3xl overflow-hidden h-[400px] relative">
            <CircularGallery
              items={projectGalleryItems}
              bend={2.5}
              textColor={isDark ? '#f4f4f6' : '#14141b'}
              borderRadius={0.05}
              scrollEase={0.05}
              openOnClick={false}
              onItemClick={item => {
                if (item?.slug) navigate(`/projects/${item.slug}`);
              }}
            />
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayProjects.slice(0, 3).map(project => (
            <Link key={project._id} to={`/projects/${project.slug}`} className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform">
              <div className="space-y-3">
                {resolveAssetUrl(project.coverImage) && (
                  <img src={resolveAssetUrl(project.coverImage)} alt={project.title} className="w-full h-36 object-cover rounded-xl" />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                    {project.category}
                  </span>
                  <span className="text-xs opacity-70">{project.status}</span>
                </div>
                <h3 className="font-display text-xl font-semibold">{project.title}</h3>
                <p className="text-sm line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                  {project.tagline || project.overview}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(project.techStack || []).slice(0, 4).map(t => (
                  <span key={t} className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border" style={{ borderColor: 'var(--border-subtle)' }}>
                    {t}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Experience & Education Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <ShatterType text="Experience Highlights" as="h2" className="font-display text-xl font-bold" />
            <Link to="/experience" className="text-xs hover:underline" style={{ color: 'var(--accent-primary)' }}>View timeline</Link>
          </div>
          <div className="space-y-4">
            {experiences.slice(0, 2).map(exp => (
              <div key={exp._id} className="border-l-2 pl-4" style={{ borderColor: 'var(--accent-primary)' }}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-sm">{exp.role}</h3>
                  <span className="text-xs opacity-70">{exp.startDate} – {exp.endDate}</span>
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {exp.organization} • {exp.employmentType}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <ShatterType text="Education Summary" as="h2" className="font-display text-xl font-bold" />
            <Link to="/education" className="text-xs hover:underline" style={{ color: 'var(--accent-primary)' }}>Full history</Link>
          </div>
          <div className="space-y-3">
            {educations.slice(0, 3).map(edu => (
              <div key={edu._id} className="flex items-center justify-between gap-4 border-b pb-2 last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-3 min-w-0">
                  {edu.logoUrl && (
                    <img src={edu.logoUrl} alt={edu.institution} className="w-9 h-9 rounded-lg object-cover shrink-0 border" style={{ borderColor: 'var(--border-subtle)' }} />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{edu.level} — {edu.institution}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{edu.degree}</p>
                  </div>
                </div>
                <span className="text-xs font-mono shrink-0">CGPA {edu.cgpa}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements Section (ImageTrail + Cards) */}
      {achievements.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <ShatterType text="Achievements & Recognition" as="h2" className="font-display text-2xl sm:text-3xl font-bold" />
            <Link to="/achievements" className="text-sm font-medium inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
              All Achievements <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {isAnimEnabled('imageTrail') && (
            <div className="surface-card rounded-3xl h-56 relative overflow-hidden flex items-center justify-center">
              <ImageTrail items={achievementTrailUrls} size={135} threshold={70} appearScale={0} zoom={1.8} flash={0.4} />
              <div className="pointer-events-none text-center px-4 z-10">
                <ShatterType text="Move cursor to explore achievement highlights" as="p" className="font-display text-base font-semibold opacity-80" />
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {achievements.slice(0, 3).map(ach => (
              <div key={ach._id} className="surface-card rounded-2xl p-5 space-y-2.5">
                {ach.imageUrl && (
                  <img src={ach.imageUrl} alt={ach.title} className="w-full h-32 object-cover rounded-xl" />
                )}
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                    <Trophy className="w-3 h-3 text-amber-400" /> {ach.recordType}
                  </span>
                  <span className="opacity-70">{ach.date}</span>
                </div>
                <h3 className="font-display font-semibold text-base">{ach.title}</h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{ach.issuer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* LinkedIn Posts Wall (GridMotion) */}
      {isAnimEnabled('gridMotion') && linkedinItems.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <ShatterType text="LinkedIn Highlights" as="h2" className="font-display text-2xl font-bold" />
            {profile?.socialLinks?.linkedin && (
              <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer noopener" className="text-xs inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
                Connect on LinkedIn <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <div className="h-[430px] sm:h-[470px] rounded-3xl overflow-hidden surface-card">
            <GridMotion items={linkedinItems} rows={2} aspectRatio={1.25} speed={18} theme={theme} spotlight={0.75} dim={0.12} fade={0.22} />
          </div>
        </section>
      )}

      {/* Certifications Showcase (FlexCarousel + Styled Cards matching Certifications Page) */}
      {certifications.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <ShatterType text="Certifications" as="h2" className="font-display text-2xl font-bold" />
            <Link to="/certifications" className="text-xs inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
              View all certifications <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isAnimEnabled('flexCarousel') && (
            <div className="surface-card rounded-3xl h-[420px] relative overflow-hidden">
              <FlexCarousel
                items={certifications.map((c, idx) => ({
                  src: c.certificateImageUrl || CERT_COVERS[idx % CERT_COVERS.length],
                  alt: c.title,
                  title: c.title,
                  subtitle: c.issuer
                }))}
                preset="liquid"
                intro="rise"
                cardHeight={0.5}
                gap={14}
                squeeze={0.2}
                focusOnClick
                captions
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.slice(0, 6).map(cert => (
              <article key={cert._id} className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  {cert.certificateImageUrl && (
                    <img src={cert.certificateImageUrl} alt={cert.title} className="w-full h-36 object-cover rounded-xl" />
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                      <Award className="w-3 h-3" /> {cert.issuer}
                    </span>
                    {cert.verified && (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold">{cert.title}</h3>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{cert.category}</p>
                  {cert.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cert.skills.map(s => (
                        <span key={s} className="text-[11px] px-2 py-0.5 rounded bg-white/5 border" style={{ borderColor: 'var(--border-subtle)' }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {cert.verificationUrl && (
                  <a href={cert.verificationUrl} target="_blank" rel="noreferrer noopener" className="text-xs inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent-primary)' }}>
                    External Verification <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
