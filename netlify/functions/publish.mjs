import { store, json, slugify, requireToken, sanitiseArticleHtml, plainText, hasRepeatedLook, buildDistinctLook } from './_shared.mjs';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export default async (request) => {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405, { allow: 'POST' });
  const auth = requireToken(request);
  if (!auth.ok) return json({ error: auth.message }, auth.status);
  try {
    const form = await request.formData();
    const title = String(form.get('title') || '').trim();
    const excerpt = String(form.get('excerpt') || '').trim();
    const contentHtml = sanitiseArticleHtml(String(form.get('contentHtml') || '').trim());
    const altText = String(form.get('altText') || '').trim();
    const movement = String(form.get('movement') || '').trim();
    const medium = String(form.get('medium') || '').trim();
    const look = String(form.get('look') || '').trim();
    const methods = String(form.get('techniques') || '').split(/\r?\n/).map((item) => item.trim()).filter(Boolean).slice(0, 8);
    const borrow = String(form.get('borrow') || '').trim();
    const exercise = String(form.get('exercise') || '').trim();
    const paletteNote = String(form.get('paletteNote') || '').trim();
    const date = String(form.get('date') || new Date().toISOString()).trim();
    const postType = String(form.get('postType') || 'artwork').trim();
    const labelsRaw = String(form.get('labels') || ''), paletteRaw = String(form.get('palette') || '');
    const image = form.get('image');
    if (!title || !excerpt || !altText) return json({ error: 'title, excerpt and altText are required.' }, 400);
    if (!image || typeof image.arrayBuffer !== 'function') return json({ error: 'An image file is required.' }, 400);
    if (!ALLOWED_TYPES.has(image.type)) return json({ error: 'Use a PNG, JPEG, WebP or GIF image.' }, 400);
    if (image.size > MAX_IMAGE_BYTES) return json({ error: 'Image exceeds the 4 MB publishing limit.' }, 413);
    if (!['artwork', 'feature', 'collection'].includes(postType)) return json({ error: 'Unsupported postType.' }, 400);
    if (postType === 'artwork' && (!look || !methods.length || !borrow || !exercise || !paletteNote)) {
      return json({ error: 'Artwork posts need unique Look closely, Techniques, What to borrow, Studio exercise and Palette notes.' }, 400);
    }
    const slug = slugify(String(form.get('slug') || title));
    const distinctLook = hasRepeatedLook(look, contentHtml || excerpt)
      ? buildDistinctLook({ slug, title, altText, descriptionText: plainText(contentHtml || excerpt), movement, medium })
      : look;
    const paintingNotes = (distinctLook || methods.length || borrow || exercise || paletteNote)
      ? { look: distinctLook, methods, borrow, exercise, palette: paletteNote }
      : null;
    const imageKey = `images/${slug}`, postKey = `posts/${slug}.json`;
    const imageBytes = await image.arrayBuffer();
    const labels = labelsRaw.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 12);
    const palette = paletteRaw.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 8);
    await store.set(imageKey, imageBytes, { metadata: { contentType: image.type, filename: image.name || `${slug}.${image.type.split('/')[1]}` } });
    const post = {
      id: slug, slug, title, excerpt, contentHtml, altText, imageUrl: `/.netlify/functions/image?slug=${encodeURIComponent(slug)}`, imageType: image.type,
      date: Number.isNaN(Date.parse(date)) ? new Date().toISOString() : new Date(date).toISOString(),
      postType, movement, medium, paintingNotes, labels, palette, status: 'published', updatedAt: new Date().toISOString(),
    };
    await store.setJSON(postKey, post);
    return json({ ok: true, post: { ...post, contentHtml: undefined } }, 201);
  } catch (error) {
    console.error('Publishing failed:', error);
    return json({ error: 'Publishing failed. Check the image and form fields, then try again.' }, 500);
  }
};
