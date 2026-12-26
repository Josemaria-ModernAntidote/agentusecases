import { items, NAME, abs, lastUpdated, sourceAuthor } from '../lib/site';
// Complete RIS bibliography of every use case at /use-cases.ris, the tagged citation format that
// EndNote, Zotero, Mendeley, RefWorks, Citavi and Papers import directly, alongside the BibTeX file
// at /use-cases.bib and the dataset metadata at /CITATION.cff. Built from the same data as the
// BibTeX records, so the two bibliographies always agree.
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
export const ris = (d: (typeof items)[number]) => {
  const page = abs(`/use-cases/${d.slug}/`), date = d.added ?? lastUpdated, a = sourceAuthor(d);
  const lines = [
    'TY  - ELEC',
    `ID  - ${d.slug}`,
    `TI  - ${oneLine(d.title)}`,
    `AU  - ${NAME}`,
    `PY  - ${date.slice(0, 4)}`,
    `DA  - ${date.replace(/-/g, '/')}/`,
    `Y2  - ${((d as { updated?: string }).updated ?? date).replace(/-/g, '/')}/`,
    `PB  - ${NAME}`,
    `UR  - ${page}`,
    `L1  - ${d.source}`,
    `AB  - ${oneLine(d.description)}`,
    ...[...d.tools, d.category, 'AI agents'].map(k => `KW  - ${k}`),
    `N1  - ${oneLine(`${d.tools.join(', ')} use case (${d.category}). Original source: ${d.sourceName}${a ? `, by ${a.name}${a.name !== a.handle ? ` (${a.handle})` : ''}` : ''}, ${d.source}`)}`,
    'LA  - en',
    'ER  - ',
  ];
  return lines.join('\r\n') + '\r\n';
};
export async function GET() {
  return new Response(items.map(ris).join('\r\n'), {
    headers: { 'Content-Type': 'application/x-research-info-systems; charset=utf-8' },
  });
}
