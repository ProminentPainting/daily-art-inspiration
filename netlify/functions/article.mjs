import { store, escapeHtml, plainText, siteOrigin } from './_shared.mjs';
export default async (request) => {
  const slug = new URL(request.url).searchParams.get('slug') || '';
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return new Response('Not found', { status: 404 });
  const post = await store.get(`posts/${slug}.json`, { type: 'json' });
  if (!post || post.status !== 'published') return new Response('Not found', { status: 404 });
  const origin = siteOrigin(request), canonical = `${origin}/.netlify/functions/article?slug=${encodeURIComponent(slug)}`;
  const image = `${origin}/.netlify/functions/image?slug=${encodeURIComponent(slug)}`;
  const description = plainText(post.excerpt).slice(0, 300), safeTitle = escapeHtml(post.title);
  const safeDescription = escapeHtml(description), date = new Date(post.date).toISOString();
  const content = post.contentHtml || `<p>${safeDescription}</p>`, imageAlt = escapeHtml(post.altText);
  const labels = (post.labels || []).map((label) => `<span class="tag">${escapeHtml(label)}</span>`).join('');
  const palette = (post.palette || []).map((colour) => {
    const safe = /^#[0-9a-f]{3,8}$/i.test(colour) ? colour : '#dddddd';
    return `<span class="swatch"><i style="background:${safe}"></i>${escapeHtml(colour)}</span>`;
  }).join('');
  const structured = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description,
    datePublished: date, dateModified: post.updatedAt || date, image: [image], mainEntityOfPage: canonical,
    publisher: { '@type': 'Organization', name: 'Daily Art Inspiration' },
  }).replace(/</g, '\\u003c');
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle} | Daily Art Inspiration</title><meta name="description" content="${safeDescription}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="article"><meta property="og:title" content="${safeTitle}"><meta property="og:description" content="${safeDescription}"><meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="/assets/styles.css"><script type="application/ld+json">${structured}</script></head><body><header class="site-header"><a class="brand" href="/"><span class="brand-mark">DAI</span><span><strong>Daily Art</strong><small>INSPIRATION</small></span></a><nav><a href="/">Home</a><a href="/artworks.html">Artworks</a><a href="/movements.html">Movements &amp; Styles</a><a href="/about.html">About</a></nav></header><main class="article-wrap"><a class="back-link" href="/artworks.html">← All artworks</a><p class="eyebrow">${escapeHtml(post.movement || post.postType || 'Gallery feature')} · ${new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p><h1>${safeTitle}</h1><p class="article-lede">${safeDescription}</p><figure class="article-image"><img src="${image}" alt="${imageAlt}" loading="eager"><figcaption>${imageAlt}</figcaption></figure><article class="prose">${content}</article>${palette ? `<section class="palette"><h2>Colour notes</h2><div class="swatches">${palette}</div></section>` : ''}<div class="article-tags">${labels}</div><a class="button button-outline" href="/artworks.html">Return to the gallery</a></main><footer class="site-footer"><span>DAILY ART INSPIRATION</span><p>Original artwork, visual ideas and a daily moment of inspiration.</p><small>© ${new Date().getFullYear()} Daily Art Inspiration</small></footer></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } });
};
