import { BaseProvider } from './baseProvider.js';
import { GithubProvider } from '../github/githubProvider.js';
import { LeetcodeProvider } from '../leetcode/leetcodeProvider.js';
import { LinkedinProvider } from '../linkedin/linkedinProvider.js';
import { CodingStat } from '../../models/CodingStat.js';

class CodeforcesProvider extends BaseProvider {
  constructor() {
    super('codeforces', 'Codeforces');
  }
  getCapabilities() {
    return { profile: true, projects: false, certifications: false, statistics: true, webhooks: false };
  }
  async sync(account) {
    if (!account?.username) throw new Error('Codeforces handle not configured');
    const res = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(account.username)}`);
    if (!res.ok) throw new Error(`Codeforces API returned ${res.status}`);
    const data = await res.json();
    if (data.status !== 'OK' || !data.result?.[0]) throw new Error(data.comment || 'Codeforces user not found');
    const u = data.result[0];
    await CodingStat.findOneAndUpdate(
      { provider: 'codeforces' },
      {
        provider: 'codeforces',
        username: account.username,
        profileUrl: `https://codeforces.com/profile/${account.username}`,
        isOfficial: true,
        contestRating: u.rating ?? null,
        ranking: u.maxRating ?? null,
        rawSnapshot: { rank: u.rank, maxRank: u.maxRank, contribution: u.contribution },
        lastSyncedAt: new Date(),
        stale: false
      },
      { upsert: true }
    );
    return { processed: 1, added: 0, updated: 1 };
  }
}

class LinkOnlyProvider extends BaseProvider {
  constructor(key, name, note) {
    super(key, name);
    this.note = note;
  }
  async sync() {
    return { processed: 0, added: 0, updated: 0, note: this.note };
  }
}

const PROVIDERS = new Map([
  ['github', new GithubProvider()],
  ['leetcode', new LeetcodeProvider()],
  ['linkedin', new LinkedinProvider()],
  ['codeforces', new CodeforcesProvider()],
  ['hackerrank', new LinkOnlyProvider('hackerrank', 'HackerRank', 'Profile link & manual stats import')],
  ['codechef', new LinkOnlyProvider('codechef', 'CodeChef', 'Profile link & manual stats import')],
  ['geeksforgeeks', new LinkOnlyProvider('geeksforgeeks', 'GeeksforGeeks', 'Profile link & manual stats import')],
  ['nxtwave', new LinkOnlyProvider('nxtwave', 'NxtWave', 'Manual import supported')],
  ['trailhead', new LinkOnlyProvider('trailhead', 'Salesforce Trailhead', 'Credential URL & manual badge import')],
  ['credly', new LinkOnlyProvider('credly', 'Credly', 'Credential URL & manual certificate import')],
  ['cisco', new LinkOnlyProvider('cisco', 'Cisco', 'Credential URL & manual certificate import')],
  ['devto', new LinkOnlyProvider('devto', 'Dev.to', 'Profile link & manual import')],
  ['medium', new LinkOnlyProvider('medium', 'Medium', 'Profile link & manual import')],
  ['kaggle', new LinkOnlyProvider('kaggle', 'Kaggle', 'Profile link & manual import')],
  ['youtube', new LinkOnlyProvider('youtube', 'YouTube', 'Profile link & manual import')]
]);

export function getProvider(key) {
  return PROVIDERS.get(String(key).toLowerCase()) || null;
}

export function listProviders() {
  return Array.from(PROVIDERS.values());
}
