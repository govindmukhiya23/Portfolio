import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number')
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  company: z.string().trim().max(140).optional().default(''),
  subject: z.string().trim().min(3).max(200),
  opportunityType: z
    .enum(['Full-time job', 'Internship', 'Freelance', 'Collaboration', 'Research', 'General inquiry'])
    .default('General inquiry'),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional() // honeypot anti-spam
});

export const analyticsEventSchema = z.object({
  eventType: z.enum([
    'page_view',
    'project_view',
    'resume_download',
    'github_click',
    'demo_click',
    'contact_submit'
  ]),
  path: z.string().max(300).optional().default('/'),
  targetSlug: z.string().max(160).optional().default(''),
  referrer: z.string().max(500).optional().default(''),
  visitorId: z.string().trim().max(128).optional().default('')
});

export const visitorIdentifySchema = z.object({
  visitorId: z.string().trim().min(6).max(128),
  path: z.string().max(300).optional().default('/')
});

export const visitorNameSchema = z.object({
  visitorId: z.string().trim().min(6).max(128),
  name: z.string().trim().min(1).max(80)
});
