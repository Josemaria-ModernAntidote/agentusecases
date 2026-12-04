import { abs, lastUpdated } from '../lib/site';
// Schema Map (NLWeb Schema Feeds draft 0.1): a sitemap-format index of the site's structured-data feeds,
// advertised by the Schemamap: directive in robots.txt.
export async function GET() {
  const feeds: [string, string][] = [['/schema-feed.jsonl', 'structuredData/schema.org'], ['/rss.xml', 'structuredData/rss']];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:sf="http://schema.org/schemas/schemafeed/0.1">\n${feeds.map(([p, t]) => `  <url>\n    <loc>${abs(p)}</loc>\n    <lastmod>${lastUpdated}</lastmod>\n    <sf:contentType>${t}</sf:contentType>\n  </url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
