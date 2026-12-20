import { getAllPosts, siteOrigin } from './_shared.mjs';
export default async (request) => {
  const origin = siteOrigin(request), posts = await getAllPosts();
  const urls = [`<url><loc>${origin}/</loc></url>`, `<url><loc>${origin}/artworks.html</loc></url>`, `<url><loc>${origin}/movements.html</loc></url>`, ...posts.map((post) => `<url><loc>${origin}/.netlify/functions/article?slug=${encodeURIComponent(post.slug)}</loc><lastmod>${new Date(post.updatedAt || post.date).toISOString()}</lastmod></url>`) ].join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=900' } });
};
