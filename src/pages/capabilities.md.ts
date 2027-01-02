import { abs, NAME } from '../lib/site';
import { capabilities } from '../lib/capabilities';
export async function GET() {
  const s = ['# What AI agents can do', '', '> Real AI agent use cases on ' + NAME + ', grouped by keyword matches into the kinds of tasks they describe.', '', '- Web page: ' + abs('/capabilities/'), ''];
  for (const r of capabilities()) s.push('- [' + r.heading + '](' + abs(r.path) + ') ([markdown](' + abs('/capabilities/' + r.slug + '.md') + ')): ' + r.list.length + ' use cases. Most used: ' + r.byAgent.slice(0, 3).map(x => x.a + ' (' + x.n + ')').join(', '));
  s.push('', '---', 'From ' + NAME + ' (' + abs('/') + '). Index for LLMs: ' + abs('/llms.txt'), '');
  return new Response(s.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
