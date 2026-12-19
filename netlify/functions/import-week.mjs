import { store, json, slugify, requireToken, getAllPosts } from './_shared.mjs';

const artworks = [
  {
    date: '2026-12-19T08:37:14Z',
    title: 'Red, Black and Quiet Space: A Geometric Abstract Art Print',
    slug: 'red-black-and-quiet-space-geometric-abstract',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-19-geometric-red-black-composition.png',
    altText: 'An asymmetrical geometric composition of large vermilion rectangles, charcoal-black bars and fine lines against a warm ivory and pale grey textured background, with a blue branded footer.',
    movement: 'Geometric abstraction',
    medium: 'Digital print study',
    excerpt: 'A restrained study in balance, interruption and negative space. Sharply defined vermilion planes, charcoal bars and fine lines sit against warm ivory and pale grey, with a tactile, distressed linocut-inspired surface.',
    contentHtml: '<p>A restrained study in balance, interruption and negative space, built from sharply defined planes and tactile print textures. The work draws on the broad history of geometric abstraction while using an original arrangement and a distressed linocut-inspired surface.</p>'
  },
  {
    date: '2026-12-18T13:54:24Z',
    title: 'Wild Instinct: A Leopard in Street-Art Collage',
    slug: 'wild-instinct-leopard-street-art-collage',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-18-street-art-leopard-collage.png',
    altText: 'A close-up leopard with bright teal-green eyes against a vivid collage of orange, magenta, cyan, yellow and purple shapes, stencil textures, paint drips and halftone patterns.',
    movement: 'Street art and collage',
    medium: 'Mixed-media collage study',
    excerpt: 'A leopard’s focused gaze anchors a vibrant collision of stencil marks, torn-paper textures, halftone patterns and spray-paint-like gestures.',
    contentHtml: '<p>Wildlife meets urban visual language in a layered collage of stencil marks, torn-paper textures, halftone patterns and vivid colour. The leopard’s focused gaze anchors a restless field of graphic shapes and spray-paint-like gestures.</p>'
  },
  {
    date: '2026-12-18T13:54:12Z',
    title: 'A Moment Apart: An Impressionist Portrait Study',
    slug: 'a-moment-apart-impressionist-portrait-study',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-18-impressionist-close-up-portrait.png',
    altText: 'A close-up portrait of a young woman with dark wavy hair and a pale flower, looking thoughtfully to the right, painted with thick swirling strokes in soft lavender, peach, sage and cream.',
    movement: 'Impressionism',
    medium: 'Oil-painting study',
    excerpt: 'A quiet expression emerges through lively, visible brush marks rather than fine outlines. Soft lavender, peach and sage meet warm flesh tones in an intimate portrait.',
    contentHtml: '<p>A quiet expression is built from lively, visible brush marks rather than fine outlines. Soft lavender, peach and sage tones meet warm flesh colours in this intimate oil-painting study.</p>'
  },
  {
    date: '2026-12-18T13:53:58Z',
    title: 'Colour in Balance: An Abstract Gouache Still Life',
    slug: 'colour-in-balance-abstract-gouache-still-life',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-18-abstract-gouache-still-life.png',
    altText: 'A vivid abstract gouache still life with a faceted red, magenta and blue vase, loose flowers, a pale angular bowl of yellow lemons and bold teal and crimson shapes.',
    movement: 'Abstract art',
    medium: 'Gouache painting',
    excerpt: 'A familiar still life becomes a study in colour, shape and energetic brushwork. Strong teal planes meet citrus yellow, crimson and deep ultramarine.',
    contentHtml: '<p>A familiar still life becomes a study in colour, shape and energetic brushwork. Strong teal planes meet bright citrus yellow, crimson and deep ultramarine in an expressive gouache arrangement.</p>'
  },
  {
    date: '2026-12-18T13:53:42Z',
    title: 'The Quiet Room: An Expressionist Interior Study',
    slug: 'the-quiet-room-expressionist-interior-study',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-18-expressionist-interior-study.png',
    altText: 'An angular, charcoal-and-watercolour interior with a wooden table, a vase of rust-red leaves, a chair, a glowing pendant lamp and a large window overlooking bare trees.',
    movement: 'Expressionism',
    medium: 'Charcoal and watercolour',
    excerpt: 'An intimate interior is reimagined through expressive angles, dry charcoal marks and layered watercolour washes. Warm ochre light meets deep umber shadows.',
    contentHtml: '<p>An intimate interior is reimagined through expressive angles, dry charcoal marks and layered watercolour washes. Warm ochre light meets deep umber shadows in this study of atmosphere and everyday objects.</p>'
  },
  {
    date: '2026-12-18T10:53:45Z',
    title: 'Blue Hour on the Café Terrace',
    slug: 'blue-hour-on-the-cafe-terrace',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-18-blue-hour-cafe-terrace.png',
    altText: 'Impressionist oil painting of a flower-lined European café street glowing with warm lights against cool blue rainy evening reflections, with a cyclist riding away.',
    movement: 'Impressionism',
    medium: 'Oil painting',
    excerpt: 'A flower-lined European café street glows with warm evening lights against cool blue rain reflections, while a cyclist disappears into the distance.',
    contentHtml: '<p>A blue-hour city scene balances the warmth of illuminated café windows with cool, rain-darkened street reflections. Flowers soften the architecture as a lone cyclist rides away through the evening atmosphere.</p>'
  },
  {
    date: '2026-12-17T06:34:36Z',
    title: 'The Metaphysical Aviary: Birds Beneath the Celestial Rotunda',
    slug: 'the-metaphysical-aviary-celestial-rotunda',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-17-metaphysical-aviary-courtyard.png',
    altText: 'A pale stone domed rotunda with brass instruments and glass globes shelters scarlet ibis and white herons beside a sunlit ochre courtyard, blue sky and narrow reflecting water channel.',
    movement: 'Metaphysical painting',
    medium: 'Egg tempera',
    excerpt: 'An enigmatic stone rotunda becomes a celestial aviary, where scarlet ibis and white herons gather among brass instruments and suspended glass globes above a sunlit courtyard.',
    contentHtml: '<p>An enigmatic stone rotunda becomes a celestial aviary, where scarlet ibis and white herons gather among brass instruments and suspended glass globes above a sunlit architectural courtyard. The original egg-tempera painting draws on metaphysical concerns: mysterious architecture, theatrical stillness, unusual perspective and long shadows.</p>'
  },
  {
    date: '2026-12-16T07:43:11Z',
    title: 'The Tidal Marsh Observatory: Cranes at First Light',
    slug: 'the-tidal-marsh-observatory-cranes-at-first-light',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-16-tidal-marsh-observatory.png',
    altText: 'A stone observatory beside a reflective tidal marsh at sunrise, with pink wildflowers, golden reeds and three cranes flying across a peach and blue sky.',
    movement: 'Impressionist landscape',
    medium: 'Gouache painting',
    excerpt: 'Cranes cross a glowing dawn sky above reflective waterways, golden reeds and a quiet stone observatory beside a tidal marsh.',
    contentHtml: '<p>A luminous tidal marsh at first light, where cranes cross a glowing sky above reflective waterways and a quiet stone observatory. The original gouache painting takes a broad impressionist approach to atmosphere, light and landscape.</p>'
  },
  {
    date: '2026-12-15T07:51:17Z',
    title: 'Moonlit Orchid Conservatory: A Dreamlike Tropical Garden',
    slug: 'moonlit-orchid-conservatory-dreamlike-tropical-garden',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-15-moonlit-orchid-conservatory.png',
    altText: 'A moonlit tropical conservatory filled with large orchids and lush foliage, with a white egret beside a reflective lily pond and a blue ProminentPainting.com footer.',
    movement: 'Mexican modernism-inspired',
    medium: 'Tempera painting',
    excerpt: 'Vivid orchids and tropical foliage surround a still lily pond, where a white egret stands beneath a glowing lantern and moonlit arch.',
    contentHtml: '<p>This original tempera painting brings together vivid orchids, tropical foliage and a white egret beside a reflective lily pond beneath a glowing lantern and distant moonlit arch. Its symbolic natural imagery and saturated colour draw on the broad visual language of Mexican modernism, with Frida Kahlo as a historical reference rather than its creator.</p>'
  },
  {
    date: '2026-12-14T09:17:29Z',
    title: 'The Moonlit Astronomer’s Library',
    slug: 'the-moonlit-astronomers-library',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-2026-12-14-moonlit-astronomers-library-brand-footer.png',
    altText: 'An ornate candlelit library with brass astronomical instruments and books, opening onto a moonlit sea beneath a crescent moon; a blue footer contains the ProminentPainting.com brand name and a painter’s palette.',
    movement: 'Northern Renaissance-inspired',
    medium: 'Oil-painting study',
    excerpt: 'A candlelit astronomer’s library opens onto a moonlit sea, with brass celestial instruments, richly bound books and carved stone arches.',
    contentHtml: '<p>Step into a candlelit astronomer’s library suspended above a moonlit sea. Brass celestial instruments, richly bound books and carved stone arches create an atmospheric fantasy scene, drawing on the meticulous detail and luminous oil-painting tradition of the early Northern Renaissance, with Jan van Eyck as a historical reference rather than its creator.</p>'
  },
  {
    date: '2026-12-14T07:30:50Z',
    title: 'A Mystical Forge Where Weapons Are Hammered from Pure Light',
    slug: 'a-mystical-forge-weapons-hammered-from-pure-light',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-1797233450128.jpg',
    altText: 'Artwork depicting a mystical forge where weapons are hammered from pure light in a Graffiti Art style, featuring Old Masters Palette colours.',
    movement: 'Graffiti art',
    medium: 'Traditional painting study',
    excerpt: 'A mystical forge becomes a meeting point of luminous forms, expressive mark-making and an unexpected old-master colour palette.',
    contentHtml: '<p>A striking graffiti-art interpretation of a mystical forge where weapons are hammered from pure light, using an Old Masters-inspired colour palette.</p>'
  },
  {
    date: '2026-12-13T07:30:45Z',
    title: 'A Lone Rider Crossing a Desert of Silver Sand Beneath Two Moons',
    slug: 'lone-rider-desert-silver-sand-two-moons',
    sourceUrl: 'https://prominentpainting.com/wp-content/uploads/2026/12/daily-art-1797147045437.jpg',
    altText: 'Artwork depicting a lone rider crossing a desert of silver sand under two moons in a minimalist style, featuring rich royal purples and golds.',
    movement: 'Minimalism',
    medium: 'Traditional painting study',
    excerpt: 'A solitary rider crosses a silver-sand desert beneath two moons, with a restrained composition and rich royal purple and gold colour.',
    contentHtml: '<p>A striking minimalist interpretation of a lone rider crossing a desert of silver sand beneath two moons, using a rich royal purple and gold colour palette.</p>'
  }
];

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export default async (request) => {
  if (request.method === 'GET') {
    try {
      const posts = await getAllPosts();
      const sampleSlug = slugify(artworks[0].slug);
      const sampleImage = await store.getWithMetadata('images/' + sampleSlug, { type: 'arrayBuffer', consistency: 'strong' });
      const samplePost = await store.getWithMetadata('posts/' + sampleSlug + '.json', { type: 'json', consistency: 'strong' });
      const importedSlugs = new Set(posts.map((post) => post.slug));
      const importedCount = artworks.filter((item) => importedSlugs.has(slugify(item.slug))).length;
      return json({
        configured: Boolean(process.env.PUBLISH_TOKEN),
        total: artworks.length,
        imported: importedCount,
        publishedPosts: posts.length,
        sampleImageExists: Boolean(sampleImage?.data),
        sampleImageBytes: sampleImage?.data?.byteLength || 0,
        sampleImageType: sampleImage?.metadata?.contentType || null,
        samplePostExists: Boolean(samplePost?.data),
        sampleImageKey: 'images/' + sampleSlug,
        missing: artworks.filter((item) => !importedSlugs.has(slugify(item.slug))).map((item) => item.title)
      });
    } catch (error) {
      console.error('Import readiness check failed:', error);
      return json({ configured: Boolean(process.env.PUBLISH_TOKEN), total: artworks.length, error: 'Could not read gallery storage.' }, 500);
    }
  }
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405, { allow: 'POST' });
  const auth = requireToken(request);
  if (!auth.ok) return json({ error: auth.message }, auth.status);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  const index = Number(body?.index);
  if (!Number.isInteger(index) || index < 0 || index >= artworks.length) {
    return json({ error: 'Invalid artwork index.', total: artworks.length }, 400);
  }

  const item = artworks[index];
  const slug = slugify(item.slug);
  const postKey = 'posts/' + slug + '.json';
  try {
    const existing = await store.get(postKey, { type: 'json' });
    if (existing?.status === 'published' && !body?.force) return json({ ok: true, skipped: true, index, total: artworks.length, title: item.title, slug });

    const response = await fetch(item.sourceUrl, { headers: { 'User-Agent': 'DailyArtInspirationImporter/1.0' } });
    if (!response.ok) return json({ error: 'Source image could not be fetched.', index, title: item.title, upstreamStatus: response.status }, 502);
    const contentType = (response.headers.get('content-type') || '').split(';')[0].trim();
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(contentType)) {
      return json({ error: 'The source did not return a supported image.', index, title: item.title, contentType }, 415);
    }
    const imageBuffer = await response.arrayBuffer();
    if (!imageBuffer.byteLength || imageBuffer.byteLength > MAX_IMAGE_BYTES) {
      return json({ error: 'The image is empty or exceeds the 4 MB import limit.', index, title: item.title, bytes: imageBuffer.byteLength }, 413);
    }

    const extension = contentType === 'image/jpeg' ? 'jpg' : contentType.split('/')[1];
    await store.set('images/' + slug, imageBuffer, {
      metadata: { contentType, filename: slug + '.' + extension, importedFrom: 'ProminentPainting Media Library' }
    });
    const storedImage = await store.getWithMetadata('images/' + slug, { type: 'arrayBuffer', consistency: 'strong' });
    if (!storedImage?.data || storedImage.data.byteLength !== imageBuffer.byteLength) {
      return json({ error: 'Netlify did not return the image after saving it; the image record was not published.', index, title: item.title, writtenBytes: imageBuffer.byteLength, returnedBytes: storedImage?.data?.byteLength || 0 }, 500);
    }
    const post = {
      id: slug, slug, title: item.title, excerpt: item.excerpt, contentHtml: item.contentHtml,
      altText: item.altText, imageUrl: '/.netlify/functions/image?slug=' + encodeURIComponent(slug), imageType: contentType,
      date: item.date, postType: 'artwork', movement: item.movement, medium: item.medium,
      labels: ['Daily Art', item.movement], palette: [], status: 'published',
      updatedAt: new Date().toISOString()
    };
    await store.setJSON(postKey, post);
    return json({ ok: true, skipped: false, verified: true, index, total: artworks.length, title: item.title, slug, bytes: imageBuffer.byteLength }, 201);
  } catch (error) {
    console.error('Artwork import failed:', error);
    return json({ error: 'Import failed while saving this artwork.', index, title: item.title }, 500);
  }
};
