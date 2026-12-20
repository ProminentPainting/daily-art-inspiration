import { getAllPosts, siteOrigin, escapeHtml, plainText } from './_shared.mjs';
export default async (request) => {
  const origin = siteOrigin(request), posts = await getAllPosts();
  const items = posts.map((post) => `<item><title>${escapeHtml(post.title)}</title><link>${origin}/.netlify/functions/article?slug=${encodeURIComponent(post.slug)}</link><guid>${origin}/.netlify/functions/article?slug=${encodeURIComponent(post.slug)}</guid><pubDate>${new Date(post.date).toUTCString()}</pubDate><description>${escapeHtml(plainText(post.excerpt))}</description></item>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Daily Art Inspiration</title><link>${origin}</link><description>Original artwork, visual ideas and a daily moment of inspiration.</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=900' } });
};
