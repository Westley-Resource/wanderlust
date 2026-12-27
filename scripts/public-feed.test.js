import { describe, expect, it } from 'vitest';
import { publicFeed } from './public-feed.js';

const article = { title: 'Rome', date: '2026-04-01' };
const generate = (...entries) => publicFeed(entries, '2026-04-01');

describe('public Travel metadata', () => {
  it('keeps one canonical URL for each published slug, including legacy articles', () => {
    const feed = generate(['rome', article], ['rome', { ...article, title: 'Duplicate' }],
      ['../bad', article], ['new', { ...article, status: 'published' }]);
    expect(Object.keys(feed)).toEqual(['rome', 'new']);
    expect(feed.rome).toMatchObject({ title: 'Rome', url: 'https://travel.westleylabs.com/blog/rome' });
  });

  it.each([{ draft: 'true' }, { published: 'false' }, { private: 'true' }, { status: 'archived' },
    { visibility: 'private' }, { date: '2026-04-02' }, { date: '2026-02-31' }, { date: undefined },
    { canonical: 'https://example.org/rome' }, { url: 'https://travel.westleylabs.com/blog/paris' }])(
    'omits ineligible entries %o', fields => {
      expect(Object.keys(generate(['rome', { ...article, ...fields }]))).toHaveLength(0);
    });

  it('never emits private fields, media links or signed image parameters', () => {
    const feed = generate(['rome', { ...article, image: 'https://images.unsplash.com/photo-id?sig=secret',
      description: 'https://private.example/secret', media: 'secret', token: 'secret' }]);
    expect(feed.rome.image).toBe('https://travel.westleylabs.com/og-image.jpg');
    expect(JSON.stringify(feed)).not.toContain('secret');
  });
});
