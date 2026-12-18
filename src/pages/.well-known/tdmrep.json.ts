import { abs } from '../../lib/site';
// W3C Text and Data Mining Reservation Protocol (https://www.w3.org/community/tdmrep/):
// machine-readable TDM opt-in/opt-out rules read by EU DSM Art. 4 compliant crawlers,
// Common Crawl and AI search bots. Reserves /api/ (matching robots.txt) and explicitly
// opens the rest of the site (tdm-reservation: 0) under the RSL 1.0 license at /license.xml.
export async function GET() {
  const rules = [
    { location: '/api/', 'tdm-reservation': 1 },
    { location: '/', 'tdm-reservation': 0, 'tdm-policy': abs('/license.xml') },
  ];
  return new Response(JSON.stringify(rules, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
