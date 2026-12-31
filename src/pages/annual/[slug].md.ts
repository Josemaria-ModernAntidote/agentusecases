import { abs, NAME } from '../../lib/site';
import { annualPages } from '../../lib/annual';
export function getStaticPaths() { return annualPages().map(r => ({ params: { slug: r.slug } })); }
export async function GET({ params }: { params: { slug: string } }) {
  const r = annualPages().find(x => x.slug === params.slug)!;
  const s = ['# ' + r.heading, '', '> Every source-linked ' + r.a + ' use case added to ' + NAME + ' in ' + r.y + ', grouped by the month it was added.', '', '- Web page: ' + abs(r.path), '', '## Quick answers', ''];
  for (const [q, a] of r.faq) s.push('### ' + q, '', a, '');
  for (const m of r.byMonth) {
    s.push('## ' + m.name + ' (' + m.list.length + ')', '');
    for (const d of m.list) s.push('- [' + d.title + '](' + abs('/use-cases/' + d.slug + '.md') + '): ' + d.description + ' Category: ' + d.category + '. Source: ' + d.source);
    s.push('');
  }
  s.push('---', 'From ' + NAME + ' (' + abs('/') + '). Index for LLMs: ' + abs('/llms.txt'), '');
  return new Response(s.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
