import { items, cats, agents, slugify, abs, monthName, share, NAME } from './site';
// Year-in-review data for /year/<yyyy>/ and its Markdown twin.
export const years = () => [...new Set(items.filter(d => d.added).map(d => d.added.slice(0, 4)))].sort().reverse();
export const yearData = (y: string) => {
  const list = items.filter(d => d.added?.startsWith(y));
  const byMonth = [...new Set(list.map(d => d.added.slice(0, 7)))].sort().map(ym => ({ ym, name: monthName(ym), n: list.filter(d => d.added.startsWith(ym)).length }));
  const byAgent = agents.map(a => ({ a, n: list.filter(d => d.tools.includes(a)).length })).filter(r => r.n).sort((p, q) => q.n - p.n);
  const byCat = cats.map(c => ({ c, list: list.filter(d => d.category === c) })).filter(r => r.list.length).sort((p, q) => q.list.length - p.list.length);
  const niche = list.filter(d => d.niche).length;
  const multi = list.filter(d => d.tools.length > 1).length;
  const top = byAgent[0];
  const faq: [string, string][] = [
    [`How many real AI agent use cases were documented in ${y}?`, `${NAME} added ${list.length} real, source-linked AI agent use cases in ${y}, across ${byCat.length} categories and ${byAgent.length} agents. Busiest month: ${[...byMonth].sort((p, q) => q.n - p.n)[0]?.name} (${[...byMonth].sort((p, q) => q.n - p.n)[0]?.n} entries).`],
    [`Which AI agent had the most real-world use cases in ${y}?`, top ? `${top.a}, with ${top.n} of ${list.length} entries (${share(top.n, list.length)}), followed by ${byAgent.slice(1, 4).map(r => `${r.a} (${r.n})`).join(', ')}.` : 'None yet.'],
    [`What were people using AI agents for in ${y}?`, `The largest categories were ${byCat.slice(0, 4).map(r => `${r.c} (${r.list.length})`).join(', ')}. ${share(niche, list.length)} of entries are niche: individuals, hobbies, small businesses and physical-world projects rather than enterprise examples.`],
    [`How many ${y} use cases combine more than one agent?`, `${multi} of ${list.length} (${share(multi, list.length)}) use two or more agents together, for example one agent planning and another writing code.`],
  ];
  return { y, list, byMonth, byAgent, byCat, niche, multi, faq, path: `/year/${y}/` };
};
