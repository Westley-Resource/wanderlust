import { afterEach, expect, it } from 'vitest';
import { articleCampaign, watchArticleLinks } from './campaign';

afterEach(() => {
  localStorage.clear();
  document.body.replaceChildren();
});

it('accepts a single opaque ID only on article routes', () => {
  expect(articleCampaign('/blog/rome', '?utm_source=facebook&cid=abc123de')).toBe('abc123de');
  for (const search of ['?cid=person@example.com', '?cid=abc123de&cid=abc123de', '?cid=', '?cid=ABC123DE']) {
    expect(articleCampaign('/blog/rome', search)).toBeNull();
  }
  expect(articleCampaign('/account', '?cid=abc123de')).toBeNull();
});

it('tags only first-party article redirects with consent and restores the originals', () => {
  const href = 'https://gubbu-api.westleylabs.com/go/flights?src=blog';
  document.body.innerHTML = `<article><a href="${href}">go</a><a href="https://other.example/go/flights">other</a></article><a href="${href}">outside</a>`;
  const [go, other, outside] = document.links;
  const stop = watchArticleLinks('abc123de');
  try {
    expect(go.href).toBe(href);
    localStorage.setItem('travel-metrics', 'yes');
    window.dispatchEvent(new Event('travel-metrics-change'));
    expect(go.href).toBe(href + '&cid=abc123de');
    expect(other.href).not.toContain('cid');
    expect(outside.href).toBe(href);
    localStorage.setItem('travel-metrics', 'no');
    window.dispatchEvent(new Event('storage'));
    expect(go.href).toBe(href);
  } finally { stop(); }
});
