function decodeEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

function getMeta(html, attrName, attrValue) {
  const re1 = new RegExp(`<meta[^>]+${attrName}=["']${attrValue}["'][^>]+content=["']([^"']*)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+${attrName}=["']${attrValue}["']`, 'i');
  const match = html.match(re1) || html.match(re2);
  return match ? decodeEntities(match[1]) : '';
}

export function extractOpenGraph(html, sourceUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle =
    getMeta(html, 'property', 'og:title') ||
    getMeta(html, 'name', 'twitter:title') ||
    (titleMatch ? decodeEntities(titleMatch[1]) : '');

  const description =
    getMeta(html, 'property', 'og:description') ||
    getMeta(html, 'name', 'twitter:description') ||
    getMeta(html, 'name', 'description');

  const image =
    getMeta(html, 'property', 'og:image') ||
    getMeta(html, 'name', 'twitter:image');

  const tag =
    getMeta(html, 'property', 'article:tag') ||
    (sourceUrl.includes('linkedin.com') ? 'LinkedIn' : 'Featured');

  const isAuthWall =
    !rawTitle ||
    /^(sign in|join linkedin|linkedin login|security verification)/i.test(rawTitle) ||
    (rawTitle.toLowerCase() === 'linkedin' && !description);

  return {
    isAuthWall,
    post: {
      title: isAuthWall ? '' : rawTitle.replace(/\s*\|\s*LinkedIn$/i, '').slice(0, 140),
      description: isAuthWall ? '' : description.slice(0, 260),
      image: isAuthWall ? '' : image,
      link: sourceUrl,
      tag: tag || 'LinkedIn'
    }
  };
}
