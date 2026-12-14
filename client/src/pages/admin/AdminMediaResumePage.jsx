import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, Upload, FileText, Image as ImageIcon } from 'lucide-react';
import { api, API_BASE_URL, fetchJson } from '../../services/api';

const CATEGORIES = ['Software Developer', 'Full-Stack Developer', 'Backend Developer', 'Frontend Developer', 'AI/ML Developer', 'Software Testing Engineer'];

export default function AdminMediaResumePage() {
  const qc = useQueryClient();
  const [resumeTitle, setResumeTitle] = useState('M Govind Mukhiya — Software Developer');
  const [resumeCat, setResumeCat] = useState('Software Developer');
  const [isDefault, setIsDefault] = useState(true);
  const [feedback, setFeedback] = useState('');

  const { data: media = [] } = useQuery({ queryKey: ['admin-media'], queryFn: () => fetchJson('/admin/media') });
  const { data: resumes = [] } = useQuery({ queryKey: ['admin-resumes'], queryFn: () => fetchJson('/admin/resumes') });

  const uploadMedia = useMutation({
    mutationFn: file => {
      const fd = new FormData();
      fd.append('file', file);
      return api.post('/admin/media/upload', fd);
    },
    onSuccess: () => {
      setFeedback('Media uploaded.');
      qc.invalidateQueries({ queryKey: ['admin-media'] });
    },
    onError: err => setFeedback(err.response?.data?.message || 'Media upload failed.')
  });

  const uploadResume = useMutation({
    mutationFn: file => {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', resumeTitle);
      fd.append('category', resumeCat);
      fd.append('isDefault', String(isDefault));
      return api.post('/admin/resumes/upload', fd);
    },
    onSuccess: () => {
      setFeedback('Resume uploaded.');
      qc.invalidateQueries({ queryKey: ['admin-resumes'] });
      qc.invalidateQueries({ queryKey: ['resumes'] });
    },
    onError: err => setFeedback(err.response?.data?.message || 'Resume upload failed.')
  });

  const deleteMedia = useMutation({
    mutationFn: id => api.delete(`/admin/media/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-media'] })
  });

  const deleteResume = useMutation({
    mutationFn: id => api.delete(`/admin/resumes/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-resumes'] })
  });

  const serverRoot = API_BASE_URL.replace(/\/api\/v1$/, '');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Media Library & Resume Manager</h1>
        <p className="text-xs opacity-70">Upload validated images, videos, and PDF resumes.</p>
        {feedback && <p className="text-xs mt-2 text-indigo-300">{feedback}</p>}
      </div>

      {/* Resume Upload */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display font-semibold text-base flex items-center gap-2">
          <FileText className="w-4 h-4" /> Upload Resume PDF
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input
            type="text"
            value={resumeTitle}
            onChange={e => setResumeTitle(e.target.value)}
            placeholder="Resume Title"
            className="px-3 py-2 rounded-xl border bg-transparent"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <select
            value={resumeCat}
            onChange={e => setResumeCat(e.target.value)}
            className="px-3 py-2 rounded-xl border"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-elevated)' }}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isDefault} onChange={e => setIsDefault(e.target.checked)} />
            <span>Set as Default Public Resume</span>
          </label>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
          <Upload className="w-3.5 h-3.5" /> Choose PDF File
          <input type="file" accept="application/pdf" className="hidden" onChange={e => e.target.files?.[0] && uploadResume.mutate(e.target.files[0])} />
        </label>

        <div className="space-y-2 pt-2">
          {resumes.map(r => (
            <div key={r._id} className="flex items-center justify-between text-xs border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <span><strong>{r.title}</strong> ({r.category}) {r.isDefault ? '• Default' : ''}</span>
              <button type="button" onClick={() => deleteResume.mutate(r._id)} className="text-red-400 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          ))}
        </div>
      </section>

      {/* Media Upload */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold text-base flex items-center gap-2">
            <ImageIcon className="w-4 h-4" /> Media Assets ({media.length})
          </h2>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
            <Upload className="w-3.5 h-3.5" /> Upload Asset
            <input type="file" accept="image/*,video/mp4,video/webm,application/pdf" className="hidden" onChange={e => e.target.files?.[0] && uploadMedia.mutate(e.target.files[0])} />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {media.map(m => (
            <div key={m._id} className="border rounded-xl p-3 space-y-2 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              {m.category === 'image' && <img src={`${serverRoot}${m.url}`} alt={m.originalName} className="w-full h-32 object-cover rounded-lg" />}
              <p className="font-medium truncate">{m.originalName}</p>
              <div className="flex items-center justify-between">
                <button type="button" onClick={() => navigator.clipboard?.writeText(`${serverRoot}${m.url}`)} className="text-indigo-400 hover:underline cursor-pointer">Copy URL</button>
                <button type="button" onClick={() => deleteMedia.mutate(m._id)} className="text-red-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
