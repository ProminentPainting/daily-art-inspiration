(() => {
  'use strict';

  const subjects = [
    { category: 'landscape', name: 'The greenhouse after rain', scene: 'A glasshouse just after a shower, where leaves, panes and puddles catch the last light.' },
    { category: 'landscape', name: 'A path through the salt marsh', scene: 'A narrow boardwalk crossing a silver marsh, with distant reeds dissolving into morning mist.' },
    { category: 'landscape', name: 'The last light on the allotments', scene: 'Garden sheds, climbing beans and a row of sunlit windows seen at the end of the day.' },
    { category: 'landscape', name: 'Wind over the downs', scene: 'Long grasses bend across rolling chalk hills beneath a sky full of fast-moving cloud.' },
    { category: 'urban', name: 'The café at closing time', scene: 'An almost-empty café, warm interior light and reflections stretching across a wet pavement.' },
    { category: 'urban', name: 'A market in the blue hour', scene: 'A small market packing away for the evening, with striped awnings and pools of coloured light.' },
    { category: 'urban', name: 'The view from the top deck', scene: 'Rooftops, chimneys and distant towers seen from a bus window on a bright, unsettled afternoon.' },
    { category: 'urban', name: 'The corner shop in summer', scene: 'A familiar shopfront surrounded by posters, crates of fruit and sharply cast shadows.' },
    { category: 'still-life', name: 'Objects from a seaside walk', scene: 'A shell, a folded map, sea glass and a small jar of sand arranged on a sun-faded table.' },
    { category: 'still-life', name: 'Citrus, ceramic and shadow', scene: 'Two cut oranges, a handmade jug and a folded cloth make a simple study of shape and light.' },
    { category: 'still-life', name: 'A painter’s untidy desk', scene: 'Brushes, squeezed tubes, a water jar and scraps of colour left after a day in the studio.' },
    { category: 'still-life', name: 'The forgotten bowl of pears', scene: 'Three ripe pears and a chipped bowl, with afternoon light revealing the texture of the tabletop.' },
    { category: 'portrait', name: 'A reader beside the window', scene: 'A seated figure absorbed in a book, their face partly lit by a patch of soft window light.' },
    { category: 'portrait', name: 'The musician between songs', scene: 'A musician resting with their instrument, caught in a quiet moment before the next performance.' },
    { category: 'portrait', name: 'Hands at work', scene: 'A close study of hands arranging flowers, turning a page or repairing something well loved.' },
    { category: 'animals', name: 'The heron’s stillness', scene: 'A heron waits at the edge of shallow water while ripples break the reflections around its legs.' },
    { category: 'animals', name: 'A cat in the sunroom', scene: 'A cat curled among houseplants, with a bright rectangle of sunlight crossing the floor.' },
    { category: 'animals', name: 'Starlings over the rooftops', scene: 'A flock of birds twists into a shifting shape above chimneys at dusk.' },
    { category: 'imaginative', name: 'A library beneath the sea', scene: 'An imaginary reading room where books float gently and shafts of blue light fall through the water.' },
    { category: 'imaginative', name: 'The night garden of lanterns', scene: 'An invented garden of oversized flowers, tiny lanterns and winding paths under a deep violet sky.' },
    { category: 'imaginative', name: 'A city grown from coral', scene: 'Towers and bridges rise like coral formations from a calm turquoise harbour.' },
    { category: 'imaginative', name: 'The clockmaker’s impossible machine', scene: 'A curious arrangement of gears, glass spheres and winding mechanisms that seem to measure memory.' }
  ];

  const movements = [
    { name: 'Impressionism', note: 'Use broken marks and changing light to suggest the scene rather than describe every detail.' },
    { name: 'Expressionism', note: 'Let exaggerated colour, gesture and simplified forms carry the emotional temperature of the scene.' },
    { name: 'Abstract art', note: 'Reduce the subject to a few shapes, rhythms and colour relationships; recognisable detail is optional.' },
    { name: 'Street art & collage', note: 'Combine bold blocks, layered textures and a graphic focal point, as if building an image from fragments.' },
    { name: 'Cubism', note: 'Explore the subject through overlapping planes and more than one viewpoint.' },
    { name: 'Surrealism', note: 'Introduce one impossible detail and paint it as naturally as everything else.' },
    { name: 'Post-Impressionism', note: 'Use deliberate directional marks and expressive colour to give the surface its own rhythm.' },
    { name: 'Minimalism', note: 'Remove everything that does not strengthen the main shape, interval or contrast.' },
    { name: 'Fauvism', note: 'Choose bold, unexpected colours for their relationships and energy rather than their literal accuracy.' }
  ];

  const mediums = [
    { name: 'Watercolour', note: 'Let transparent washes overlap; reserve paper-white highlights and allow a few edges to flow.' },
    { name: 'Acrylic', note: 'Block in large shapes quickly, then build opaque layers and crisp accents.' },
    { name: 'Gouache', note: 'Work from broad middle tones to lighter, opaque highlights, keeping the surface matte and graphic.' },
    { name: 'Oil paint', note: 'Build rich colour relationships with confident strokes; vary soft transitions with a few decisive edges.' },
    { name: 'Soft pastel', note: 'Layer broad, powdery areas and let neighbouring colours blend optically rather than smoothing everything.' },
    { name: 'Charcoal & mixed media', note: 'Begin with a strong tonal structure, then add one restrained colour or textured layer.' }
  ];

  const palettes = [
    { name: 'Rain-washed glass', colours: [{name:'Sap green',hex:'#526d52'},{name:'Muted teal',hex:'#668b87'},{name:'Lemon',hex:'#e3d36c'},{name:'Warm grey',hex:'#aaa69b'},{name:'Soft coral',hex:'#c87562'}], note: 'Deep sap green, muted teal, lemon, warm grey and a small note of coral.' },
    { name: 'Terracotta evening', colours: [{name:'Terracotta',hex:'#b96549'},{name:'Burnt orange',hex:'#d1854d'},{name:'Dusty rose',hex:'#bc8a82'},{name:'Ink',hex:'#343a3d'},{name:'Parchment',hex:'#e8dcc5'}], note: 'Terracotta, burnt orange, dusty rose, deep ink and parchment.' },
    { name: 'Blue hour', colours: [{name:'Prussian blue',hex:'#304d69'},{name:'Indigo',hex:'#465277'},{name:'Lavender grey',hex:'#9c9bb0'},{name:'Pale aqua',hex:'#a9c5c2'},{name:'Warm light',hex:'#e3c98f'}], note: 'Prussian blue, indigo, lavender grey, pale aqua and a warm light accent.' },
    { name: 'Citrus and stone', colours: [{name:'Cadmium yellow',hex:'#e5bd42'},{name:'Leaf green',hex:'#6e8152'},{name:'Citrus orange',hex:'#d77d42'},{name:'Stone',hex:'#b9b2a3'},{name:'Chalk',hex:'#eee6d6'}], note: 'Cadmium yellow, leaf green, citrus orange, stone and chalk.' },
    { name: 'Nocturne garden', colours: [{name:'Deep violet',hex:'#51435f'},{name:'Night blue',hex:'#293f58'},{name:'Moss',hex:'#68765b'},{name:'Old gold',hex:'#c3a45d'},{name:'Moon white',hex:'#e2dfd1'}], note: 'Deep violet, night blue, moss, old gold and moon white.' },
    { name: 'Graphic primary', colours: [{name:'Vermilion',hex:'#c74e38'},{name:'Ultramarine',hex:'#3e55a1'},{name:'Warm yellow',hex:'#e4bd46'},{name:'Charcoal',hex:'#343536'},{name:'Ivory',hex:'#eee7d7'}], note: 'Vermilion, ultramarine, warm yellow, charcoal and ivory.' },
    { name: 'Quiet meadow', colours: [{name:'Sage',hex:'#9aa58a'},{name:'Olive',hex:'#6d7655'},{name:'Blush',hex:'#d5a69a'},{name:'Oat',hex:'#c9bda4'},{name:'Cloud',hex:'#e8e5dc'}], note: 'Sage, olive, blush, oat and cloud.' },
    { name: 'Unexpected carnival', colours: [{name:'Magenta',hex:'#b84d7d'},{name:'Turquoise',hex:'#4c9e9b'},{name:'Tangerine',hex:'#df8447'},{name:'Lilac',hex:'#9a83b3'},{name:'Butter',hex:'#ead27a'}], note: 'Magenta, turquoise, tangerine, lilac and butter yellow.' }
  ];

  const compositions = [
    { title: 'Frame within a frame', note: 'Use a doorway, window or arch to frame the brightest area; let one shape overlap the edge.' },
    { title: 'One strong diagonal', note: 'Build the scene around a diagonal path, shadow or table edge that leads the eye into the image.' },
    { title: 'Leave room to breathe', note: 'Keep a generous area quiet and let one compact group of shapes carry the visual weight.' },
    { title: 'Crop in close', note: 'Enlarge one part of the subject and let it run beyond the picture edges for a more immediate view.' },
    { title: 'Repeat and interrupt', note: 'Repeat a shape or mark across the canvas, then break the rhythm once to create a focal point.' },
    { title: 'Low horizon, high sky', note: 'Give the upper part of the painting room to move; anchor it with a small, deliberate foreground.' },
    { title: 'Asymmetrical balance', note: 'Place the main subject off-centre and balance it with a quieter shape or colour elsewhere.' }
  ];

  const challenges = [
    'Limit yourself to five colours and three large value shapes. Save the smallest details for the very end.',
    'Paint the first version in ten minutes. Make a second version changing only the composition.',
    'Use no black. Mix your darkest tone from the colours already in your palette.',
    'Begin with the background and let the subject emerge from the shapes around it.',
    'Use only three brush sizes or mark-making tools. Make each mark count.',
    'Keep one area unfinished so the viewer has room to imagine the rest.',
    'Make a thumbnail with only light, middle and dark values before adding colour.'
  ];

  const moodPrompts = {
    'Quiet and contemplative': 'Keep the contrasts gentle and let the quieter spaces do some of the work.',
    'Bold and energetic': 'Use a clear focal point, strong value contrasts and a few decisive marks.',
    'Dreamlike and mysterious': 'Soften transitions and let one unexpected detail interrupt the familiar.',
    'Warm and optimistic': 'Let warm light or a rising colour movement guide the eye through the composition.',
    'Playful and unexpected': 'Change the scale of one object or add a surprising colour relationship.'
  };

  let ideaCount = 0;
  let currentBrief = null;
  const byId = (id) => document.getElementById(id);
  const choose = (items) => items[Math.floor(Math.random() * items.length)];
  const selectedOrRandom = (select, items, key = 'name') => {
    const value = select.value;
    if (value === 'any') return choose(items);
    return items.find((item) => item[key] === value) || choose(items);
  };

  function generateIdea() {
    const category = byId('idea-subject').value;
    const subjectPool = category === 'any' ? subjects : subjects.filter((item) => item.category === category);
    const subject = choose(subjectPool.length ? subjectPool : subjects);
    const movement = selectedOrRandom(byId('idea-movement'), movements);
    const medium = selectedOrRandom(byId('idea-medium'), mediums);
    const moodValue = byId('idea-mood').value;
    const mood = moodValue === 'any' ? choose(Object.keys(moodPrompts)) : moodValue;
    const palette = choose(palettes);
    const composition = choose(compositions);
    const challenge = choose(challenges);
    const moodNote = moodPrompts[mood];

    currentBrief = { subject, movement, medium, mood, palette, composition, challenge, moodNote };
    ideaCount++;
    byId('idea-number').textContent = 'IDEA ' + String(ideaCount).padStart(2, '0');
    byId('result-title').textContent = subject.name;
    byId('result-intro').textContent = subject.scene;
    byId('result-movement').textContent = movement.name;
    byId('result-movement-note').textContent = movement.note;
    byId('result-medium').textContent = medium.name;
    byId('result-medium-note').textContent = medium.note;
    byId('result-palette-name').textContent = palette.name;
    byId('result-palette-note').textContent = palette.note;
    byId('result-composition').textContent = composition.title;
    byId('result-composition-note').textContent = composition.note;
    byId('result-challenge').textContent = challenge + ' ' + moodNote;

    const swatches = byId('result-swatches');
    swatches.replaceChildren();
    palette.colours.forEach((colour) => {
      const chip = document.createElement('span');
      chip.className = 'palette-chip';
      chip.title = colour.name;
      chip.setAttribute('aria-label', colour.name);
      const dot = document.createElement('i');
      dot.style.backgroundColor = colour.hex;
      const name = document.createElement('small');
      name.textContent = colour.name;
      chip.append(dot, name);
      swatches.append(chip);
    });
    byId('copy-feedback').textContent = '';
  }

  function fullBrief() {
    if (!currentBrief) return '';
    const b = currentBrief;
    return [
      'PAINTING INSPIRATION BRIEF',
      b.subject.name + ': ' + b.subject.scene,
      'Artistic approach: ' + b.movement.name + '. ' + b.movement.note,
      'Medium: ' + b.medium.name + '. ' + b.medium.note,
      'Mood: ' + b.mood + '. ' + b.moodNote,
      'Palette: ' + b.palette.name + ' — ' + b.palette.note,
      'Composition: ' + b.composition.title + '. ' + b.composition.note,
      'Creative challenge: ' + b.challenge,
      'Make it your own: change any part of this brief to suit your painting.'
    ].join('\n\n');
  }

  async function copyBrief() {
    const feedback = byId('copy-feedback');
    try {
      await navigator.clipboard.writeText(fullBrief());
      feedback.textContent = 'Copied to clipboard.';
    } catch {
      const area = document.createElement('textarea');
      area.value = fullBrief();
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      feedback.textContent = copied ? 'Copied to clipboard.' : 'Copy is unavailable in this browser.';
    }
  }

  byId('generate-idea').addEventListener('click', generateIdea);
  byId('copy-idea').addEventListener('click', copyBrief);
  generateIdea();
})();
