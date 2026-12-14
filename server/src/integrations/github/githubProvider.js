import { BaseProvider } from '../providers/baseProvider.js';
import { GithubRepository } from '../../models/GithubRepository.js';
import { CodingStat } from '../../models/CodingStat.js';
import { Activity } from '../../models/Activity.js';
import { ImportQueue } from '../../models/Sync.js';
import { Project } from '../../models/Project.js';
import { applySyncUpdate } from '../../models/syncMeta.js';

const GITHUB_API = 'https://api.github.com';

async function ghFetch(path, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'govind-portfolio-v2'
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${GITHUB_API}${path}`, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${res.status}: ${text.slice(0, 180)}`);
  }
  return res.json();
}

async function fetchContributionCalendar(username, token) {
  if (!token) return null;
  try {
    const query = `query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }`;
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'govind-portfolio-v2'
      },
      body: JSON.stringify({ query, variables: { login: username } })
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.user?.contributionsCollection?.contributionCalendar || null;
  } catch {
    return null;
  }
}

export class GithubProvider extends BaseProvider {
  constructor() {
    super('github', 'GitHub');
  }

  getCapabilities() {
    return {
      profile: true,
      projects: true,
      certifications: false,
      statistics: true,
      webhooks: true
    };
  }

  async fetchProfile(account, token) {
    const username = account?.username || 'govindmukhiya23';
    return ghFetch(`/users/${encodeURIComponent(username)}`, token);
  }

  async fetchProjects(account, token) {
    const username = account?.username || 'govindmukhiya23';
    return ghFetch(`/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=owner`, token);
  }

  async sync(account, token) {
    const username = account?.username || 'govindmukhiya23';
    const [profile, repos, calendar] = await Promise.all([
      this.fetchProfile(account, token),
      this.fetchProjects(account, token),
      fetchContributionCalendar(username, token)
    ]);

    let added = 0;
    let updated = 0;
    const langCounts = {};

    for (const repo of repos) {
      if (repo.private) continue; // Private repos must never become public automatically
      if (repo.language) {
        langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
      }

      const existingRepo = await GithubRepository.findOne({ repoId: String(repo.id) });
      const repoPayload = {
        repoId: String(repo.id),
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description || '',
        htmlUrl: repo.html_url,
        homepage: repo.homepage || '',
        language: repo.language || '',
        topics: Array.isArray(repo.topics) ? repo.topics : [],
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        isFork: Boolean(repo.fork),
        isPrivate: Boolean(repo.private),
        repoCreatedAt: repo.created_at ? new Date(repo.created_at) : null,
        repoUpdatedAt: repo.updated_at ? new Date(repo.updated_at) : null,
        pushedAt: repo.pushed_at ? new Date(repo.pushed_at) : null,
        lastSyncedAt: new Date()
      };

      if (!existingRepo) {
        await GithubRepository.create(repoPayload);
        added++;
        if (!repo.fork) {
          await Activity.updateOne(
            { sourceProvider: 'github', externalId: String(repo.id), activityType: 'github_repo' },
            {
              $setOnInsert: {
                title: `Published GitHub repository: ${repo.name}`,
                description: repo.description || 'New public repository on GitHub.',
                sourceUrl: repo.html_url,
                occurredAt: repo.created_at ? new Date(repo.created_at) : new Date(),
                isPublic: true
              }
            },
            { upsert: true }
          );
        }
      } else {
        Object.assign(existingRepo, repoPayload);
        await existingRepo.save();
        updated++;
      }

      // If linked to an existing Project, update stars/forks respecting manualOverrides
      const linkedProject = await Project.findOne({ sourceProvider: 'github', externalId: String(repo.id) });
      if (linkedProject) {
        applySyncUpdate(linkedProject, {
          metrics: { ...linkedProject.metrics, stars: repo.stargazers_count || 0, forks: repo.forks_count || 0 }
        }, ['metrics']);
        await linkedProject.save();
      } else if (
        account?.publicationMode === 'approval_required' &&
        !repo.fork &&
        repo.description
      ) {
        await ImportQueue.updateOne(
          { provider: 'github', externalId: String(repo.id), targetCollection: 'projects' },
          {
            $setOnInsert: {
              title: repo.name,
              status: 'pending',
              payload: {
                title: repo.name.replace(/[-_]/g, ' '),
                slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                tagline: repo.description || '',
                overview: repo.description || '',
                githubUrl: repo.html_url,
                liveUrl: repo.homepage || '',
                techStack: [repo.language, ...(repo.topics || [])].filter(Boolean),
                sourceProvider: 'github',
                externalId: String(repo.id),
                sourceUrl: repo.html_url
              }
            }
          },
          { upsert: true }
        );
      }
    }

    const totalLangs = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
    const languageDistribution = Object.entries(langCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / totalLangs) * 100)
      }));

    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    await CodingStat.findOneAndUpdate(
      { provider: 'github' },
      {
        provider: 'github',
        username,
        profileUrl: profile.html_url,
        isOfficial: true,
        disclaimer: '',
        totalSolved: profile.public_repos ?? repos.length,
        ranking: totalStars,
        languageDistribution,
        submissionCalendar: calendar || {},
        rawSnapshot: {
          publicRepos: profile.public_repos,
          followers: profile.followers,
          following: profile.following,
          avatarUrl: profile.avatar_url,
          bio: profile.bio,
          totalStars,
          totalContributions: calendar?.totalContributions ?? null
        },
        lastSyncedAt: new Date(),
        stale: false
      },
      { upsert: true, new: true }
    );

    return { processed: repos.length, added, updated };
  }
}
