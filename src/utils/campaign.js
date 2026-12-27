// Attribution lasts for one article view only. Never persist the campaign ID.
export function articleCampaign(pathname, search) {
  if (!/^\/blog\/[a-z0-9]+(-[a-z0-9]+)*\/?$/.test(pathname)) return null;
  const ids = new URLSearchParams(search).getAll('cid');
  return ids.length === 1 && /^[a-f0-9]{8}$/.test(ids[0]) ? ids[0] : null;
}

export function tagArticleLinks(campaignId) {
  const originals = new Map();
  for (const link of document.querySelectorAll('article a[href]')) {
    if (!URL.canParse(link.href)) continue;
    const url = new URL(link.href);
    if (url.origin !== 'https://gubbu-api.westleylabs.com' || url.username || url.password ||
        !/^\/go\/(flights|hotels|activities|amazon|rakuten|barometer)$/.test(url.pathname) ||
        url.searchParams.has('cid')) continue;
    originals.set(link, link.href);
    url.searchParams.set('cid', campaignId);
    link.href = url.href;
  }
  return () => {
    for (const [link, href] of originals) link.href = href;
  };
}

// BlogPost is lazy-loaded. Bind after the article has mounted and undo tags on revocation.
export function watchArticleLinks(campaignId) {
  let restore;
  function refresh() {
    restore?.();
    restore = localStorage.getItem('travel-metrics') === 'yes' ? tagArticleLinks(campaignId) : null;
  }
  refresh();
  window.addEventListener('travel-metrics-change', refresh);
  window.addEventListener('storage', refresh);
  return () => {
    restore?.();
    window.removeEventListener('travel-metrics-change', refresh);
    window.removeEventListener('storage', refresh);
  };
}
