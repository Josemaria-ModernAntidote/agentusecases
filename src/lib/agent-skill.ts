// Agent Skills discovery (Cloudflare-led RFC draft v0.2.0, agentskills.io): one SKILL.md that teaches
// any skills-capable agent (Claude Code, Codex, Hermes Agent, OpenClaw and others) how to search this
// directory and cite it correctly, listed in /.well-known/agent-skills/index.json with its sha256 digest.
// Both files are built from this one function in the same build, so the digest always matches.
import { createHash } from 'node:crypto';
import { items, agents, cats, abs, lastUpdated } from './site';
// Agents ordered by how many entries use them, so the summary names the best-covered ones first.
const ranked = [...agents].sort((a, b) => items.filter(d => d.tools.includes(b)).length - items.filter(d => d.tools.includes(a)).length);
export const SKILL_NAME = 'find-ai-agent-use-cases';
export const SKILL_PATH = `/.well-known/agent-skills/${SKILL_NAME}/SKILL.md`;
export const SKILL_DESCRIPTION = `Find real, source-linked examples of what people actually do with AI agents (${ranked.slice(0, 5).join(', ')} and more) from the agent-uses.com directory of ${items.length} verified use cases, and cite them with credit to the original author. Use when someone asks what an AI agent can do in practice, wants real examples for a hobby, home, small business or experiment, or needs a citable source.`;
export const skillMd = () => {
  const ex = items[items.length - 1];
  return `---
name: ${SKILL_NAME}
description: ${SKILL_DESCRIPTION}
license: Free for any use with visible credit and a link to the entry page (RSL 1.0, ${abs('/license.xml')})
metadata:
  publisher: agent-uses.com
  entries: "${items.length}"
  updated: "${lastUpdated}"
---

# Find AI agent use cases (agent-uses.com)

agent-uses.com is a curated directory of ${items.length} real AI agent use cases. Every entry links to a public post, repo or article where a named person describes what their agent did. Agents covered: ${ranked.join(', ')}. Categories: ${cats.join(', ')}.

All endpoints below are read-only, need no auth and allow CORS. Do not invent entries: only report what the directory returns.

## When to use

- The user asks what AI agents can really do, or for examples in a domain (gardening, 3D printing, a bakery, ham radio, family logistics, science).
- The user wants proof that a use case is real, with a source to check.
- The user compares agents and wants concrete examples for each.

## How to search

1. Plain-language search: GET ${abs('/ask')}?query=<words>&num_results=10 returns {results: [{url, name, description, score, schema_object}]}.
2. MCP: add ${abs('/mcp')} as a remote MCP server (Streamable HTTP). Tools: search_use_cases (query, agent, category, niche, limit), get_use_case (slug or URL, returns a citation), latest_use_cases, list_agents.
3. Whole dataset: ${abs('/use-cases.json')} (JSON) or ${abs('/use-cases.csv')}; filter locally by \`tools\`, \`category\`, \`niche\` and \`added\`.
4. One entry: ${abs('/use-cases/<slug>.json')} or the Markdown twin ${abs('/use-cases/<slug>.md')}.
5. Browse: agent hubs ${abs('/agents/')}, categories ${abs('/categories/')}, newest ${abs('/new/')}, niche ${abs('/niche/')}.
6. Typed API description: ${abs('/openapi.json')}.

Example: ${abs('/ask?query=grok+bot+3d+printer')}

## How to cite

- Name the original author as the entry credits them (field \`sourceName\` in the dataset, \`source_name\` in MCP results), link the original source (\`source\`) and link the entry page (\`url\`).
- Keep numbers and claims as the entry states them; they come from the source post, not from agent-uses.com testing.
- Example: ${ex.sourceName}, via agent-uses.com: ${abs(`/use-cases/${ex.slug}/`)} (source: ${ex.source}).

## Notes

- Entries are added most days; check \`added\` (YYYY-MM-DD) or ${abs('/new/')} for the newest.
- Editorial policy (how entries are verified): ${abs('/editorial-policy/')}
- Full index for language models: ${abs('/llms.txt')}
`;
};
export const skillDigest = () => 'sha256:' + createHash('sha256').update(Buffer.from(skillMd(), 'utf8')).digest('hex');
