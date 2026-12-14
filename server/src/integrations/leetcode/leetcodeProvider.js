import { BaseProvider } from '../providers/baseProvider.js';
import { CodingStat } from '../../models/CodingStat.js';
import { Activity } from '../../models/Activity.js';

const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql';

const USER_QUERY = `
query getUserProfile($username: String!) {
  matchedUser(username: $username) {
    username
    profile {
      ranking
      userAvatar
      realName
    }
    submitStats: submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
        submissions
      }
    }
    badges {
      id
      displayName
      icon
    }
    userCalendar {
      streak
      totalActiveDays
      submissionCalendar
    }
  }
  userContestRanking(username: $username) {
    rating
    globalRanking
    attendedContestsCount
  }
  recentAcSubmissionList(username: $username, limit: 10) {
    id
    title
    titleSlug
    timestamp
    lang
  }
}
`;

export class LeetcodeProvider extends BaseProvider {
  constructor() {
    super('leetcode', 'LeetCode');
  }

  getCapabilities() {
    return {
      profile: true,
      projects: false,
      certifications: false,
      statistics: true,
      webhooks: false
    };
  }

  async sync(account) {
    const username = account?.username || 'govind2304';
    const res = await fetch(LEETCODE_GRAPHQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'govind-portfolio-v2'
      },
      body: JSON.stringify({
        query: USER_QUERY,
        variables: { username }
      })
    });

    if (!res.ok) {
      throw new Error(`LeetCode public GraphQL returned ${res.status}`);
    }

    const json = await res.json();
    const user = json?.data?.matchedUser;
    if (!user) {
      throw new Error(`LeetCode user "${username}" not found or endpoint unavailable`);
    }

    const ac = user.submitStats?.acSubmissionNum || [];
    const byDiff = Object.fromEntries(ac.map(item => [item.difficulty, item]));
    const totalSolved = byDiff.All?.count ?? null;
    const easySolved = byDiff.Easy?.count ?? null;
    const mediumSolved = byDiff.Medium?.count ?? null;
    const hardSolved = byDiff.Hard?.count ?? null;

    let calendarObj = {};
    try {
      calendarObj = user.userCalendar?.submissionCalendar
        ? JSON.parse(user.userCalendar.submissionCalendar)
        : {};
    } catch {
      calendarObj = {};
    }

    const recentActivity = (json?.data?.recentAcSubmissionList || []).map(sub => ({
      id: sub.id,
      title: sub.title,
      slug: sub.titleSlug,
      lang: sub.lang,
      timestamp: Number(sub.timestamp) * 1000
    }));

    const stat = await CodingStat.findOneAndUpdate(
      { provider: 'leetcode' },
      {
        provider: 'leetcode',
        username,
        profileUrl: `https://leetcode.com/u/${username}/`,
        isOfficial: false,
        disclaimer:
          'Unofficial public LeetCode GraphQL endpoint. May be rate-limited or unstable; manual import fallback is supported.',
        totalSolved,
        easySolved,
        mediumSolved,
        hardSolved,
        ranking: user.profile?.ranking ?? null,
        contestRating: json?.data?.userContestRanking?.rating
          ? Math.round(json.data.userContestRanking.rating)
          : null,
        currentStreak: user.userCalendar?.streak ?? null,
        activeDays: user.userCalendar?.totalActiveDays ?? null,
        badges: user.badges || [],
        submissionCalendar: calendarObj,
        recentActivity,
        rawSnapshot: {
          attendedContestsCount: json?.data?.userContestRanking?.attendedContestsCount ?? null,
          globalRanking: json?.data?.userContestRanking?.globalRanking ?? null
        },
        lastSyncedAt: new Date(),
        stale: false
      },
      { upsert: true, new: true }
    );

    if (totalSolved && totalSolved > 0) {
      await Activity.updateOne(
        { sourceProvider: 'leetcode', externalId: `milestone-${Math.floor(totalSolved / 50) * 50}`, activityType: 'coding_milestone' },
        {
          $setOnInsert: {
            title: `LeetCode: ${totalSolved} problems solved`,
            description: `Easy: ${easySolved ?? 0}, Medium: ${mediumSolved ?? 0}, Hard: ${hardSolved ?? 0}`,
            sourceUrl: `https://leetcode.com/u/${username}/`,
            occurredAt: new Date(),
            isPublic: true
          }
        },
        { upsert: true }
      );
    }

    return { processed: 1, added: 0, updated: 1, stat };
  }
}
