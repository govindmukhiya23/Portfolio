import mongoose from 'mongoose';

const themeSettingSchema = new mongoose.Schema(
  {
    defaultTheme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
    primaryAccent: { type: String, default: '#6366f1' },
    secondaryAccent: { type: String, default: '#22d3ee' },
    darkTokens: { type: mongoose.Schema.Types.Mixed, default: {} },
    lightTokens: { type: mongoose.Schema.Types.Mixed, default: {} },
    typographyPreset: { type: String, default: 'Space Grotesk + Inter' },
    borderStyle: { type: String, default: 'subtle' },
    cardStyle: { type: String, default: 'elevated' },
    navbarStyle: { type: String, default: 'split-glass' },
    buttonStyle: { type: String, default: 'pill' }
  },
  { timestamps: true }
);

const animationSettingSchema = new mongoose.Schema(
  {
    presets: { type: mongoose.Schema.Types.Mixed, default: {} },
    globalEnabled: { type: Boolean, default: true },
    mobileReduced: { type: Boolean, default: true },
    speedMultiplier: { type: Number, default: 1 },
    particleDensity: { type: Number, default: 1 }
  },
  { timestamps: true }
);

const siteSettingSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'M Govind Mukhiya' },
    tagline: { type: String, default: 'Full-Stack Developer | AI & Automation Enthusiast' },
    logoText: { type: String, default: 'GM' },
    logoUrl: { type: String, default: '' },
    faviconUrl: { type: String, default: '' },
    footerText: { type: String, default: 'Built with React, Node.js, and MongoDB.' },
    analyticsEnabled: { type: Boolean, default: true },
    seo: {
      defaultTitle: { type: String, default: 'M Govind Mukhiya — Full-Stack Developer & AI Enthusiast' },
      defaultDescription: { type: String, default: '' },
      ogImage: { type: String, default: '' }
    },
    navigation: { type: [mongoose.Schema.Types.Mixed], default: [] },
    linkedinPosts: { type: [mongoose.Schema.Types.Mixed], default: [] }
  },
  { timestamps: true }
);

const pageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true },
    title: { type: String, required: true },
    metaDescription: { type: String, default: '' },
    heroTitle: { type: String, default: '' },
    heroSubtitle: { type: String, default: '' },
    isVisible: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const sectionSchema = new mongoose.Schema(
  {
    pageSlug: { type: String, required: true, index: true },
    key: { type: String, required: true },
    title: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    config: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export const ThemeSetting = mongoose.model('ThemeSetting', themeSettingSchema);
export const AnimationSetting = mongoose.model('AnimationSetting', animationSettingSchema);
export const SiteSetting = mongoose.model('SiteSetting', siteSettingSchema);
export const Page = mongoose.model('Page', pageSchema);
export const Section = mongoose.model('Section', sectionSchema);
