import { useQuery } from '@tanstack/react-query';
import { Download, FileText } from 'lucide-react';
import { CipherReveal, ShatterType } from '../../animations';
import { API_BASE_URL, fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';

export default function ResumePage() {
  const { data: resumes = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => fetchJson('/resumes')
  });

  const serverRoot = API_BASE_URL.replace(/\/api\/v1$/, '');
  const defaultResume = resumes.find(r => r.isDefault) || resumes[0];

  return (
    <div className="space-y-12 pb-12 max-w-5xl mx-auto">
      <SeoHead title="Resume" description="Download or preview the latest software development resume of M Govind Mukhiya." />

      <div className="space-y-2">
        <CipherReveal text="Resume & CV" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Recruiter-ready PDF resumes managed through the Admin Resume Manager.
        </p>
      </div>

      {isLoading ? (
        <SkeletonGrid count={2} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : resumes.length === 0 ? (
        <EmptyState
          title="No public resume uploaded yet"
          description="Upload a PDF resume in the Admin Panel -> Resume module to enable instant preview and download."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumes.map(res => (
              <div key={res._id} className="surface-card rounded-2xl p-5 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-500/15">
                    <FileText className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-sm">{res.title}</h2>
                      {res.isDefault && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">Default</span>
                      )}
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {res.category} • {res.version} • {res.downloadCount || 0} downloads
                    </p>
                  </div>
                </div>
                <a
                  href={`${API_BASE_URL}/resumes/${res._id}/download`}
                  className="px-4 py-2 rounded-full text-xs font-medium text-white inline-flex items-center gap-1.5 shrink-0"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </div>
            ))}
          </div>

          {defaultResume && (
            <section className="surface-card rounded-2xl p-4 space-y-3">
              <ShatterType text={`Preview: ${defaultResume.title}`} as="h2" className="font-display text-lg font-bold px-2" />
              <iframe
                title={defaultResume.title}
                src={defaultResume.fileUrl.startsWith('/') ? `${serverRoot}${defaultResume.fileUrl}` : defaultResume.fileUrl}
                className="w-full h-[640px] rounded-xl border"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
