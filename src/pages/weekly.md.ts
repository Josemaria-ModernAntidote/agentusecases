import { abs, NAME } from '../lib/site';
import { weeks, weekData } from '../lib/week';
export async function GET() {
  const s = ['# Weekly AI agent use cases', '', '> Every entry in ' + NAME + ', grouped by the week it was added (Monday to Sunday).', '', '- Web page: ' + abs('/weekly/'), ''];
  for (const w of weeks()) { const r = weekData(w); s.push('- [' + r.range + '](' + abs(r.path) + ') ([markdown](' + abs('/weekly/' + w + '.md') + ')): ' + r.list.length + ' entries'); }
  s.push('', '---', 'From ' + NAME + ' (' + abs('/') + '). Index for LLMs: ' + abs('/llms.txt'), '');
  return new Response(s.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
