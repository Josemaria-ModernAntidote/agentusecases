import type { APIRoute } from 'astro';
import { items, articleLd, agents, cats, SITE } from '../lib/site';
export const prerender = false;

// NLWeb /ask endpoint (https://github.com/nlweb-ai/NLWeb, docs/nlweb-rest-api.md): answer engines and
// agents send a natural-language question and get back the matching use cases as JSON, each with its
// full schema.org Article (the same object its page embeds and /schema-feed.jsonl carries) as
// schema_object. Read-only, no auth, no LLM: mode=list ranking by keyword, agent and category match.
// GET /ask?query=... or POST (JSON or form). Optional: prev, decontextualized_query, query_id, site,
// mode (list; summarize and generate fall back to list), num_results (1 to 50, default 10).
// Streaming is not offered: the reply is always one JSON object, as with streaming=false.
const HOST = 'agent-uses.com';
const STOP = new Set('a an and are as at be by can do does for from has have how i in is it me my of on or show some that the their there these this to use used uses using was what when where which who why will with ways people someone anyone examples example real ai agent agents case cases'.split(' '));
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');
const stem = (w: string) => (w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
const docs = items.map(d => ({ d, t: norm(d.title), all: norm(`${d.title} ${d.description} ${d.tools.join(' ')} ${d.category} ${d.sourceName}`) }));

function rank(q: string, n: number) {
  const nq = ` ${norm(q)} `;
  const agent = agents.find(a => nq.includes(` ${norm(a).trim()} `));
  const cat = cats.find(c => nq.includes(` ${norm(c).replace(/\s+/g, ' ').trim()} `));
  const terms = [...new Set(norm(q).split(/\s+/).filter(w => w.length > 1 && !STOP.has(w)))];
  const has = (txt: string, w: string) => txt.includes(w) || txt.includes(stem(w));
  const scored = docs.map(({ d, t, all }) => {
    let s = terms.reduce((s, w) => s + (has(t, w) ? 3 : 0) + (has(all, w) ? 1 : 0), 0);
    if (agent && d.tools.includes(agent)) s += 2;
    if (cat && d.category === cat) s += 2;
    return { d, s, hit: terms.length > 0 && terms.every(w => has(all, w)) };
  }).filter(r => r.s > 0)
    .sort((x, y) => Number(y.hit) - Number(x.hit) || y.s - x.s || String(y.d.added ?? '').localeCompare(String(x.d.added ?? '')));
  const top = scored[0]?.s || 1;
  return { total: scored.length, agent, cat, terms, results: scored.slice(0, n).map(r => ({ url: `${SITE}/use-cases/${r.d.slug}/`, name: r.d.title, site: HOST, score: Math.round((r.s / top) * 100) / 100, description: r.d.description, schema_object: articleLd(r.d) })) };
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body, null, 2) + '\n', { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex', Link: `<${SITE}/llms.txt>; rel="service-doc"`, ...CORS } });

function answer(p: Record<string, string | undefined>) {
  const query = (p.decontextualized_query || p.query || p.q || '').trim().slice(0, 500);
  if (!query) return json({ error: 'Missing query. Try /ask?query=grok+bot+3d+printer', usage: `GET ${SITE}/ask?query=<question>[&num_results=10]  (NLWeb REST API, mode=list)`, docs: `${SITE}/llms.txt` }, 400);
  const n = Math.max(1, Math.min(50, Math.floor(Number(p.num_results ?? p.limit ?? 10)) || 10));
  const mode = String(p.mode || 'list');
  const r = rank(query, n);
  return json({
    query_id: p.query_id || `q_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    query, ...(p.prev ? { prev: String(p.prev).split(',').map(s => s.trim()).filter(Boolean) } : {}),
    site: HOST, mode: 'list', ...(mode !== 'list' ? { message: `mode=${mode} is not offered; returning mode=list (ranked matches, no generated text). Cite each result's url and its schema_object.isBasedOn.url (original source).` } : {}),
    interpreted: { keywords: r.terms, agent: r.agent ?? null, category: r.cat ?? null },
    total_matches: r.total, returned: r.results.length, results: r.results,
    browse: `${SITE}/use-cases/`, mcp: `${SITE}/mcp`, license: `${SITE}/license.xml`,
  });
}

export const GET: APIRoute = async ({ url }) => answer(Object.fromEntries(url.searchParams));
export const POST: APIRoute = async ({ request, url }) => {
  const p: Record<string, string> = Object.fromEntries(url.searchParams);
  const ct = request.headers.get('content-type') || '';
  try {
    if (ct.includes('json')) Object.assign(p, await request.json());
    else if (ct.includes('form')) for (const [k, v] of await request.formData()) p[k] = String(v);
  } catch { return json({ error: 'Could not parse the request body; send JSON like {"query": "..."}' }, 400); }
  return answer(p);
};
export const OPTIONS: APIRoute = async () => new Response(null, { status: 204, headers: CORS });
export const ALL: APIRoute = async () => new Response(null, { status: 405, headers: { Allow: 'GET, POST, OPTIONS', ...CORS } });
