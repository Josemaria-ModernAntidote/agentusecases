import { topics, topicItems, NAME, rss } from '../../../lib/site';
// Per-topic RSS feed (newest first) for each cross-category topic hub with 3+ entries, so someone who
// only cares about, say, farming or ham radio can subscribe to just that theme. Advertised with
// rel=alternate on the topic hub, listed in llms.txt, /topics/, the API catalog and per-entry JSON,
// named in the WebSub Link header and pinged after deploy by scripts/indexnow.mjs.
export function getStaticPaths() { return topics.filter(t => topicItems(t).length >= 3).map(t => ({ params: { topic: t.slug }, props: { t } })); }
export async function GET({ props }: { props: { t: (typeof topics)[number] } }) {
  const { t } = props;
  return rss(`${t.q} | ${NAME}`, `New real, source-linked use cases about ${t.name.toLowerCase()}. ${t.blurb} Newest first.`, `/topics/${t.slug}/`, `/topics/${t.slug}/rss.xml`, topicItems(t));
}
