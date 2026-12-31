import { items, abs, NAME } from '../lib/site';
// Google News sitemap (https://developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap):
// only the entries added in the two days before this build, each with news:publication, its date added
// and its title, so Google and Bing pick up fresh use cases within hours instead of waiting for the full
// sitemap recrawl. Listed in /sitemap-index.xml (scripts/markdown-sitemap.mjs) and robots.txt.
// Rebuilt on every deploy, so older entries roll off; an empty <urlset> is valid when nothing is new.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export async function GET() {
  const cutoff = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  const fresh = [...items].reverse().filter(d => d.added && d.added > cutoff).sort((a, b) => b.added.localeCompare(a.added));
  const urls = fresh.map(d => `  <url>\n    <loc>${abs(`/use-cases/${d.slug}/`)}</loc>\n    <news:news>\n      <news:publication>\n        <news:name>${esc(NAME)}</news:name>\n        <news:language>en</news:language>\n      </news:publication>\n      <news:publication_date>${d.added}</news:publication_date>\n      <news:title>${esc(d.title)}</news:title>\n    </news:news>\n  </url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${urls.join('\n')}${urls.length ? '\n' : ''}</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
