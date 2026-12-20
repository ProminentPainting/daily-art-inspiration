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
