import { abs, NAME } from '../lib/site';
import { combos } from '../lib/combos';
export async function GET() {
  const s = ['# AI agents by category', '', '> Real AI agent use cases on ' + NAME + ', grouped by agent and category.', '', '- Web page: ' + abs('/by-agent/'), ''];
  for (const r of combos()) s.push('- [' + r.heading + '](' + abs(r.path) + ') ([markdown](' + abs('/by-agent/' + r.slug + '.md') + ')): ' + r.list.length + ' use cases, ' + r.niche + ' niche');
  s.push('', '---', 'From ' + NAME + ' (' + abs('/') + '). Index for LLMs: ' + abs('/llms.txt'), '');
  return new Response(s.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
