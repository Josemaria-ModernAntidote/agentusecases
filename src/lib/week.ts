import { items, agents, cats, slugify, NAME } from './site';
// Weekly digests: Monday to Sunday, based on the date each entry was added to the directory.
const iso = (d: Date) => d.toISOString().slice(0, 10);
export const weekOf = (date: string) => {
  const d = new Date(date.slice(0, 10) + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return iso(d);
};
export const weeks = () => [...new Set(items.filter(d => d.added).map(d => weekOf(d.added)))].sort().reverse();
const fmt = (s: string) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const weekData = (w: string) => {
  const all = weeks();
  const i = all.indexOf(w);
  const endDate = new Date(w + 'T00:00:00Z'); endDate.setUTCDate(endDate.getUTCDate() + 6);
  const end = iso(endDate);
  const list = items.filter(d => d.added && weekOf(d.added) === w).slice().reverse().sort((a, b) => b.added.localeCompare(a.added));
  const byAgent = agents.map(a => ({ a, n: list.filter(d => d.tools.includes(a)).length })).filter(r => r.n).sort((p, q) => q.n - p.n);
  const byCat = cats.map(c => ({ c, slug: slugify(c), list: list.filter(d => d.category === c) })).filter(r => r.list.length).sort((p, q) => q.list.length - p.list.length);
  const niche = list.filter(d => d.niche);
  const modified = list.map(d => (d as typeof d & { updated?: string }).updated || d.added).sort().at(-1) || w;
  const range = `${fmt(w)} to ${fmt(end)}`;
  const topN = (arr: string[], n = 5) => arr.slice(0, n).join(', ');
  const faq: [string, string][] = [
    [`What new AI agent use cases were added between ${range}?`, `${NAME} added ${list.length} source-linked AI agent use case${list.length === 1 ? '' : 's'}, ${niche.length} of them tagged niche. ${niche.length ? 'Examples: ' + niche.slice(0, 3).map(d => d.title).join('; ') + '.' : ''}`.trim()],
    ['Which AI agents appeared most in this week\'s entries?', byAgent.length ? `${topN(byAgent.map(a => `${a.a} (${a.n})`))}. An entry can use more than one agent.` : 'None.'],
    ['Which categories did this week\'s entries cover?', `${topN(byCat.map(c => `${c.c} (${c.list.length})`), 12)}.`]
  ];
  return { w, end, range, list, byAgent, byCat, niche, modified, faq, path: `/weekly/${w}/`, newer: i > 0 ? all[i - 1] : null, older: i >= 0 && i < all.length - 1 ? all[i + 1] : null };
};
