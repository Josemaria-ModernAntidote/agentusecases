import { items, bibtex, NAME, abs, lastUpdated } from '../lib/site';
// Full BibTeX bibliography of every use case in the directory at /use-cases.bib,
// so researchers, Zotero/JabRef/Mendeley users and academic AI agents can import all citations in one fetch.
export async function GET() {
  const header = [
    `% ${NAME} - Complete BibTeX bibliography (${items.length} entries, updated ${lastUpdated})`,
    `% Source: ${abs('/use-cases/')} | License: ${abs('/license.xml')}`,
    '',
  ].join('\n');
  const body = items.map(d => bibtex(d).trim()).join('\n\n') + '\n';
  return new Response(header + body, {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
}
