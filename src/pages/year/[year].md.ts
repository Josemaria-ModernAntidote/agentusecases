import { abs, NAME, share } from '../../lib/site';
import { years, yearData } from '../../lib/year';
import { annualPages } from '../../lib/annual';
// Markdown twin of /year/<yyyy>/.
export function getStaticPaths() { return years().map(y => ({ params: { year: y } })); }
export async function GET({ params }: { params: { year: string } }) {
  const r = yearData(params.year);
  let s = `# AI agent use cases of ${r.y}: year in review\n\n> ${r.list.length} real, source-linked AI agent use cases added to ${NAME} in ${r.y}.\n\n- Web page: ${abs(r.path)}\n- Monthly archive: ${abs('/archive.md')}\n${years().filter(y => y !== r.y).map(y => `- AI agent use cases of ${y}: ${abs('/year/' + y + '.md')}\n`).join('')}\n## Quick answers\n\n`;
  for (const [q, a] of r.faq) s += `### ${q}\n\n${a}\n\n`;
  s += `## By month\n\n` + r.byMonth.map(m => `- ${m.name}: ${m.n} (${abs(`/archive/${m.ym}.md`)})`).join('\n') + '\n\n';
  s += `## By agent\n\n` + r.byAgent.map(a => `- ${a.a}: ${a.n} (${share(a.n, r.list.length)})`).join('\n') + '\n\n';
  const yearly = annualPages().filter(a => a.y === r.y);
  if (yearly.length) s += ['## Annual reviews by agent', '', ...yearly.map(a => '- [' + a.heading + '](' + abs('/annual/' + a.slug + '.md') + ')'), '', ''].join('\n');
  s += `## Standout niche use cases by category\n\n`;
  for (const c of r.byCat) { s += `### ${c.c} (${c.list.length})\n\n`; for (const d of c.list.filter(x => x.niche).slice(-3).reverse()) s += `- [${d.title}](${abs(`/use-cases/${d.slug}.md`)}). Agents: ${d.tools.join(', ')}. Source: ${d.source}\n`; s += '\n'; }
  s += `---\nFrom ${NAME} (${abs('/')}). Index for LLMs: ${abs('/llms.txt')}\n`;
  return new Response(s, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
