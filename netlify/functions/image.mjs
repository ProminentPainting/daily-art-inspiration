import { store } from './_shared.mjs';

const TRUSTED_HOSTS = new Set(['prominentpainting.com', 'www.prominentpainting.com']);
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function trustedWordPressUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && TRUSTED_HOSTS.has(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

async function fetchSourceImage(post, slug) {
  const source = trustedWordPressUrl(post?.sourceMediaUrl);
  if (!source) return null;

  const upstream = await fetch(source, {
    headers: { accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif' },
    signal: AbortSignal.timeout(12000),
  });
  if (!upstream.ok) throw new Error('WordPress image fallback returned HTTP ' + upstream.status + '.');
  if (!trustedWordPressUrl(upstream.url || source.href)) throw new Error('Image fallback redirected outside ProminentPainting.com.');

  const contentType = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_TYPES.has(contentType)) throw new Error('WordPress image fallback returned an unsupported content type.');
  const declaredSize = Number(upstream.headers.get('content-length') || 0);
  if (declaredSize > MAX_IMAGE_BYTES) throw new Error('WordPress image fallback exceeds the 8 MB limit.');
  const bytes = await upstream.arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > MAX_IMAGE_BYTES) throw new Error('WordPress image fallback is empty or exceeds the 8 MB limit.');

  console.warn('Served artwork image from WordPress fallback:', slug);
  return new Response(bytes, {
    headers: {
      'content-type': contentType,
      'content-length': String(bytes.byteLength),
      'cache-control': 'public, max-age=300',
      'x-content-type-options': 'nosniff',
      'x-art-image-source': 'wordpress-fallback',
    },
  });
}

export default async (request) => {
  const slug = new URL(request.url).searchParams.get('slug') || '';
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return new Response('Not found', { status: 404 });

  let storageError = null;
  try {
    const entry = await store.getWithMetadata('images/' + slug, {
      type: 'arrayBuffer',
      consistency: 'strong',
    });
    if (entry?.data?.byteLength) {
      return new Response(entry.data, {
        headers: {
          'content-type': entry.metadata?.contentType || 'image/png',
          'content-length': String(entry.data.byteLength),
          'cache-control': 'public, max-age=31536000, immutable',
          'x-content-type-options': 'nosniff',
        },
      });
    }
  } catch (error) {
    storageError = error;
    console.error('Netlify image blob retrieval failed:', slug, error);
  }

  try {
    const post = await store.get('posts/' + slug + '.json', { type: 'json', consistency: 'strong' });
    const fallback = await fetchSourceImage(post, slug);
    if (fallback) return fallback;
  } catch (error) {
    console.error('WordPress image fallback failed:', slug, error);
    return new Response('Image temporarily unavailable', {
      status: 502,
      headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  return new Response(storageError ? 'Image storage unavailable' : 'Image not found', {
    status: storageError ? 502 : 404,
    headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' },
  });
};
