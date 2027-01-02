// Announce new and changed URLs to IndexNow (Bing, Yandex, Seznam, Naver and others share submissions),
// then ping the WebSub hub for every feed that changed so subscribers get the new entries pushed.
// Run after a production deploy is READY:  node scripts/indexnow.mjs [yyyy-mm-dd]
// Defaults to the most recent "added" date in the dataset. The key file lives at /public/<key>.txt.
import { readFileSync, readdirSync } from 'node:fs';

const HOST = 'agent-uses.com';
const KEY = readdirSync(new URL('../public/', import.meta.url)).find(f => /^[a-f0-9]{32}\.txt$/.test(f))?.replace('.txt', '');
if (!KEY) throw new Error('IndexNow key file missing from public/');

const items = JSON.parse(readFileSync(new URL('../src/data/usecases.json', import.meta.url), 'utf8'));
const day = process.argv[2] || items.map(i => i.added).sort().at(-1);
// Entries added that day, plus older entries corrected that day (their "updated" date), so a re-sourced page is recrawled too.
const fresh = items.filter(i => i.added === day || i.updated === day);
// Same rule as slugify() in src/lib/site.ts (& becomes "and"), so category URLs such as /categories/hobbies-and-games/ match the site.
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const paths = new Set(['/', '/capabilities/', '/capabilities.md', '/by-agent/', '/by-agent.md', '/annual/', '/annual.md', '/weekly/', '/weekly.md', '/about/', '/new/', '/niche/', '/use-cases/', '/use-cases.bib', '/use-cases.ris', '/use-cases.csl.json', '/stats/', '/sources/', '/authors/', '/editorial-policy/', '/editorial-policy.md', '/llms.txt', '/llms-full.txt', '/croissant.json', '/openapi.json', '/.well-known/agent-skills/index.json', '/.well-known/agent-skills/find-ai-agent-use-cases/SKILL.md', '/schema-feed.jsonl', '/schemamap.xml', '/news-sitemap.xml', '/image-sitemap.xml', '/feeds.opml', '/atom.xml', '/.well-known/tdmrep.json', '/CITATION.cff', '/.well-known/agent-card.json', `/archive/${day.slice(0, 7)}/`, `/year/${day.slice(0, 4)}/`, `/year/${day.slice(0, 4)}.md`]);
for (const i of fresh) {
  paths.add(`/use-cases/${i.slug}/`);
  if (i.added) { const wd = new Date(i.added + 'T00:00:00Z'); wd.setUTCDate(wd.getUTCDate() - ((wd.getUTCDay() + 6) % 7)); paths.add('/weekly/' + wd.toISOString().slice(0, 10) + '/'); }
  paths.add(`/categories/${slug(i.category)}/`);
  for (const t of i.tools) {
    if (i.added && items.filter(x => x.added?.startsWith(i.added.slice(0, 4)) && x.tools.includes(t)).length >= 5) paths.add('/annual/' + i.added.slice(0, 4) + '-' + slug(t) + '/');
  }
  for (const t of i.tools) {
    paths.add(`/agents/${slug(t)}/`);
    if (items.filter(x => x.category === i.category && x.tools.includes(t)).length >= 5) paths.add('/by-agent/' + slug(t) + '--' + slug(i.category) + '/');
  }
}
// Topic membership is computed by the site (regexes in src/lib/site.ts), so read it from each new
// entry's live JSON (/use-cases/<slug>.json, "topics") and push those topic hubs and their RSS feeds too.
const topicPaths = new Set();
for (const i of fresh) {
  try { const j = await (await fetch(`https://${HOST}/use-cases/${i.slug}.json`)).json(); for (const t of j.topics || []) topicPaths.add(new URL(t.url).pathname); } catch {}
}
for (const p of topicPaths) paths.add(p);
const capabilitySlugs = ['phone-calls','repairs','transcription-and-translation','bookings-and-schedules','customer-service-and-refunds','3d-design','cameras-and-sensors','voice-and-speech','email-and-messages','forms-and-paperwork','restoring-old-devices','scientific-discovery'];
for (const c of capabilitySlugs) paths.add('/capabilities/' + c + '/');
const urlList = [...paths].map(p => `https://${HOST}${p}`);
const body = { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList };
const HUB = 'https://pubsubhubbub.appspot.com/';
const feeds = new Set(['/rss.xml', '/feed.json', '/atom.xml']);
for (const i of fresh) {
  feeds.add(`/categories/${slug(i.category)}/rss.xml`);
  for (const t of i.tools) feeds.add(`/agents/${slug(t)}/rss.xml`);
}
for (const p of topicPaths) feeds.add(`${p}rss.xml`);
const feedUrls = [...feeds].map(p => `https://${HOST}${p}`);
if (process.env.DRY) { console.log(JSON.stringify({ ...body, websub: feedUrls }, null, 2)); process.exit(0); }
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
console.log(`IndexNow ${res.status} ${res.statusText}: ${urlList.length} URLs for ${day} (${fresh.filter(i => i.added === day).length} new, ${fresh.filter(i => i.added !== day).length} corrected)`);
let ok = 0;
for (const u of feedUrls) {
  const r = await fetch(HUB, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'hub.mode': 'publish', 'hub.url': u }) });
  if (r.status === 204 || r.ok) ok++; else console.log(`WebSub ${r.status} for ${u}`);
}
console.log(`WebSub hub pinged: ${ok}/${feedUrls.length} feeds`);
