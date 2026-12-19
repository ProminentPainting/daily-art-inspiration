import { store } from './_shared.mjs';

export default async (request) => {
  const slug = new URL(request.url).searchParams.get('slug') || '';
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return new Response('Not found', { status: 404 });

  try {
    const entry = await store.getWithMetadata('images/' + slug, {
      type: 'stream',
      consistency: 'strong',
    });
    if (!entry?.data) return new Response('Image not found', { status: 404 });

    return new Response(entry.data, {
      headers: {
        'content-type': entry.metadata?.contentType || 'image/png',
        'cache-control': 'public, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Image retrieval failed:', slug, error);
    return new Response('Image temporarily unavailable', {
      status: 500,
      headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' },
    });
  }
};
