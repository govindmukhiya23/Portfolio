import { useState } from 'react';
import { Upload } from 'lucide-react';
import { api, API_BASE_URL } from '../../services/api';

const SERVER_ROOT = API_BASE_URL.replace(/\/api\/v1$/, '');

export function resolveAssetUrl(url) {
  const raw = typeof url === 'string' ? url : url && typeof url === 'object' ? url.url || '' : '';
  if (!raw) return '';
  return raw.startsWith('/uploads/') ? `${SERVER_ROOT}${raw}` : raw;
}

export default function ImageUploadField({ label, value, onChange, placeholder = 'https://... or upload from computer' }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/admin/media/upload', fd);
      const uploadedUrl = res.data?.data?.url;
      if (uploadedUrl) {
        onChange(resolveAssetUrl(uploadedUrl));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const inputVal = typeof value === 'string' ? value : value && typeof value === 'object' ? value.url || '' : '';
  const previewSrc = resolveAssetUrl(inputVal);

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium">{label}</label>}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-xl border bg-transparent text-xs min-w-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        />
        <label
          className="px-3 py-2 rounded-xl text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Choose'}</span>
          <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={handleFile} />
        </label>
      </div>
      {error && <p className="text-[11px] text-red-400">{error}</p>}
      {previewSrc && (
        <img
          src={previewSrc}
          alt={label || 'Preview'}
          className="h-16 w-24 object-cover rounded-lg border"
          style={{ borderColor: 'var(--border-subtle)' }}
        />
      )}
    </div>
  );
}
