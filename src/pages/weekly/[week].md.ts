import { abs, NAME } from '../../lib/site';
import { weeks, weekData } from '../../lib/week';
export function getStaticPaths() { return weeks().map(w => ({ params: { week: w } })); }
export async function GET({ params }: { params: { week: string } }) {
  const r = weekData(params.week);
  const line = (...parts: string[]) => parts.join('');
  let s = ['# AI agent use cases: week of ' + r.range, '', '> ' + r.list.length + ' real, source-linked AI agent use cases added to ' + NAME + ' from ' + r.range + '. Last updated ' + r.modified + '.', '', '- Web page: ' + abs(r.path), '- All weekly digests: ' + abs('/weekly.md'), '', '## Quick answers', ''];
  for (const [q, a] of r.faq) s.push('### ' + q, '', a, '');
  for (const c of r.byCat) {
    s.push('## ' + c.c + ' (' + c.list.length + ')', '');
    for (const d of c.list) s.push(line('- [' + d.title + '](' + abs('/use-cases/' + d.slug + '/') + '): ' + d.description + ' Agents: ' + d.tools.join(', ') + '. Added: ' + d.added + '. Source: ' + d.source));
    s.push('');
  }
  if (r.older) s.push('- Previous week: ' + abs('/weekly/' + r.older + '.md'));
  if (r.newer) s.push('- Next week: ' + abs('/weekly/' + r.newer + '.md'));
  s.push('', '---', 'From ' + NAME + ' (' + abs('/') + '). Index for LLMs: ' + abs('/llms.txt'), '');
  return new Response(s.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
