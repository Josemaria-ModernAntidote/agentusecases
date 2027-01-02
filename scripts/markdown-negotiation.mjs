// Markdown for agents: when a client sends "Accept: text/markdown" (as AI agents and answer
// engines increasingly do), serve the Markdown twin of the page at the same URL instead of HTML.
// Every HTML page with a Markdown version also gets a Link: rel="alternate" header pointing at it,
// and Vary: Accept so caches keep the two representations apart. Runs after astro build.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const f = '.vercel/output/config.json';
const root = existsSync('.vercel/output/static') ? '.vercel/output/static' : 'dist/client';
if (existsSync(f)) {
  const c = JSON.parse(readFileSync(f, 'utf8'));
  const md = { type: 'header', key: 'accept', value: '.*text/markdown.*' };
  // Hubs whose every page /<dir>/<slug>/ has a twin at /<dir>/<slug>.md.
  const dirs = ['use-cases', 'agents', 'categories', 'compare', 'archive', 'topics', 'year', 'weekly', 'annual', 'by-agent', 'capabilities'].filter(d => existsSync(`${root}/${d}`) && readdirSync(`${root}/${d}`).some(n => n.endsWith('.md')));
  // Top-level pages /<page>/ with a twin at /<page>.md.
  const pages = ['new', 'niche', 'stats', 'archive', 'compare', 'sources', 'topics', 'use-cases', 'authors', 'editorial-policy', 'weekly', 'annual', 'by-agent', 'capabilities'].filter(p => existsSync(`${root}/${p}.md`));
  const hub = `^/(${dirs.join('|')})/([^/.]+)/?$`, top = `^/(${pages.join('|')})/?$`;
  const cors = '^/(.*\\.(json|md|txt|csv|xml|bib|ris|jsonl|opml|cff)|\\.well-known/llms\\.txt)$';
  // WebSub discovery at the protocol layer: every feed advertises its hub and canonical self URL
  // (the feeds also carry them in-document: atom:link in RSS, hubs in the JSON Feed).
  const lic = '<https://agent-uses.com/license.xml>; rel="license"; type="application/rsl+xml"';
  // Markdown twins (/<dir>/<slug>.md) and per-entry JSON (/use-cases/<slug>.json) of hub pages, and of top pages (/<page>.md).
  const twin = `^/(${dirs.join('|')})/([^/.]+)\\.md$`, jsonTwin = '^/use-cases/([^/.]+)\\.json$', bibTwin = '^/use-cases/([^/.]+)\\.bib$';
  const topTwin = `^/(${pages.join('|')})\\.md$`;
  const feeds = '^/((agents|categories|topics)/[^/]+/rss\\.xml|rss\\.xml|feed\\.json)$';
  const rssType = '^/((agents|categories|topics)/[^/]+/)?rss\\.xml$';
  const routes = [
    { src: hub, has: [md], dest: '/$1/$2.md', headers: { Vary: 'Accept' } },
    { src: top, has: [md], dest: '/$1.md', headers: { Vary: 'Accept' } },
    { src: '^/$', has: [md], dest: '/llms.txt', headers: { Vary: 'Accept' } },
    { src: hub, headers: { Vary: 'Accept', Link: '</$1/$2.md>; rel="alternate"; type="text/markdown"' }, continue: true },
    { src: top, headers: { Vary: 'Accept', Link: '</$1.md>; rel="alternate"; type="text/markdown"' }, continue: true },
    { src: '^/$', headers: { Vary: 'Accept', Link: '</llms.txt>; rel="alternate"; type="text/plain", </.well-known/api-catalog>; rel="api-catalog", </openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"' }, continue: true },
    // RFC 9727 API catalog: serve the extensionless file with its linkset media type.
    { src: '^/\\.well-known/api-catalog/?$', headers: { 'Content-Type': 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"', 'Access-Control-Allow-Origin': '*' }, continue: true },
    // NLWeb Schema Feed: static .jsonl files have no default media type on Vercel, so name it (JSON Lines).
    { src: '^/schema-feed\\.jsonl$', headers: { 'Content-Type': 'application/jsonl; charset=utf-8' }, continue: true },
    // OPML feed directory: static .opml files have no default media type on Vercel, so name it (text/x-opml, as OPML readers expect).
    { src: '^/feeds\\.opml$', headers: { 'Content-Type': 'text/x-opml; charset=utf-8' }, continue: true },
    // Croissant metadata is JSON-LD (the route sets application/ld+json, but the static .json file was served as application/json).
    { src: '^/croissant\\.json$', headers: { 'Content-Type': 'application/ld+json; charset=utf-8' }, continue: true },
    // OpenSearch description: Vercel served it as generic application/xml; browsers and agents match the registered media type.
    { src: '^/opensearch\\.xml$', headers: { 'Content-Type': 'application/opensearchdescription+xml; charset=utf-8' }, continue: true },
    // MCP discovery: Server Card (extensionless, at /mcp/server-card and the legacy .well-known path) and AI Catalog media types.
    { src: '^/(mcp/server-card|\\.well-known/mcp/server-card\\.json)/?$', headers: { 'Content-Type': 'application/mcp-server-card+json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }, continue: true },
    { src: '^/\\.well-known/ai-catalog\\.json$', headers: { 'Content-Type': 'application/ai-catalog+json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }, continue: true },
    // W3C TDM Reservation Protocol: allow cross-origin reads and 1-hour caching.
    { src: '^/\\.well-known/tdmrep\\.json$', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }, continue: true },
    // A2A Agent Card: allow cross-origin reads and 1-hour caching.
    { src: '^/\\.well-known/agent-card\\.json$', headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }, continue: true },
    // Citation File Format 1.2.0: static .cff files have no default media type on Vercel, so serve as text/yaml with CORS.
    { src: '^/CITATION\\.cff$', headers: { 'Content-Type': 'text/yaml; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }, continue: true },
    // Agent Skills discovery: name the Markdown media type for SKILL.md and let it be cached for an hour.
    { src: '^/\\.well-known/agent-skills/.*SKILL\\.md$', headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' }, continue: true },
    // CORS for machine-readable files (dataset, per-entry JSON, Markdown, llms.txt, feeds, sitemaps)
    // so browser-based agents and tools can fetch them cross-origin. HTML pages are left alone.
    // RSL 1.0 license discovery at the protocol layer for the data files (HTML pages carry <link rel="license">).
    { src: cors, headers: { 'Access-Control-Allow-Origin': '*', Link: '<https://agent-uses.com/license.xml>; rel="license"; type="application/rsl+xml"' }, continue: true },
    // OpenAPI 3.1 description of the read-only API: registered OpenAPI media type (the static .json would go out as application/json); after the CORS route so its Link header (service-doc plus license) wins.
    { src: '^/openapi\\.json$', headers: { 'Content-Type': 'application/vnd.oai.openapi+json; charset=utf-8', 'Access-Control-Allow-Origin': '*', Link: '<https://agent-uses.com/llms.txt>; rel="service-doc", <https://agent-uses.com/license.xml>; rel="license"; type="application/rsl+xml"' }, continue: true },
    // Canonical at the protocol layer (RFC 6596, honored by Google for non-HTML files): every Markdown
    // twin and per-entry JSON names its HTML page as canonical, so duplicate representations fold their
    // signals into the page instead of competing with it. Placed after the CORS route because a later
    // Link header replaces an earlier one, so the license link is repeated here.
    { src: twin, headers: { 'Access-Control-Allow-Origin': '*', Link: `<https://agent-uses.com/$1/$2/>; rel="canonical", ${lic}` }, continue: true },
    { src: topTwin, headers: { 'Access-Control-Allow-Origin': '*', Link: `<https://agent-uses.com/$1/>; rel="canonical", ${lic}` }, continue: true },
    { src: jsonTwin, headers: { 'Access-Control-Allow-Origin': '*', Link: `<https://agent-uses.com/use-cases/$1/>; rel="canonical", ${lic}` }, continue: true },
    { src: bibTwin, headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/x-bibtex; charset=utf-8', Link: `<https://agent-uses.com/use-cases/$1/>; rel="canonical", ${lic}` }, continue: true },
    { src: '^/use-cases\\.bib$', headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/x-bibtex; charset=utf-8', Link: `<https://agent-uses.com/use-cases/>; rel="canonical", ${lic}` }, continue: true },
    // Complete RIS bibliography: static .ris files have no default media type on Vercel, so name it; canonical points at the A to Z index.
    { src: '^/use-cases\\.ris$', headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/x-research-info-systems; charset=utf-8', Link: `<https://agent-uses.com/use-cases/>; rel="canonical", ${lic}` }, continue: true },
    // Complete CSL-JSON bibliography: served as the registered CSL-JSON media type rather than generic JSON; canonical points at the A to Z index.
    { src: '^/use-cases\\.csl\\.json$', headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/vnd.citationstyles.csl+json; charset=utf-8', Link: `<https://agent-uses.com/use-cases/>; rel="canonical", ${lic}` }, continue: true },
    { src: feeds, headers: { Link: '<https://pubsubhubbub.appspot.com/>; rel="hub", <https://agent-uses.com/$1>; rel="self", <https://agent-uses.com/license.xml>; rel="license"; type="application/rsl+xml"' }, continue: true },
    { src: '^/license\\.xml$', headers: { 'Content-Type': 'application/rsl+xml; charset=utf-8' }, continue: true },
    // RSS feeds: Vercel served the static rss.xml files as generic application/xml; name the RSS media type (and UTF-8) so feed readers and crawlers recognise them.
    // Atom 1.0 feed: served as application/atom+xml; canonical points at the homepage.
    { src: '^/atom\\.xml$', headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/atom+xml; charset=utf-8', Link: `<https://pubsubhubbub.appspot.com/>; rel="hub", <https://agent-uses.com/atom.xml>; rel="self", <https://agent-uses.com/>; rel="canonical", ${lic}` }, continue: true },
    { src: rssType, headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' }, continue: true },
  ];
  const at = c.routes.findIndex(r => r.handle === 'filesystem');
  c.routes = c.routes.filter(r => !(r.has || []).some(h => h.value === md.value) && !(r.headers?.Vary === 'Accept') && !/api-catalog|server-card|ai-catalog|agent-skills|agent-card|tdmrep|license|openapi|opml/.test(r.src || '') && r.src !== cors && r.src !== feeds && r.src !== rssType && r.src !== twin && r.src !== topTwin && r.src !== jsonTwin && r.src !== bibTwin);
  c.routes.splice(c.routes.findIndex(r => r.handle === 'filesystem'), 0, ...routes);
  writeFileSync(f, JSON.stringify(c, null, 2));
  console.log(`markdown negotiation: ${dirs.length} hub dirs, ${pages.length} top pages (filesystem at ${at})`);
}
