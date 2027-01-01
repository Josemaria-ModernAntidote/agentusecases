import { items, agents, slugify, hubMd, abs } from '../../lib/site';
import { annualPages } from '../../lib/annual';
import { combos } from '../../lib/combos';
// Markdown version of each agent hub page; linked from the HTML page and llms.txt.
export function getStaticPaths() { return agents.map(a => ({ params: { agent: slugify(a) }, props: { a } })); }
export async function GET({ props }: { props: { a: string } }) {
  const { a } = props;
  const response = hubMd('agent', a, items.filter(d => d.tools.includes(a)), '/agents/' + slugify(a) + '/');
  const annual = annualPages().filter(r => r.a === a);
  const byCategory = combos().filter(r => r.a === a);
  if (!annual.length && !byCategory.length) return response;
  const text = await response.text();
  const links = [...(annual.length ? ['- Annual reviews: ' + annual.map(r => '[' + r.a + ' in ' + r.y + '](' + abs('/annual/' + r.slug + '.md') + ')').join(', ')] : []), ...(byCategory.length ? ['- By category: ' + byCategory.map(r => '[' + r.c + '](' + abs('/by-agent/' + r.slug + '.md') + ')').join(', ')] : []), '- Web page: '].join('\n');
  return new Response(text.replace('- Web page: ', () => links), { headers: response.headers });
}
