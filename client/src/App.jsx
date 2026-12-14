import { Component, lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './components/layout/PublicLayout';

const HomePage = lazy(() => import('./pages/public/HomePage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const SkillsPage = lazy(() => import('./pages/public/SkillsPage'));
const ProjectsPage = lazy(() => import('./pages/public/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('./pages/public/ProjectDetailPage'));
const ExperiencePage = lazy(() => import('./pages/public/ExperiencePage'));
const EducationPage = lazy(() => import('./pages/public/EducationPage'));
const AchievementsPage = lazy(() => import('./pages/public/AchievementsPage'));
const CertificationsPage = lazy(() => import('./pages/public/CertificationsPage'));
const CodingDashboardPage = lazy(() => import('./pages/public/CodingDashboardPage'));
const GithubAnalyticsPage = lazy(() => import('./pages/public/GithubAnalyticsPage'));
const LeetcodeAnalyticsPage = lazy(() => import('./pages/public/LeetcodeAnalyticsPage'));
const ActivityPage = lazy(() => import('./pages/public/ActivityPage'));
const ResearchPage = lazy(() => import('./pages/public/ResearchPage'));
const ResumePage = lazy(() => import('./pages/public/ResumePage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProfilePage = lazy(() => import('./pages/admin/AdminProfilePage'));
const AdminResourceManager = lazy(() => import('./pages/admin/AdminResourceManager'));
const AdminIntegrationsPage = lazy(() => import('./pages/admin/AdminIntegrationsPage'));
const AdminAppearancePage = lazy(() => import('./pages/admin/AdminAppearancePage'));
const AdminMediaResumePage = lazy(() => import('./pages/admin/AdminMediaResumePage'));
const AdminSecurityPage = lazy(() => import('./pages/admin/AdminSecurityPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center">
          <div className="surface-card rounded-2xl p-6 max-w-md space-y-3">
            <h1 className="font-display text-lg font-bold">Something went wrong</h1>
            <p className="text-xs opacity-75">{this.state.error.message || 'An unexpected UI error occurred.'}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ThemedRoutes() {
  const { themeSettings, profile, site } = usePortfolio();

  useEffect(() => {
    const iconUrl = site?.faviconUrl || profile?.avatarUrl;
    if (!iconUrl) return;
    const link = document.querySelector("link[rel='icon']");
    if (link) link.href = iconUrl;
  }, [site?.faviconUrl, profile?.avatarUrl]);

  return (
    <ThemeProvider
      defaultMode={themeSettings?.defaultTheme || 'dark'}
      primaryAccent={themeSettings?.primaryAccent}
      secondaryAccent={themeSettings?.secondaryAccent}
    >
      <ErrorBoundary>
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm opacity-65">Loading...</div>}>
          <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/experience" element={<ExperiencePage />} />
            <Route path="/education" element={<EducationPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/certifications" element={<CertificationsPage />} />
            <Route path="/coding" element={<CodingDashboardPage />} />
            <Route path="/coding/github" element={<GithubAnalyticsPage />} />
            <Route path="/coding/leetcode" element={<LeetcodeAnalyticsPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
            <Route path="projects" element={<AdminResourceManager resource="projects" />} />
            <Route path="skills" element={<AdminResourceManager resource="skills" />} />
            <Route path="experiences" element={<AdminResourceManager resource="experiences" />} />
            <Route path="educations" element={<AdminResourceManager resource="educations" />} />
            <Route path="certifications" element={<AdminResourceManager resource="certifications" />} />
            <Route path="achievements" element={<AdminResourceManager resource="achievements" />} />
            <Route path="publications" element={<AdminResourceManager resource="publications" />} />
            <Route path="activities" element={<AdminResourceManager resource="activities" />} />
            <Route path="messages" element={<AdminResourceManager resource="messages" />} />
            <Route path="integrations" element={<AdminIntegrationsPage />} />
            <Route path="media" element={<AdminMediaResumePage />} />
            <Route path="appearance" element={<AdminAppearancePage />} />
            <Route path="security" element={<AdminSecurityPage />} />
          </Route>
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <PortfolioProvider>
            <ThemedRoutes />
          </PortfolioProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
