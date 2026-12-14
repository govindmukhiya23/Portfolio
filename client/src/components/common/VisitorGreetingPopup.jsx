import { useEffect, useState } from 'react';
import FingerprintJS from '@fingerprintjs/fingerprintjs';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, UserCheck, X } from 'lucide-react';
import { api } from '../../services/api';

const DISMISS_KEY = 'fp_prompt_dismissed';

export default function VisitorGreetingPopup({ onIdentified }) {
  const [visitorId, setVisitorId] = useState('');
  const [mode, setMode] = useState('hidden'); // 'hidden' | 'ask' | 'greet'
  const [nameInput, setNameInput] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const fp = await FingerprintJS.load();
        const result = await fp.get();
        if (!active) return;
        const id = result.visitorId;
        setVisitorId(id);
        onIdentified?.(id);

        const res = await api.post('/visitors/identify', {
          visitorId: id,
          path: window.location.pathname
        });
        if (!active) return;

        const data = res.data?.data;
        if (data?.name) {
          setVisitorName(data.name);
          setMode('greet');
        } else if (sessionStorage.getItem(DISMISS_KEY) !== '1') {
          setMode('ask');
        }
      } catch {
        if (active) onIdentified?.('anonymous');
      }
    })();

    return () => {
      active = false;
    };
  }, [onIdentified]);

  useEffect(() => {
    if (mode !== 'greet') return undefined;
    const timer = setTimeout(() => setMode('hidden'), justSaved ? 4500 : 6500);
    return () => clearTimeout(timer);
  }, [mode, justSaved]);

  const handleDismiss = () => {
    if (mode === 'ask') {
      sessionStorage.setItem(DISMISS_KEY, '1');
    }
    setMode('hidden');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed || !visitorId || saving) return;

    setSaving(true);
    try {
      const res = await api.post('/visitors/name', { visitorId, name: trimmed });
      const saved = res.data?.data?.name || trimmed;
      setVisitorName(saved);
      setJustSaved(true);
      setMode('greet');
    } catch {
      // Keep prompt open if request fails
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {mode !== 'hidden' && (
        <motion.aside
          initial={{ opacity: 0, x: -24, y: 12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -24, y: 8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          aria-live="polite"
          className="fixed bottom-6 left-6 z-40 w-[calc(100vw-3rem)] max-w-sm surface-card rounded-2xl p-5 shadow-2xl border backdrop-blur-md"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close visitor popup"
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {mode === 'ask' ? (
            <form onSubmit={handleSubmit} className="space-y-3.5 pr-6">
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <Sparkles className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <span>Hey there! What&apos;s your name?</span>
              </div>
              <p className="text-xs opacity-75 leading-relaxed">
                Share your name once so I can greet you when you visit again.
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  placeholder="Your name"
                  aria-label="Your name"
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <button
                  type="submit"
                  disabled={saving || !nameInput.trim()}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0 disabled:opacity-50 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  {saving ? '...' : 'Save'}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-3 pr-6 py-1">
              <UserCheck className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-base font-semibold">
                {justSaved ? `Nice to meet you, ${visitorName}!` : `Welcome back, ${visitorName}!`}
              </p>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
