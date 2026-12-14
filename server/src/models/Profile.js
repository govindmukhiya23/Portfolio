import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, default: 'M Govind Mukhiya' },
    primaryTitle: { type: String, default: 'Full-Stack Developer | AI & Automation Enthusiast' },
    alternativeTitles: { type: [String], default: [] },
    location: { type: String, default: 'Hyderabad, Telangana, India' },
    graduation: { type: String, default: 'B.Tech CSE (AI & ML), 2026' },
    summary: { type: String, default: '' },
    aboutStory: { type: String, default: '' },
    philosophy: { type: String, default: '' },
    careerGoals: { type: String, default: '' },
    learningNow: { type: [String], default: [] },
    interests: { type: [String], default: [] },
    availabilityStatus: { type: String, default: 'Open to Full-Time & Internship Opportunities' },
    availableForHire: { type: Boolean, default: true },
    avatarUrl: { type: String, default: '' },
    email: { type: String, default: '' },
    socialLinks: {
      github: { type: String, default: 'https://github.com/govindmukhiya23' },
      linkedin: { type: String, default: '' },
      leetcode: { type: String, default: 'https://leetcode.com/u/govind2304/' },
      twitter: { type: String, default: '' },
      website: { type: String, default: '' }
    }
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
