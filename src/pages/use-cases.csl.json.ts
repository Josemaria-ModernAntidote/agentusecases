import { items, citeKey, NAME, abs, lastUpdated, sourceAuthor } from '../lib/site';
// Complete CSL-JSON bibliography of every use case at /use-cases.csl.json, the JSON citation format
// used by citation processors (citeproc-js, Pandoc citeproc, Zotero, Juris-M) and easy for AI agents
// and scripts to parse, alongside the BibTeX file at /use-cases.bib and the RIS file at
// /use-cases.ris. Built from the same data, with the same citation keys as the BibTeX records.
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const parts = (d: string) => [Number(d.slice(0, 4)), Number(d.slice(5, 7)), Number(d.slice(8, 10))];
export const csl = (d: (typeof items)[number]) => {
  const page = abs(`/use-cases/${d.slug}/`), date = d.added ?? lastUpdated, a = sourceAuthor(d);
  const modified = (d as { updated?: string }).updated ?? date;
  return {
    id: citeKey(d),
    type: 'webpage',
    title: oneLine(d.title),
    author: [{ literal: NAME }],
    publisher: NAME,
    issued: { 'date-parts': [parts(date)] },
    accessed: { 'date-parts': [parts(modified)] },
    URL: page,
    abstract: oneLine(d.description),
    keyword: [...d.tools, d.category, 'AI agents'].join(', '),
    language: 'en',
    note: oneLine(`${d.tools.join(', ')} use case (${d.category}). Original source: ${d.sourceName}${a ? `, by ${a.name}${a.name !== a.handle ? ` (${a.handle})` : ''}` : ''}, ${d.source}`),
  };
};
export async function GET() {
  return new Response(JSON.stringify(items.map(csl), null, 1) + '\n', {
    headers: { 'Content-Type': 'application/vnd.citationstyles.csl+json; charset=utf-8' },
  });
}
