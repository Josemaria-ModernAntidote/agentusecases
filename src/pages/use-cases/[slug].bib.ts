import { items, bibtex } from '../../lib/site';
// One BibTeX record per use case at /use-cases/<slug>.bib, for LaTeX papers and reference managers
// (Zotero, JabRef, Mendeley). Linked from each page's "Cite this use case" section and its
// <link rel="alternate" type="application/x-bibtex">; the HTTP Link header names the page as canonical.
export function getStaticPaths() { return items.map(d => ({ params: { slug: d.slug }, props: { d } })); }
export async function GET({ props }: { props: { d: (typeof items)[number] } }) {
  return new Response(bibtex(props.d), { headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' } });
}
