import type { APIRoute } from 'astro';
import { items, SITE, NAME, clip, sourceAuthor } from '../lib/site';
export const prerender = false;

// oEmbed provider (https://oembed.com): paste any use case URL into WordPress, Ghost, Notion, Discord,
// Slack, Medium or another oEmbed consumer and it can show a rich card (title, summary, agents,
// original source) that links back to the entry page and its source. Every use case page advertises
// this endpoint with <link rel="alternate" type="application/json+oembed">.
// GET /oembed?url=<use case URL>[&maxwidth=][&maxheight=][&format=json]. JSON only (xml gets 501, as the
// spec allows). Unknown URLs get 404. Read-only, no auth, CORS open.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
const bySlug = new Map(items.map(d => [d.slug, d]));
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body, null, 2) + '\n', { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...CORS } });

const slugFromUrl = (raw: string | null) => {
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw.trim(), SITE); } catch { return null; }
  if (!/^(www\.)?agent-uses\.com$/i.test(u.hostname)) return null;
  const m = u.pathname.match(/^\/use-cases\/([^/]+?)(?:\.(?:md|json|bib))?\/?$/);
  return m && bySlug.has(m[1]) ? m[1] : null;
};

export const GET: APIRoute = async ({ url }) => {
  const format = (url.searchParams.get('format') || 'json').toLowerCase();
  if (format !== 'json') return new Response('Only format=json is supported\n', { status: 501, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...CORS } });
  const slug = slugFromUrl(url.searchParams.get('url'));
  if (!slug) return json({ error: 'url must be a use case page on agent-uses.com, e.g. ' + `${SITE}/use-cases/${items[items.length - 1].slug}/` }, 404);
  const d = bySlug.get(slug)!;
  const page = `${SITE}/use-cases/${slug}/`;
  const auth = sourceAuthor(d);
  const mw = Number(url.searchParams.get('maxwidth')) || 0;
  const mh = Number(url.searchParams.get('maxheight')) || 0;
  const width = Math.max(200, Math.min(550, mw || 550));
  const height = Math.max(120, Math.min(260, mh || 260));
  const html = `<blockquote class="agent-uses-embed" cite="${esc(page)}" style="margin:0;max-width:${width}px;border:1px solid #d0d7de;border-radius:12px;padding:14px 16px;font:15px/1.45 system-ui,sans-serif">`
    + `<p style="margin:0 0 6px;font-weight:600"><a href="${esc(page)}">${esc(d.title)}</a></p>`
    + `<p style="margin:0 0 8px">${esc(clip(d.description, 220))}</p>`
    + `<p style="margin:0;font-size:13px;color:#57606a">${esc(d.tools.join(', '))} · ${esc(d.category)} · Source: <a href="${esc(d.source)}" rel="nofollow">${esc(d.sourceName)}</a> · via <a href="${SITE}/">${NAME}</a></p>`
    + `</blockquote>`;
  return json({
    version: '1.0', type: 'rich', title: d.title,
    author_name: auth ? auth.name : d.sourceName, author_url: auth ? auth.url : d.source,
    provider_name: NAME, provider_url: `${SITE}/`, cache_age: 86400,
    thumbnail_url: `${SITE}/og/${slug}.png`, thumbnail_width: 1200, thumbnail_height: 630,
    html, width, height,
  });
};
export const OPTIONS: APIRoute = async () => new Response(null, { status: 204, headers: CORS });
