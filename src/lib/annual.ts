import { items, cats, agents, slugify, monthName, share, NAME } from './site';
import { years } from './year';
// Annual reviews per agent. Only agents with at least five documented entries in a year get a page.
export const annualPages = () => years().flatMap(y => agents.map(a => {
  const list = items.filter(d => d.added?.startsWith(y) && d.tools.includes(a)).slice().reverse().sort((p, q) => q.added.localeCompare(p.added));
  const slug = y + '-' + slugify(a);
  const byMonth = [...new Set(list.map(d => d.added.slice(0, 7)))].sort().reverse().map(ym => ({ ym, name: monthName(ym), list: list.filter(d => d.added.slice(0, 7) === ym) }));
  const byCat = cats.map(c => ({ c, n: list.filter(d => d.category === c).length })).filter(c => c.n).sort((p, q) => q.n - p.n);
  const niche = list.filter(d => d.niche).length;
  const partners = agents.filter(t => t !== a).map(t => ({ t, n: list.filter(d => d.tools.includes(t)).length })).filter(t => t.n).sort((p, q) => q.n - p.n);
  const modified = list.map(d => (d as typeof d & { updated?: string }).updated || d.added).sort().at(-1) || y;
  const heading = a + ' in ' + y + ': ' + list.length + ' real use cases';
  const faq: [string, string][] = [
    ['What did people use ' + a + ' for in ' + y + '?', NAME + ' documented ' + list.length + ' real ' + a + ' use cases added in ' + y + '. The largest categories were ' + byCat.slice(0, 3).map(c => c.c + ' (' + c.n + ')').join(', ') + '.'],
    ['How many ' + a + ' use cases in ' + y + ' were tagged niche?', niche + ' of ' + list.length + ' entries (' + share(niche, list.length) + ') are tagged niche: individuals, hobbies, small businesses and physical-world projects.'],
    ['Which other agents and tools were used with ' + a + ' in ' + y + '?', partners.length ? partners.slice(0, 5).map(p => p.t + ' (' + p.n + ')').join(', ') + '.' : 'None of these entries combined ' + a + ' with another listed agent or tool.']
  ];
  return { y, a, slug, list, byMonth, byCat, niche, partners, modified, heading, faq, path: '/annual/' + slug + '/' };
}).filter(r => r.list.length >= 5).sort((p, q) => q.y.localeCompare(p.y) || q.list.length - p.list.length));
