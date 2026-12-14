import mongoose from 'mongoose';

const codingStatSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, unique: true, lowercase: true, index: true },
    username: { type: String, default: '' },
    profileUrl: { type: String, default: '' },
    isOfficial: { type: Boolean, default: true },
    disclaimer: { type: String, default: '' },
    totalSolved: { type: Number, default: null },
    easySolved: { type: Number, default: null },
    mediumSolved: { type: Number, default: null },
    hardSolved: { type: Number, default: null },
    acceptanceRate: { type: Number, default: null },
    ranking: { type: Number, default: null },
    contestRating: { type: Number, default: null },
    currentStreak: { type: Number, default: null },
    longestStreak: { type: Number, default: null },
    activeDays: { type: Number, default: null },
    badges: { type: [mongoose.Schema.Types.Mixed], default: [] },
    languageDistribution: { type: [mongoose.Schema.Types.Mixed], default: [] },
    topicDistribution: { type: [mongoose.Schema.Types.Mixed], default: [] },
    submissionCalendar: { type: mongoose.Schema.Types.Mixed, default: {} },
    recentActivity: { type: [mongoose.Schema.Types.Mixed], default: [] },
    monthlyProgress: { type: [mongoose.Schema.Types.Mixed], default: [] },
    goals: { type: mongoose.Schema.Types.Mixed, default: {} },
    rawSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    lastSyncedAt: { type: Date },
    stale: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const CodingStat = mongoose.model('CodingStat', codingStatSchema);
