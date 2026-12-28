import { items, agents, cats, abs, slugify, topics, topicItems } from '../../lib/site';
// RFC 9727 API catalog: one well-known URL where agents and crawlers can discover every
// machine-readable endpoint this site offers (dataset, feeds, llms.txt, Markdown, search),
// as an RFC 9264 linkset. The homepage advertises it with Link: rel="api-catalog".
export async function GET() {
  const cat = abs('/.well-known/api-catalog');
  const doc = { href: abs('/llms.txt'), type: 'text/plain', title: 'llms.txt: what every endpoint contains' };
  const about = { href: abs('/about/'), type: 'text/html', title: 'About and FAQ' };
  // RFC 9727 section 4: an API's machine-readable description is its service-desc (OpenAPI 3.1 here).
  const desc = { href: abs('/openapi.json'), type: 'application/vnd.oai.openapi+json', title: 'OpenAPI 3.1 description of the read-only API' };
  const described = new Set(['/use-cases.json', '/use-cases.csv', '/mcp']);
  const eps: [string, string, string][] = [
    ['/use-cases.json', 'application/json', `Full dataset as JSON: ${items.length} use cases with title, description, category, agents, date added and source URL`],
    [`/use-cases/${items[items.length - 1].slug}.json`, 'application/json', 'One use case as JSON (pattern /use-cases/<slug>.json): title, description, agents, category, source, citation and related entries'],
    [`/use-cases/${items[items.length - 1].slug}.bib`, 'application/x-bibtex', 'One use case as a BibTeX @misc record (pattern /use-cases/<slug>.bib) for LaTeX and reference managers'],
    ['/use-cases.csv', 'text/csv', 'Full dataset as CSV, one row per use case'],
    ['/use-cases.bib', 'application/x-bibtex', `Complete BibTeX bibliography of all ${items.length} use cases in one file for LaTeX, Zotero, JabRef, Mendeley and research agents`],
    ['/use-cases.ris', 'application/x-research-info-systems', `Complete RIS bibliography of all ${items.length} use cases in one file, the tagged citation format imported by EndNote, Zotero, Mendeley, RefWorks, Citavi and Papers`],
    ['/use-cases.csl.json', 'application/vnd.citationstyles.csl+json', `Complete CSL-JSON bibliography of all ${items.length} use cases in one file, the JSON citation format used by Pandoc citeproc, citeproc-js, Zotero and Juris-M`],
    ['/croissant.json', 'application/ld+json', 'Croissant 1.0 (MLCommons) dataset metadata: schema.org Dataset plus a typed description of every CSV column, with the CSV sha256, for ML tooling and dataset search'],
    ['/.well-known/agent-card.json', 'application/json', 'A2A Agent Card (Agent2Agent Protocol v0.3.0): machine-readable discovery manifest listing this directory\'s read-only search skills, MCP, NLWeb /ask and OpenAPI endpoints'],
    ['/CITATION.cff', 'text/yaml', 'Citation File Format 1.2.0 (CFF) YAML citation metadata for the full dataset, with live entry count, version date, license URL and identifiers for GitHub, Zenodo, Zotero and research agents'],
    ['/schema-feed.jsonl', 'application/jsonl', 'NLWeb Schema Feed: the schema.org Article JSON-LD of every use case, one object per line (the same object each page embeds)'],
    ['/schemamap.xml', 'application/xml', 'Schema Map (NLWeb Schema Feeds) listing the schema.org JSONL feed and the RSS feed, advertised by Schemamap: in robots.txt'],
    ['/feed.json', 'application/feed+json', 'JSON Feed 1.1 of every use case, newest first'],
    ['/rss.xml', 'application/rss+xml', 'RSS feed of new use cases'],
    ['/atom.xml', 'application/atom+xml', 'Atom 1.0 feed (RFC 4287) of the newest use cases, with each entry\'s summary, category, agents, original source link and preview card'],
    ['/llms.txt', 'text/plain', 'llms.txt summary index for AI assistants'],
    ['/llms-full.txt', 'text/plain', 'Every entry in plain text with category, agents and source'],
    ['/use-cases.md', 'text/markdown', 'Every use case A to Z in Markdown'],
    ['/new.md', 'text/markdown', 'Newest additions in Markdown, grouped by day added'],
    ['/stats.md', 'text/markdown', 'Citable statistics by agent, category and week in Markdown'],
    ['/authors.md', 'text/markdown', 'Every credited original author (X, GitHub, Reddit, Medium) with all the use cases they reported, in Markdown'],
    ['/opensearch.xml', 'application/opensearchdescription+xml', 'OpenSearch description of site search (/?q=<term>)'],
    ['/sitemap-index.xml', 'application/xml', 'XML sitemap of every page'],
    ['/feeds.opml', 'text/x-opml', `OPML 2.0 directory of every feed (site RSS and JSON Feed, ${agents.length} agent, ${cats.length} category and the topic RSS feeds), for one-step import into feed readers`],
    ['/news-sitemap.xml', 'application/xml', 'Google News sitemap of the use cases added in the last two days (news:publication, date added, title)'],
    ['/image-sitemap.xml', 'application/xml', 'Google Image sitemap indexing the homepage and every per-entry 1200x630 OG card (/og/<slug>.png) with titles and captions'],
    ['/mcp', 'application/json', 'Read-only MCP server (Streamable HTTP, JSON-RPC over POST, no auth): tools search_use_cases, get_use_case, latest_use_cases, list_agents'],
    ['/ask?query=3d+printer', 'application/json', 'NLWeb /ask endpoint (pattern /ask?query=<question>, GET or POST, read-only, no auth): natural-language search that returns ranked use cases with url, name, score, description and the full schema.org Article as schema_object'],
    [`/oembed?url=${encodeURIComponent(abs(`/use-cases/${items[items.length - 1].slug}/`))}`, 'application/json+oembed', 'oEmbed provider (pattern /oembed?url=<use case page URL>, JSON, read-only, no auth): a rich embed card for any use case (title, summary, agents, original source, preview image) for WordPress, Ghost, Notion, Discord, Slack and other oEmbed consumers'],
    ['/openapi.json', 'application/vnd.oai.openapi+json', 'OpenAPI 3.1 description of the read-only HTTP API (/ask, /oembed, /use-cases.json, /use-cases/<slug>.json, /use-cases.csv, /mcp) with typed parameters, response schemas and agent and category enums, for agent frameworks, GPT actions and code generators'],
    ['/mcp/server-card', 'application/mcp-server-card+json', 'MCP Server Card (SEP-2127) for the /mcp endpoint, also listed in /.well-known/ai-catalog.json'],
    ['/.well-known/agent-skills/index.json', 'application/json', 'Agent Skills discovery index (RFC draft v0.2.0) listing the find-ai-agent-use-cases SKILL.md with its sha256 digest, so skills-capable agents learn how to search and cite this directory'],
    ['/.well-known/tdmrep.json', 'application/json', 'W3C Text and Data Mining Reservation Protocol (TDMRep) declaring tdm-reservation: 0 with tdm-policy pointing to /license.xml, so EU DSM and AI crawlers see explicit reuse permission'],
    ['/sitemap-markdown.xml', 'application/xml', 'XML sitemap of every Markdown version (use cases, hubs, indexes) with lastmod'],
  ];
  const linkset = [
    { anchor: cat, item: eps.map(([p, type, title]) => ({ href: abs(p), type, title })), 'service-doc': [doc, about], 'service-desc': [desc] },
    ...eps.map(([p]) => ({ anchor: abs(p), 'service-doc': [doc], describedby: [about], ...(described.has(p) || /^\/(ask|oembed)\?|^\/use-cases\/[^/]+\.json$/.test(p) ? { 'service-desc': [desc] } : {}) })),
    { anchor: abs('/agents/'), item: agents.map(a => ({ href: abs(`/agents/${slugify(a)}/rss.xml`), type: 'application/rss+xml', title: `${a} use cases (RSS)` })) },
    { anchor: abs('/categories/'), item: cats.map(c => ({ href: abs(`/categories/${slugify(c)}/rss.xml`), type: 'application/rss+xml', title: `${c} use cases (RSS)` })) },
    { anchor: abs('/topics/'), item: topics.filter(t => topicItems(t).length >= 3).map(t => ({ href: abs(`/topics/${t.slug}/rss.xml`), type: 'application/rss+xml', title: `${t.q} (RSS)` })) },
  ];
  return new Response(JSON.stringify({ linkset }, null, 2) + '\n', { headers: { 'Content-Type': 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"' } });
}
