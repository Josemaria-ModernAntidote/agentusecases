import { items, abs, NAME, lastUpdated } from '../lib/site';
// Citation File Format 1.2.0 (https://citation-file-format.github.io/):
// machine-readable YAML citation metadata for the AI Agent Use Cases dataset, read by
// GitHub, Zenodo, Zotero, JabRef, Google Dataset Search and academic or AI research agents.
// Built from src/data/usecases.json on every deploy so the entry count, version and release
// date always match the live directory.
const yamlStr = (s: string) => JSON.stringify(s);
export async function GET() {
  const latestItemDate = items.map(d => d.updated || d.added || '').filter(Boolean).sort().at(-1);
  const version = (latestItemDate && latestItemDate > lastUpdated ? latestItemDate : lastUpdated) || new Date().toISOString().slice(0, 10);
  const cff = [
    'cff-version: 1.2.0',
    'type: dataset',
    `title: ${yamlStr(NAME)}`,
    'message: "If you use or reference this dataset, please cite it using the metadata below and link the original source for each entry."',
    `abstract: ${yamlStr(`A curated, source-linked directory of ${items.length} real-world AI agent use cases across Claude Code, OpenClaw, Grok Bot, OpenAI Codex, Hermes Agent, Devin, Cursor and more.`)}`,
    `version: ${yamlStr(version)}`,
    `date-released: ${yamlStr(version)}`,
    `url: ${yamlStr(abs('/'))}`,
    'repository-code: "https://github.com/Josemaria-ModernAntidote/agent-uses"',
    `license-url: ${yamlStr(abs('/license.xml'))}`,
    'authors:',
    '  - name: "AI Agent Use Cases"',
    `    website: ${yamlStr(abs('/'))}`,
    'identifiers:',
    '  - type: url',
    `    value: ${yamlStr(abs('/use-cases.json'))}`,
    '    description: "Full JSON dataset of all verified AI agent use cases"',
    '  - type: url',
    `    value: ${yamlStr(abs('/croissant.json'))}`,
    '    description: "MLCommons Croissant 1.0 dataset metadata"',
    'keywords:',
    '  - "AI agents"',
    '  - "AI agent use cases"',
    '  - "Claude Code"',
    '  - "OpenClaw"',
    '  - "Grok Bot"',
    '  - "OpenAI Codex"',
    '  - "Hermes Agent"',
    '  - "dataset"',
    '',
  ].join('\n');
  return new Response(cff, {
    headers: { 'Content-Type': 'text/yaml; charset=utf-8' },
  });
}
