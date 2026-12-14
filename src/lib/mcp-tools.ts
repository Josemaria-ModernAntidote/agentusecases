// Shared by the /mcp server and the WebMCP script (/webmcp.js), so both expose the same read-only tools.
import data from '../data/usecases.json';
export const SITE = 'https://agent-uses.com';
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export type Item = (typeof data)[number];
export const agents = [...new Set(data.flatMap(d => d.tools))];
export const cats = [...new Set(data.map(d => d.category))];
export const card = (d: Item) => ({ title: d.title, description: d.description, agents: d.tools, category: d.category, niche: !!d.niche, added: d.added ?? null, url: `${SITE}/use-cases/${d.slug}/`, markdown: `${SITE}/use-cases/${d.slug}.md`, source: d.source, source_name: d.sourceName, slug: d.slug });
export const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');
export const findAgent = (a?: string) => a ? agents.find(x => norm(x).trim() === norm(a).trim() || slugify(x) === slugify(a)) ?? null : undefined;
export const findCat = (c?: string) => c ? cats.find(x => norm(x).trim() === norm(c).trim() || slugify(x) === slugify(c)) ?? null : undefined;

export const TOOLS = [
  { name: 'search_use_cases', title: 'Search AI agent use cases', description: `Search ${data.length} real, source-linked AI agent use cases (${agents.join(', ')}) by keyword, agent and category. Returns matching entries with summary, agents, category, date added, page URL and original source URL.`, inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Keywords, e.g. "3D printer", "phone call", "Raspberry Pi". Empty matches everything.' }, agent: { type: 'string', enum: agents, description: 'Only entries that use this agent' }, category: { type: 'string', enum: cats, description: 'Only entries in this category' }, niche: { type: 'boolean', description: 'true for niche and surprising entries only' }, limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 } } }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'get_use_case', title: 'Get one use case', description: 'Full entry for one use case by its slug or page URL, with a ready-made citation.', inputSchema: { type: 'object', properties: { slug: { type: 'string', description: 'Slug (from search results) or https://agent-uses.com/use-cases/<slug>/ URL' } }, required: ['slug'] }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'latest_use_cases', title: 'Newest use cases', description: 'The most recently added use cases, newest first. New entries are added most days.', inputSchema: { type: 'object', properties: { limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 }, agent: { type: 'string', enum: agents } } }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'list_agents', title: 'List agents and categories', description: 'Every agent and category in the directory with entry counts and hub page URLs.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, openWorldHint: false } },
];

