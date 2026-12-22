import { store, slugify, plainText, sanitiseArticleHtml, hasRepeatedLook, buildDistinctLook } from './_shared.mjs';

const API = 'https://prominentpainting.com/wp-json/wp/v2/media';
const HOSTS = new Set(['prominentpainting.com', 'www.prominentpainting.com']);
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_BYTES = 8 * 1024 * 1024;
const LOOKBACK_DAYS = 7;
const PAGE_SIZE = 100;
const MAX_PAGES = 4;
const REPORT_KEY = 'state/wordpress-media-sync.json';
const LEGACY_IMPORTS_TO_REMOVE = [
  [22434, 'crumbling-statue-of-a-forgotten-king-in-a-dry-scorching-desert-in-the-style-of-h'],
  [22447, 'steampunk-airship-docking-at-a-towering-brass-metropolis-in-the-style-of-georgia'],
  [22489, 'a-dense-jungle-of-alien-flora-with-bioluminescent-leaves-in-the-style-of-georgia'],
  [22507, 'mysterious-glowing-portal-deep-inside-a-crystal-cave-in-the-style-of-caspar-davi'],
  [22509, 'quiet-forest-path-at-dawn-with-golden-sunbeams-in-the-style-of-joan-miro'],
  [22619, 'cyberpunk-hacker-surrounded-by-floating-holographic-screens-in-the-style-of-johannes'],
  [22635, 'a-cyberpunk-street-vendor-selling-noodle-soup-to-a-robot-in-the-style-of-pablo-p'],
  [22677, 'solitary-lighthouse-standing-against-a-turbulent-storm-in-the-style-of-henri-mat'],
  [22686, 'a-hidden-oasis-made-entirely-of-candy-and-sweets-in-the-style-of-j-m-w-turner'],
  [22734, 'a-mystical-forge-where-weapons-are-hammered-from-pure-light-in-the-style-of-geor'],
  [22747, 'lone-diver-discovering-an-ancient-sunken-civilization-in-the-style-of-leonardo-d'],
];
const LEGACY_CLEANUP_MARKER = 'state/legacy-import-cleanup-v1.json';

async function removeAccidentalLegacyImports() {
  const completed = await store.get(LEGACY_CLEANUP_MARKER, { type: 'json' });
  if (completed?.completed) return { alreadyCompleted: true, removed: 0, mediaIds: [] };
  const removed = [];
  for (const [mediaId, slug] of LEGACY_IMPORTS_TO_REMOVE) {
    await store.delete('posts/' + slug + '.json');
    await store.delete('images/' + slug);
    removed.push(mediaId);
  }
  await store.setJSON(LEGACY_CLEANUP_MARKER, {
    completed: true,
    completedAt: new Date().toISOString(),
    removedMediaIds: removed,
  });
  return { alreadyCompleted: false, removed: removed.length, mediaIds: removed };
}
const EXISTING_GALLERY_MEDIA = new Map([
  [23229, 'lone-rider-desert-silver-sand-two-moons'],
  [23285, 'a-mystical-forge-weapons-hammered-from-pure-light'],
  [23288, 'the-moonlit-astronomers-library'],
  [23370, 'moonlit-orchid-conservatory-dreamlike-tropical-garden'],
  [23459, 'the-tidal-marsh-observatory-cranes-at-first-light'],
  [23555, 'the-metaphysical-aviary-celestial-rotunda'],
  [23615, 'blue-hour-on-the-cafe-terrace'],
  [23623, 'the-quiet-room-expressionist-interior-study'],
  [23624, 'colour-in-balance-abstract-gouache-still-life'],
  [23625, 'a-moment-apart-impressionist-portrait-study'],
  [23626, 'wild-instinct-leopard-street-art-collage'],
  [23627, 'red-black-and-quiet-space-geometric-abstract'],
]);

const rendered = (field) => typeof field === 'string' ? field : (field?.rendered || '');
const filename = (item) => {
  if (item?.media_details?.file) return String(item.media_details.file).split('/').pop();
  try { return new URL(item.source_url).pathname.split('/').pop() || ''; }
  catch { return ''; }
};
const isDailyArt = (item) => /^daily-art-/i.test(filename(item));
const dateOf = (item) => {
  const raw = item.date_gmt ? (String(item.date_gmt).endsWith('Z') ? item.date_gmt : item.date_gmt + 'Z') : item.date;
  const date = new Date(raw || Date.now());
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};
const stripAttachmentPreview = (html) => String(html || '')
  .replace(/<p\b[^>]*class=["'][^"']*\battachment\b[^"']*["'][\s\S]*?<\/p>/gi, '').trim();
const safeUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && HOSTS.has(url.hostname) ? url : null;
  } catch { return null; }
};
function inferMovement(text) {
  const value = String(text || '').toLowerCase();
  const matches = [
    [/\b(abstract expressionism|abstract expressionist)\b/, 'Abstract Expressionism'],
    [/\b(post[- ]impressionism|post[- ]impressionist)\b/, 'Post-Impressionism'],
    [/\b(impressionism|impressionist)\b/, 'Impressionism'],
    [/\b(cubism|cubist)\b/, 'Cubism'],
    [/\b(expressionism|expressionist)\b/, 'Expressionism'],
    [/\b(street art|street-art|graffiti)\b/, 'Street Art'],
    [/\b(surrealism|surrealist)\b/, 'Surrealism'],
    [/\b(minimalism|minimalist)\b/, 'Minimalism'],
    [/\b(fauvism|fauvist)\b/, 'Fauvism'],
    [/\b(baroque)\b/, 'Baroque'],
    [/\b(renaissance)\b/, 'Renaissance'],
    [/\b(pop art)\b/, 'Pop Art'],
    [/\b(realism|realist)\b/, 'Realism'],
    [/\b(abstract|abstraction)\b/, 'Abstract Art'],
  ];
  for (const [pattern, name] of matches) if (pattern.test(value)) return name;
  return 'Daily Art';
}
function inferMedium(text) {
  const value = String(text || '').toLowerCase();
  const matches = [
    [/\bwatercolou?r\b/, 'Watercolour'], [/\bgouache\b/, 'Gouache'],
    [/\bpastel\b/, 'Pastel'], [/\bcharcoal\b/, 'Charcoal'],
    [/\boil[\s-]?painting\b|\boilpainting\b|\boils\b/, 'Oil painting'],
    [/\bacrylic\b/, 'Acrylic'], [/\blinocut|woodcut|printmaking|screenprint\b/, 'Printmaking'],
    [/\bmixed media|collage\b/, 'Mixed media'], [/\bdigital\b/, 'Digital art'],
  ];
  for (const [pattern, name] of matches) if (pattern.test(value)) return name;
  return 'Art study';
}

function buildPaintingNotes({ title, altText, descriptionText, movement, medium }) {
  const context = [title, altText, descriptionText].join(' ').toLowerCase();
  const paletteOptions = [
    ['brick red', /brick red/], ['oxidised green', /oxidised green|oxidized green/],
    ['warm ivory', /warm ivory|ivory/], ['muted mustard', /mustard|ochre/],
    ['charcoal', /charcoal/], ['vermilion', /vermilion/], ['teal', /teal/],
    ['ultramarine', /ultramarine/], ['magenta', /magenta/], ['sage', /sage/],
    ['peach', /peach/], ['cobalt blue', /cobalt blue/], ['gold', /golden|gold/],
    ['deep violet', /violet|purple/], ['rust red', /rust red|rust-red/],
  ];
  const palette = paletteOptions
    .filter(([, pattern]) => pattern.test(context))
    .map(([name]) => name)
    .slice(0, 6)
    .join(' · ') || 'Choose three dominant colours from the artwork, then add one restrained accent and a neutral.';
  
  if (/machine|mechanical|flywheel|piston|industrial/.test(context) || movement === 'Cubism') {
    return {
      look: 'Interlocking cylinders, the large flywheel and angular planes turn industrial machinery into a rhythm of repeated shapes. Notice how the brick reds and oxidised greens are balanced by quieter ivory and charcoal areas.',
      methods: [
        'Reduce the machine to cylinders, discs and broad angular planes before adding smaller mechanical details.',
        'Repeat circular and diagonal forms to create visual rhythm; vary their size and overlap rather than outlining every part.',
        'Combine confident, crisp edges with scraped or broken marks to suggest a tactile industrial surface.',
      ],
      borrow: 'Use the same approach for a bicycle, engine, workshop tool or kitchen appliance. Simplify it into a handful of interlocking shapes and let their angles carry the composition.',
      exercise: 'Sketch a machine or everyday object using only six shapes: two circles, two rectangles and two angled forms. Make three arrangements, then add brick red, muted green, ivory and charcoal. Keep the clearest contrast around the main form.',
      palette,
    };
  }

  const look = buildDistinctLook({ title, altText, descriptionText, movement, medium });
  let methods;
  if (/Impressionism/.test(movement)) {
    methods = ['Establish the large light and dark areas before adding smaller marks.', 'Use short, visible strokes that follow the direction of the forms.', 'Let nearby colours influence one another instead of relying on heavy outlines.'];
  } else if (/Expressionism/.test(movement)) {
    methods = ['Simplify the subject into expressive large shapes.', 'Use line, angle and colour temperature to communicate mood.', 'Keep a few edges strong and allow others to break or disappear.'];
  } else if (/Street Art/.test(movement)) {
    methods = ['Establish one clear focal point before layering graphic marks.', 'Combine large flat shapes with a small number of repeated textures.', 'Use a limited set of strong colours to keep the composition unified.'];
  } else if (/Abstract/.test(movement) || /Cubism/.test(movement)) {
    methods = ['Reduce the subject to a few dominant shapes before adding detail.', 'Vary the scale and direction of forms to create movement.', 'Balance crisp edges with quieter areas so the composition can breathe.'];
  } else {
    methods = ['Begin with the largest shapes and strongest value contrasts.', 'Repeat selected colours or forms to connect different parts of the composition.', 'Keep the focal area more defined and simplify the surrounding detail.'];
  }
  const subject = String(title || 'your subject').replace(/\s*[:—-].*$/, '').toLowerCase();
  const borrow = 'Choose a familiar subject related to ' + subject + ' and simplify it into three to five large shapes. Keep the overall structure clear before adding small details.';
  const exercise = 'Make three small thumbnail studies of ' + subject + '. Change the dominant shape or the main colour balance in each version. Choose the strongest arrangement, then develop it using ' + (medium || 'your chosen medium') + '.';
  return { look, methods, borrow, exercise, palette };
}
async function getMediaPage(after, page) {
  const url = new URL(API);
  url.search = new URLSearchParams({
    after, media_type: 'image', order: 'desc', orderby: 'date',
    per_page: String(PAGE_SIZE), page: String(page),
    _fields: 'id,date,date_gmt,mime_type,source_url,alt_text,media_details,title,caption,description',
  }).toString();
  const response = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'DailyArtInspirationSync/1.0' },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('WordPress media API returned HTTP ' + response.status + ' on page ' + page + '.');
  const items = await response.json();
  if (!Array.isArray(items)) throw new Error('WordPress media API returned an unexpected response.');
  return { items, pages: Number(response.headers.get('x-wp-totalpages') || 1) };
}
async function importMedia(item, existingPosts) {
  const id = Number(item.id);
  const recordKey = 'imports/wordpress-media/' + id + '.json';
  const importedRecord = await store.get(recordKey, { type: 'json' });
  if (importedRecord?.slug) {
    const existingPostKey = 'posts/' + importedRecord.slug + '.json';
    const existingPost = await store.get(existingPostKey, { type: 'json' });
    if (existingPost) {
      let updated = false;
      const captionText = plainText(rendered(item.caption));
      const descriptionText = plainText(stripAttachmentPreview(rendered(item.description)));
      const currentExcerpt = plainText(existingPost.excerpt);
      const existingBodyText = plainText(existingPost.contentHtml);

      // The WordPress description is the article body. Use the distinct WordPress caption
      // as the short lede when the current excerpt merely repeats the start of that body.
      if (captionText && currentExcerpt && existingBodyText.startsWith(currentExcerpt)) {
        existingPost.excerpt = captionText.slice(0, 320);
        updated = true;
      }

      const noteContext = {
        slug: existingPost.slug,
        title: existingPost.title,
        altText: existingPost.altText || item.alt_text || '',
        descriptionText: descriptionText || captionText || plainText(existingPost.contentHtml),
        movement: existingPost.movement || inferMovement([existingPost.title, captionText, descriptionText, item.alt_text || ''].join(' ')),
        medium: existingPost.medium || inferMedium([existingPost.title, captionText, descriptionText, item.alt_text || ''].join(' ')),
      };
      if (!existingPost.paintingNotes && !EXISTING_GALLERY_MEDIA.has(id)) {
        existingPost.paintingNotes = buildPaintingNotes(noteContext);
        updated = true;
      } else if (existingPost.paintingNotes && hasRepeatedLook(existingPost.paintingNotes.look, existingPost.contentHtml || existingPost.excerpt)) {
        existingPost.paintingNotes = {
          ...existingPost.paintingNotes,
          look: buildDistinctLook(noteContext),
        };
        updated = true;
      }

      if (updated) {
        existingPost.updatedAt = new Date().toISOString();
        await store.setJSON(existingPostKey, existingPost);
        return { outcome: 'updated', reason: 'refreshed-summary-or-learning-notes', id, slug: importedRecord.slug };
      }
    }
    return { outcome: 'skipped', reason: 'already-imported', id, slug: importedRecord.slug };
  }

  const existingGallerySlug = EXISTING_GALLERY_MEDIA.get(id);
  if (existingGallerySlug) {
    await store.setJSON(recordKey, {
      mediaId: id, slug: existingGallerySlug, matchedExistingPost: true,
      importedAt: new Date().toISOString(),
    });
    return { outcome: 'skipped', reason: 'already-in-original-gallery', id, slug: existingGallerySlug };
  }

  const title = plainText(rendered(item.title)) || ('Daily artwork ' + id);
  const titleSlug = slugify(title);
  const match = existingPosts.find((post) => post.slug === titleSlug || slugify(post.title) === titleSlug);
  if (match) {
    await store.setJSON(recordKey, { mediaId: id, slug: match.slug, matchedExistingPost: true, importedAt: new Date().toISOString() });
    return { outcome: 'skipped', reason: 'matching-gallery-title', id, slug: match.slug };
  }

  const source = safeUrl(item.source_url);
  if (!source) throw new Error('Media ' + id + ' has an invalid or non-approved source URL.');
  const imageResponse = await fetch(source, {
    headers: { accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif' },
    signal: AbortSignal.timeout(12000),
  });
  if (!imageResponse.ok) throw new Error('Image download returned HTTP ' + imageResponse.status + ' for media ' + id + '.');
  if (!safeUrl(imageResponse.url || source.href)) throw new Error('Image download redirected outside ProminentPainting.com.');
  const type = (imageResponse.headers.get('content-type') || item.mime_type || '').split(';')[0].trim().toLowerCase();
  if (!TYPES.has(type)) throw new Error('Unsupported image type for media ' + id + ': ' + type);
  if (Number(imageResponse.headers.get('content-length') || 0) > MAX_BYTES) throw new Error('Image exceeds the 8 MB limit.');
  const bytes = await imageResponse.arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > MAX_BYTES) throw new Error('Image is empty or exceeds the 8 MB limit.');

  const caption = rendered(item.caption);
  const description = stripAttachmentPreview(rendered(item.description));
  const body = sanitiseArticleHtml(description || caption).slice(0, 50000);
  const descriptionText = plainText(description);
  const captionText = plainText(caption);
  const excerpt = (captionText || descriptionText || ('Original daily artwork from ProminentPainting.com: ' + title + '.')).slice(0, 320);
  const context = [title, captionText, descriptionText, item.alt_text || ''].join(' ');
  const movement = inferMovement(context);
  const medium = inferMedium(context);
  const date = dateOf(item);
  let slug = titleSlug;
  if (existingPosts.some((post) => post.slug === slug)) slug += '-' + date.slice(0, 10);
  if (existingPosts.some((post) => post.slug === slug)) slug += '-' + id;

  const imageKey = 'images/' + slug;
  const postKey = 'posts/' + slug + '.json';
  const altText = String(item.alt_text || '').trim() || ('Artwork titled ' + title + '.');
  await store.set(imageKey, bytes, { metadata: {
    contentType: type,
    filename: filename(item) || (slug + '.' + type.split('/')[1]),
    importedFrom: 'ProminentPainting.com WordPress Media Library',
    wordpressMediaId: String(id),
    sourceUrl: source.href,
  } });
  const storedImage = await store.getWithMetadata(imageKey, { type: 'arrayBuffer', consistency: 'strong' });
  if (!storedImage?.data || storedImage.data.byteLength !== bytes.byteLength) {
    throw new Error('Netlify image verification failed for WordPress media ' + id + '.');
  }

  const post = {
    id: slug, slug, title, excerpt, contentHtml: body, altText,
    imageUrl: '/.netlify/functions/image?slug=' + encodeURIComponent(slug),
    imageType: type, date, postType: 'artwork', movement, medium,
    labels: ['Daily Art', movement], palette: [], status: 'published',
    paintingNotes: buildPaintingNotes({ title, altText, descriptionText: descriptionText || captionText, movement, medium }),
    sourceMediaId: id, sourceMediaUrl: source.href, updatedAt: new Date().toISOString(),
  };
  await store.setJSON(postKey, post);
  const check = await store.get(postKey, { type: 'json' });
  if (!check || check.status !== 'published' || check.slug !== slug) {
    throw new Error('Netlify article verification failed for WordPress media ' + id + '.');
  }
  await store.setJSON(recordKey, { mediaId: id, slug, sourceUrl: source.href, importedAt: new Date().toISOString(), imageBytes: bytes.byteLength });
  existingPosts.push(post);
  return { outcome: 'imported', id, slug, title, bytes: bytes.byteLength };
}

export default async (request) => {
  const report = {
    source: 'ProminentPainting.com WordPress Media Library',
    schedule: 'Daily at 10:00 UTC (11:00 BST in summer)',
    startedAt: new Date().toISOString(),
    found: 0, imported: 0, updated: 0, enriched: 0, skipped: 0, failed: 0, results: [],
  };
  try {
    report.legacyCleanup = await removeAccidentalLegacyImports();
  } catch (error) {
    report.failed++;
    report.legacyCleanupError = error instanceof Error ? error.message : 'Legacy cleanup failed.';
    console.error('Could not remove accidental November imports:', error);
  }
  try {
    const after = new Date(Date.now() - LOOKBACK_DAYS * 86400000).toISOString();
    const items = [];
    let pages = 1;
    for (let page = 1; page <= Math.min(MAX_PAGES, pages); page++) {
      const result = await getMediaPage(after, page);
      items.push(...result.items);
      pages = result.pages;
      if (result.items.length < PAGE_SIZE) break;
    }
    const candidates = items.filter(isDailyArt).sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
    report.found = candidates.length;
    const { blobs } = await store.list({ prefix: 'posts/' });
    const posts = await Promise.all(blobs.map(({ key }) => store.get(key, { type: 'json' })));
    const existingPosts = posts.filter((post) => post?.status === 'published');
    for (const item of candidates) {
      try {
        const result = await importMedia(item, existingPosts);
        report.results.push(result);
        if (result.outcome === 'imported') report.imported++;
        else if (result.outcome === 'updated') report.updated++;
        else if (result.outcome === 'enriched') report.enriched++;
        else report.skipped++;
      } catch (error) {
        report.failed++;
        report.results.push({ outcome: 'failed', id: Number(item.id), title: plainText(rendered(item.title)), error: error instanceof Error ? error.message : 'Unknown import error.' });
        console.error('Daily art import failed for WordPress media ' + item.id, error);
      }
    }
  } catch (error) {
    report.failed++;
    report.error = error instanceof Error ? error.message : 'Unknown sync error.';
    console.error('Daily WordPress media sync failed:', error);
  }
  report.completedAt = new Date().toISOString();
  await store.setJSON(REPORT_KEY, report);
  console.log('Daily WordPress media sync report:', JSON.stringify(report));
};

export const config = {
  // Netlify cron uses UTC; this is after the 06:00 Europe/London artwork run in both GMT and BST.
  schedule: '0 10 * * *',
};
