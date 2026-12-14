import mongoose from 'mongoose';

const githubRepositorySchema = new mongoose.Schema(
  {
    repoId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    fullName: { type: String, required: true },
    description: { type: String, default: '' },
    htmlUrl: { type: String, required: true },
    homepage: { type: String, default: '' },
    language: { type: String, default: '' },
    languages: { type: mongoose.Schema.Types.Mixed, default: {} },
    topics: { type: [String], default: [] },
    stars: { type: Number, default: 0 },
    forks: { type: Number, default: 0 },
    isFork: { type: Boolean, default: false },
    isPrivate: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    approvedForPortfolio: { type: Boolean, default: false, index: true },
    repoCreatedAt: { type: Date },
    repoUpdatedAt: { type: Date },
    pushedAt: { type: Date },
    lastSyncedAt: { type: Date }
  },
  { timestamps: true }
);

export const GithubRepository = mongoose.model('GithubRepository', githubRepositorySchema);
