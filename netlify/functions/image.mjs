import { store } from './_shared.mjs';
export default async (request) => {
  const slug = new URL(request.url).searchParams.get('slug') || '';
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return new Response('Not found', { status: 404 });
  const key = `images/${slug}`;
  const [bytes, metadata] = await Promise.all([store.get(key, { type: 'arrayBuffer' }), store.getMetadata(key)]);
  if (!bytes || !metadata) return new Response('Not found', { status: 404 });
  return new Response(bytes, { headers: {
    'content-type': metadata.metadata?.contentType || 'application/octet-stream',
    'cache-control': 'public, max-age=86400, stale-while-revalidate=604800',
    'x-content-type-options': 'nosniff',
  }});
};
