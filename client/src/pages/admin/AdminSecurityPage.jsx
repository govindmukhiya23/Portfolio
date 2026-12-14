import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Key, Trash2 } from 'lucide-react';
import { api, fetchJson } from '../../services/api';

export default function AdminSecurityPage() {
  const qc = useQueryClient();
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');

  const { data: sessions = [] } = useQuery({ queryKey: ['admin-sessions'], queryFn: () => fetchJson('/auth/sessions') });
  const { data: logs = [] } = useQuery({ queryKey: ['admin-audit-logs'], queryFn: () => fetchJson('/admin/audit-logs') });
  const { data: analytics } = useQuery({ queryKey: ['admin-analytics'], queryFn: () => fetchJson('/admin/analytics/summary') });

  const revokeSession = useMutation({
    mutationFn: id => api.delete(`/auth/sessions/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-sessions'] })
  });

  const handlePasswordChange = async e => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMsg('Password updated and other sessions revoked.');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Password change failed.');
    }
  };

  const handleExportBackup = async () => {
    const res = await api.get('/admin/backup/export');
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Security, Analytics & Backup</h1>
          <p className="text-xs opacity-70">Manage password, active sessions, audit logs, and full JSON backups.</p>
        </div>
        <button type="button" onClick={handleExportBackup} className="px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
          <Download className="w-3.5 h-3.5" /> Export Full Backup (JSON)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handlePasswordChange} className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display font-semibold text-base flex items-center gap-2"><Key className="w-4 h-4" /> Change Password</h2>
          <input
            type="password"
            required
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <input
            type="password"
            required
            placeholder="New Password (min 10 chars, upper, lower, number)"
            value={passwords.newPassword}
            onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          {msg && <p className="text-xs text-indigo-300">{msg}</p>}
          <button type="submit" className="px-5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
            Update Password
          </button>
        </form>

        <div className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display font-semibold text-base">Active Sessions ({sessions.length})</h2>
          <div className="space-y-2 text-xs max-h-48 overflow-y-auto">
            {sessions.map(s => (
              <div key={s._id} className="flex items-center justify-between border-b pb-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="truncate max-w-xs">{s.userAgent || 'Unknown client'} ({s.ipAddress})</span>
                <button type="button" onClick={() => revokeSession.mutate(s._id)} className="text-red-400 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display font-semibold text-base">Top Pages (Analytics)</h2>
          <div className="space-y-1.5 text-xs">
            {(analytics?.topPaths || []).map(p => (
              <div key={p._id} className="flex justify-between border-b pb-1" style={{ borderColor: 'var(--border-subtle)' }}>
                <span className="font-mono">{p._id}</span>
                <span>{p.count} views</span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display font-semibold text-base">Audit Logs</h2>
          <div className="space-y-1.5 text-xs max-h-56 overflow-y-auto">
            {logs.slice(0, 15).map(l => (
              <div key={l._id} className="flex justify-between border-b pb-1" style={{ borderColor: 'var(--border-subtle)' }}>
                <span>{l.action} • {l.resource}</span>
                <span className="opacity-65">{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="surface-card rounded-2xl p-6 space-y-3">
        <h2 className="font-display font-semibold text-base">
          Tracked Visitors ({analytics?.totalVisitors || 0})
        </h2>
        <div className="space-y-1.5 text-xs max-h-64 overflow-y-auto">
          {(analytics?.recentVisitors || []).length === 0 ? (
            <p className="opacity-65">No fingerprinted visitors recorded yet.</p>
          ) : (
            (analytics?.recentVisitors || []).map(v => (
              <div key={v.visitorId} className="flex flex-wrap items-center justify-between gap-2 border-b pb-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold truncate">{v.name || 'Unnamed visitor'}</span>
                  <span className="font-mono opacity-60 text-[11px]">{v.visitorId.slice(0, 10)}</span>
                </div>
                <div className="flex items-center gap-3 opacity-75">
                  <span>{v.visitCount} {v.visitCount === 1 ? 'visit' : 'visits'}</span>
                  <span className="font-mono">{v.lastPath}</span>
                  <span>{v.deviceCategory}</span>
                  <span>{new Date(v.lastSeenAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
