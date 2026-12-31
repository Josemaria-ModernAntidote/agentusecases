import { abs, NAME } from '../lib/site';
import { annualPages } from '../lib/annual';
export async function GET() {
  const s = ['# Annual AI agent reviews', '', '> What people did with each AI agent, by the year the use case was added to ' + NAME + '.', '', '- Web page: ' + abs('/annual/'), ''];
  for (const r of annualPages()) s.push('- [' + r.heading + '](' + abs(r.path) + ') ([markdown](' + abs('/annual/' + r.slug + '.md') + ')): ' + r.list.length + ' use cases, ' + r.niche + ' niche');
  s.push('', '---', 'From ' + NAME + ' (' + abs('/') + '). Index for LLMs: ' + abs('/llms.txt'), '');
  return new Response(s.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
