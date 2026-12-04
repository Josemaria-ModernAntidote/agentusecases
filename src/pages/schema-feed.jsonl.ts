import { items, articleLd } from '../lib/site';
// NLWeb Schema Feed (structuredData/schema.org): every use case's schema.org Article as one JSON-LD
// object per line, the same object its page embeds, so NLWeb-style consumers, answer engines and
// aggregators get all structured data in one fetch instead of crawling each page. Listed in /schemamap.xml.
export async function GET() {
  const body = items.map(d => JSON.stringify(articleLd(d))).join('\n') + '\n';
  return new Response(body, { headers: { 'Content-Type': 'application/jsonl; charset=utf-8' } });
}
