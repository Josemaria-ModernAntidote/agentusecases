import { items, agents, cats, SITE, NAME, lastUpdated } from '../lib/site';
// OpenAPI 3.1 description of the site's public, read-only HTTP API (/ask, /oembed, the JSON and CSV
// dataset, per-entry JSON and the MCP endpoint), so agent frameworks, custom GPT actions, API
// directories and code generators can call the directory as a typed tool instead of scraping pages.
// Linked from the RFC 9727 API catalog as service-desc, the homepage <link rel="service-desc">,
// llms.txt and About. Built at deploy time from the same data, so enums and counts stay current.
export async function GET() {
  const ex = items[items.length - 1];
  const page = `${SITE}/use-cases/${ex.slug}/`;
  const str = (description: string, extra: Record<string, unknown> = {}) => ({ type: 'string', description, ...extra });
  const ref = (n: string) => ({ $ref: `#/components/schemas/${n}` });
  const spec = {
    openapi: '3.1.0',
    info: {
      title: `${NAME} API`,
      version: lastUpdated,
      summary: `Read-only API over ${items.length} real, source-linked AI agent use cases.`,
      description: `Search and fetch ${items.length} real-world AI agent use cases (${agents.join(', ')}), each linked to its original public source. No auth, no keys, CORS open, nothing writes. Free for any use including AI answers, retrieval and training, with visible credit and a working link to the entry page (${SITE}/license.xml). When you cite a result, link the entry url and its original source.`,
      contact: { name: NAME, url: `${SITE}/about/` },
      license: { name: 'RSL 1.0: free for any use with attribution', url: `${SITE}/license.xml` },
    },
    servers: [{ url: SITE }],
    security: [],
    externalDocs: { description: 'llms.txt: what every endpoint contains', url: `${SITE}/llms.txt` },
    tags: [
      { name: 'search', description: 'Natural-language search over every entry' },
      { name: 'dataset', description: 'The whole directory or one entry as JSON or CSV' },
      { name: 'embed', description: 'Rich embed cards for entry pages' },
      { name: 'mcp', description: 'Model Context Protocol server for AI assistants' },
    ],
    paths: {
      '/ask': {
        get: {
          operationId: 'askUseCases', tags: ['search'],
          summary: 'Ask a plain-language question and get ranked use cases (NLWeb REST API)',
          description: 'Keyword ranking with agent and category matching. No generated text: mode is always list. Each result carries the entry\'s full schema.org Article as schema_object, whose isBasedOn names the original source and author.',
          parameters: [
            { name: 'query', in: 'query', required: true, schema: { type: 'string', maxLength: 500 }, example: 'grok bot 3d printer', description: 'Question or keywords in plain words.' },
            { name: 'num_results', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 } },
            { name: 'decontextualized_query', in: 'query', schema: { type: 'string' }, description: 'If present, used instead of query.' },
            { name: 'prev', in: 'query', schema: { type: 'string' }, description: 'Comma-separated earlier queries in the conversation (echoed back).' },
            { name: 'query_id', in: 'query', schema: { type: 'string' } },
          ],
          responses: { 200: { description: 'Ranked matches', content: { 'application/json': { schema: ref('AskResponse') } } }, 400: { description: 'Missing query', content: { 'application/json': { schema: ref('Error') } } } },
        },
        post: {
          operationId: 'askUseCasesPost', tags: ['search'], summary: 'Same as GET /ask with the parameters in a JSON or form body',
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['query'], properties: { query: { type: 'string' }, num_results: { type: 'integer', minimum: 1, maximum: 50 }, decontextualized_query: { type: 'string' }, prev: { type: 'string' }, query_id: { type: 'string' } } }, example: { query: 'farmers using Hermes Agent', num_results: 5 } }, 'application/x-www-form-urlencoded': { schema: { type: 'object', properties: { query: { type: 'string' } } } } } },
          responses: { 200: { description: 'Ranked matches', content: { 'application/json': { schema: ref('AskResponse') } } }, 400: { description: 'Missing query or unreadable body', content: { 'application/json': { schema: ref('Error') } } } },
        },
      },
      '/oembed': {
        get: {
          operationId: 'getOembed', tags: ['embed'], summary: 'oEmbed 1.0 rich card for one use case page',
          parameters: [
            { name: 'url', in: 'query', required: true, schema: { type: 'string', format: 'uri' }, example: page, description: 'A use case page URL on agent-uses.com.' },
            { name: 'maxwidth', in: 'query', schema: { type: 'integer', minimum: 200, maximum: 550 } },
            { name: 'maxheight', in: 'query', schema: { type: 'integer', minimum: 120, maximum: 260 } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json'], default: 'json' }, description: 'Only json; xml returns 501.' },
          ],
          responses: { 200: { description: 'oEmbed rich response', content: { 'application/json': { schema: ref('Oembed') } } }, 404: { description: 'Not a use case URL on this site', content: { 'application/json': { schema: ref('Error') } } }, 501: { description: 'format other than json' } },
        },
      },
      '/use-cases.json': {
        get: {
          operationId: 'listUseCases', tags: ['dataset'], summary: `The full dataset: all ${items.length} use cases with categories and agents`,
          responses: { 200: { description: 'Dataset', content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, url: { type: 'string' }, description: { type: 'string' }, updated: { type: 'string', format: 'date' }, count: { type: 'integer' }, categories: { type: 'array', items: ref('Category') }, agents: { type: 'array', items: ref('Agent') }, useCases: { type: 'array', items: ref('UseCaseSummary') } } } } } }, 404: { description: 'Not found' } },
        },
      },
      '/use-cases/{slug}.json': {
        get: {
          operationId: 'getUseCase', tags: ['dataset'], summary: 'One use case with topics, source author, citation and related entries',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string', pattern: '^[a-z0-9-]+$' }, example: ex.slug, description: 'The last path segment of the entry page URL.' }],
          responses: { 200: { description: 'Use case', content: { 'application/json': { schema: ref('UseCase') } } }, 404: { description: 'Unknown slug' } },
        },
      },
      '/use-cases.csv': {
        get: { operationId: 'downloadUseCasesCsv', tags: ['dataset'], summary: 'The full dataset as CSV, one row per use case (columns typed in /croissant.json)', responses: { 200: { description: 'CSV', content: { 'text/csv': { schema: { type: 'string' } } } }, 404: { description: 'Not found' } } },
      },
      '/mcp': {
        post: {
          operationId: 'mcpJsonRpc', tags: ['mcp'], summary: 'Model Context Protocol server (Streamable HTTP, stateless JSON-RPC 2.0)',
          description: 'Tools: search_use_cases, get_use_case, latest_use_cases, list_agents. Use an MCP client, or send initialize, tools/list and tools/call yourself. Server Card at /mcp/server-card.',
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['jsonrpc', 'method'], properties: { jsonrpc: { const: '2.0' }, id: { type: ['string', 'integer'] }, method: { type: 'string', examples: ['initialize', 'tools/list', 'tools/call'] }, params: { type: 'object' } } }, example: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_use_cases', arguments: { query: 'beekeeping' } } } } } },
          responses: { 200: { description: 'JSON-RPC response (errors come back as JSON-RPC error objects)', content: { 'application/json': { schema: { type: 'object' } } } }, 400: { description: 'Body is not a JSON-RPC message' } },
        },
      },
    },
    components: {
      schemas: {
        Error: { type: 'object', properties: { error: { type: 'string' } } },
        Category: str('Category name', { enum: cats }),
        Agent: str('Agent name', { enum: agents }),
        UseCaseSummary: { type: 'object', properties: { title: { type: 'string' }, description: { type: 'string' }, category: ref('Category'), agents: { type: 'array', items: ref('Agent') }, niche: { type: 'boolean' }, added: { type: 'string', format: 'date' }, updated: { type: 'string', format: 'date' }, url: str('Entry page', { format: 'uri' }), markdown: { type: 'string', format: 'uri' }, json: { type: 'string', format: 'uri' }, source: str('Original public source', { format: 'uri' }), sourceName: { type: 'string' } } },
        UseCase: { type: 'object', properties: { title: { type: 'string' }, description: { type: 'string' }, category: { type: 'object', properties: { name: ref('Category'), url: { type: 'string', format: 'uri' } } }, agents: { type: 'array', items: { type: 'object', properties: { name: ref('Agent'), url: { type: 'string', format: 'uri' } } } }, topics: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, url: { type: 'string' }, rss: { type: 'string' } } } }, niche: { type: 'boolean' }, added: { type: 'string', format: 'date' }, updated: { type: 'string', format: 'date' }, url: { type: 'string', format: 'uri' }, markdown: { type: 'string', format: 'uri' }, bibtex: { type: 'string', format: 'uri' }, image: { type: 'string', format: 'uri' }, source: { type: 'object', properties: { url: { type: 'string', format: 'uri' }, name: { type: 'string' }, type: { type: 'string' }, typeLabel: { type: 'string' }, author: { type: ['object', 'null'] } } }, citation: { type: 'string' }, related: { type: 'array', items: { type: 'object' } }, dataset: { type: 'string' } } },
        AskResult: { type: 'object', properties: { url: { type: 'string', format: 'uri' }, name: { type: 'string' }, site: { type: 'string' }, score: { type: 'number', minimum: 0, maximum: 1 }, description: { type: 'string' }, schema_object: { type: 'object', description: 'schema.org Article JSON-LD of the entry' } } },
        AskResponse: { type: 'object', properties: { query_id: { type: 'string' }, query: { type: 'string' }, site: { type: 'string' }, mode: { const: 'list' }, interpreted: { type: 'object', properties: { keywords: { type: 'array', items: { type: 'string' } }, agent: { type: ['string', 'null'] }, category: { type: ['string', 'null'] } } }, total_matches: { type: 'integer' }, returned: { type: 'integer' }, results: { type: 'array', items: ref('AskResult') } } },
        Oembed: { type: 'object', properties: { version: { const: '1.0' }, type: { const: 'rich' }, title: { type: 'string' }, author_name: { type: 'string' }, author_url: { type: 'string' }, provider_name: { type: 'string' }, provider_url: { type: 'string' }, cache_age: { type: 'integer' }, thumbnail_url: { type: 'string' }, thumbnail_width: { type: 'integer' }, thumbnail_height: { type: 'integer' }, html: { type: 'string' }, width: { type: 'integer' }, height: { type: 'integer' } } },
      },
    },
  };
  return new Response(JSON.stringify(spec, null, 2) + '\n', { headers: { 'Content-Type': 'application/vnd.oai.openapi+json; charset=utf-8' } });
}
