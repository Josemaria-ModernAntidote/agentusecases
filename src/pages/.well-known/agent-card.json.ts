import { items, agents, cats, abs, lastUpdated, NAME } from '../../lib/site';

// Agent2Agent (A2A) Protocol Agent Card (/.well-known/agent-card.json):
// standard discovery manifest probed by A2A-capable agents and directories to learn
// this site's read-only search skills, endpoints, documentation and attribution rules.
export async function GET() {
  const card = {
    protocolVersion: '0.3.0',
    name: NAME,
    description: `Read-only directory of ${items.length} real-world AI agent use cases across ${agents.length} agents and ${cats.length} categories, each linked to its original public source. Last updated ${lastUpdated}.`,
    url: abs('/mcp'),
    documentationUrl: abs('/llms.txt'),
    iconUrl: abs('/favicon.svg'),
    version: lastUpdated,
    provider: {
      organization: NAME,
      url: abs('/'),
    },
    capabilities: {
      streaming: false,
      pushNotifications: false,
      stateTransitionHistory: false,
    },
    defaultInputModes: ['text/plain', 'application/json'],
    defaultOutputModes: ['application/json', 'text/markdown', 'text/plain'],
    skills: [
      {
        id: 'search-use-cases',
        name: 'Search AI agent use cases',
        description: `Search ${items.length} verified real-world AI agent use cases by keyword, agent, category or niche tag via /ask (NLWeb REST) or /mcp (search_use_cases).`,
        tags: ['search', 'ai-agents', 'directory', 'use-cases'],
        examples: [
          'Find real Grok Bot use cases involving phone calls',
          'Show niche Claude Code hardware and Raspberry Pi builds',
          'What are people building with Hermes Agent?',
        ],
      },
      {
        id: 'get-use-case',
        name: 'Fetch a single use case with citation',
        description: 'Retrieve full details, original source link, author credit, related entries and citation text for any use case via /use-cases/<slug>.json, /use-cases/<slug>.md or /mcp (get_use_case).',
        tags: ['citation', 'lookup', 'markdown', 'json'],
        examples: [
          'Get the full entry and original source for a use case slug',
        ],
      },
      {
        id: 'latest-use-cases',
        name: 'List newest AI agent use cases',
        description: 'Get the most recently added verified use cases via /new.md, /rss.xml, /feed.json or /mcp (latest_use_cases).',
        tags: ['latest', 'feed', 'rss'],
        examples: [
          'What new AI agent use cases were added this week?',
        ],
      },
      {
        id: 'list-agents',
        name: 'List covered AI agents and counts',
        description: `List all ${agents.length} AI agents covered in the directory with entry counts and hub URLs via /stats.md or /mcp (list_agents).`,
        tags: ['agents', 'statistics'],
        examples: [
          'Which AI agents have the most real-world use cases?',
        ],
      },
    ],
    additionalInterfaces: [
      { url: abs('/mcp'), transport: 'MCP-Streamable-HTTP' },
      { url: abs('/ask'), transport: 'NLWeb-REST' },
      { url: abs('/openapi.json'), transport: 'OpenAPI-3.1' },
      { url: abs('/use-cases.json'), transport: 'JSON-Dataset' },
    ],
  };

  return new Response(JSON.stringify(card, null, 2) + '\n', {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
