import { items, agents, cats, abs, slugify, topics, topicItems, lastUpdated, NAME } from '../lib/site';
// OPML 2.0 feed directory (http://opml.org/spec2.opml): every feed this site publishes in one file,
// grouped as the whole site, by agent, by category and by topic, so a reader such as Feedly, Inoreader,
// NetNewsWire or Miniflux can subscribe to all of them (or one group) with a single import, and
// crawlers and agents can find every feed from one URL. Advertised with <link rel="outline"> on every page,
// in the API catalog, llms.txt and robots.txt. Built from the same data each deploy, so new agents,
// categories and topics (topics need 3 entries, the same rule as their RSS feeds) appear automatically.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc = (d: string) => new Date(`${d}T12:00:00Z`).toUTCString();
const n = (k: number) => `${k} ${k === 1 ? 'use case' : 'use cases'}`;
const feed = (text: string, desc: string, page: string, xml: string) => `      <outline type="rss" version="RSS2" text="${esc(text)}" title="${esc(text)}" description="${esc(desc)}" xmlUrl="${abs(xml)}" htmlUrl="${abs(page)}"/>`;
export async function GET() {
  const byAgent = agents.map(a => [a, items.filter(d => d.tools.includes(a)).length] as const).sort((x, y) => y[1] - x[1]);
  const byCat = cats.map(c => [c, items.filter(d => d.category === c).length] as const).sort((x, y) => y[1] - x[1]);
  const byTopic = topics.map(t => [t, topicItems(t).length] as const).filter(([, k]) => k >= 3);
  const group = (text: string, rows: string[]) => `    <outline text="${esc(text)}" title="${esc(text)}">\n${rows.join('\n')}\n    </outline>`;
  const body = [
    group(`${NAME}: everything`, [
      feed(`${NAME}: new use cases (RSS)`, `Every new real, source-linked AI agent use case, newest first (${n(items.length)} in the directory).`, '/', '/rss.xml'),
      `      <outline type="rss" version="JSON" text="${esc(`${NAME} (JSON Feed 1.1)`)}" title="${esc(`${NAME} (JSON Feed 1.1)`)}" description="The same entries as a JSON Feed 1.1." xmlUrl="${abs('/feed.json')}" htmlUrl="${abs('/')}"/>`,
      `      <outline type="rss" version="ATOM" text="${esc(`${NAME} (Atom 1.0)`)}" title="${esc(`${NAME} (Atom 1.0)`)}" description="The same newest entries as an Atom 1.0 feed (RFC 4287)." xmlUrl="${abs('/atom.xml')}" htmlUrl="${abs('/')}"/>`,
    ]),
    group('By agent', byAgent.map(([a, k]) => feed(`${a} use cases`, `New ${a} use cases (${n(k)} so far).`, `/agents/${slugify(a)}/`, `/agents/${slugify(a)}/rss.xml`))),
    group('By category', byCat.map(([c, k]) => feed(`${c} use cases`, `New ${c} AI agent use cases (${n(k)} so far).`, `/categories/${slugify(c)}/`, `/categories/${slugify(c)}/rss.xml`))),
    group('By topic', byTopic.map(([t, k]) => feed(t.q, `${t.blurb} (${n(k)} so far)`, `/topics/${t.slug}/`, `/topics/${t.slug}/rss.xml`))),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0">\n  <head>\n    <title>${esc(`${NAME}: all feeds`)}</title>\n    <dateCreated>${rfc('2026-12-17')}</dateCreated>\n    <dateModified>${rfc(lastUpdated)}</dateModified>\n    <ownerName>${esc(NAME)}</ownerName>\n    <ownerId>${abs('/about/')}</ownerId>\n    <docs>http://opml.org/spec2.opml</docs>\n  </head>\n  <body>\n${body.join('\n')}\n  </body>\n</opml>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'text/x-opml; charset=utf-8' } });
}
