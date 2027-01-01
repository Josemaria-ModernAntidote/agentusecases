import { items, agents, cats, slugify, share, NAME, agentWhat } from './site';
const phrases: Record<string, string> = {"Physical World":"physical world projects","Hobbies & Games":"hobbies and games","Research & Learning":"research and learning","Creative & Building":"creative projects and building","Small Business":"small businesses","Personal Life":"personal life","Weird & Experimental":"weird and experimental projects","Social Media":"social media","Infrastructure & DevOps":"infrastructure and DevOps","Productivity":"productivity","Finance & Trading":"finance and trading","Enterprise Engineering":"enterprise engineering"};
export const categoryPhrase = (c: string) => phrases[c] || categoryPhrase(c);
// Agent and category collections: answer long-tail questions such as "Claude Code physical world use cases".
// Only combinations with at least five documented entries get a page.
export const combos = () => agents.flatMap(a => cats.map(c => {
  const list = items.filter(d => d.category === c && d.tools.includes(a)).slice().reverse().sort((p, q) => (q.added || '').localeCompare(p.added || ''));
  const slug = slugify(a) + '--' + slugify(c);
  const niche = list.filter(d => d.niche).length;
  const partners = agents.filter(t => t !== a).map(t => ({ t, n: list.filter(d => d.tools.includes(t)).length })).filter(p => p.n > 0).sort((p, q) => q.n - p.n);
  const agentTotal = items.filter(d => d.tools.includes(a)).length;
  const catTotal = items.filter(d => d.category === c).length;
  const heading = a + ' use cases for ' + categoryPhrase(c) + ': ' + list.length + ' real examples';
  const modified = list.map(d => (d as typeof d & { updated?: string }).updated || d.added || '').sort().at(-1) || '';
  const faq: [string, string][] = [
    ['What are real examples of ' + a + ' use cases for ' + categoryPhrase(c) + '?', NAME + ' lists ' + list.length + ' source-linked examples. The newest include: ' + list.slice(0, 3).map(d => d.title).join('; ') + '.'],
    ['How common are ' + categoryPhrase(c) + ' entries among ' + a + ' use cases?', list.length + ' of the ' + agentTotal + ' ' + a + ' entries (' + share(list.length, agentTotal) + ') are in ' + c + '. These are ' + share(list.length, catTotal) + ' of all ' + catTotal + ' entries in that category.'],
    ['Which agents are used together with ' + a + ' for ' + categoryPhrase(c) + '?', partners.length ? partners.slice(0, 5).map(p => p.t + ' (' + p.n + ')').join(', ') + '.' : 'None of these entries lists another agent or tool alongside ' + a + '.']
  ];
  return { a, c, list, slug, niche, partners, heading, modified, faq, path: '/by-agent/' + slug + '/', intro: NAME + ' documented ' + list.length + ' ' + a + ' use cases in the ' + c + ' category, ' + niche + ' of them tagged as niche. Each links to its original public source.', agentInfo: agentWhat(a) };
})).filter(r => r.list.length >= 5).sort((p, q) => q.list.length - p.list.length || p.slug.localeCompare(q.slug));
export type Combo = ReturnType<typeof combos>[number];
