import type { APIRoute } from 'astro';
import { TOOLS } from '../lib/mcp-tools';

// WebMCP (W3C Web Machine Learning CG draft, https://webmachinelearning.github.io/webmcp/): every page
// registers the same four read-only tools as the /mcp server with document.modelContext.registerTool(),
// so an AI agent running in the visitor's browser (built-in browser agent, extension or assistant) can
// search and cite the directory as tools instead of scraping the page. Each execute() forwards to
// /mcp (tools/call) on this origin and returns its structured result; errors come back as { error }
// payloads the agent can read. Loaded only when the browser supports WebMCP ('modelContext' in document),
// from a tiny inline loader in every page head. No writes, no auth, nothing sent anywhere else.
const defs = TOOLS.map(({ name, title, description, inputSchema, annotations }) => ({ name, title, description, inputSchema, annotations: { readOnlyHint: annotations.readOnlyHint } }));

const js = `// agent-uses.com WebMCP tools (read-only). Same tools as https://agent-uses.com/mcp. Docs: https://agent-uses.com/llms.txt
const TOOLS = ${JSON.stringify(defs)};
const call = async (name, args, signal) => {
  try {
    const r = await fetch('/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: 'tools/call', params: { name, arguments: args || {} } }), signal });
    const m = await r.json();
    if (m.error) return { error: m.error.message };
    const res = m.result || {};
    if (res.isError) return { error: (res.content && res.content[0] && res.content[0].text) || 'Tool error' };
    return res.structuredContent ?? res;
  } catch (e) { return { error: 'Request to /mcp failed: ' + (e && e.message ? e.message : String(e)) }; }
};
export const ready = 'modelContext' in document ? Promise.all(TOOLS.map(t => document.modelContext.registerTool({ ...t, execute: (input, opts) => call(t.name, input, opts && opts.signal) }).catch(() => {}))) : Promise.resolve();
`;

export const GET: APIRoute = () => new Response(js, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Robots-Tag': 'noindex' } });
