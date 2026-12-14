import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CipherReveal } from '../../animations';
import { SeoHead } from '../../components/common/StateFeedback';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-5 px-4">
      <SeoHead title="404 — Page Not Found" />
      <CipherReveal text="404 — Page Not Found" as="h1" className="font-display text-4xl sm:text-6xl font-bold" />
      <p className="text-sm max-w-md" style={{ color: 'var(--text-secondary)' }}>
        The route you requested does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="px-5 py-2.5 rounded-full text-sm font-medium text-white inline-flex items-center gap-2"
        style={{ backgroundColor: 'var(--accent-primary)' }}
      >
        <ArrowLeft className="w-4 h-4" /> Return Home
      </Link>
    </div>
  );
}
