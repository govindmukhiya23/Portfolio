import { useState } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Send } from 'lucide-react';
import { CipherReveal, CurvedInput, ShatterType } from '../../animations';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import { SeoHead } from '../../components/common/StateFeedback';

const OPPORTUNITY_TYPES = ['Full-time job', 'Internship', 'Freelance', 'Collaboration', 'Research', 'General inquiry'];
const FORMSPREE_ENDPOINT = import.meta.env.VITE_FORMSPREE_ENDPOINT || 'https://formspree.io/f/mzzzkkvb';

export default function ContactPage() {
  const { profile } = usePortfolio();
  const { theme } = useTheme();
  const [status, setStatus] = useState({ type: '', message: '' });
  const [quickEmail, setQuickEmail] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: { opportunityType: 'Full-time job' }
  });

  const onSubmit = async values => {
    if (values.website) return;
    setStatus({ type: '', message: '' });

    const [dbResult, formspreeResult] = await Promise.allSettled([
      api.post('/contact', values),
      axios.post(
        FORMSPREE_ENDPOINT,
        {
          name: values.name,
          email: values.email,
          company: values.company || '',
          opportunityType: values.opportunityType,
          subject: values.subject,
          message: values.message,
          _subject: `[Portfolio Contact] ${values.opportunityType}: ${values.subject}`
        },
        { headers: { Accept: 'application/json' } }
      )
    ]);

    const dbOk = dbResult.status === 'fulfilled';
    const mailOk = formspreeResult.status === 'fulfilled';

    if (dbOk || mailOk) {
      setStatus({
        type: 'success',
        message:
          dbOk && mailOk
            ? 'Message sent to email and saved to dashboard. Thank you for reaching out!'
            : dbOk
              ? 'Message saved to dashboard (email delivery via Formspree failed).'
              : 'Email sent via Formspree (dashboard save failed).'
      });
      reset();
      setQuickEmail('');
    } else {
      setStatus({
        type: 'error',
        message:
          dbResult.reason?.response?.data?.message ||
          formspreeResult.reason?.response?.data?.error ||
          'Unable to send message. Please try again.'
      });
    }
  };

  return (
    <div className="space-y-12 pb-12 max-w-5xl mx-auto">
      <SeoHead title="Contact" description="Get in touch with M Govind Mukhiya for software engineering roles, internships, or AI collaborations." />

      <div className="space-y-2">
        <CipherReveal text="Get in Touch" as="h1" className="font-display text-3xl sm:text-5xl font-bold" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {profile?.availabilityStatus || 'Open to Full-Time & Internship Opportunities'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <ShatterType text="Direct Channels" as="h2" className="font-display text-xl font-bold" />
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{profile?.email || 'govindmukhiya23@gmail.com'}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{profile?.location || 'Hyderabad, Telangana, India'}</span>
              </div>
              {profile?.socialLinks?.github && (
                <a href={profile.socialLinks.github} target="_blank" rel="noreferrer noopener" className="flex items-center gap-3 hover:underline">
                  <Github className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>GitHub: govindmukhiya23</span>
                </a>
              )}
              {profile?.socialLinks?.linkedin && (
                <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer noopener" className="flex items-center gap-3 hover:underline">
                  <Linkedin className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>LinkedIn Profile</span>
                </a>
              )}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-6 space-y-3">
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Quick Email Prefill</p>
            <CurvedInput
              value={quickEmail}
              onChange={val => {
                setQuickEmail(val);
                setValue('email', val);
              }}
              onSubmit={val => setValue('email', val)}
              placeholder="you@company.com"
              buttonText="Prefill"
              theme={theme}
              bend={16}
              height={54}
              width="100%"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 space-y-5">
          <ShatterType text="Send a Message" as="h2" className="font-display text-xl font-bold" />

          <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Name *</label>
              <input
                {...register('name', { required: 'Name is required', minLength: 2 })}
                className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
                style={{ borderColor: 'var(--border-subtle)' }}
                placeholder="Recruiter or Collaborator"
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email *</label>
              <input
                type="email"
                {...register('email', { required: 'Valid email is required' })}
                className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
                style={{ borderColor: 'var(--border-subtle)' }}
                placeholder="you@company.com"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Company / Organization</label>
              <input
                {...register('company')}
                className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
                style={{ borderColor: 'var(--border-subtle)' }}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Opportunity Type</label>
              <select
                {...register('opportunityType')}
                className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-elevated)' }}
              >
                {OPPORTUNITY_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Subject *</label>
            <input
              {...register('subject', { required: 'Subject is required', minLength: 3 })}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
              style={{ borderColor: 'var(--border-subtle)' }}
              placeholder="Role, project, or inquiry subject"
            />
            {errors.subject && <p className="text-xs text-red-400 mt-1">{errors.subject.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Message *</label>
            <textarea
              rows={5}
              {...register('message', { required: 'Message must be at least 10 characters', minLength: 10 })}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent text-sm"
              style={{ borderColor: 'var(--border-subtle)' }}
              placeholder="Share details about the role or collaboration..."
            />
            {errors.message && <p className="text-xs text-red-400 mt-1">{errors.message.message}</p>}
          </div>

          {status.message && (
            <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${status.type === 'success' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-full text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
