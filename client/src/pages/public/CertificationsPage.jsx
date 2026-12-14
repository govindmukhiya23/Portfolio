import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Award, ExternalLink, ShieldCheck } from 'lucide-react';
import { CipherReveal, CurvedInput, FlexCarousel } from '../../animations';
import { fetchJson } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { EmptyState, ErrorBanner, SeoHead, SkeletonGrid } from '../../components/common/StateFeedback';
import { CERT_COVERS } from '../../utils/showcaseData';

export default function CertificationsPage() {
  const { theme } = useTheme();
  const { isAnimEnabled } = usePortfolio();
  const [search, setSearch] = useState('');
  const [issuer, setIssuer] = useState('All');

  const { data: certs = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['certifications'],
    queryFn: () => fetchJson('/certifications')
  });

  const issuers = useMemo(() => ['All', ...new Set(certs.map(c => c.issuer))], [certs]);

  const filtered = useMemo(() => {
    return certs.filter(c => {
      const matchIssuer = issuer === 'All' || c.issuer === issuer;
      const q = search.trim().toLowerCase();
      const matchQ = !q || c.title.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q);
      return matchIssuer && matchQ;
    });
  }, [certs, issuer, search]);

  const carouselItems = useMemo(
    () =>
      certs.map((c, idx) => ({
        src: c.certificateImageUrl || CERT_COVERS[idx % CERT_COVERS.length],
        alt: c.title,
        title: c.title,
        subtitle: c.issuer
      })),
    [certs]
  );

  return (
    <div className="space-y-12 pb-12">
      <SeoHead title="Certifications" description="Verified technical certifications across Salesforce, AWS, ServiceNow, Infosys, and Cisco." />

      <div className="space-y-2">
        <CipherReveal text="Certifications" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Verified credentials in Cloud, CRM, Agentic AI, Testing, and Data Analytics.
        </p>
      </div>

      {isAnimEnabled('flexCarousel') && carouselItems.length > 0 && (
        <section className="surface-card rounded-3xl h-[440px] relative overflow-hidden">
          <FlexCarousel
            items={carouselItems}
            preset="liquid"
            intro="rise"
            cardHeight={0.5}
            gap={14}
            squeeze={0.2}
            focusOnClick
            captions
          />
        </section>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-md w-full">
          <CurvedInput
            value={search}
            onChange={setSearch}
            placeholder="Search certifications..."
            type="search"
            theme={theme}
            bend={10}
            height={52}
            width="100%"
            showButton={false}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {issuers.map(iss => (
            <button
              key={iss}
              type="button"
              onClick={() => setIssuer(iss)}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer border"
              style={{
                backgroundColor: issuer === iss ? 'var(--accent-primary)' : 'transparent',
                color: issuer === iss ? '#fff' : 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              {iss}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonGrid count={6} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(cert => (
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
                <h2 className="font-display text-lg font-bold">{cert.title}</h2>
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
      )}
    </div>
  );
}
