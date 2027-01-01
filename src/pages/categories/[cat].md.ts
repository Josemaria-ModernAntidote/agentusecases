import { items, cats, slugify, hubMd, abs } from '../../lib/site';
import { combos } from '../../lib/combos';
// Markdown version of each category hub page; linked from the HTML page and llms.txt.
export function getStaticPaths() { return cats.map(c => ({ params: { cat: slugify(c) }, props: { c } })); }
export async function GET({ props }: { props: { c: string } }) {
  const { c } = props;
  const response = hubMd('category', c, items.filter(d => d.category === c), '/categories/' + slugify(c) + '/');
  const byAgent = combos().filter(r => r.c === c);
  if (!byAgent.length) return response;
  const text = await response.text();
  const links = '- By agent: ' + byAgent.map(r => '[' + r.a + '](' + abs('/by-agent/' + r.slug + '.md') + ')').join(', ') + '\n- Web page: ';
  return new Response(text.replace('- Web page: ', () => links), { headers: response.headers });
}
