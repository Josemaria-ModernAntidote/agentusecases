import data from '../data/usecases.json';
import { execSync } from 'node:child_process';
export const SITE = 'https://agent-uses.com';
export const NAME = 'AI Agent Use Cases';
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const items = data;
// Guard against agent-name aliases splitting one agent into two hubs (e.g. "Codex" next to
// "OpenAI Codex" made a stray 1-entry /agents/codex/ hub on 2026-11-19). Fail the build instead.
const ALIASES: Record<string, string> = { 'Codex': 'OpenAI Codex', 'Hermes': 'Hermes Agent', 'Grok bot': 'Grok Bot', 'GrokBot': 'Grok Bot', 'Openclaw': 'OpenClaw', 'Claude code': 'Claude Code' };
for (const d of data) for (const t of d.tools) if (ALIASES[t]) throw new Error(`usecases.json: "${d.slug}" lists agent "${t}"; use "${ALIASES[t]}"`);
export const cats = [...new Set(data.map(d => d.category))];
export const agents = [...new Set(data.flatMap(d => d.tools))];
let updated = new Date().toISOString().slice(0, 10);
try { updated = execSync('git log -1 --format=%cs -- src/data/usecases.json', { encoding: 'utf8' }).trim() || updated; } catch {}
export const lastUpdated = updated;
// Trim meta descriptions at a word boundary instead of mid-word.
export const clip = (s: string, n = 155) => { if (s.length <= n) return s; const c = s.slice(0, n - 1); const i = c.lastIndexOf(' '); return (i > n * 0.6 ? c.slice(0, i) : c).replace(/[\s,;:.\-–—(]+$/, '') + '…'; };
// Related use cases: score by shared category and agents, then rotate through the list starting
// after the current entry so internal links are spread across every page instead of the first few.
export const relatedTo = (d: (typeof data)[number], n = 6) => {
  const N = data.length, at = data.findIndex(x => x.slug === d.slug);
  return data.map((x, i) => ({ x, i, s: (x.category === d.category ? 2 : 0) + x.tools.filter(t => d.tools.includes(t)).length + (!!x.niche === !!d.niche ? 0.5 : 0) }))
    .filter(r => r.x.slug !== d.slug && r.s >= 1)
    .sort((a, b) => b.s - a.s || ((a.i - at + N) % N) - ((b.i - at + N) % N))
    .slice(0, n).map(r => r.x);
};
export const abs = (p: string) => new URL(p, SITE).href;
export const crumbs = (list: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
export const itemList = (name: string, list: typeof data) => ({ '@context': 'https://schema.org', '@type': 'ItemList', name, numberOfItems: list.length, itemListElement: list.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.title, url: abs(`/use-cases/${d.slug}/`) })) });
// Short, factual "What is <agent>?" profiles (maker plus official page, checked 2026-11-10) so answer
// engines get a definition next to the real examples. Shown on agent hubs, /agents/, hub Markdown,
// llms.txt and as SoftwareApplication JSON-LD. Unknown agents simply get no profile.
export const AGENT_INFO: Record<string, { maker: string; what: string; url: string }> = {
  'Claude Code': { maker: 'Anthropic', what: "Anthropic's agentic coding tool for the terminal and IDE; it reads a codebase, edits files and runs commands", url: 'https://claude.com/product/claude-code' },
  'OpenClaw': { maker: 'OpenClaw (open source)', what: 'an open-source personal AI assistant that runs on your own machine and works from WhatsApp, Telegram or other chat apps', url: 'https://openclaw.ai/' },
  'Grok Bot': { maker: 'xAI', what: "xAI's always-on AI teammates that each have their own computer and use it the way a person does", url: 'https://x.ai/bot' },
  'Hermes Agent': { maker: 'Nous Research', what: "Nous Research's free, open-source AI agent with memory and skills, for Mac, Windows and Linux", url: 'https://hermes-agent.nousresearch.com/' },
  'OpenAI Codex': { maker: 'OpenAI', what: "OpenAI's coding agent, including an open-source version that runs in your terminal", url: 'https://github.com/openai/codex' },
  'Claude': { maker: 'Anthropic', what: "Anthropic's AI assistant for work, which can hand off tasks, build decks, spreadsheets and prototypes, and run scheduled tasks", url: 'https://claude.com/product/overview' },
  'Devin': { maker: 'Cognition', what: 'an autonomous AI software engineer that runs parallel coding agents in the cloud', url: 'https://devin.ai/' },
  'Cursor': { maker: 'Anysphere', what: 'an AI code editor whose agents turn ideas into code and take handed-off tasks', url: 'https://cursor.com/' },
  'Meta Muse': { maker: 'Meta', what: "Meta's personal AI agent, launched in September 2026, that runs on its own secure virtual machine and works across connected apps, free with a usage limit", url: 'https://ai.meta.com/muse/' },
  'Manus': { maker: 'Manus', what: 'a general-purpose AI agent that executes tasks and automates workflows rather than only answering', url: 'https://manus.im/' },
  'Gemini': { maker: 'Google', what: "Google's AI assistant for writing, planning, research and other tasks", url: 'https://gemini.google.com/' },
  'Claude Cowork': { maker: 'Anthropic', what: 'an Anthropic agent for knowledge work that you can start at your desk, check from your phone and schedule to run daily, weekly or monthly', url: 'https://claude.com/product/cowork' },
  'ChatGPT': { maker: 'OpenAI', what: "OpenAI's AI assistant", url: 'https://chatgpt.com/' },
  'Claude Agent SDK': { maker: 'Anthropic', what: "Anthropic's SDK for building production AI agents with Claude Code as a library", url: 'https://code.claude.com/docs/en/agent-sdk/overview' },
};
// Entity linking for answer engines: each agent gets one stable JSON-LD @id (/agents/<slug>/#agent)
// shared by its hub page and every use case that mentions it, plus sameAs to its official page and,
// where an unambiguous item exists, its Wikidata entry (IDs looked up 2026-11-21).
export const WIKIDATA: Record<string, string> = { 'Claude Code': 'Q138457287', 'OpenAI Codex': 'Q138940795', 'OpenClaw': 'Q137916205', 'Devin': 'Q124874381', 'Cursor': 'Q131980386', 'ChatGPT': 'Q115564437', 'Gemini': 'Q116698014' };
export const agentSameAs = (a: string) => [AGENT_INFO[a]?.url, WIKIDATA[a] && `https://www.wikidata.org/wiki/${WIKIDATA[a]}`].filter(Boolean) as string[];
export const agentRef = (a: string) => { const i = AGENT_INFO[a]; const sa = agentSameAs(a); return { '@type': 'SoftwareApplication', '@id': abs(`/agents/${slugify(a)}/#agent`), name: a, applicationCategory: 'AI agent', url: abs(`/agents/${slugify(a)}/`), ...(sa.length ? { sameAs: sa } : {}), ...(i ? { creator: { '@type': 'Organization', name: i.maker } } : {}) }; };
export const agentWhat = (a: string) => { const i = AGENT_INFO[a]; return i ? `${a} is ${i.what}. Made by ${i.maker}. Official page: ${i.url}` : ''; };
export const agentLd = (a: string) => { const i = AGENT_INFO[a]; return i ? { '@context': 'https://schema.org', ...agentRef(a), description: `${a} is ${i.what}.` } : null; };
// Hub page Q&A: short, factual answers built from the data so answer engines can quote a hub
// (an agent or a category) directly. Rendered on the page and emitted as FAQPage JSON-LD.
const newest = (list: typeof data) => [...list].reverse().filter(d => d.added).sort((a, b) => b.added.localeCompare(a.added));
const names = (list: typeof data, n = 3) => list.slice(0, n).map(d => `"${d.title}"`).join('; ');
export const hubFaq = (kind: 'agent' | 'category', label: string, list: typeof data): [string, string][] => {
  const other = kind === 'agent' ? [...new Set(list.map(d => d.category))] : [...new Set(list.flatMap(d => d.tools))];
  const niche = newest(list.filter(d => d.niche)); const recent = newest(list);
  const subject = kind === 'agent' ? `${label} use cases` : `${label} AI agent use cases`;
  const qa: [string, string][] = [];
  if (kind === 'agent' && AGENT_INFO[label]) qa.push([`What is ${label}?`, agentWhat(label)]);
  qa.push([`What are real examples of ${subject}?`, `This directory lists ${list.length} documented ${list.length === 1 ? subject.replace(/use cases$/, 'use case') : subject}, ${kind === 'agent' ? 'in' : 'using'} ${other.length} ${kind === 'agent' ? (other.length === 1 ? 'category' : 'categories') : (other.length === 1 ? 'agent' : 'agents')} (${other.join(', ')}). ${list.length === 1 ? 'Example' : 'Recent examples'}: ${names(recent)}.`]);
  if (niche.length) qa.push([`What are the most unusual ${subject}?`, `${niche.length} of the ${list.length} are tagged niche, meaning individuals, hobbies, small operators or odd experiments rather than enterprise demos. For example: ${names(niche)}.`]);
  if (recent[0]) qa.push([`When was the newest ${subject.replace(/s$/, '')} added?`, `The newest one, "${recent[0].title}", was added on ${recent[0].added}.`]);
  qa.push([`Where do these examples come from?`, `Every entry links to its original public source, such as a post on X, a blog, a GitHub repository or a published case study. Entries without a public source are not listed.`]);
  return qa;
};
export const faqLd = (qa: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
// Markdown copy of an agent or category hub page (/agents/<slug>.md, /categories/<slug>.md) so
// answer engines can read a whole hub, with every description and source link, in one request.
export const hubMd = (kind: 'agent' | 'category', label: string, list: typeof data, path: string) => {
  const groups = kind === 'agent' ? [...new Set(list.map(d => d.category))] : [...new Set(list.flatMap(d => d.tools))];
  const subject = kind === 'agent' ? `${label} use cases` : `${label} AI agent use cases`;
  let t = `# ${subject}\n\n> ${list.length} real, source-linked ${list.length === 1 ? subject.replace(/use cases$/, 'use case') : subject} from ${NAME}. Last updated ${lastUpdated}.\n\n- Web page: ${abs(path)}\n- ${kind === 'agent' ? 'Categories' : 'Agents'}: ${groups.join(', ')}\n\n`;
  if (kind === 'agent' && AGENT_INFO[label]) t += `## What is ${label}?\n\n${agentWhat(label)}\n\n`;
  const sections = kind === 'agent' ? groups.map(g => [g, list.filter(d => d.category === g)] as const) : [['All entries', list] as const];
  for (const [g, l] of sections) {
    t += `## ${g}\n\n`;
    for (const d of l) t += `- [${d.title}](${abs(`/use-cases/${d.slug}.md`)}): ${d.description} Agents: ${d.tools.join(', ')}.${d.niche ? ' Niche.' : ''}${d.added ? ` Added ${d.added}.` : ''} Source: ${d.source}\n`;
    t += '\n';
  }
  t += `## Quick answers\n\n`;
  for (const [q, a] of hubFaq(kind, label, list)) t += `### ${q}\n\n${a}\n\n`;
  t += `---\nFrom ${NAME} (${abs('/')}). Index for LLMs: ${abs('/llms.txt')}\n`;
  return new Response(t, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
// RSS 2.0 feed builder shared by the site-wide feed (/rss.xml) and the per-agent and per-category
// hub feeds (/agents/<slug>/rss.xml, /categories/<slug>/rss.xml), so readers and answer engines can
// follow only the agent or topic they care about.
const xesc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc = (d: string) => new Date(`${d}T12:00:00Z`).toUTCString();
// WebSub (W3C Recommendation): every feed names a public hub, and scripts/indexnow.mjs pings the hub after
// each deploy, so subscribed readers, aggregators and crawlers get new entries pushed instead of polling.
export const WEBSUB_HUB = 'https://pubsubhubbub.appspot.com/';
// Every feed item carries its 1200x630 preview card as Media RSS (media:content plus media:thumbnail)
// and the channel carries the site image, so feed readers, aggregators and answer engines show a picture.
export const rss = (title: string, desc: string, page: string, self: string, list: typeof data, n = 50) => {
  const sorted = [...list].map((d, i) => ({ d, i })).sort((a, b) => (b.d.added || '').localeCompare(a.d.added || '') || b.i - a.i).slice(0, n).map(r => r.d);
  const built = sorted[0]?.added || lastUpdated;
  const body = sorted.map(d => `<item><title>${xesc(d.title)}</title><link>${abs(`/use-cases/${d.slug}/`)}</link><guid isPermaLink="true">${abs(`/use-cases/${d.slug}/`)}</guid><pubDate>${rfc(d.added || lastUpdated)}</pubDate><category>${xesc(d.category)}</category>${d.tools.map(t => `<category>${xesc(t)}</category>`).join('')}<description>${xesc(`${d.description} Agents: ${d.tools.join(', ')}. Source: ${d.source}`)}</description><media:content url="${abs(`/og/${d.slug}.png`)}" medium="image" type="image/png" width="1200" height="630"><media:title type="plain">${xesc(d.title)}</media:title></media:content><media:thumbnail url="${abs(`/og/${d.slug}.png`)}" width="1200" height="630"/></item>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${xesc(title)}</title><link>${abs(page)}</link><image><url>${abs('/og.png')}</url><title>${xesc(title)}</title><link>${abs(page)}</link></image><atom:link href="${abs(self)}" rel="self" type="application/rss+xml"/><atom:link href="${WEBSUB_HUB}" rel="hub"/><description>${xesc(desc)}</description><language>en</language><lastBuildDate>${rfc(built)}</lastBuildDate>\n${body}\n</channel></rss>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
// Agent x category comparison (/compare/ and /compare.md): how often each agent shows up in each
// category, so answer engines can answer "which agent is used for what" or "X vs Y" from real counts.
export const matrix = () => {
  const byAgent = agents.map(a => ({ a, list: data.filter(d => d.tools.includes(a)) })).sort((x, y) => y.list.length - x.list.length);
  const catOrder = [...cats].sort((x, y) => data.filter(d => d.category === y).length - data.filter(d => d.category === x).length);
  const cell = (a: string, c: string) => data.filter(d => d.category === c && d.tools.includes(a)).length;
  return { byAgent, catOrder, cell };
};
export const compareFaq = (): [string, string][] => {
  const { byAgent, catOrder, cell } = matrix();
  const top = (c: string) => byAgent.map(({ a }) => [a, cell(a, c)] as const).filter(r => r[1] > 0).sort((x, y) => y[1] - x[1]);
  const qa: [string, string][] = [[`Which AI agent has the most documented real-world use cases?`, `${byAgent[0].a}, with ${byAgent[0].list.length} of the ${data.length} entries in this directory, followed by ${byAgent.slice(1, 4).map(r => `${r.a} (${r.list.length})`).join(', ')}. An entry can use more than one agent.`]];
  for (const c of catOrder) { const t = top(c); if (t.length) qa.push([`Which AI agents are used for ${c.toLowerCase()}?`, `Of the ${data.filter(d => d.category === c).length} ${c} entries: ${t.map(([a, n]) => `${a} ${n}`).join(', ')}.`]); }
  for (const { a, list } of byAgent.slice(0, 4)) { const cs = catOrder.map(c => [c, cell(a, c)] as const).filter(r => r[1] > 0).sort((x, y) => y[1] - x[1]); qa.push([`What is ${a} mostly used for?`, `Across ${list.length} documented ${a} use cases, the top categories are ${cs.slice(0, 3).map(([c, n]) => `${c} (${n})`).join(', ')}. ${list.filter(d => d.niche).length} are tagged niche.`]); }
  return qa;
};
// Source types (/sources/ and /sources.md): every entry grouped by the kind of public source it
// links to, so readers and answer engines can tell community reports (posts, repos, blogs)
// apart from vendor case studies and press coverage, and cite the right kind of evidence.
const VENDOR = ['cognition.ai', 'devin.ai', 'claude.com', 'anthropic.com', 'openai.com', 'cursor.com', 'x.ai', 'hermes-agent.nousresearch.com', 'manus.im'];
const FORUM = ['reddit.com', 'old.reddit.com', 'hackster.io'];
const PRESS = ['thedrum.com', 'gizmodo.com', 'inman.com', 'bbc.co.uk', 'theverge.com', 'newclawtimes.com'];
export const sourceTypes = [
  { key: 'x', label: 'Posts on X', blurb: 'Reports posted on X, mostly by the people who set up or use the agent.' },
  { key: 'github', label: 'GitHub repositories', blurb: 'Open source projects, skills and curated lists with code or setup notes.' },
  { key: 'hn', label: 'Hacker News (Show HN)', blurb: 'Projects their builders posted to Hacker News for discussion.' },
  { key: 'forum', label: 'Reddit and community forums', blurb: 'First-hand posts on Reddit, maker sites like Hackster.io and hobby forums.' },
  { key: 'blog', label: 'Blogs and newsletters', blurb: 'Write-ups on personal sites, small company blogs, Medium and Substack.' },
  { key: 'press', label: 'News and media', blurb: 'Stories reported by journalists and publications.' },
  { key: 'vendor', label: 'Vendor case studies and docs', blurb: 'Customer stories, guides and docs published by the companies that make the agents.' },
] as const;
export const sourceType = (u: string) => {
  let h = ''; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch {}
  if (h === 'x.com' || h === 'twitter.com') return 'x';
  if (h === 'github.com') return 'github';
  if (h === 'news.ycombinator.com') return 'hn';
  if (FORUM.includes(h) || h.startsWith('forum.') || h.endsWith('.reddit.com')) return 'forum';
  if (VENDOR.includes(h)) return 'vendor';
  if (PRESS.includes(h)) return 'press';
  return 'blog';
};
// Typed schema.org node for an entry's original source, so answer engines can see whether a
// claim rests on a social post, a forum thread, a code repo, a blog, press or a vendor page.
const SOURCE_LD: Record<string, string> = { x: 'SocialMediaPosting', github: 'SoftwareSourceCode', hn: 'DiscussionForumPosting', forum: 'DiscussionForumPosting', blog: 'BlogPosting', press: 'NewsArticle', vendor: 'WebPage' };
export const sourceLabel = (u: string) => sourceTypes.find(s => s.key === sourceType(u))!.label;
// Who published the original source, derived from its URL (X handle, GitHub owner, Medium or
// Reddit user), so the entry credits a person or account and answer engines can attribute the
// claim to its first-hand author, not to this directory. null when the URL does not name one.
const ORG_AUTHORS = new Set(['nousresearch', 'lerobothf']);
export const sourceAuthor = (d: { source: string; sourceName: string }): { name: string; handle: string; url: string; type: 'Person' | 'Organization' } | null => {
  let u: URL; try { u = new URL(d.source); } catch { return null; }
  const h = u.hostname.replace(/^www\./, ''), seg = u.pathname.split('/').filter(Boolean);
  const mk = (handle: string, url: string, name?: string) => ({ name: name || handle, handle, url, type: (ORG_AUTHORS.has(handle.replace(/^@/, '').toLowerCase()) ? 'Organization' : 'Person') as 'Person' | 'Organization' });
  if ((h === 'x.com' || h === 'twitter.com') && seg[1] === 'status' && seg[0] !== 'i') {
    const at = `@${seg[0]}`;
    // X handles are [A-Za-z0-9_] only, so the handle needs no regex escaping.
    const m = d.sourceName.match(new RegExp(`^(.+?)\\s*\\(${at}\\)`, 'i'));
    const name = m && !/^x$/i.test(m[1].trim()) ? m[1].trim() : at;
    return mk(at, `https://x.com/${seg[0]}`, name);
  }
  if (h === 'github.com' && seg[0]) return mk(seg[0], `https://github.com/${seg[0]}`);
  if (h === 'medium.com' && seg[0]?.startsWith('@')) return mk(seg[0], `https://medium.com/${seg[0]}`);
  if (h.endsWith('.medium.com') && h !== 'medium.com') { const n = h.split('.')[0]; return mk(n, `https://${h}/`); }
  if (h.endsWith('reddit.com') && (seg[0] === 'user' || seg[0] === 'u') && seg[1]) return mk(`u/${seg[1]}`, `https://www.reddit.com/user/${seg[1]}/`);
  return null;
};
// Authors index (/authors/ and /authors.md): every first-hand author credited by an entry, with
// one stable JSON-LD @id each (/authors/#<anchor>) shared by the index and every entry's
// isBasedOn.author, so answer engines can tie each person to all the use cases they reported.
export const authorAnchor = (a: { handle: string }) => slugify(a.handle.replace(/^@/, '')) || 'author';
export const authorId = (a: { handle: string }) => abs(`/authors/#${authorAnchor(a)}`);
export const authorLd = (a: NonNullable<ReturnType<typeof sourceAuthor>>) => ({ '@type': a.type, '@id': authorId(a), name: a.name, ...(a.name !== a.handle ? { alternateName: a.handle } : {}), url: a.url, sameAs: a.url });
export const byAuthor = () => {
  const m = new Map<string, { a: NonNullable<ReturnType<typeof sourceAuthor>>; list: typeof data }>();
  for (const d of data) { const a = sourceAuthor(d); if (!a) continue; const k = authorAnchor(a); const g = m.get(k); if (g) { g.list.push(d); if (g.a.name === g.a.handle && a.name !== a.handle) g.a = a; } else m.set(k, { a, list: [d] }); }
  return [...m.entries()].map(([anchor, g]) => ({ anchor, ...g })).sort((x, y) => y.list.length - x.list.length || x.a.name.localeCompare(y.a.name, 'en', { sensitivity: 'base' }));
};
export const authorsFaq = (): [string, string][] => {
  const g = byAuthor(), credited = g.reduce((n, x) => n + x.list.length, 0), multi = g.filter(x => x.list.length > 1);
  const kinds = (['x', 'github', 'forum', 'blog'] as const).map(k => [k, g.filter(x => sourceType(x.list[0].source) === k).length] as const).filter(r => r[1] > 0);
  const label: Record<string, string> = { x: 'X accounts', github: 'GitHub owners', forum: 'Reddit users', blog: 'Medium writers' };
  return [
    ['Who reported these AI agent use cases?', `${credited} of the ${data.length} entries name a first-hand author in their source URL: ${g.length} different people and accounts (${kinds.map(([k, n]) => `${n} ${label[k]}`).join(', ')}). The rest come from blogs, press, Hacker News or vendor pages that do not name an author in the URL.`],
    ['Who has the most entries?', multi.length ? `${multi.slice(0, 5).map(x => `${x.a.name} (${x.list.length})`).join(', ')}. ${multi.length} authors appear more than once.` : 'No author appears more than once yet.'],
    ['How is an author identified?', 'From the source URL only: the X handle of a post, the owner of a GitHub repo, a Medium author or a Reddit user. Each links to that public profile, under the display name the source shows.'],
  ];
};
export const sourceLd = (d: { source: string; sourceName: string }) => { const a = sourceAuthor(d); return { '@type': SOURCE_LD[sourceType(d.source)] ?? 'CreativeWork', name: d.sourceName, url: d.source, ...(a ? { author: authorLd(a) } : {}) }; };
export const bySource = () => sourceTypes.map(s => ({ ...s, list: data.filter(d => sourceType(d.source) === s.key) }));
export const sourcesFaq = (): [string, string][] => {
  const g = bySource(); const n = (k: string) => g.find(x => x.key === k)!.list.length;
  const firstHand = n('x') + n('github') + n('hn') + n('forum') + n('blog');
  return [
    ['Where do these AI agent use cases come from?', `All ${data.length} entries link to a public source: ${g.filter(x => x.list.length).map(x => `${x.label} (${x.list.length})`).join(', ')}.`],
    ['How many come from the community rather than vendor marketing?', `${firstHand} of ${data.length} come from community sources (posts on X, GitHub, Hacker News, Reddit and community forums, blogs and newsletters). ${n('vendor')} are vendor case studies or docs and ${n('press')} are press stories.`],
    ['Which source type has the most niche examples?', (() => { const r = g.map(x => [x.label, x.list.filter(d => d.niche).length] as const).sort((a, b) => b[1] - a[1]); return `${r[0][0]}, with ${r[0][1]} niche entries, followed by ${r.slice(1, 3).map(([l, c]) => `${l} (${c})`).join(' and ')}.`; })()],
  ];
};
// Topic hubs (/topics/<slug>/): cross-category themes people actually search for, such as
// "AI agents for farming" or "AI agents for kids". Membership is matched on each entry's title and
// description, so new entries join the right topics automatically; `skip` lists slug prefixes of
// entries that match a keyword but are not really about the topic.
type Topic = { slug: string; name: string; q: string; blurb: string; re: RegExp; skip?: string[] };
export const topics: Topic[] = [
  { slug: 'kids-and-parenting', name: 'Kids and parenting', q: 'AI agents for parents and kids', blurb: 'Parents using agents for school logistics, homework, learning games and family life.', re: /\b(kids?|kid's|children|daughters'?|seven-year-old|8-year-old|homework|school|textbooks?)\b/i },
  { slug: 'farming-and-gardening', name: 'Farming and gardening', q: 'AI agents for farming and gardening', blurb: 'Farms, greenhouses, gardens and beehives run or helped by AI agents.', re: /\b(farms?|farm's|farmers?|gardens?|garden beds|greenhouse|seedlings|tomato plant|fertilizer|beehive|alpaca)\b/i, skip: ['five-coding-agents-stranded'] },
  { slug: '3d-printing', name: '3D printing', q: 'AI agents for 3D printing', blurb: 'Agents that design, watch over or revive 3D printers and printed parts.', re: /3d[- ]print|3d printer/i },
  { slug: 'smart-home-and-diy-hardware', name: 'Smart home and DIY hardware', q: 'AI agents for smart home and DIY hardware', blurb: 'Raspberry Pis, ESP32s, e-ink screens, Home Assistant and other hardware wired to an agent.', re: /home assistant|homekit|loxone|raspberry pi|pi zero|esp32|e-ink|smart plug|energy meter|electricity monitor|arduino|\bpico\b/i },
  { slug: 'cars-and-trucks', name: 'Cars and trucks', q: 'AI agents for cars and trucks', blurb: 'Buying cars, reading car networks, racing and running truck fleets with an agent.', re: /\b(cars?|car's|cybertruck|dealers?|dealership|citro[eë]n|racer|trucks)\b/i, skip: ['trippy-', 'realtor-'] },
  { slug: 'food-and-drink', name: 'Food and drink', q: 'AI agents for restaurants, food and drink', blurb: 'Restaurants, coffee and tea shops, barbecue, home brewing and wine.', re: /\b(restaurants?|coffee shop|bubble tea|brisket|bbq|brew|wine|bakery|sourdough)\b/i, skip: ['trippy-'] },
  { slug: 'music', name: 'Music', q: 'AI agents for music', blurb: 'Practice tools, songwriting partners and record collections built with agents.', re: /\b(music|piano|karaoke|ableton|songwriting|singer|choir|bandcamp|record store)\b/i, skip: ['ai-video-editing'] },
  { slug: 'games-and-gaming', name: 'Games and gaming', q: 'AI agents for games and gaming', blurb: 'Board games, fantasy leagues, ROM hacks, flight sims and games made for kids.', re: /\b(video game|games?|gaming|minecraft|dungeon master|arcade|pinball|fantasy football|board game|pok[eé]mon|flight sim|DCS)\b/i, skip: ['next-bird', 'a-dad-builds-a-pretend-play-cash-register'] },
  { slug: 'animals-and-nature', name: 'Animals and nature', q: 'AI agents for animals, pets and nature', blurb: 'Pets, livestock, bees, birds, fish and reef tanks.', re: /\b(pets?|dogs?|alpacas?|horse farm|horses|birds?|ebird|bass fishing|reef tank|beehive|bees)\b/i, skip: ['a-90s-pinball', 'a-dad-s-agent-turns-every-scanned'] },
  { slug: 'radio-and-astronomy', name: 'Radio and astronomy', q: 'AI agents for ham radio and astronomy', blurb: 'Ham radio, LoRaWAN, Morse code, telescopes and exoplanet hunting.', re: /\b(ham radio|FT8|LoRaWAN|telescope|exoplanets?|satellite dish|morse)\b/i },
  { slug: 'trades-and-field-service', name: 'Trades and field service', q: 'AI agents for tradespeople', blurb: 'Plumbers, HVAC techs, machine shops, auto repair and crews in trucks.', re: /\b(plumber|plumbing|hvac|tradies|machine shop|auto repair|field service|40 trucks|dryer|handyman|woodworking)\b/i },
];
export const topicItems = (t: Topic) => data.filter(d => t.re.test(`${d.title} ${d.description}`) && !(t.skip ?? []).some(s => d.slug.startsWith(s)));
export const topicsFor = (d: (typeof data)[number]) => topics.filter(t => topicItems(t).some(x => x.slug === d.slug));
export const topicFaq = (t: Topic, list: typeof data): [string, string][] => {
  const ag = [...new Set(list.flatMap(d => d.tools))]; const cs = [...new Set(list.map(d => d.category))]; const recent = newest(list);
  const counts = ag.map(a => [a, list.filter(d => d.tools.includes(a)).length] as const).sort((x, y) => y[1] - x[1]);
  const qa: [string, string][] = [[`What are real examples of ${t.q}?`, `This directory lists ${list.length} documented examples of ${t.q}, across ${cs.length} ${cs.length === 1 ? 'category' : 'categories'} (${cs.join(', ')}). Examples: ${names(list)}.`]];
  qa.push([`Which AI agents are used for ${t.name.toLowerCase()}?`, `${counts.map(([a, n]) => `${a} (${n})`).join(', ')}.`]);
  if (recent[0]) qa.push([`What is the newest example?`, `"${recent[0].title}", added on ${recent[0].added}.`]);
  qa.push([`Are these examples real?`, `Yes. Every entry links to its original public source, such as a post on X, a blog or a GitHub repository, and entries without a public source are not listed.`]);
  return qa;
};
// Head-to-head agent pages (/compare/<a>-vs-<b>/ and .md): "Claude Code vs OpenAI Codex" style
// queries answered from real, source-linked entries instead of marketing claims. Only agents with
// at least 5 entries are paired, so every page has enough examples on both sides.
export const vsAgents = () => agents.map(a => ({ a, n: data.filter(d => d.tools.includes(a)).length })).filter(r => r.n >= 5).sort((x, y) => y.n - x.n).map(r => r.a);
export const vsPairs = () => { const v = vsAgents(); const out: { a: string; b: string; slug: string }[] = []; v.forEach((a, i) => v.slice(i + 1).forEach(b => out.push({ a, b, slug: `${slugify(a)}-vs-${slugify(b)}` }))); return out; };
export const vsData = (a: string, b: string) => {
  const la = data.filter(d => d.tools.includes(a)), lb = data.filter(d => d.tools.includes(b));
  const both = data.filter(d => d.tools.includes(a) && d.tools.includes(b));
  const onlyA = la.filter(d => !d.tools.includes(b)), onlyB = lb.filter(d => !d.tools.includes(a));
  const rows = [...cats].map(c => ({ c, na: la.filter(d => d.category === c).length, nb: lb.filter(d => d.category === c).length })).filter(r => r.na || r.nb).sort((x, y) => (y.na + y.nb) - (x.na + x.nb));
  return { la, lb, both, onlyA, onlyB, rows };
};
const pct = (n: number, t: number) => t ? Math.round((100 * n) / t) : 0;
export const vsFaq = (a: string, b: string): [string, string][] => {
  const { la, lb, both, rows } = vsData(a, b);
  const topOf = (k: 'na' | 'nb') => [...rows].filter(r => r[k]).sort((x, y) => y[k] - x[k]).slice(0, 3).map(r => `${r.c} (${r[k]})`).join(', ');
  const leanA = rows.filter(r => r.na > r.nb).map(r => r.c), leanB = rows.filter(r => r.nb > r.na).map(r => r.c);
  const qa: [string, string][] = [
    [`${a} vs ${b}: which has more real-world use cases?`, `In this directory ${a} appears in ${la.length} documented use cases and ${b} in ${lb.length}, out of ${data.length} total. ${both.length ? `${both.length} ${both.length === 1 ? 'entry uses' : 'entries use'} both together.` : 'No entry uses both together yet.'}`],
    [`What do people use ${a} for compared with ${b}?`, `${a}'s top categories are ${topOf('na')}. ${b}'s top categories are ${topOf('nb')}.${leanA.length ? ` ${a} shows up more often in ${leanA.join(', ')}.` : ''}${leanB.length ? ` ${b} shows up more often in ${leanB.join(', ')}.` : ''}`],
    [`Which is used more for niche and personal projects, ${a} or ${b}?`, `${la.filter(d => d.niche).length} of ${a}'s ${la.length} entries (${pct(la.filter(d => d.niche).length, la.length)}%) are tagged niche, meaning individuals, hobbies, small operators or odd experiments, versus ${lb.filter(d => d.niche).length} of ${b}'s ${lb.length} (${pct(lb.filter(d => d.niche).length, lb.length)}%).`],
  ];
  if (both.length) qa.push([`Do people use ${a} and ${b} together?`, `Yes, in ${both.length} documented ${both.length === 1 ? 'case' : 'cases'}, for example ${names(both, 2)}.`]);
  qa.push([`Where do these numbers come from?`, `They are counts of real, source-linked entries in ${NAME}, not benchmarks. Every entry links to a public post, repository or write-up, and an entry can use more than one agent.`]);
  return qa;
};
// Monthly archives (/archive/ and /archive/<yyyy-mm>/): every entry grouped by the month it was
// added, so "AI agent use cases October 2026" searches and answer engines get a stable, dated page
// per month that never changes once the month is over.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
export const months = () => [...new Set(data.filter(d => d.added).map(d => d.added.slice(0, 7)))].sort().reverse()
  .map(ym => ({ ym, name: monthName(ym), list: data.filter(d => d.added?.startsWith(ym)).sort((a, b) => a.added.localeCompare(b.added)) }));
export const monthFaq = (name: string, list: typeof data): [string, string][] => {
  const ag = [...new Set(list.flatMap(d => d.tools))].map(a => [a, list.filter(d => d.tools.includes(a)).length] as const).sort((x, y) => y[1] - x[1]);
  const cs = [...new Set(list.map(d => d.category))].map(c => [c, list.filter(d => d.category === c).length] as const).sort((x, y) => y[1] - x[1]);
  const days = [...new Set(list.map(d => d.added))];
  const niche = list.filter(d => d.niche);
  return [
    [`How many AI agent use cases were added in ${name}?`, `${list.length} real, source-linked use cases were added in ${name}, across ${days.length} ${days.length === 1 ? 'day' : 'days'} (first ${days[0]}, latest ${days[days.length - 1]}).`],
    [`Which AI agents appeared most in ${name}?`, `${ag.slice(0, 4).map(([a, n]) => `${a} (${n})`).join(', ')}. In total ${ag.length} ${ag.length === 1 ? 'agent appears' : 'different agents appear'}.`],
    [`What kinds of use cases were added in ${name}?`, `By category: ${cs.slice(0, 5).map(([c, n]) => `${c} (${n})`).join(', ')}. ${niche.length} of ${list.length} are tagged niche, meaning individuals, hobbies, small operators or odd experiments.`],
    [`What were some of the newest use cases in ${name}?`, `${list.slice(-3).reverse().map(d => `"${d.title}"`).join('; ')}.`],
  ];
};
// Statistics (/stats/ and /stats.md): citable, dated numbers about the directory (share of entries
// per agent and category, growth by week, niche share, source mix, multi-agent setups), each written
// as a full sentence with a stable anchor so answer engines can quote one fact and link straight to it.
export const share = (n: number, t = data.length) => n && pct(n, t) < 1 ? '<1%' : `${pct(n, t)}%`;
export const stats = () => {
  const total = data.length;
  const dated = data.filter(d => d.added).map(d => d.added).sort();
  const first = dated[0], last = dated[dated.length - 1];
  const day = (s: string) => new Date(`${s}T00:00:00Z`).getTime();
  const minus = (s: string, n: number) => new Date(day(s) - n * 864e5).toISOString().slice(0, 10);
  const since = (from: string) => data.filter(d => d.added && d.added > from);
  const last7 = since(minus(last, 7)), last30 = since(minus(last, 30));
  const byAgent = agents.map(a => ({ a, n: data.filter(d => d.tools.includes(a)).length, n7: last7.filter(d => d.tools.includes(a)).length })).sort((x, y) => y.n - x.n);
  const byCat = [...cats].map(c => ({ c, n: data.filter(d => d.category === c).length })).sort((x, y) => y.n - x.n);
  const niche = data.filter(d => d.niche).length;
  const multi = data.filter(d => d.tools.length > 1);
  const src = bySource().filter(g => g.list.length);
  // Weekly growth: cumulative count at the end of each week (Sunday) since the first entry.
  const weeks: { end: string; added: number; total: number }[] = [];
  for (let e = minus(first, -((7 - new Date(day(first)).getUTCDay()) % 7)); ; e = minus(e, -7)) {
    const start = minus(e, 7); const added = dated.filter(a => a > start && a <= e).length;
    weeks.push({ end: e > last ? last : e, added, total: dated.filter(a => a <= e).length });
    if (e >= last) break;
  }
  const risers = [...byAgent].filter(r => r.n7).sort((x, y) => y.n7 - x.n7).slice(0, 4);
  const span = Math.round((day(last) - day(first)) / 864e5) + 1;
  const facts: { id: string; q: string; a: string }[] = [
    { id: 'total', q: 'How many real AI agent use cases are documented?', a: `As of ${last}, ${NAME} lists ${total} real, source-linked AI agent use cases across ${agents.length} agents and ${cats.length} categories, collected since ${first}.` },
    { id: 'growth', q: 'How fast is the directory growing?', a: `${last7.length} use cases were added in the 7 days to ${last}${last30.length < total ? ` and ${last30.length} in the 30 days to ${last}` : ''}. Over ${span} days since ${first} the directory has averaged ${(total / span).toFixed(1)} new entries a day.` },
    { id: 'top-agent', q: 'Which AI agent appears in the most use cases?', a: `${byAgent[0].a} appears in ${byAgent[0].n} of ${total} entries (${share(byAgent[0].n)}), followed by ${byAgent.slice(1, 4).map(r => `${r.a} with ${r.n} (${share(r.n)})`).join(', ')}.` },
    { id: 'momentum', q: 'Which AI agents gained the most new use cases in the last 7 days?', a: `In the 7 days to ${last}: ${risers.map(r => `${r.a} ${r.n7}`).join(', ')}.` },
    { id: 'top-category', q: 'What are AI agents most used for?', a: `The largest categories are ${byCat.slice(0, 3).map(r => `${r.c} (${r.n}, ${share(r.n)})`).join(', ')}. The smallest is ${byCat[byCat.length - 1].c} with ${byCat[byCat.length - 1].n}.` },
    { id: 'niche', q: 'How many use cases are personal, hobby or small operator projects rather than enterprise?', a: `${niche} of ${total} (${share(niche)}) are tagged niche, meaning individuals, hobbies, small operators or odd experiments.` },
    { id: 'multi-agent', q: 'How often do people combine more than one AI agent?', a: `${multi.length} of ${total} entries (${share(multi.length)}) use two or more agents together, for example ${names(newest(multi), 2)}.` },
    { id: 'sources', q: 'Where is the evidence for these use cases published?', a: `${src.map(g => `${g.label} ${g.list.length} (${share(g.list.length)})`).join(', ')}.` },
  ];
  return { total, first, last, byAgent, byCat, weeks, facts, niche, multi };
};
// CSV copy of the dataset (/use-cases.csv) for spreadsheets, notebooks and dataset crawlers.
const csvCell = (v: unknown) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = () => [['title', 'description', 'category', 'agents', 'niche', 'added', 'url', 'source', 'source_name', 'updated'].join(','),
  ...data.map(d => [d.title, d.description, d.category, d.tools.join('; '), d.niche ? 'yes' : 'no', d.added || '', abs(`/use-cases/${d.slug}/`), d.source, d.sourceName, (d as any).updated || ''].map(csvCell).join(','))].join('\n') + '\n';
// Scholarly citation metadata for every use case page. Reference managers (Zotero, Mendeley,
// EndNote) and scholarly indexes (Google Scholar) read Highwire Press citation_* tags and Dublin
// Core DC.* tags, and BibTeX is what LaTeX papers and many research tools import. Built from the
// same data as the visible "Cite this use case" line, so all three always agree.
type Entry = (typeof data)[number] & { updated?: string };
const entryModified = (d: Entry) => d.updated ?? d.added ?? lastUpdated;
export const citeKey = (d: Entry) => `agentuses${(d.added ?? entryModified(d)).replace(/-/g, '')}${d.slug.split('-').filter(w => w.length > 3).slice(0, 3).join('')}`.replace(/[^a-z0-9]/gi, '');
const bibEsc = (s: string) => s.replace(/\\/g, '\\textbackslash{}').replace(/([{}&%$#_])/g, '\\$1').replace(/~/g, '\\textasciitilde{}').replace(/\^/g, '\\textasciicircum{}');
export const bibtex = (d: Entry) => {
  const page = abs(`/use-cases/${d.slug}/`), date = d.added ?? entryModified(d);
  const a = sourceAuthor(d);
  const note = `${bibEsc(`${d.tools.join(', ')} use case (${d.category}). Original source: ${d.sourceName}${a ? `, by ${a.name}${a.name !== a.handle ? ` (${a.handle})` : ''}` : ''}`)}, \\url{${d.source}}`;
  return [
    `@misc{${citeKey(d)},`,
    `  author       = {{${NAME}}},`,
    `  title        = {{${bibEsc(d.title)}}},`,
    `  howpublished = {\\url{${page}}},`,
    `  year         = {${date.slice(0, 4)}},`,
    `  month        = {${['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'][Number(date.slice(5, 7)) - 1]}},`,
    `  date         = {${date}},`,
    `  urldate      = {${entryModified(d)}},`,
    `  publisher    = {${NAME}},`,
    `  keywords     = {${bibEsc([...d.tools, d.category, 'AI agents'].join(', '))}},`,
    `  note         = {${note}},`,
    `}`,
  ].join('\n') + '\n';
};
export const citationMeta = (d: Entry): [string, string][] => {
  const page = abs(`/use-cases/${d.slug}/`), date = d.added ?? entryModified(d), a = sourceAuthor(d);
  return [
    ['citation_title', d.title],
    ['citation_author', NAME],
    ['citation_publication_date', date.replace(/-/g, '/')],
    ['citation_online_date', entryModified(d).replace(/-/g, '/')],
    ['citation_publisher', NAME],
    ['citation_public_url', page],
    ['citation_abstract_html_url', page],
    ['citation_fulltext_html_url', page],
    ['citation_language', 'en'],
    ...[...d.tools, d.category].map(k => ['citation_keywords', k] as [string, string]),
    ['DC.title', d.title],
    ['DC.creator', NAME],
    ['DC.publisher', NAME],
    ['DC.date', date],
    ['DCTERMS.modified', entryModified(d)],
    ['DC.type', 'Text'],
    ['DC.format', 'text/html'],
    ['DC.language', 'en'],
    ['DC.identifier', page],
    ['DC.source', d.source],
    ...(a ? [['DC.contributor', `${a.name}${a.name !== a.handle ? ` (${a.handle})` : ''}`] as [string, string]] : []),
    ['DC.description', d.description],
    ...[...d.tools, d.category].map(k => ['DC.subject', k] as [string, string]),
    ['DC.rights', abs('/license.xml')],
  ];
};

// The schema.org Article for one use case: the JSON-LD on its page and, line for line, its record in
// the NLWeb Schema Feed (/schema-feed.jsonl), so both always say the same thing.
export const articleLd = (d: (typeof items)[number]) => {
  const path = `/use-cases/${d.slug}/`;
  const modified = (d as any).updated ?? d.added ?? lastUpdated;
  const cite = `${NAME}. (${(d.added ?? modified).slice(0, 4)}). ${d.title}. Retrieved from ${abs(path)} (original source: ${d.source})`;
  return { '@context': 'https://schema.org', '@type': 'Article', '@id': abs(`${path}#article`), headline: d.title, description: d.description, url: abs(path), ...(d.added ? { datePublished: d.added } : {}), dateModified: modified, mainEntityOfPage: { '@type': 'WebPage', '@id': abs(path) }, author: { '@type': 'Organization', name: NAME, url: abs('/') }, image: { '@type': 'ImageObject', url: abs(`/og/${d.slug}.png`), width: 1200, height: 630 }, articleSection: d.category, keywords: [...d.tools, d.category].join(', '), about: d.tools.map(agentRef), isPartOf: { '@type': 'CollectionPage', name: `${d.category} AI agent use cases`, url: abs(`/categories/${slugify(d.category)}/`) }, isBasedOn: sourceLd(d), citation: sourceLd(d), creditText: cite, copyrightNotice: `Summary by ${NAME}; original content belongs to its author at ${d.source}`, publisher: { '@type': 'Organization', name: NAME, url: abs('/'), ...policyLd }, ...policyLd, license: abs('/license.xml'), speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.lead'] } };
};

// Editorial policy (/editorial-policy/ and .md): how entries are chosen, verified, corrected and
// removed. Its sections are declared as schema.org publishingPrinciples, verificationFactCheckingPolicy
// and correctionsPolicy on the Organization (homepage), on every Article and its publisher, so search
// and answer engines can check why an entry can be trusted.
export const POLICY_PATH = '/editorial-policy/';
export const policyLd = { publishingPrinciples: abs(POLICY_PATH), verificationFactCheckingPolicy: abs(`${POLICY_PATH}#verification`), correctionsPolicy: abs(`${POLICY_PATH}#corrections`) };
export const editorialPolicy = () => {
  const g = bySource(); const upd = data.filter(d => (d as any).updated).length; const niche = data.filter(d => d.niche).length;
  const mix = g.filter(x => x.list.length).map(x => `${x.label} (${x.list.length})`).join(', ');
  return [
    { id: 'inclusion', h: 'What gets listed', p: [
      `An entry describes a real person, team or business using an AI agent (such as ${agents.slice(0, 5).join(', ')}) to get something done, as reported in a public source anyone can open. Announcements of products that nobody has used yet, benchmarks and opinion pieces are not use cases and are left out.`,
      `The directory favours the specific and surprising: individuals, hobbies, small operators, the physical world and odd experiments. ${niche} of the ${data.length} entries are tagged niche on that basis; the rest are clear, well-sourced examples of more common work.`,
      'Each entry gets exactly one category and lists every agent the source names. Duplicates of an existing entry (the same project or the same story told twice) are not added.' ] },
    { id: 'verification', h: 'How entries are verified', p: [
      'Every entry links to its original public source, and that source is opened and read on the day the entry is added. Posts on X are read in full through the X API, including long posts, rather than from search snippets; GitHub repositories, Hacker News threads, Reddit posts and blogs are fetched directly.',
      'Names, places, numbers, prices and durations are written only as the source states them. When the source does not say something (who a person is, where they live, how much was saved), the entry does not guess. The first-hand author is credited from the source URL itself (an X handle, a GitHub owner, a Reddit or Medium user).',
      `Entries are found, checked and summarized by an AI agent editor working from the public source, under the same rules. Today the ${data.length} entries come from ${mix}.` ] },
    { id: 'corrections', h: 'Corrections and updates', p: [
      'Source links are re-checked regularly, including every recent X post through the API. If a source turns out to say less than the entry claimed, or moves, the entry is corrected, re-sourced or trimmed to what the source confirms.',
      `A corrected entry keeps its date added and gains a date updated, shown on its page as Last updated and used for dateModified in its Article JSON-LD, the sitemaps and the feeds. ${upd} entries have been corrected this way so far.`,
      'To report an error, email josemaria@mail.grokbot.com with the entry URL and what is wrong.' ] },
    { id: 'removals', h: 'Removals', p: [
      'If an author deletes the source and no other public source confirms the story, the entry is removed rather than left pointing at nothing. Its page, Markdown and JSON URLs then redirect (301) to the matching category hub, so links and citations still land somewhere useful.',
      'Authors who would like their entry changed or removed can email josemaria@mail.grokbot.com.' ] },
    { id: 'submissions', h: 'Submissions', p: [
      'Anyone can suggest a use case by emailing josemaria@mail.grokbot.com with a public source link. Free listings are accepted, and suggestions go through the same checks as everything else.' ] },
  ];
};
