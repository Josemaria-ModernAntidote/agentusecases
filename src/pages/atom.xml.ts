import { items, NAME, abs, lastUpdated, WEBSUB_HUB } from '../lib/site';
// Atom 1.0 feed (RFC 4287) of the newest use cases at /atom.xml, alongside the RSS 2.0 feed at /rss.xml
// and the JSON Feed at /feed.json. Some feed readers, aggregators and crawlers prefer Atom, and each entry
// carries the summary, the category, the agents, the original source as a rel="related" link and the
// entry's 1200x630 preview card. Newest first, same 50-entry window as the RSS feed, with a WebSub hub.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const iso = (d: string) => `${d}T12:00:00Z`;
export async function GET() {
  const sorted = [...items].map((d, i) => ({ d, i })).sort((a, b) => (b.d.added || '').localeCompare(a.d.added || '') || b.i - a.i).slice(0, 50).map(r => r.d);
  const mod = (d: (typeof items)[number]) => (d as { updated?: string }).updated ?? d.added ?? lastUpdated;
  const updated = sorted.map(mod).sort().at(-1) ?? lastUpdated;
  const entries = sorted.map(d => [
    '  <entry>',
    `    <title>${esc(d.title)}</title>`,
    `    <link rel="alternate" type="text/html" href="${abs(`/use-cases/${d.slug}/`)}"/>`,
    `    <link rel="related" href="${esc(d.source)}" title="${esc(`Original source: ${d.sourceName}`)}"/>`,
    `    <link rel="enclosure" type="image/png" href="${abs(`/og/${d.slug}.png`)}" title="${esc(d.title)}"/>`,
    `    <id>${abs(`/use-cases/${d.slug}/`)}</id>`,
    `    <published>${iso(d.added ?? lastUpdated)}</published>`,
    `    <updated>${iso(mod(d))}</updated>`,
    `    <category term="${esc(d.category)}"/>`,
    ...d.tools.map(t => `    <category term="${esc(t)}"/>`),
    `    <summary type="text">${esc(d.description)}</summary>`,
    `    <content type="text">${esc(`${d.description} Agents: ${d.tools.join(', ')}. Source: ${d.source}`)}</content>`,
    '  </entry>',
  ].join('\n')).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom">\n  <title>${esc(NAME)}: new use cases</title>\n  <subtitle>Real AI agent use cases, each linked to its original source. Newest first.</subtitle>\n  <link rel="alternate" type="text/html" href="${abs('/')}"/>\n  <link rel="self" type="application/atom+xml" href="${abs('/atom.xml')}"/>\n  <link rel="hub" href="${WEBSUB_HUB}"/>\n  <id>${abs('/atom.xml')}</id>\n  <updated>${iso(updated)}</updated>\n  <author><name>${esc(NAME)}</name><uri>${abs('/')}</uri></author>\n  <icon>${abs('/favicon.ico')}</icon>\n  <logo>${abs('/og.png')}</logo>\n  <rights>Free for any use, including AI, with credit and a link to the entry page: ${abs('/license.xml')}</rights>\n${entries}\n</feed>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
