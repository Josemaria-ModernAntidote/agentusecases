import { abs, NAME } from '../../lib/site';
import { combos } from '../../lib/combos';
export function getStaticPaths() { return combos().map(r => ({ params: { slug: r.slug } })); }
export async function GET({ params }: { params: { slug: string } }) {
  const r = combos().find(x => x.slug === params.slug)!;
  const s = ['# ' + r.heading, '', '> ' + r.intro, ''];
  if (r.agentInfo) s.push(r.agentInfo, '');
  s.push('- Web page: ' + abs(r.path), '', '## Quick answers', '');
  for (const [q, a] of r.faq) s.push('### ' + q, '', a, '');
  s.push('## All ' + r.list.length + ' use cases', '');
  for (const d of r.list) s.push('- [' + d.title + '](' + abs('/use-cases/' + d.slug + '.md') + '): ' + d.description + ' Source: ' + d.source);
  s.push('', '---', 'From ' + NAME + ' (' + abs('/') + '). Index for LLMs: ' + abs('/llms.txt'), '');
  return new Response(s.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
