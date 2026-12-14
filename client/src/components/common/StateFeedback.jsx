import { useEffect } from 'react';
import { AlertCircle, Inbox } from 'lucide-react';

export function SeoHead({ title, description }) {
  useEffect(() => {
    if (title) document.title = `${title} | M Govind Mukhiya`;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);
  return null;
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="surface-card rounded-2xl p-6 h-48 animate-pulse" />
      ))}
    </div>
  );
}

export function ErrorBanner({ message = 'Unable to load data.', onRetry }) {
  return (
    <div className="surface-card rounded-2xl p-6 flex items-center justify-between gap-4 border-red-500/30">
      <div className="flex items-center gap-3 text-red-400">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p className="text-sm">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-1.5 rounded-lg text-xs font-medium bg-red-500/20 text-red-300 hover:bg-red-500/30 cursor-pointer"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = 'No records yet', description = 'Content added in the Admin Panel will appear here.' }) {
  return (
    <div className="surface-card rounded-2xl p-12 text-center flex flex-col items-center gap-3">
      <Inbox className="w-8 h-8 opacity-50" />
      <h3 className="font-display font-semibold text-base">{title}</h3>
      <p className="text-sm max-w-md" style={{ color: 'var(--text-secondary)' }}>{description}</p>
    </div>
  );
}
