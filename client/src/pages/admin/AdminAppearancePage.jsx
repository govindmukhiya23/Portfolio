import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, RotateCcw } from 'lucide-react';
import { ANIMATION_REGISTRY } from '../../animations';
import { api, fetchJson } from '../../services/api';

export default function AdminAppearancePage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['admin-settings'], queryFn: () => fetchJson('/admin/settings') });
  const [themeForm, setThemeForm] = useState({ defaultTheme: 'dark', primaryAccent: '#6366f1', secondaryAccent: '#22d3ee' });
  const [animForm, setAnimForm] = useState({ globalEnabled: true, mobileReduced: true, presets: {} });
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (data?.theme) setThemeForm(data.theme);
    if (data?.animations) setAnimForm(data.animations);
  }, [data]);

  const saveAll = useMutation({
    mutationFn: async () => {
      await Promise.all([
        api.put('/admin/settings/theme', themeForm),
        api.put('/admin/settings/animations', animForm)
      ]);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['public-settings'] });
      setSavedMsg('Theme & animation settings saved.');
      setTimeout(() => setSavedMsg(''), 2500);
    }
  });

  const restoreDefaults = () => {
    const allEnabled = Object.fromEntries(ANIMATION_REGISTRY.map(a => [a.key, true]));
    setThemeForm({ defaultTheme: 'dark', primaryAccent: '#6366f1', secondaryAccent: '#22d3ee', navbarStyle: 'split-glass' });
    setAnimForm({ globalEnabled: true, mobileReduced: true, speedMultiplier: 1, particleDensity: 1, presets: allEnabled });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Visual Appearance & Animation Manager</h1>
          <p className="text-xs opacity-70">Configure validated design tokens and toggle registered animations.</p>
        </div>
        <button type="button" onClick={restoreDefaults} className="px-4 py-2 rounded-full text-xs surface-card inline-flex items-center gap-1.5 cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> Restore Defaults
        </button>
      </div>

      {/* Theme Tokens */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display font-semibold text-base">Theme & Accent Colors</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Default Theme</label>
            <select
              value={themeForm.defaultTheme || 'dark'}
              onChange={e => setThemeForm(p => ({ ...p, defaultTheme: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-elevated)' }}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Primary Accent</label>
            <input
              type="color"
              value={themeForm.primaryAccent || '#6366f1'}
              onChange={e => setThemeForm(p => ({ ...p, primaryAccent: e.target.value }))}
              className="w-full h-9 rounded-xl cursor-pointer"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Secondary Accent</label>
            <input
              type="color"
              value={themeForm.secondaryAccent || '#22d3ee'}
              onChange={e => setThemeForm(p => ({ ...p, secondaryAccent: e.target.value }))}
              className="w-full h-9 rounded-xl cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Animation Registry */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold text-base">Registered Animations ({ANIMATION_REGISTRY.length})</h2>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={animForm.globalEnabled !== false}
              onChange={e => setAnimForm(p => ({ ...p, globalEnabled: e.target.checked }))}
            />
            <span>Global Animations Enabled</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ANIMATION_REGISTRY.map(anim => (
            <label key={anim.key} className="flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer" style={{ borderColor: 'var(--border-subtle)' }}>
              <input
                type="checkbox"
                checked={animForm.presets?.[anim.key] !== false}
                onChange={e =>
                  setAnimForm(p => ({
                    ...p,
                    presets: { ...(p.presets || {}), [anim.key]: e.target.checked }
                  }))
                }
                className="mt-0.5"
              />
              <div className="text-xs">
                <p className="font-semibold">{anim.name}</p>
                <p className="opacity-70">{anim.area}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => saveAll.mutate()}
          disabled={saveAll.isPending}
          className="px-6 py-2.5 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Check className="w-4 h-4" /> {saveAll.isPending ? 'Saving...' : 'Save Appearance & Animations'}
        </button>
        {savedMsg && <span className="text-xs text-emerald-400">{savedMsg}</span>}
      </div>
    </div>
  );
}
