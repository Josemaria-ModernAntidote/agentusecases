import { createHash } from 'node:crypto';
import { items, cats, agents, abs, csv, lastUpdated } from '../lib/site';
// Croissant 1.0 (MLCommons) metadata for the dataset: a schema.org Dataset plus a machine-readable
// description of every CSV column, so ML tooling (Hugging Face, Kaggle, TFDS, the mlcroissant
// loader) and dataset search engines can find and load the directory as a dataset. The sha256 is
// computed from the same csv() that serves /use-cases.csv, so it matches the file in every build.
export async function GET() {
  const body = csv();
  const sha256 = createHash('sha256').update(body, 'utf8').digest('hex');
  const firstAdded = items.map(d => d.added).filter(Boolean).sort()[0] || lastUpdated;
  const col = (id: string, description: string, dataType: string) => ({ '@type': 'cr:Field', '@id': `use_cases/${id}`, name: id, description, dataType, source: { fileObject: { '@id': 'use-cases.csv' }, extract: { column: id } } });
  const doc = {
    '@context': {
      '@language': 'en', '@vocab': 'https://schema.org/', sc: 'https://schema.org/', cr: 'http://mlcommons.org/croissant/', rai: 'http://mlcommons.org/croissant/RAI/', dct: 'http://purl.org/dc/terms/',
      citeAs: 'cr:citeAs', column: 'cr:column', conformsTo: 'dct:conformsTo', data: { '@id': 'cr:data', '@type': '@json' }, dataType: { '@id': 'cr:dataType', '@type': '@vocab' },
      examples: { '@id': 'cr:examples', '@type': '@json' }, extract: 'cr:extract', field: 'cr:field', fileProperty: 'cr:fileProperty', fileObject: 'cr:fileObject', fileSet: 'cr:fileSet',
      format: 'cr:format', includes: 'cr:includes', isLiveDataset: 'cr:isLiveDataset', jsonPath: 'cr:jsonPath', key: 'cr:key', md5: 'cr:md5', parentField: 'cr:parentField', path: 'cr:path',
      recordSet: 'cr:recordSet', references: 'cr:references', regex: 'cr:regex', repeated: 'cr:repeated', replace: 'cr:replace', separator: 'cr:separator', source: 'cr:source', subField: 'cr:subField', transform: 'cr:transform', equivalentProperty: 'cr:equivalentProperty', samplingRate: 'cr:samplingRate',
    },
    '@type': 'sc:Dataset',
    name: 'AI Agent Use Cases',
    description: `${items.length} real-world AI agent use cases across ${cats.length} categories and ${agents.length} agents (${agents.join(', ')}), each written from and linked to its original public source (posts on X, GitHub, Hacker News, Reddit, blogs, press). Curated daily, with a focus on individuals, small businesses, hobbies and the physical world.`,
    conformsTo: 'http://mlcommons.org/croissant/1.0',
    url: abs('/'),
    sameAs: [abs('/use-cases/'), abs('/use-cases.json')],
    license: abs('/license.xml'),
    citeAs: `AI Agent Use Cases (${lastUpdated.slice(0, 4)}). AI Agent Use Cases dataset. ${abs('/')}. When quoting one entry, link its page and its original source.`,
    creator: { '@type': 'Organization', name: 'AI Agent Use Cases', url: abs('/') },
    publisher: { '@type': 'Organization', name: 'AI Agent Use Cases', url: abs('/') },
    keywords: ['AI agents', 'AI agent use cases', 'agentic AI', 'LLM agents', ...agents, ...cats],
    inLanguage: 'en',
    isAccessibleForFree: true,
    isLiveDataset: true,
    datePublished: firstAdded,
    dateModified: lastUpdated,
    temporalCoverage: `${firstAdded}/${lastUpdated}`,
    version: `1.${items.length}.0`,
    distribution: [
      { '@type': 'cr:FileObject', '@id': 'use-cases.csv', name: 'use-cases.csv', description: 'Every use case, one row each (UTF-8 CSV with a header row).', contentUrl: abs('/use-cases.csv'), contentSize: `${Buffer.byteLength(body, 'utf8')} B`, encodingFormat: 'text/csv', sha256 },
    ],
    recordSet: [
      {
        '@type': 'cr:RecordSet', '@id': 'use_cases', name: 'use_cases', description: 'One record per AI agent use case.', key: { '@id': 'use_cases/url' },
        field: [
          col('title', 'One-line summary of what the agent did.', 'sc:Text'),
          col('description', 'A short paragraph restating what the original source reports, trimmed to what it confirms.', 'sc:Text'),
          col('category', `Category, one of: ${cats.join(', ')}.`, 'sc:Text'),
          col('agents', `AI agents used, separated by "; " (for example ${agents.slice(0, 3).join('; ')}).`, 'sc:Text'),
          col('niche', '"yes" when the entry is a niche or surprising use (individuals, hobbies, small businesses, physical world), otherwise "no".', 'sc:Text'),
          col('added', 'Date the entry was added to the directory (YYYY-MM-DD).', 'sc:Date'),
          col('url', 'Canonical entry page on agent-uses.com (unique key).', 'sc:URL'),
          col('source', 'URL of the original public source the entry is based on.', 'sc:URL'),
          col('source_name', 'Name of the source, crediting the original author where known.', 'sc:Text'),
          col('updated', 'Date the entry was corrected or re-sourced after publication (YYYY-MM-DD), empty if never.', 'sc:Date'),
        ],
      },
    ],
  };
  return new Response(JSON.stringify(doc, null, 2) + '\n', { headers: { 'Content-Type': 'application/ld+json; charset=utf-8' } });
}
