const SITE = 'https://prominentpainting.com';
const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

function safeFilename(value) {
  const name = String(value || '').split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._-]/g, '-');
  return /^daily-art-[0-9]{4}-[0-9]{2}-[0-9]{2}-.+\\.(png|jpe?g|webp)$/i.test(name) ? name : '';
}

function authHeader() {
  const username = process.env.WP_USERNAME;
  const password = process.env.WP_APP_PASSWORD;
  if (!username || !password) return null;
  return 'Basic ' + Buffer.from(username + ':' + password.replace(/\\s/g, '')).toString('base64');
}

export default async (request) => {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  const expected = process.env.PUBLISH_TOKEN;
  if (!expected) return json({ error: 'Upload test is not configured.' }, 503);
  if ((request.headers.get('authorization') || '') !== 'Bearer ' + expected) {
    return json({ error: 'Unauthorised.' }, 401);
  }
  const authorization = authHeader();
  if (!authorization) return json({ error: 'WordPress credentials are not configured in Netlify.' }, 503);

  try {
    const form = await request.formData();
    const image = form.get('image');
    const filename = safeFilename(form.get('filename') || image?.name);
    const title = String(form.get('title') || '').trim();
    const caption = String(form.get('caption') || '').trim();
    const description = String(form.get('description') || '').trim();
    const altText = String(form.get('altText') || '').trim();

    if (!image || typeof image.arrayBuffer !== 'function') return json({ error: 'Image file is required.' }, 400);
    if (!filename) return json({ error: 'Use a dated daily-art filename ending in .png, .jpg, .jpeg or .webp.' }, 400);
    if (!TYPES.has(image.type)) return json({ error: 'Only PNG, JPEG and WebP images are accepted.' }, 415);
    if (!image.size || image.size > MAX_BYTES) return json({ error: 'Image must be between 1 byte and 8 MB.' }, 413);
    if (!title || !altText) return json({ error: 'Title and altText are required.' }, 400);

    const bytes = await image.arrayBuffer();
    const upload = await fetch(SITE + '/wp-json/wp/v2/media', {
      method: 'POST',
      headers: {
        authorization,
        'content-type': image.type,
        'content-disposition': 'attachment; filename="' + filename + '"'
      },
      body: bytes
    });
    const uploaded = await upload.json().catch(() => ({}));
    if (!upload.ok || !uploaded.id) {
      return json({ error: 'WordPress media upload failed.', status: upload.status, detail: uploaded.message || null }, 502);
    }

    const metadata = await fetch(SITE + '/wp-json/wp/v2/media/' + uploaded.id, {
      method: 'POST',
      headers: { authorization, 'content-type': 'application/json' },
      body: JSON.stringify({
        title,
        caption,
        description,
        alt_text: altText
      })
    });
    const updated = await metadata.json().catch(() => ({}));
    if (!metadata.ok) {
      return json({
        error: 'Image uploaded, but WordPress metadata update failed.',
        attachmentId: uploaded.id,
        sourceUrl: uploaded.source_url || null,
        metadataStatus: metadata.status,
        detail: updated.message || null,
        verified: false
      }, 502);
    }

    const check = await fetch(SITE + '/wp-json/wp/v2/media/' + uploaded.id + '?context=edit', {
      headers: { authorization }
    });
    const verified = await check.json().catch(() => ({}));
    const ok = check.ok &&
      verified.id === uploaded.id &&
      (verified.media_details?.file || '').endsWith(filename) &&
      verified.alt_text === altText &&
      (verified.title?.raw || verified.title?.rendered) &&
      (verified.caption?.raw || verified.caption?.rendered) !== undefined &&
      (verified.description?.raw || verified.description?.rendered) !== undefined;

    return json({
      ok: Boolean(ok),
      verified: Boolean(ok),
      attachmentId: uploaded.id,
      filename: verified.media_details?.file || filename,
      sourceUrl: verified.source_url || uploaded.source_url || null,
      mimeType: verified.mime_type || image.type,
      dimensions: verified.media_details ? {
        width: verified.media_details.width,
        height: verified.media_details.height
      } : null,
      altText: verified.alt_text || null,
      title: verified.title?.raw || verified.title?.rendered || null,
      caption: verified.caption?.raw || verified.caption?.rendered || null,
      description: verified.description?.raw || verified.description?.rendered || null
    }, ok ? 200 : 502);
  } catch (error) {
    console.error('WordPress upload test failed:', error);
    return json({ error: 'Upload test failed unexpectedly.' }, 500);
  }
};
