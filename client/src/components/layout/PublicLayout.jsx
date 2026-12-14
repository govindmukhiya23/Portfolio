import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import VisitorGreetingPopup from '../common/VisitorGreetingPopup';
import { Galaxy, SwarmCursor } from '../../animations';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { api } from '../../services/api';

export default function PublicLayout() {
  const location = useLocation();
  const { isDark } = useTheme();
  const { isAnimEnabled } = usePortfolio();
  const [visitorId, setVisitorId] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    if (!visitorId) return;
    api.post('/analytics/event', {
      eventType: 'page_view',
      path: location.pathname,
      visitorId: visitorId === 'anonymous' ? '' : visitorId
    }).catch(() => {});
  }, [location.pathname, visitorId]);

  const content = (
    <div className="relative min-h-screen flex flex-col">
      {isAnimEnabled('galaxyBackground') && (
        <div className="fixed inset-0 z-0 pointer-events-none opacity-45">
          <Galaxy
            density={0.75}
            glowIntensity={0.25}
            flareIntensity={0.7}
            starSpeed={0.35}
            mouseRepulsion={false}
            clickWarp={false}
            lightMode={!isDark}
            transparent
          />
        </div>
      )}

      <Navbar />

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      <Footer />
      <VisitorGreetingPopup onIdentified={setVisitorId} />
    </div>
  );

  if (isAnimEnabled('swarmCursor')) {
    return (
      <SwarmCursor
        count={450}
        size={2.4}
        spread={85}
        swirl={0.55}
        clickEffect="burst"
        lightMode={!isDark}
        color={isDark ? '#e4e4e7' : '#18181b'}
        accentColor="#6366f1"
        idle="hide"
        className="min-h-screen"
      >
        {content}
      </SwarmCursor>
    );
  }

  return content;
}
