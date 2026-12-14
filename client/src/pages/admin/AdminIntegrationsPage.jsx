import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Check, X, Upload, ShieldAlert, Plus, Trash2 } from 'lucide-react';
import { api, fetchJson } from '../../services/api';
import ImageUploadField from '../../components/common/ImageUploadField';

export default function AdminIntegrationsPage() {
  const qc = useQueryClient();
  const [lcManual, setLcManual] = useState({ username: 'govind2304', totalSolved: '', easySolved: '', mediumSolved: '', hardSolved: '' });
  const [liJson, setLiJson] = useState('');
  const [posts, setPosts] = useState([]);
  const [postUrlInput, setPostUrlInput] = useState('');
  const [extractingPost, setExtractingPost] = useState(false);
  const [postSaved, setPostSaved] = useState('');

  const { data: integrations = [] } = useQuery({ queryKey: ['admin-integrations'], queryFn: () => fetchJson('/admin/integrations') });
  const { data: syncData } = useQuery({ queryKey: ['admin-sync-jobs'], queryFn: () => fetchJson('/admin/sync/jobs') });
  const { data: queue = [] } = useQuery({ queryKey: ['admin-import-queue'], queryFn: () => fetchJson('/admin/import-queue') });
  const { data: liCaps } = useQuery({ queryKey: ['admin-linkedin-caps'], queryFn: () => fetchJson('/admin/integrations/linkedin/capabilities') });
  const { data: allSettings } = useQuery({ queryKey: ['admin-settings'], queryFn: () => fetchJson('/admin/settings') });

  useEffect(() => {
    if (allSettings?.site?.linkedinPosts) {
      setPosts(allSettings.site.linkedinPosts);
    }
  }, [allSettings]);

  const saveLinkedinPosts = async e => {
    e.preventDefault();
    setPostSaved('');
    try {
      await api.put('/admin/settings/site', { linkedinPosts: posts });
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['public-settings'] });
      setPostSaved('LinkedIn posts saved.');
    } catch (err) {
      setPostSaved(err.response?.data?.message || 'Failed to save posts.');
    }
  };

  const handleExtractPostUrl = async () => {
    if (!postUrlInput.trim()) return;
    setExtractingPost(true);
    setPostSaved('');
    try {
      const res = await api.post('/admin/integrations/linkedin/extract-post', { url: postUrlInput.trim() });
      const data = res.data?.data;
      if (data?.post) {
        setPosts(p => [data.post, ...p]);
        setPostUrlInput('');
      }
      setPostSaved(data?.message || 'Post added.');
    } catch (err) {
      setPostSaved(err.response?.data?.message || 'Failed to extract post from URL.');
    } finally {
      setExtractingPost(false);
    }
  };

  const syncMutation = useMutation({
    mutationFn: provider => api.post(`/admin/integrations/${provider}/sync`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-integrations'] });
      qc.invalidateQueries({ queryKey: ['admin-sync-jobs'] });
      qc.invalidateQueries({ queryKey: ['admin-import-queue'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ provider, body }) => api.put(`/admin/integrations/${provider}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-integrations'] })
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, action }) => api.post(`/admin/import-queue/${id}/${action}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-import-queue'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    }
  });

  const handleLeetcodeManual = async e => {
    e.preventDefault();
    try {
      await api.post('/admin/integrations/leetcode/manual-import', {
        username: lcManual.username,
        totalSolved: Number(lcManual.totalSolved) || 0,
        easySolved: Number(lcManual.easySolved) || 0,
        mediumSolved: Number(lcManual.mediumSolved) || 0,
        hardSolved: Number(lcManual.hardSolved) || 0
      });
      qc.invalidateQueries({ queryKey: ['coding-stats'] });
      alert('LeetCode manual stats imported.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to import LeetCode stats.');
    }
  };

  const handleLinkedinImport = async e => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(liJson);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      await api.post('/admin/integrations/linkedin/import', { items, targetCollection: 'certifications' });
      setLiJson('');
      qc.invalidateQueries({ queryKey: ['admin-import-queue'] });
      alert('Queued LinkedIn export items for approval.');
    } catch (err) {
      alert(err.response?.data?.message || 'Please paste valid JSON array of certifications/items.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Integrations, Sync Center & Import Queue</h1>
        <p className="text-xs opacity-70">Configure connected accounts, trigger sync jobs, and approve imported records.</p>
      </div>

      {/* Connected Accounts */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrations.map(acc => (
          <div key={acc._id} className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">{acc.displayName}</h2>
              <span className="text-[11px] px-2 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)' }}>
                {acc.healthStatus}
              </span>
            </div>
            <input
              type="text"
              defaultValue={acc.username || ''}
              placeholder="Username"
              onBlur={e => {
                if (e.target.value !== (acc.username || '')) {
                  updateMutation.mutate({ provider: acc.provider, body: { username: e.target.value } });
                }
              }}
              className="w-full px-3 py-1.5 rounded-lg border bg-transparent text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
            {acc.provider === 'linkedin' && (
              <input
                type="text"
                defaultValue={acc.feedUrl || ''}
                placeholder="Authorized RSS / JSON Feed URL (08:00 AM daily scan)"
                onBlur={e => {
                  if (e.target.value !== (acc.feedUrl || '')) {
                    updateMutation.mutate({ provider: acc.provider, body: { feedUrl: e.target.value } });
                  }
                }}
                className="w-full px-3 py-1.5 rounded-lg border bg-transparent text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            )}
            <div className="flex items-center justify-between text-[11px] opacity-75">
              <span>Mode: {acc.connectionMode}</span>
              <button
                type="button"
                onClick={() => syncMutation.mutate(acc.provider)}
                disabled={syncMutation.isPending}
                className="px-3 py-1 rounded-full text-white inline-flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <RefreshCw className="w-3 h-3" /> Sync
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Import Queue */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display font-semibold text-base">Import Approval Queue ({queue.filter(q => q.status === 'pending').length} pending)</h2>
        {queue.length === 0 ? (
          <p className="text-xs opacity-70">No pending imports.</p>
        ) : (
          <div className="space-y-2">
            {queue.slice(0, 10).map(item => (
              <div key={item._id} className="flex items-center justify-between gap-3 border-b pb-2 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <span className="font-semibold">{item.title}</span>
                  <span className="opacity-70 ml-2">({item.provider} → {item.targetCollection}) • {item.status}</span>
                </div>
                {item.status === 'pending' && (
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => approveMutation.mutate({ id: item._id, action: 'approve' })} className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 cursor-pointer"><Check className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => approveMutation.mutate({ id: item._id, action: 'reject' })} className="p-1.5 rounded-lg bg-red-500/20 text-red-300 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LinkedIn Permission Report & Fallbacks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleLinkedinImport} className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display font-semibold text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" /> LinkedIn Capability Report & JSON Import
          </h2>
          <p className="text-xs opacity-75">
            OAuth Configured: {liCaps?.oauthConfigured ? 'Yes' : 'No'} • Session cookies are never requested.
          </p>
          <textarea
            rows={4}
            value={liJson}
            onChange={e => setLiJson(e.target.value)}
            placeholder='[{"title": "Cert Name", "issuer": "Org", "issueDate": "2025"}]'
            className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs font-mono"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <button type="submit" className="px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
            <Upload className="w-3.5 h-3.5" /> Queue LinkedIn Export
          </button>
        </form>

        <form onSubmit={handleLeetcodeManual} className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display font-semibold text-base">LeetCode Manual Fallback Import</h2>
          <p className="text-xs opacity-75">Use when public LeetCode GraphQL is rate-limited.</p>
          <div className="grid grid-cols-2 gap-2.5">
            {[['username', 'Username'], ['totalSolved', 'Total Solved'], ['easySolved', 'Easy'], ['mediumSolved', 'Medium'], ['hardSolved', 'Hard']].map(([k, lbl]) => (
              <input
                key={k}
                type="text"
                placeholder={lbl}
                value={lcManual[k]}
                onChange={e => setLcManual(p => ({ ...p, [k]: e.target.value }))}
                className="px-3 py-2 rounded-xl border bg-transparent text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            ))}
          </div>
          <button type="submit" className="px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
            Save LeetCode Stats
          </button>
        </form>
      </div>

      {/* LinkedIn Posts (GridMotion) Manager */}
      <form onSubmit={saveLinkedinPosts} className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-base">LinkedIn Posts (Home GridMotion)</h2>
            <p className="text-xs opacity-70">Each post supports image, title, description, link, and tag.</p>
          </div>
          <button
            type="button"
            onClick={() => setPosts(p => [...p, { image: '', title: '', description: '', link: '', tag: '' }])}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium surface-card inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Post
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={postUrlInput}
            onChange={e => setPostUrlInput(e.target.value)}
            placeholder="Paste LinkedIn post URL to auto-extract title, description, image, link & tag..."
            className="flex-1 px-3 py-2 rounded-xl border bg-transparent text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <button
            type="button"
            onClick={handleExtractPostUrl}
            disabled={extractingPost || !postUrlInput.trim()}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-50 shrink-0"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            {extractingPost ? 'Extracting...' : 'Extract from URL'}
          </button>
        </div>

        <div className="space-y-4">
          {posts.map((post, idx) => (
            <div key={idx} className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold opacity-75">Post #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setPosts(p => p.filter((_, i) => i !== idx))}
                  className="text-red-400 p-1 cursor-pointer"
                  title="Remove post"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Title"
                  value={post.title || ''}
                  onChange={e => setPosts(p => p.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item)))}
                  className="px-3 py-2 rounded-xl border bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <input
                  type="text"
                  placeholder="Tag (e.g. Full-Stack AI)"
                  value={post.tag || ''}
                  onChange={e => setPosts(p => p.map((item, i) => (i === idx ? { ...item, tag: e.target.value } : item)))}
                  className="px-3 py-2 rounded-xl border bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <input
                  type="text"
                  placeholder="LinkedIn Post URL"
                  value={post.link || ''}
                  onChange={e => setPosts(p => p.map((item, i) => (i === idx ? { ...item, link: e.target.value } : item)))}
                  className="px-3 py-2 rounded-xl border bg-transparent sm:col-span-2"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <textarea
                  rows={2}
                  placeholder="Description / Snippet"
                  value={post.description || post.snippet || ''}
                  onChange={e => setPosts(p => p.map((item, i) => (i === idx ? { ...item, description: e.target.value } : item)))}
                  className="px-3 py-2 rounded-xl border bg-transparent sm:col-span-2"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <div className="sm:col-span-2">
                  <ImageUploadField
                    label="Post Image"
                    value={post.image || ''}
                    onChange={url => setPosts(p => p.map((item, i) => (i === idx ? { ...item, image: url } : item)))}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
            Save LinkedIn Posts
          </button>
          {postSaved && <span className="text-xs text-emerald-400">{postSaved}</span>}
        </div>
      </form>

      {/* Recent Sync Logs */}
      <section className="surface-card rounded-2xl p-6 space-y-3">
        <h2 className="font-display font-semibold text-base">Recent Sync Logs</h2>
        <div className="space-y-1.5 text-xs max-h-60 overflow-y-auto">
          {(syncData?.logs || []).map(log => (
            <div key={log._id} className="flex items-center justify-between gap-2 border-b pb-1" style={{ borderColor: 'var(--border-subtle)' }}>
              <span><strong className="uppercase">{log.provider}</strong>: {log.message}</span>
              <span className="opacity-60 shrink-0">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
