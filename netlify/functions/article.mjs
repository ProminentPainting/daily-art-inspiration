import { store, escapeHtml, plainText, siteOrigin, hasRepeatedLook, buildDistinctLook, buildDistinctTechniques } from './_shared.mjs';

const paintingNotes = {
  'red-black-and-quiet-space-geometric-abstract': {
    look: 'Vermilion blocks, charcoal bars and fine lines sit against warm ivory. Notice how the pale open areas do as much compositional work as the coloured forms.',
    methods: ['Limit the palette before you begin; let value and shape carry the impact.', 'Vary the scale of rectangles and bars so one form clearly dominates.', 'Keep some edges crisp, then add restrained surface grain for tactility.'],
    borrow: 'Reduce a busy subject—a harbour, rooftops or a still life—to four or five large masses before adding details.',
    exercise: 'Make three thumbnails with vermilion, near-black, muted ochre and paper white. Move the largest shape each time. Choose the version with the best balance of filled and empty space.',
    palette: 'Vermilion · charcoal · warm ivory · muted ochre · pale grey'
  },
  'wild-instinct-leopard-street-art-collage': {
    look: 'The leopard’s eyes anchor a busy field of bright colour, stencil marks, halftone patterns and paint drips. The face stays readable because its gaze is clearer than the background.',
    methods: ['Put the sharpest contrast around the focal point, not everywhere.', 'Layer flat colour, broken textures and repeated marks.', 'Use a few large colour areas to organise the smaller details.'],
    borrow: 'A wildlife portrait, city scene or flower can gain energy from a graphic background. Keep the subject silhouette readable while the surrounding marks become experimental.',
    exercise: 'Draw an animal or object in two values. Build a background from three bright paper shapes, add one repeated stencil pattern and a few splashes, then keep the eye or main feature as the clearest detail.',
    palette: 'Teal · orange · magenta · cyan · yellow · deep violet'
  },
  'a-moment-apart-impressionist-portrait-study': {
    look: 'The head direction and quiet gaze hold the portrait together, while hair and background dissolve into broad, turning brush marks. The pale flower is a small light accent against the dark hair.',
    methods: ['Paint large light and dark shapes before describing features.', 'Let strokes follow the cheek, hair and shoulders.', 'Reserve the palest note for a small focal accent.'],
    borrow: 'For your next portrait, avoid outlining every feature. Build the head from warm and cool colour planes, then let selected edges disappear into the background.',
    exercise: 'Make a five-minute portrait with four colour groups: warm light, cool light, warm shadow and cool shadow. Add one small pale accent at the end; stop before outlining everything.',
    palette: 'Soft lavender · peach · sage · warm cream · deep brown'
  },
  'colour-in-balance-abstract-gouache-still-life': {
    look: 'The vase, flowers and bowl are simplified into faceted silhouettes rather than detailed outlines. Teal and crimson counterbalance the lemon yellow.',
    methods: ['Block in the largest silhouettes before petals or small details.', 'Use opaque gouache layers for clean, confident colour planes.', 'Repeat a colour in different areas to connect the composition.'],
    borrow: 'Paint a kitchen still life as overlapping cut-paper shapes. Exaggerate vessel and bowl angles, then repeat one accent colour in foreground and background.',
    exercise: 'Arrange three objects. Make a value sketch, then paint six to eight flat shapes without outlines. Add only three small details once the composition reads from a distance.',
    palette: 'Teal · crimson · ultramarine · lemon yellow · pale cream · magenta'
  },
  'the-quiet-room-expressionist-interior-study': {
    look: 'The room feels unsettled because the table, chair and window use angular lines rather than calm perspective. Rust-red leaves and the pendant lamp bring warmth to charcoal and cooler shadows.',
    methods: ['Tilt or simplify selected verticals to create emotional tension.', 'Use dry charcoal or broken brush marks for lively edges.', 'Place warm accents against quieter cool or neutral tones.'],
    borrow: 'A familiar room can become expressive without adding objects. Change the viewpoint, exaggerate angles or shift the colour temperature to communicate a mood.',
    exercise: 'Sketch one room corner in ten straight lines. Redraw it with two deliberately exaggerated angles, then add a single warm accent. Keep the rest of the palette restrained.',
    palette: 'Charcoal · warm ochre · rust red · umber · muted blue-grey'
  },
  'blue-hour-on-the-cafe-terrace': {
    look: 'Warm café lights contrast with a cool blue street. Flower-lined edges lead towards the cyclist, while wet reflections stretch the light into the foreground.',
    methods: ['Separate warm light from cool surroundings.', 'Use broken horizontal marks to suggest wet pavement.', 'Keep distant figures and architecture less detailed to preserve atmosphere.'],
    borrow: 'This warm-against-cool structure works for streets, windows, boats at dusk or a lamplit room seen from outside. Choose one light source to organise the painting.',
    exercise: 'Paint a small evening street with three mixtures: cool blue, warm golden light and dark neutral. Add reflections with short horizontal strokes, varying their length and brightness.',
    palette: 'Midnight blue · slate blue · warm gold · amber · muted green'
  },
  'the-metaphysical-aviary-celestial-rotunda': {
    look: 'The pale rotunda and brass instruments create a theatrical architectural setting. Birds introduce movement and life; long shadows make the courtyard feel like a stage.',
    methods: ['Use a strong architectural frame to contain an organic subject.', 'Vary scale to create a dreamlike atmosphere.', 'Keep the background quiet enough for birds and instruments to remain legible.'],
    borrow: 'Place a natural subject in an invented setting: birds in a greenhouse, flowers in a station hall or a boat in an oversized courtyard.',
    exercise: 'Draw a simple archway in one-point perspective. Place three birds or plants at different scales, then use one long cast shadow to connect the objects.',
    palette: 'Pale stone · ochre · brass · sky blue · scarlet · soft white'
  },
  'the-tidal-marsh-observatory-cranes-at-first-light': {
    look: 'The observatory anchors the landscape, while cranes connect the marsh to the open sky. The dawn palette shifts from peach and pink to cooler blue, creating depth through temperature.',
    methods: ['Separate foreground reeds, middle-distance water and distant sky.', 'Use birds as a directional rhythm, not isolated decoration.', 'Soften distant edges and keep nearest grasses more definite.'],
    borrow: 'A lighthouse, shed, bridge or old wall beside water can create a narrative. Use a bird, path or watercourse to guide the eye.',
    exercise: 'Divide a landscape into three horizontal zones. Paint sky, middle-distance water and darker foreground; add three bird shapes on a diagonal leading towards the main structure.',
    palette: 'Peach · pale blue · marsh green · golden reed · soft pink · stone'
  },
  'moonlit-orchid-conservatory-dreamlike-tropical-garden': {
    look: 'Large orchids and lush foliage surround a reflective pond. The white egret offers a resting point while lantern and arch create smaller lights within the dark garden.',
    methods: ['Group leaves into large overlapping masses before individual foliage.', 'Use reflected light to connect the pond with the garden above.', 'Isolate a few bright accents so they sparkle against darker greens.'],
    borrow: 'Combine one recognisable flower with oversized leaves and a simplified setting. A few bright blooms often have more impact than detail everywhere.',
    exercise: 'Paint a dark green leaf mass first. Add three orchid shapes in different sizes, one pale bird or flower near the centre, then a narrow reflection and a few highlights.',
    palette: 'Deep foliage green · orchid pink · moonlit blue · ivory · lantern gold'
  },
  'the-moonlit-astronomers-library': {
    look: 'Shelves and arches frame the opening onto the sea. Brass instruments catch warm candlelight, while the crescent moon gives the cool exterior a clear focal point.',
    methods: ['Use doorways, arches or shelves as frames within the composition.', 'Contrast small warm highlights with a much larger cool dark area.', 'Suggest reflective metal with a few bright accents rather than outlining every detail.'],
    borrow: 'A room can tell a story through the view beyond it: a studio window, a doorway onto a garden or a reading corner looking out at weather.',
    exercise: 'Draw a window inside a larger room shape. Place one object in silhouette on either side, paint the view beyond in a cooler palette and add two or three warm highlights inside.',
    palette: 'Candle gold · dark umber · antique brass · midnight blue · ivory'
  },
  'a-mystical-forge-weapons-hammered-from-pure-light': {
    look: 'The central idea contrasts a heavy enclosed forge with an impossible source of light. Strong silhouettes, energetic marks and one bright focal area matter more than literal mechanical detail.',
    methods: ['Build the scene around one concentrated light source.', 'Use directional brushwork to suggest heat, sparks and movement.', 'Keep surrounding forms darker and simpler so the light feels powerful.'],
    borrow: 'The same approach can transform an ordinary workshop, kitchen or garden shed. Choose one dramatic light source and arrange objects around it.',
    exercise: 'Make a monochrome study of a dark room with one bright opening. Add three directional marks leading towards the light, then introduce one accent colour such as orange or gold.',
    palette: 'Deep charcoal · old gold · warm white · ember orange · smoky brown'
  },
  'lone-rider-desert-silver-sand-two-moons': {
    look: 'The rider is small against a broad, quiet landscape. That difference in scale creates solitude and gives the silver sand and twin moons room to become the main visual experience.',
    methods: ['Keep the horizon and major shapes simple.', 'Use scale to suggest distance, vulnerability or stillness.', 'Repeat a few colours in the sky and ground to unite the scene.'],
    borrow: 'Place a tiny human or animal figure in a large landscape. Resist filling the empty space; let the surrounding area communicate the mood.',
    exercise: 'Paint a wide rectangle with a low horizon. Add one small silhouette and two simple moons. Use no more than four colours and leave at least half the canvas as uninterrupted atmosphere.',
    palette: 'Silver grey · royal purple · muted gold · dusk violet · pale sand'
  }
};

const listHtml = (items) => '<ul>' + items.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>';

export default async (request) => {
  const slug = new URL(request.url).searchParams.get('slug') || '';
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return new Response('Not found', { status: 404 });
  const post = await store.get(`posts/${slug}.json`, { type: 'json' });
  if (!post || post.status !== 'published') return new Response('Not found', { status: 404 });

  const origin = siteOrigin(request);
  const canonical = `${origin}/.netlify/functions/article?slug=${encodeURIComponent(slug)}`;
  const image = `${origin}/.netlify/functions/image?slug=${encodeURIComponent(slug)}`;
  const description = plainText(post.excerpt).slice(0, 300);
  const safeTitle = escapeHtml(post.title);
  const safeDescription = escapeHtml(description);
  const imageAlt = escapeHtml(post.altText);
  const date = new Date(post.date).toISOString();
  const baseNotes = post.paintingNotes || paintingNotes[slug];
  const notes = baseNotes ? {
    ...baseNotes,
    methods: buildDistinctTechniques({
      title: post.title, altText: post.altText,
      descriptionText: plainText(post.contentHtml || post.excerpt),
      movement: post.movement || '', medium: post.medium || '',
    }),
    look: hasRepeatedLook(baseNotes.look, [post.contentHtml, post.excerpt].join(' '))
      ? buildDistinctLook({ ...post, descriptionText: plainText(post.contentHtml || post.excerpt) })
      : baseNotes.look,
  } : null;
  const labels = (post.labels || []).map((label) => `<span class="tag">${escapeHtml(label)}</span>`).join('');
  const learning = notes ? `
    <section class="learning-area">
      <div class="learning-heading"><p class="eyebrow">LOOK · LEARN · MAKE</p><h2>Take inspiration into your next painting</h2></div>
      <div class="learning-grid">
        <section class="learning-card"><h3>Look more closely</h3><p>${escapeHtml(notes.look)}</p></section>
        <section class="learning-card"><h3>Techniques to notice</h3>${listHtml(notes.methods)}</section>
        <section class="learning-card"><h3>What you can borrow</h3><p>${escapeHtml(notes.borrow)}</p></section>
        <section class="learning-card"><h3>Palette to try</h3><p>${escapeHtml(notes.palette)}</p></section>
        <section class="learning-card studio-exercise"><h3>A small studio exercise</h3><p>${escapeHtml(notes.exercise)}</p></section>
      </div>
    </section>` : '';

  const structured = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Article', headline: post.title,
    description, datePublished: date, dateModified: post.updatedAt || date,
    image: [image], mainEntityOfPage: canonical,
    publisher: { '@type': 'Organization', name: 'Daily Art Inspiration' },
  }).replace(/</g, '\\\\u003c');

  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle} | Daily Art Inspiration</title><meta name="description" content="${safeDescription}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="article"><meta property="og:title" content="${safeTitle}"><meta property="og:description" content="${safeDescription}"><meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="/assets/styles.css?v=5"><script type="application/ld+json">${structured}</script></head><body>
  <header class="site-header"><a class="brand" href="/" aria-label="Daily Art Inspiration home"><span class="brand-mark">DAI</span><span><strong>Daily Art</strong><small>INSPIRATION</small></span></a><button class="menu-toggle" aria-label="Toggle navigation" aria-expanded="false">☰</button><nav class="main-nav"><a href="/">Home</a><a href="/artworks.html">Artworks</a><a href="/movements.html">Movements &amp; Styles</a><a href="/about.html">About</a></nav></header>
  <main class="article-wrap"><a class="back-link" href="/artworks.html">← All artworks</a>
    <p class="eyebrow">${escapeHtml(post.movement || post.postType || 'Gallery feature')} · ${new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
    <h1>${safeTitle}</h1>
    <figure class="article-image"><img src="${image}" alt="${imageAlt}" loading="eager"><figcaption>${imageAlt}</figcaption></figure>
    <article class="prose">${post.contentHtml || `<p>${safeDescription}</p>`}</article>
    ${learning}
    <p class="article-source-note">Artwork created for Daily Art Inspiration. Artist and movement references are influences for discussion, not claims of authorship. For practical painting tutorials, materials advice and creative tools, visit <a href="https://prominentpainting.com/" target="_blank" rel="noopener noreferrer">ProminentPainting.com ↗</a>.</p>
    <div class="article-tags">${labels}</div><a class="button button-outline" href="/artworks.html">Return to the gallery</a>
  </main>
  <footer class="site-footer"><div class="shell footer-bottom"><span>© ${new Date().getFullYear()} Daily Art Inspiration</span><a href="https://prominentpainting.com/" target="_blank" rel="noopener noreferrer">More painting guides &amp; creative tools at ProminentPainting.com ↗</a></div></footer>
  <script>
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    if (menuToggle && mainNav) menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
  </script>
  </body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } });
};
