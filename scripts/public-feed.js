const origin = 'https://travel.westleylabs.com';
const fallbackImage = origin + '/og-image.jpg';

// Only public, non-signed assets are eligible for the public search and campaign feed.
function publicImage(value = '') {
  if (/^\/[a-z0-9_-]+\.(png|jpe?g|webp)$/i.test(value)) return value;
  if (/^https:\/\/images\.unsplash\.com\/photo-[a-z0-9-]+(\?(w=\d+|auto=format|fit=crop|q=\d+)(&(w=\d+|auto=format|fit=crop|q=\d+))*)?$/i.test(value)) return value;
  return fallbackImage;
}

function plain(value = '') {
  return /[<>]|:\/\/|\/\/|\b(data|blob):|[?&](sig|token|key)=/i.test(value) ? '' : value.trim();
}

export function publicFeed(entries, today = new Date().toISOString().slice(0, 10)) {
  const posts = Object.create(null);
  for (const [slug, meta] of entries) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 200 || posts[slug]) continue;
    // Older articles have a publication date and no explicit status.
    const date = meta.date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today ||
        !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) continue;
    if ((meta.status ?? 'published') !== 'published' || (meta.visibility ?? 'public') !== 'public' ||
        (meta.published ?? 'true') !== 'true' || (meta.draft ?? 'false') !== 'false' ||
        (meta.private ?? 'false') !== 'false') continue;
    const url = origin + '/blog/' + slug;
    if ([meta.canonical, meta.canonicalUrl, meta.url].some(value => value !== undefined && value !== url)) continue;
    const title = plain(meta.title);
    if (!title || title.length > 200) continue;
    posts[slug] = {
      title, description: plain(meta.description || meta.excerpt),
      image: publicImage(meta.image), date,
      author: plain(meta.author), category: plain(meta.category), url,
    };
  }
  return posts;
}

export function parseFrontmatter(content) {
    const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n/;
    const match = content.match(frontmatterRegex);

    if (!match) {
        return {};
    }

    const frontmatterText = match[1];
    const frontmatter = Object.create(null);
    const lines = frontmatterText.split('\n');

    lines.forEach(line => {
        const colonIndex = line.indexOf(':');
        if (colonIndex > 0) {
            const key = line.substring(0, colonIndex).trim();
            let value = line.substring(colonIndex + 1).trim();

            // Remove quotes if present
            if (value.length > 1 && (value[0] === '"' || value[0] === "'") && value[0] === value[value.length - 1]) {
                value = value.slice(1, -1);
            }

            if (Object.hasOwn(frontmatter, key)) throw new Error("Duplicate article metadata field: " + key);
            frontmatter[key] = value;
        }
    });

    return frontmatter;
}
