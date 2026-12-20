const escapeHTML = (value) => String(value || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel = (value) => new Date(value).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'});
const makeCard = (post) => '<article class="art-card"><a class="art-card-image" href="/.netlify/functions/article?slug=' + encodeURIComponent(post.slug) + '"><img src="' + escapeHTML('/.netlify/functions/image?slug=' + encodeURIComponent(post.slug)) + '" alt="' + escapeHTML(post.altText || post.title) + '" loading="lazy"></a><div class="art-card-meta"><span>' + escapeHTML(post.movement || 'Daily artwork') + '</span><span>' + dateLabel(post.date) + '</span></div><h3><a href="/.netlify/functions/article?slug=' + encodeURIComponent(post.slug) + '">' + escapeHTML(post.title) + '</a></h3><p>' + escapeHTML(post.excerpt) + '</p></article>';
let posts = [];
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
if (toggle && nav) toggle.addEventListener('click', () => { const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
function render() {
  const home = document.getElementById('latest-grid');
  const archive = document.getElementById('archive-grid');
  const search = document.getElementById('art-search');
  const filter = document.getElementById('art-filter');
  if (home) home.innerHTML = posts.slice(0, 6).map(makeCard).join('');
  const update = () => {
    if (!archive) return;
    const q = (search && search.value || '').trim().toLowerCase();
    const kind = filter && filter.value || 'all';
    const shown = posts.filter((post) => {
      const words = [post.title,post.excerpt,post.movement,post.medium].concat(post.labels || [],post.palette || []).join(' ').toLowerCase();
      return (kind === 'all' || post.postType === kind) && (!q || words.includes(q));
    });
    archive.innerHTML = shown.map(makeCard).join('');
    const empty = document.getElementById('archive-empty');
    if (empty) empty.hidden = shown.length > 0;
  };
  if (archive) { if (search) search.addEventListener('input', update); if (filter) filter.addEventListener('change', update); update(); }
  const emptyHome = document.getElementById('latest-empty');
  if (emptyHome) emptyHome.hidden = posts.length > 0;
}
fetch('/.netlify/functions/posts').then((r) => { if (!r.ok) return r.json().catch(() => ({})).then((body) => { throw new Error(body.diagnostic || body.error || ('Posts endpoint returned ' + r.status)); }); return r.json(); })
  .then((data) => { posts = Array.isArray(data.posts) ? data.posts : []; render(); })
  .catch((error) => {
    console.error('Gallery data request failed:', error);
    ['latest-grid','archive-grid'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '<p class="empty-state">The gallery could not load: ' + escapeHTML(error.message || 'unknown error') + '. Please try again shortly.</p>';
    });
  });
