import { Link } from 'react-router-dom';
import { Github, Linkedin, Code2, Mail } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

export default function Footer() {
  const { profile, site } = usePortfolio();
  const social = profile?.socialLinks || {};

  return (
    <footer className="relative z-10 border-t mt-20" style={{ borderColor: 'var(--border-subtle)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-display text-lg font-semibold">{profile?.name || 'M Govind Mukhiya'}</h3>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {profile?.primaryTitle || 'Full-Stack Developer | AI & Automation Enthusiast'}
          </p>
          <p className="text-xs mt-3" style={{ color: 'var(--text-secondary)' }}>
            {profile?.location || 'Hyderabad, Telangana, India'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <Link to="/about" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>About</Link>
          <Link to="/education" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>Education</Link>
          <Link to="/certifications" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>Certifications</Link>
          <Link to="/achievements" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>Achievements</Link>
          <Link to="/research" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>Research</Link>
          <Link to="/activity" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>Latest Activity</Link>
          <Link to="/coding/github" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>GitHub Analytics</Link>
          <Link to="/coding/leetcode" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>LeetCode Analytics</Link>
        </div>

        <div className="flex flex-col md:items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            {social.github && (
              <a href={social.github} target="_blank" rel="noreferrer noopener" aria-label="GitHub" className="p-2.5 rounded-full surface-card hover:scale-105 transition-transform">
                <Github className="w-4 h-4" />
              </a>
            )}
            {social.linkedin && (
              <a href={social.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn" className="p-2.5 rounded-full surface-card hover:scale-105 transition-transform">
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {social.leetcode && (
              <a href={social.leetcode} target="_blank" rel="noreferrer noopener" aria-label="LeetCode" className="p-2.5 rounded-full surface-card hover:scale-105 transition-transform">
                <Code2 className="w-4 h-4" />
              </a>
            )}
            <Link to="/contact" aria-label="Contact" className="p-2.5 rounded-full surface-card hover:scale-105 transition-transform">
              <Mail className="w-4 h-4" />
            </Link>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {site?.footerText || `© ${new Date().getFullYear()} M Govind Mukhiya`}
          </p>
        </div>
      </div>
    </footer>
  );
}
