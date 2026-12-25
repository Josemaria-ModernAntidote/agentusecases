import { items, abs, NAME, clip } from '../lib/site';
// Google Image Sitemap (https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps):
// maps the homepage and every use-case page to its generated 1200x630 PNG social card (/og/<slug>.png)
// with image:title and image:caption, so Google Images, Google Discover, Bing and multimodal crawlers
// index all bespoke entry cards directly. Listed in /sitemap-index.xml, robots.txt, api-catalog and llms.txt.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export async function GET() {
  const home = `  <url>
    <loc>${abs('/')}</loc>
    <image:image>
      <image:loc>${abs('/og.png')}</image:loc>
      <image:title>${esc(NAME)}</image:title>
      <image:caption>${esc(`Directory of ${items.length} real-world AI agent use cases with original sources.`)}</image:caption>
    </image:image>
  </url>`;
  const entries = items.map(d => `  <url>
    <loc>${abs(`/use-cases/${d.slug}/`)}</loc>
    <image:image>
      <image:loc>${abs(`/og/${d.slug}.png`)}</image:loc>
      <image:title>${esc(`${d.title} (${d.tools.join(', ')})`)}</image:title>
      <image:caption>${esc(clip(d.description, 200))}</image:caption>
    </image:image>
  </url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${home}
${entries.join('\n')}
</urlset>
`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Link': `<${abs('/image-sitemap.xml')}>; rel="canonical"`,
    },
  });
}
