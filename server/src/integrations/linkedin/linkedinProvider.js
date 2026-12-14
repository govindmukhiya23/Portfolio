import { BaseProvider } from '../providers/baseProvider.js';
import { env } from '../../config/env.js';
import { SiteSetting } from '../../models/Settings.js';
import { Activity } from '../../models/Activity.js';
import { assertSafeExternalUrl } from '../../utils/ssrf.js';

function parseRssItems(xml) {
  const items = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const block of itemMatches.slice(0, 12)) {
    const pick = tag => {
      const m = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
      return m ? m[1].trim() : '';
    };
    const imgMatch =
      block.match(/<media:content[^>]+url=["']([^"']+)["']/i) ||
      block.match(/<enclosure[^>]+url=["']([^"']+)["']/i) ||
      block.match(/<img[^>]+src=["']([^"']+)["']/i);
    const title = pick('title').replace(/<[^>]+>/g, '');
    const description = pick('description').replace(/<[^>]+>/g, '').slice(0, 220);
    const link = pick('link');
    if (title || description) {
      items.push({
        title: title || description.slice(0, 72),
        description,
        link,
        image: imgMatch ? imgMatch[1] : '',
        tag: 'LinkedIn'
      });
    }
  }
  return items;
}

async function mergePostsToSite(newPosts) {
  if (!newPosts.length) return { added: 0 };
  const site = (await SiteSetting.findOne()) || (await SiteSetting.create({}));
  const existing = Array.isArray(site.linkedinPosts) ? [...site.linkedinPosts] : [];
  const seen = new Set(existing.map(p => p.link || p.title));
  let added = 0;

  for (const post of newPosts) {
    const key = post.link || post.title;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    existing.unshift(post);
    added++;
    await Activity.updateOne(
      { sourceProvider: 'linkedin', externalId: key, activityType: 'portfolio_update' },
      {
        $setOnInsert: {
          title: `LinkedIn Post: ${post.title}`,
          description: post.description || '',
          sourceUrl: post.link || '',
          occurredAt: new Date(),
          isPublic: true
        }
      },
      { upsert: true }
    );
  }

  if (added > 0) {
    site.linkedinPosts = existing.slice(0, 20);
    await site.save();
  }
  return { added };
}

export class LinkedinProvider extends BaseProvider {
  constructor() {
    super('linkedin', 'LinkedIn');
  }

  getCapabilities() {
    return {
      profile: Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET),
      projects: false,
      certifications: false,
      statistics: false,
      webhooks: false
    };
  }

  getSupportReport() {
    return {
      supported: [
        'Daily 08:00 AM sync via authorized LinkedIn API token (r_member_social) or configured RSS/JSON feed URL',
        'Basic OpenID Connect profile (name, picture where granted)',
        'LinkedIn Data Export import (JSON)',
        'Manual post, certificate, and project management in Admin'
      ],
      unsupported: [
        'Automated scraping of LinkedIn without authorized API or feed bridge',
        'Session cookie authentication (explicitly prohibited)'
      ],
      oauthConfigured: Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET)
    };
  }

  async sync(account, accessToken) {
    if (account?.feedUrl) {
      const safeUrl = await assertSafeExternalUrl(account.feedUrl);
      const res = await fetch(safeUrl, { headers: { 'User-Agent': 'govind-portfolio-v2' } });
      if (!res.ok) throw new Error(`LinkedIn feed returned ${res.status}`);
      const contentType = res.headers.get('content-type') || '';
      const body = await res.text();
      let parsed = [];
      if (contentType.includes('json') || body.trim().startsWith('[') || body.trim().startsWith('{')) {
        const json = JSON.parse(body);
        const list = Array.isArray(json) ? json : json.items || json.posts || [];
        parsed = list.map(item => ({
          title: item.title || '',
          description: item.description || item.summary || '',
          link: item.link || item.url || '',
          image: item.image || item.thumbnail || '',
          tag: item.tag || 'LinkedIn'
        }));
      } else {
        parsed = parseRssItems(body);
      }
      const { added } = await mergePostsToSite(parsed);
      return { processed: parsed.length, added, updated: 0, note: `Synced ${parsed.length} feed posts (${added} new)` };
    }

    if (!accessToken) {
      return {
        processed: 0,
        added: 0,
        updated: 0,
        note: 'No LinkedIn OAuth token or RSS/JSON feedUrl configured. Configure one in Admin -> Integrations to enable 08:00 AM daily post scanning.'
      };
    }

    const userRes = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!userRes.ok) {
      throw new Error(`LinkedIn userinfo failed (${userRes.status}). Token may be expired.`);
    }
    const profile = await userRes.json();

    const postsRes = await fetch(
      `https://api.linkedin.com/rest/posts?q=author&author=${encodeURIComponent(`urn:li:person:${profile.sub}`)}&count=10`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'LinkedIn-Version': '202401',
          'X-Restli-Protocol-Version': '2.0.0'
        }
      }
    );

    if (!postsRes.ok) {
      return {
        processed: 1,
        added: 0,
        updated: 0,
        note: `Synced basic profile (${profile.name}), but LinkedIn Posts API returned ${postsRes.status} (r_member_social scope required).`
      };
    }

    const postsJson = await postsRes.json();
    const elements = postsJson.elements || [];
    const normalized = elements.map(p => ({
      title: (p.commentary || '').split('\n')[0]?.slice(0, 90) || 'LinkedIn Update',
      description: (p.commentary || '').slice(0, 220),
      link: p.id ? `https://www.linkedin.com/feed/update/${p.id}/` : account?.profileUrl || '',
      image: '',
      tag: 'LinkedIn'
    }));
    const { added } = await mergePostsToSite(normalized);
    return { processed: normalized.length, added, updated: 0, note: `Fetched ${normalized.length} LinkedIn posts (${added} new)` };
  }
}
