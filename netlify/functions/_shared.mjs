import { getStore } from '@netlify/blobs';

export const store = getStore('daily-art-inspiration');

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), { status, headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...extraHeaders,
  }});
}

export function slugify(value = '') {
  return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || ('artwork-' + Date.now());
}

export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

export function plainText(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}


// A learning observation must add a visual reading, not repeat the artwork description.
export function hasRepeatedLook(look, source) {
  const normalise = (value) => plainText(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const note = normalise(look);
  const body = normalise(source);
  return note.length >= 60 && body.length >= 60 &&
    (body.includes(note) || note.includes(body.slice(0, Math.min(120, note.length))));
}

export function buildDistinctLook({ slug = '', title = '', altText = '', descriptionText = '', movement = '', medium = '' } = {}) {
  const key = String(slug || '').toLowerCase();
  const context = [title, altText, descriptionText].join(' ').toLowerCase();
  const curated = {
    'kinetic-gestures-a-raw-abstract-expressionist-painting': 'Follow the sweeping diagonal from the heavier charcoal gestures into the thinner, dry-brushed trails. Vermilion marks interrupt the chartreuse and violet fields, creating small points of emphasis. The rubbed-back passages give the eye a pause between the more energetic movements.',
    'mushrooms-in-lilac-and-sage-an-expressive-botanical-study': 'Notice how the mushroom caps overlap at different heights, creating a compact rhythm of rounded forms. The pale gills draw the eye beneath each cap, while the dark wood gives the group a firm base. Small shifts between lilac, plum and sage keep the botanical subject from feeling flat.',
    'the-resonance-of-silence-an-expressionist-cellist-in-oxblood-and-plum': 'Trace the bow’s diagonal as it crosses the cello and directs attention towards the player’s hands. The cropped figure makes the instrument feel monumental, while the compressed space brings the musician and cello into close visual tension. Look for the contrast between the instrument’s curves and the sharper, restless contours.',
    'industrial-rhythm-a-cubist-study-of-mechanical-power': 'Follow the repeated circular forms through the composition: flywheel, cylinders and overlapping mechanical parts. Their changing scale makes the machinery feel rhythmic rather than purely descriptive. Notice how the angular planes interrupt those curves and hold the structure together.'
  };
  if (curated[key]) return curated[key];
  if (/mushroom|fungi|toadstool/.test(context)) return 'Compare the rounded caps with the fine, closely spaced gills beneath them. Their overlapping heights create a natural rhythm, while the darker ground separates each delicate form. Notice where the strongest light catches an edge and makes the fragile shapes stand forward.';
  if (/cellist|cello|violin|musician|instrument|bowing/.test(context)) return 'Follow the instrument’s long curves and the directional line of the bow. The hands provide a small point of precision within the larger figure, while the cropped framing keeps the viewer close to the act of playing. Notice how the straight and curved forms counterbalance one another.';
  if (/leopard|tiger|wildlife|animal portrait/.test(context)) return 'Find the animal’s gaze first, then follow the markings and surrounding shapes out towards the edge of the image. The clearest features give the subject presence, while repeated textures make the background feel active without taking over the focal point.';
  if (/orchid|flower|botanical|foliage|plant/.test(context)) return 'Look at the way the organic forms overlap and vary in scale. Some edges are clearly separated, while others merge into the surrounding shapes; this change in definition gives the arrangement depth. Notice how the brightest accents guide the eye through the quieter areas.';
  if (/crane|heron|ibis|bird|aviary/.test(context)) return 'Notice how the birds’ silhouettes break up the larger architectural or landscape shapes. Their different positions create a measured rhythm across the scene, while the long shadows and open spaces keep the composition from feeling crowded.';
  if (/café|cafe|terrace|street scene|cyclist/.test(context)) return 'Compare the strongest points of light with the cooler, quieter street around them. Reflections and repeated architectural lines lead the eye into the distance, while the small figures give the scene a sense of scale and passing movement.';
  if (/marsh|coast|landscape|horizon|river|shore/.test(context)) return 'Read the scene in layers, from the more definite foreground marks to the softer shapes in the distance. The change in contrast creates depth, while the strongest diagonal or natural feature gives the eye a route through the open space.';
  const subject = plainText(title).split(/[:—–|]/)[0].trim().toLowerCase() || 'the subject';
  if (/Abstract|Cubism/i.test(movement) || /abstract|geometric|cubist/.test(context)) return 'Start with the largest shapes and follow the strongest directional marks across the surface. Notice where repeated forms establish a rhythm, then look at the quieter gaps that stop the composition becoming crowded. Small changes in edge and scale give the arrangement its energy.';
  if (/Expressionism/i.test(movement)) return 'Look at how angles, proportions and shifts in colour create the mood before you read the subject literally. The strongest contours hold the composition in place, while broken or softened edges keep it unsettled. Compare the areas of greatest tension with the quieter passages around them.';
  if (/Impressionism/i.test(movement)) return 'Notice where separate brush marks remain visible and where they blend at a distance. The brightest touches carry the light, while softened edges allow nearby colours to influence one another. Compare the sharpest accents with the broader, quieter passages that hold the scene together.';
  if (/Street Art|Graffiti/i.test(movement)) return 'Find the main focal shape, then follow the repeated marks and textures around it. The contrast between broad graphic areas and smaller interruptions creates pace. Notice how the composition stays readable because the strongest feature is given more visual clarity than its surroundings.';
  return 'Begin with the silhouette of ' + subject + ' and notice which edges are most clearly defined. Compare the largest light and dark areas, then follow the smaller accents that connect them. The shifts in scale and detail help the composition hold together without explaining every part.';
}


export function buildDistinctTechniques({ title = '', altText = '', descriptionText = '', movement = '', medium = '' } = {}) {
  const context = [title, altText, descriptionText].join(' ').toLowerCase();
  const subject = plainText(title).replace(/\s*[:—–|].*$/, '').trim() || 'this artwork';
  const name = '“' + subject + '”';
  const isOil = /oil/.test(String(medium).toLowerCase());
  const isWater = /watercolou?r|gouache|tempera/.test(String(medium).toLowerCase());
  const isDry = /charcoal|pastel|pencil|graphite/.test(String(medium).toLowerCase());

  if (/machine|mechanical|flywheel|piston|industrial|engine/.test(context)) return [
    'Map the cylinders, wheels and hard-edged components in ' + name + ' as overlapping geometric solids; check their alignment before adding bolts or surface detail.',
    'Use repeated circles and diagonals at different scales to make the machinery feel rhythmic, while reserving the strongest contrast for its central mechanism.',
    'Break the industrial surfaces with selective dry-brush, scumbling or scraped marks so metal, shadow and worn texture remain visually distinct.'
  ];
  if (/portrait|woman|man|face|figure|person|musician|cellist|cello|violin/.test(context)) return [
    'In ' + name + ', block the head, shoulders and principal instrument or accessory as connected light-and-shadow masses before refining eyes, hands or other small features.',
    'Let the direction of the strokes describe the form: turn marks around the cheek and hair, and use longer directional lines for clothing, bow or instrument.',
    'Choose just two or three crisp accents for the gaze, hands or defining object; soften selected contours into the background to avoid an evenly outlined figure.'
  ];
  if (/mushroom|fungi|toadstool/.test(context)) return [
    'Build the caps in ' + name + ' from separate flattened dome shapes, varying their overlap and height so each silhouette remains readable.',
    'Indicate the gills with fine strokes that radiate from each stem; vary spacing and brightness rather than drawing every line with equal weight.',
    'Use the darkest ground immediately behind the pale stems and cap edges, then soften the surrounding woodland texture to keep the fungi in front.'
  ];
  if (/orchid|flower|botanical|foliage|plant|leaf|garden/.test(context) && !/still life|vase|bowl|lemon|fruit|tabletop/.test(context)) return [
    'Group the leaves and blooms in ' + name + ' into a few overlapping masses first; preserve the distinctive outline of the main flower instead of detailing every leaf equally.',
    'Describe each petal with strokes that follow its curve from base to tip, shifting hue and value across the form rather than filling it with one flat colour.',
    'Reserve the brightest highlights for selected petals, leaf edges or reflected water, and use darker foliage gaps to separate overlapping shapes.'
  ];
  if (/leopard|tiger|wildlife|animal|bird|crane|heron|ibis|egret|aviary/.test(context)) return [
    'Establish the animal silhouette in ' + name + ' with a clear light-dark boundary, then place the eyes, beak or other identifying feature before adding surface pattern.',
    'Suggest fur, feathers or markings with strokes that follow the body’s direction and change length around joints, wings or facial planes.',
    'Keep the subject’s key features sharper than the surrounding habitat; simplify distant foliage, architecture or collage marks so they do not compete.'
  ];
  if (/still life|vase|bowl|lemon|fruit|tabletop|objects/.test(context)) return [
    'Arrange the objects in ' + name + ' as distinct silhouettes and check the gaps between them; those negative shapes are as important as the vessels and fruit.',
    'Describe rounded forms with turning value bands or curved strokes, while keeping the table edge and vessel rims as deliberate directional lines.',
    'Repeat one accent colour across separate objects to connect the arrangement, then reserve the cleanest highlights for the most important rim or fruit.'
  ];
  if (/café|cafe|terrace|street|cyclist|city|urban|rainy|pavement/.test(context)) return [
    'Use the street perspective in ' + name + ' to guide the eye towards the cyclist or brightest opening; keep paving and building edges converging consistently.',
    'Separate warm window or lamp light from the cooler street with distinct colour families, allowing reflected light to stretch across the pavement in broken horizontal marks.',
    'Reduce distant people, signs and architecture to a few grouped shapes; save sharper edges and the strongest light-dark contrast for the near focal area.'
  ];
  if (/marsh|coast|landscape|horizon|river|shore|desert|rider|sea|waterfall/.test(context)) return [
    'Divide ' + name + ' into foreground, middle distance and sky or far shore, changing the size and clarity of marks to make those planes recede.',
    'Use the horizon and the main path, watercourse or landform as a deliberate route for the viewer’s eye; avoid letting secondary diagonals pull in competing directions.',
    'Build reflections or atmospheric distance with softer, broader passages, then keep the nearest reeds, rocks or figure silhouette more definite.'
  ];
  if (/library|observatory|rotunda|architecture|interior|room|window|arch|building|forge|castle/.test(context)) return [
    'Set the main architectural lines in ' + name + ' before adding objects: check the arch, window or wall angles and keep the chosen viewpoint consistent.',
    'Group shelves, furniture, instruments or structural details into large value shapes, using small highlights only where they explain material or catch the light.',
    'Use cast shadows to connect the architecture to the floor or courtyard; keep the brightest opening or lamp as the clear focal point.'
  ];
  if (/abstract|geometric|cubist|shape|colour field|color field/.test(context) || /Abstract|Cubism/i.test(movement)) return [
    'Reduce ' + name + ' to its dominant planes and map their proportions before adding fine marks; make the largest shape establish the composition’s balance.',
    'Create movement by alternating broad blocks, narrow bars and directional lines, varying their scale rather than repeating one size mechanically.',
    'Keep selected boundaries crisp and let other edges break into grain, wash or rubbed texture so the surface has both structure and breathing room.'
  ];
  if (/moon|celestial|fantasy|mystical|surreal|portal|light|two moons/.test(context)) return [
    'Organise the unusual scale and focal objects in ' + name + ' around one clear visual anchor, using silhouettes to make the imagined setting legible.',
    'Separate the luminous source from surrounding shadow with a controlled value range; add the smallest, brightest highlights only after the larger dark masses are established.',
    'Repeat a limited set of shapes or colours in distant and near elements to make the dreamlike space feel connected rather than like unrelated details.'
  ];

  const mediumTip = isOil
    ? 'Blend only selected transitions and leave some loaded brush marks visible so the surface does not become uniformly smooth.'
    : isWater
      ? 'Build transparent washes from light to dark and reserve the paper or pale underlayer for the brightest areas.'
      : isDry
        ? 'Layer the marks lightly, vary pressure for tonal range and lift selected highlights to keep the surface lively.'
        : 'Vary the mark size and edge quality, using broad passages for structure and finer marks only at the focal point.';
  return [
    'In ' + name + ', identify the largest silhouette and two supporting shapes; establish their proportions before working on small details.',
    'Compare the lightest and darkest areas, then use the direction of the main contours to lead the eye through the composition.',
    mediumTip
  ];
}

export async function getAllPosts() {
  const { blobs = [] } = await store.list({ prefix: 'posts/' });
  const results = await Promise.all(blobs.map(async ({ key }) => {
    try {
      const post = await store.get(key, { type: 'json' });
      return post && post.status === 'published' ? post : null;
    } catch (error) {
      // One malformed or unreadable record must not prevent the rest of the gallery loading.
      console.error('Skipping unreadable gallery record:', key, error);
      return null;
    }
  }));
  return results.filter(Boolean)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}

export function requireToken(request) {
  const expected = process.env.PUBLISH_TOKEN;
  if (!expected) return { ok: false, status: 503, message: 'Publishing is not configured yet.' };
  if ((request.headers.get('authorization') || '') !== ('Bearer ' + expected)) {
    return { ok: false, status: 401, message: 'Unauthorised.' };
  }
  return { ok: true };
}

export function siteOrigin(request) {
  const configured = process.env.URL || process.env.DEPLOY_PRIME_URL;
  if (configured) return configured.replace(/\/$/, '');
  const url = new URL(request.url);
  return url.protocol + '//' + url.host;
}

// Small formatting allowlist. Text is escaped and links must use http(s).
export function sanitiseArticleHtml(input = '') {
  const source = String(input).slice(0, 50000);
  const allowed = new Set(['p','h2','h3','ul','ol','li','strong','b','em','i','blockquote','br','a']);
  const voidTags = new Set(['br']);
  const tokens = source.match(/<!--[\s\S]*?-->|<[^>]*>|[^<]+|</g) || [];
  const output = [], stack = [];
  for (const token of tokens) {
    if (token.startsWith('<!--')) continue;
    if (token[0] !== '<' || token === '<') {
      output.push(escapeHtml(token));
      continue;
    }
    const match = token.match(/^<\s*(\/?)\s*([a-zA-Z0-9]+)([^>]*)>$/);
    if (!match) {
      output.push(escapeHtml(token));
      continue;
    }
    const closing = Boolean(match[1]), tag = match[2].toLowerCase();
    if (!allowed.has(tag)) continue;
    if (closing) {
      if (voidTags.has(tag)) continue;
      const index = stack.lastIndexOf(tag);
      if (index < 0) continue;
      for (let i = stack.length - 1; i >= index; i--) output.push('</' + stack.pop() + '>');
      continue;
    }
    if (tag === 'a') {
      const hrefMatch = match[3].match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = hrefMatch ? (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3]) : '';
      try {
        const parsed = new URL(href);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          output.push('<a href="' + escapeHtml(parsed.href) + '" rel="noopener noreferrer">');
          stack.push(tag);
        }
      } catch { /* Invalid links are omitted. */ }
      continue;
    }
    output.push('<' + tag + '>');
    if (!voidTags.has(tag)) stack.push(tag);
  }
  while (stack.length) output.push('</' + stack.pop() + '>');
  return output.join('');
}
