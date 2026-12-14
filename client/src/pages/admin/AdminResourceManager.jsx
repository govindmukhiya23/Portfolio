import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Copy, Edit3, Check, X } from 'lucide-react';
import { api, fetchJson } from '../../services/api';
import { EmptyState, ErrorBanner, SkeletonGrid } from '../../components/common/StateFeedback';
import ImageUploadField, { resolveAssetUrl } from '../../components/common/ImageUploadField';

export const RESOURCE_CONFIGS = {
  projects: {
    title: 'Projects',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'tagline', label: 'Tagline', type: 'text' },
      { name: 'category', label: 'Category', type: 'select', options: ['Full-Stack', 'AI & ML', 'Mobile', 'Automation', 'Frontend', 'Backend', 'Other'] },
      { name: 'status', label: 'Status', type: 'select', options: ['Deployed', 'Completed', 'In Progress', 'Archived'] },
      { name: 'techStack', label: 'Tech Stack (comma-separated)', type: 'array' },
      { name: 'githubUrl', label: 'GitHub URL', type: 'text' },
      { name: 'liveUrl', label: 'Live URL', type: 'text' },
      { name: 'coverImage', label: 'Cover Image', type: 'image' },
      { name: 'overview', label: 'Overview', type: 'textarea' },
      { name: 'problemStatement', label: 'Problem Statement', type: 'textarea' },
      { name: 'proposedSolution', label: 'Proposed Solution', type: 'textarea' },
      { name: 'keyFeatures', label: 'Key Features (comma-separated)', type: 'array' },
      { name: 'featured', label: 'Featured on Home', type: 'boolean' },
      { name: 'publicationStatus', label: 'Publication Status', type: 'select', options: ['published', 'draft', 'archived'] }
    ]
  },
  skills: {
    title: 'Technical & Soft Skills',
    fields: [
      { name: 'name', label: 'Skill Name', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: ['Programming Languages', 'Frontend Development', 'Backend Development', 'Databases', 'AI & Machine Learning', 'Mobile Development', 'Software Testing', 'Developer Tools', 'Soft Skills'] },
      { name: 'evidenceLevel', label: 'Evidence Level', type: 'select', options: ['Project Experience', 'Familiar', 'Currently Learning'] },
      { name: 'relatedProjects', label: 'Related Project Slugs (comma-separated)', type: 'array' },
      { name: 'publicationStatus', label: 'Publication Status', type: 'select', options: ['published', 'draft', 'archived'] }
    ]
  },
  experiences: {
    title: 'Experience',
    fields: [
      { name: 'organization', label: 'Organization', type: 'text', required: true },
      { name: 'role', label: 'Role', type: 'text', required: true },
      { name: 'employmentType', label: 'Type', type: 'select', options: ['External Beta Tester', 'Virtual Internship', 'Internship', 'Freelance', 'Full-Time', 'Part-Time'] },
      { name: 'startDate', label: 'Start Date', type: 'text', required: true },
      { name: 'endDate', label: 'End Date', type: 'text' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'responsibilities', label: 'Responsibilities (comma-separated)', type: 'array' },
      { name: 'publicationStatus', label: 'Publication Status', type: 'select', options: ['published', 'draft', 'archived'] }
    ]
  },
  educations: {
    title: 'Education',
    fields: [
      { name: 'level', label: 'Level (e.g. B.Tech)', type: 'text', required: true },
      { name: 'institution', label: 'Institution', type: 'text', required: true },
      { name: 'degree', label: 'Degree', type: 'text', required: true },
      { name: 'duration', label: 'Duration', type: 'text' },
      { name: 'cgpa', label: 'CGPA', type: 'text' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'logoUrl', label: 'College / Institution Logo', type: 'image' },
      { name: 'publicationStatus', label: 'Publication Status', type: 'select', options: ['published', 'draft', 'archived'] }
    ]
  },
  certifications: {
    title: 'Certifications',
    fields: [
      { name: 'title', label: 'Certificate Title', type: 'text', required: true },
      { name: 'issuer', label: 'Issuing Organization', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'issueDate', label: 'Issue Date', type: 'text' },
      { name: 'credentialId', label: 'Credential ID', type: 'text' },
      { name: 'verificationUrl', label: 'Verification URL', type: 'text' },
      { name: 'certificateImageUrl', label: 'Certificate Image', type: 'image' },
      { name: 'skills', label: 'Associated Skills (comma-separated)', type: 'array' },
      { name: 'verified', label: 'Verified', type: 'boolean' },
      { name: 'publicationStatus', label: 'Publication Status', type: 'select', options: ['published', 'draft', 'archived'] }
    ]
  },
  achievements: {
    title: 'Achievements',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'recordType', label: 'Record Type', type: 'select', options: ['Achievement', 'Badge', 'Hackathon', 'Competition', 'Recognition', 'Participation'] },
      { name: 'issuer', label: 'Issuer / Venue', type: 'text' },
      { name: 'date', label: 'Date', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'imageUrl', label: 'Achievement Image', type: 'image' },
      { name: 'verificationUrl', label: 'Verification URL', type: 'text' },
      { name: 'publicationStatus', label: 'Publication Status', type: 'select', options: ['published', 'draft', 'archived'] }
    ]
  },
  publications: {
    title: 'Research & Publications',
    fields: [
      { name: 'title', label: 'Paper Title', type: 'text', required: true },
      { name: 'conference', label: 'Conference', type: 'text' },
      { name: 'venue', label: 'Venue', type: 'text' },
      { name: 'publicationDate', label: 'Date', type: 'text' },
      { name: 'authors', label: 'Authors (comma-separated)', type: 'array' },
      { name: 'doi', label: 'DOI', type: 'text' },
      { name: 'publisherUrl', label: 'Publisher URL', type: 'text' },
      { name: 'abstract', label: 'Abstract', type: 'textarea' },
      { name: 'status', label: 'Status', type: 'select', options: ['Presented', 'Published', 'Accepted', 'Under Review'] },
      { name: 'publicationStatus', label: 'Publication Status', type: 'select', options: ['published', 'draft', 'archived'] }
    ]
  },
  activities: {
    title: 'Activity Feed',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'activityType', label: 'Type', type: 'select', options: ['github_repo', 'project_update', 'certification', 'coding_milestone', 'publication', 'achievement', 'portfolio_update'] },
      { name: 'sourceProvider', label: 'Source', type: 'text' },
      { name: 'sourceUrl', label: 'Source URL', type: 'text' },
      { name: 'isPublic', label: 'Publicly Visible', type: 'boolean' }
    ]
  },
  messages: {
    title: 'Contact Messages',
    readOnlyCreate: true,
    fields: [
      { name: 'status', label: 'Status', type: 'select', options: ['unread', 'read', 'replied', 'archived'] }
    ]
  }
};

export default function AdminResourceManager({ resource }) {
  const config = RESOURCE_CONFIGS[resource];
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [formState, setFormState] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);

  const { data: rawItems, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', resource],
    queryFn: () => fetchJson(`/admin/${resource}`)
  });
  const items = Array.isArray(rawItems) ? rawItems : [];

  const saveMutation = useMutation({
    mutationFn: async payload => {
      if (editing && editing !== 'new') {
        return api.put(`/admin/${resource}/${editing}`, payload);
      }
      return api.post(`/admin/${resource}`, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', resource] });
      qc.invalidateQueries({ queryKey: [resource] });
      setEditing(null);
      setFormState({});
    }
  });

  useEffect(() => {
    setEditing(null);
    setFormState({});
    setSelectedIds([]);
    setSearch('');
    saveMutation.reset();
  }, [resource]);

  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/admin/${resource}/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', resource] });
      qc.invalidateQueries({ queryKey: [resource] });
    }
  });

  const bulkMutation = useMutation({
    mutationFn: ({ ids, action }) => api.post(`/admin/${resource}/bulk`, { ids, action }),
    onSuccess: () => {
      setSelectedIds([]);
      qc.invalidateQueries({ queryKey: ['admin', resource] });
    }
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(item =>
      JSON.stringify(item).toLowerCase().includes(q)
    );
  }, [items, search]);

  const openEditor = item => {
    if (!item) {
      const defaults = {};
      config.fields.forEach(f => {
        if (f.type === 'select') defaults[f.name] = f.options[0];
        else if (f.type === 'boolean') defaults[f.name] = true;
        else if (f.type === 'array') defaults[f.name] = [];
        else defaults[f.name] = '';
      });
      setFormState(defaults);
      setEditing('new');
      return;
    }
    const normalized = { ...item };
    config.fields.forEach(f => {
      if (f.type === 'image') normalized[f.name] = resolveAssetUrl(normalized[f.name]);
    });
    setFormState(normalized);
    setEditing(item._id);
  };

  const handleDuplicate = item => {
    const copy = { ...item };
    delete copy._id;
    delete copy.createdAt;
    delete copy.updatedAt;
    if (copy.title) copy.title = `${copy.title} (Copy)`;
    if (copy.slug) copy.slug = `${copy.slug}-copy-${Date.now().toString().slice(-4)}`;
    copy.publicationStatus = 'draft';
    saveMutation.mutate(copy);
  };

  const handleSubmit = e => {
    e.preventDefault();
    const payload = { ...formState };
    config.fields.forEach(f => {
      if (f.type === 'array' && typeof payload[f.name] === 'string') {
        payload[f.name] = payload[f.name].split(',').map(s => s.trim()).filter(Boolean);
      }
    });
    saveMutation.mutate(payload);
  };

  const toggleSelect = id => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{config.title}</h1>
          <p className="text-xs opacity-70">{items.length} total records</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
            className="px-3.5 py-2 rounded-xl border bg-transparent text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          {!config.readOnlyCreate && (
            <button
              type="button"
              onClick={() => openEditor(null)}
              className="px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Plus className="w-3.5 h-3.5" /> Add New
            </button>
          )}
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="surface-card rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span>{selectedIds.length} selected</span>
          <div className="flex gap-2">
            {resource !== 'messages' && resource !== 'activities' && (
              <>
                <button type="button" onClick={() => bulkMutation.mutate({ ids: selectedIds, action: 'published' })} className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 cursor-pointer">Publish</button>
                <button type="button" onClick={() => bulkMutation.mutate({ ids: selectedIds, action: 'draft' })} className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 cursor-pointer">Draft</button>
              </>
            )}
            <button
              type="button"
              onClick={() => { if (window.confirm('Delete selected records?')) bulkMutation.mutate({ ids: selectedIds, action: 'delete' }); }}
              className="px-3 py-1 rounded-lg bg-red-500/20 text-red-300 cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {editing && (
        <form onSubmit={handleSubmit} className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base">{editing === 'new' ? 'Create Record' : 'Edit Record'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {config.fields.map(field => {
              const val = formState[field.name];
              if (field.type === 'textarea') {
                return (
                  <div key={field.name} className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1">{field.label}</label>
                    <textarea
                      rows={3}
                      required={field.required}
                      value={val || ''}
                      onChange={e => setFormState(prev => ({ ...prev, [field.name]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </div>
                );
              }
              if (field.type === 'select') {
                return (
                  <div key={field.name}>
                    <label className="block text-xs font-medium mb-1">{field.label}</label>
                    <select
                      value={val || field.options[0]}
                      onChange={e => setFormState(prev => ({ ...prev, [field.name]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border text-xs"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-elevated)' }}
                    >
                      {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                );
              }
              if (field.type === 'boolean') {
                return (
                  <label key={field.name} className="flex items-center gap-2 text-xs pt-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={e => setFormState(prev => ({ ...prev, [field.name]: e.target.checked }))}
                    />
                    <span>{field.label}</span>
                  </label>
                );
              }
              if (field.type === 'image') {
                return (
                  <div key={field.name} className="sm:col-span-2">
                    <ImageUploadField
                      label={field.label}
                      value={val || ''}
                      onChange={url => setFormState(prev => ({ ...prev, [field.name]: url }))}
                    />
                  </div>
                );
              }
              const displayVal = field.type === 'array' && Array.isArray(val) ? val.join(', ') : (val || '');
              return (
                <div key={field.name}>
                  <label className="block text-xs font-medium mb-1">{field.label}</label>
                  <input
                    type="text"
                    required={field.required}
                    value={displayVal}
                    onChange={e => setFormState(prev => ({ ...prev, [field.name]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              );
            })}
          </div>

          {saveMutation.isError && (
            <p className="text-xs text-red-400 bg-red-500/10 p-2.5 rounded-xl">
              {saveMutation.error?.response?.data?.message || 'Failed to save changes.'}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-full text-xs surface-card cursor-pointer">Cancel</button>
            <button type="submit" disabled={saveMutation.isPending} className="px-5 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer" style={{ backgroundColor: 'var(--accent-primary)' }}>
              <Check className="w-3.5 h-3.5" /> {saveMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <SkeletonGrid count={4} />
      ) : isError ? (
        <ErrorBanner onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-2.5">
          {filtered.map(item => (
            <div key={item._id} className="surface-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item._id)}
                  onChange={() => toggleSelect(item._id)}
                  className="mt-1"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {item.title || item.name || item.role || item.subject || item.institution}
                  </p>
                  <p className="text-xs truncate opacity-70">
                    {item.category || item.organization || item.issuer || item.email || item.sourceProvider || ''}
                    {item.publicationStatus ? ` • ${item.publicationStatus}` : item.status ? ` • ${item.status}` : ''}
                  </p>
                  {resource === 'messages' && item.message && (
                    <p className="text-xs mt-1 opacity-80 line-clamp-2">{item.message}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => openEditor(item)} className="p-2 rounded-lg hover:bg-white/10 cursor-pointer" title="Edit">
                  <Edit3 className="w-4 h-4" />
                </button>
                {!config.readOnlyCreate && (
                  <button type="button" onClick={() => handleDuplicate(item)} className="p-2 rounded-lg hover:bg-white/10 cursor-pointer" title="Duplicate">
                    <Copy className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { if (window.confirm('Delete this record?')) deleteMutation.mutate(item._id); }}
                  className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
