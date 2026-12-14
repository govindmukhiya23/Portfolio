import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { api, fetchJson } from '../../services/api';
import ImageUploadField from '../../components/common/ImageUploadField';

export default function AdminProfilePage() {
  const qc = useQueryClient();
  const { data: profile } = useQuery({ queryKey: ['admin-profile'], queryFn: () => fetchJson('/admin/profile') });
  const [form, setForm] = useState({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const mutation = useMutation({
    mutationFn: body => api.put('/admin/profile', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-profile'] });
      qc.invalidateQueries({ queryKey: ['profile'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  });

  const handleSubmit = e => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold">Profile & Personal Branding</h1>
        <p className="text-xs opacity-70">Updates reflect immediately on the public Home, About, and Contact pages.</p>
      </div>

      <div className="surface-card rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['name', 'Full Name'],
            ['primaryTitle', 'Primary Title'],
            ['location', 'Location'],
            ['graduation', 'Graduation'],
            ['email', 'Public Contact Email'],
            ['availabilityStatus', 'Availability Status']
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium mb-1">{label}</label>
              <input
                type="text"
                value={form[key] || ''}
                onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <ImageUploadField
              label="Profile Photo"
              value={form.avatarUrl || ''}
              onChange={url => setForm(p => ({ ...p, avatarUrl: url }))}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Professional Summary</label>
          <textarea
            rows={4}
            value={form.summary || ''}
            onChange={e => setForm(p => ({ ...p, summary: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">About Story</label>
          <textarea
            rows={4}
            value={form.aboutStory || ''}
            onChange={e => setForm(p => ({ ...p, aboutStory: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {['github', 'linkedin', 'leetcode'].map(net => (
            <div key={net}>
              <label className="block text-xs font-medium mb-1 capitalize">{net} URL</label>
              <input
                type="text"
                value={form.socialLinks?.[net] || ''}
                onChange={e => setForm(p => ({ ...p, socialLinks: { ...(p.socialLinks || {}), [net]: e.target.value } }))}
                className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={mutation.isPending} className="px-6 py-2.5 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
            <Check className="w-4 h-4" /> {mutation.isPending ? 'Saving...' : 'Save Profile'}
          </button>
          {saved && <span className="text-xs text-emerald-400">Saved!</span>}
        </div>
      </div>
    </form>
  );
}
