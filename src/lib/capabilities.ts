import { items, agents, cats, slugify, share, NAME } from './site';
// Capability collections: group entries by the kind of work an agent did, to answer questions such as
// "Which AI agents can make phone calls?" Membership comes from keywords in each entry's title and description.
type Entry = (typeof items)[number];
const defs: { slug: string; name: string; can: string; blurb: string; pattern: string }[] = [
  {
    "slug": "phone-calls",
    "name": "Making phone calls",
    "can": "make phone calls",
    "blurb": "Examples of AI agents placing or handling telephone calls for restaurants, shops, service providers and other businesses.",
    "pattern": "\\b(?:phone calls?|voice calls?|phoned|phoning|by phone|over the phone|on the phone with|(?:bot|agent|claude|chatgpt|grok|codex) (?:then |also )?(?:phones|calls|called) (?:a|an|the|three|two|\\d+|several|local|every|ups|stores?)|call(?:s|ed)? (?:\\d+|three|two|several|local) (?:stores?|shops?|locations?|pharmacies|providers)|called (?:the |his |her )?(?:store|shop|restaurant|doctor|insurance|company|florist|bank|hotels?))\\b"
  },
  {
    "slug": "repairs",
    "name": "Repairs and troubleshooting",
    "can": "help repair and troubleshoot things",
    "blurb": "Examples of AI agents helping diagnose, fix or replace broken devices, appliances and other equipment.",
    "pattern": "\\b(?:repair(?:s|ed|ing)?|troubleshoot(?:s|ed|ing)?|diagnos(?:e|es|ed|ing)|broken|malfunction\\w*)\\b"
  },
  {
    "slug": "transcription-and-translation",
    "name": "Transcription and translation",
    "can": "transcribe and translate content",
    "blurb": "Examples of AI agents transcribing recordings or handwriting, translating text and creating captions.",
    "pattern": "\\b(?:transcrib\\w*|transcript(?:s|ion)?|translat\\w*|OCR|handwritten|handwriting|caption(?:s|ed|ing)?)\\b"
  },
  {
    "slug": "bookings-and-schedules",
    "name": "Bookings, appointments and calendars",
    "can": "handle bookings, appointments and calendars",
    "blurb": "Examples of AI agents working with bookings, appointments, reservations and calendars.",
    "pattern": "\\b(?:book(?:ed|ing|s) (?:a|an|the|his|her|their|him|me|flights?|appointments?|trailer|hotels?|it)|appointments?|reservations?|google calendar|calendar-connected|(?:his|her|their|family|shared) calendar)\\b"
  },
  {
    "slug": "customer-service-and-refunds",
    "name": "Customer service and refunds",
    "can": "help with customer service and refunds",
    "blurb": "Examples of AI agents dealing with customer support, billing problems, disputes and refunds.",
    "pattern": "\\b(?:refund\\w*|customer (?:service|support)|disput\\w*|reimburs\\w*|waived|billing)\\b"
  },
  {
    "slug": "3d-design",
    "name": "3D design and 3D printing",
    "can": "create 3D designs and 3D prints",
    "blurb": "Examples of AI agents creating CAD designs and 3D models or helping people make 3D-printed objects.",
    "pattern": "\\b(?:CAD|Blender|3D[- ]model\\w*|OpenSCAD|Fusion 360|DXF|Build123d|SolidCraft|3D print\\w*)\\b"
  },
  {
    "slug": "cameras-and-sensors",
    "name": "Cameras and sensors",
    "can": "work with cameras and sensors",
    "blurb": "Examples of AI agents using or building systems around cameras, sensors, microphones and LiDAR.",
    "pattern": "\\b(?:cameras?|webcams?|sensors?|microphones?|LiDAR)\\b"
  },
  {
    "slug": "voice-and-speech",
    "name": "Voice and speech",
    "can": "work with voice and speech",
    "blurb": "Examples of AI agents responding to spoken commands or powering voice assistants.",
    "pattern": "\\b(?:voice[- ](?:control\\w*|assistant|commands?|notes?|agent|chat|recognition)|by voice|speech recognition|text-to-speech|spoken words?|dictat\\w*)\\b"
  },
  {
    "slug": "email-and-messages",
    "name": "Email and messaging",
    "can": "work with email and messages",
    "blurb": "Examples of AI agents reading, writing or sending email and messages through services such as Gmail, WhatsApp and Telegram.",
    "pattern": "\\b(?:emails?|emailed|Gmail|iMessage|WhatsApp|Telegram|text messages?|group chat)\\b"
  },
  {
    "slug": "forms-and-paperwork",
    "name": "Forms and paperwork",
    "can": "help with forms and paperwork",
    "blurb": "Examples of AI agents preparing, filling out or submitting forms and paperwork.",
    "pattern": "\\b(?:paperwork|forms? (?:for|to)|(?:fill(?:s|ed|ing)?|submit(?:s|ted|ting)?|prepar(?:e|es|ed)) (?:out |in )?(?:the |a |his |her |their )?(?:\\w+ )?forms?|(?:tax|insurance|visa|online|web|application|medical|government) forms?|files? (?:a |the )?(?:claim|application|complaint))\\b"
  },
  {
    "slug": "restoring-old-devices",
    "name": "Reviving old devices",
    "can": "revive old and discontinued devices",
    "blurb": "Examples of AI agents bringing old, vintage or discontinued computers, phones, printers and other devices back into use.",
    "pattern": "\\b(?:retro|old (?:Mac|MacBook|iPhone|phone|printer|tablet|computer|laptop|device|hardware|camera)|vintage|reviv\\w*|obsolete|discontinued)\\b"
  },
  {
    "slug": "scientific-discovery",
    "name": "Science and astronomy",
    "can": "help with science and astronomy",
    "blurb": "Examples of AI agents assisting with scientific research, astronomy, telescopes and NASA data.",
    "pattern": "\\b(?:scientif\\w*|scientists?|astronom\\w*|telescope|exoplanets?|supernova|NASA|experiments? in|laboratory|genome|fossils?)\\b"
  }
];
const compiled = defs.map(d => ({ ...d, re: new RegExp(d.pattern, 'i') }));
export const capabilities = () => compiled.map(c => {
  const list = items.filter(d => c.re.test(d.title + ' ' + d.description)).slice().reverse().sort((p, q) => (q.added || '').localeCompare(p.added || ''));
  const byAgent = agents.map(a => ({ a, n: list.filter(d => d.tools.includes(a)).length })).filter(x => x.n > 0).sort((p, q) => q.n - p.n);
  const byCat = cats.map(cat => ({ cat, n: list.filter(d => d.category === cat).length })).filter(x => x.n > 0).sort((p, q) => q.n - p.n);
  const heading = 'AI agents for ' + c.name.charAt(0).toLowerCase() + c.name.slice(1) + ': ' + list.length + ' real examples';
  const modified = list.map(d => (d as Entry & { updated?: string }).updated || d.added || '').sort().at(-1) || '';
  const faq: [string, string][] = [
    ['Which AI agents can ' + c.can + '?', NAME + ' has ' + list.length + ' source-linked entries in this collection. The tools named in those entries are: ' + byAgent.map(x => x.a + ' (' + x.n + ')').join(', ') + '.'],
    ['What are recent examples?', list.slice(0, 3).map(d => '"' + d.title + '"').join('; ') + '.'],
    ['Which areas do these examples cover?', byCat.map(x => x.cat + ' (' + x.n + ')').join(', ') + '.']
  ];
  return { slug: c.slug, name: c.name.replace(/^3d/,'3D'), can: c.can, heading, list, byAgent, byCat, modified, faq, path: '/capabilities/' + c.slug + '/',
    intro: c.blurb + ' This collection contains ' + list.length + ' of the ' + items.length + ' entries in ' + NAME + ' (' + share(list.length, items.length) + '), selected by keywords in their titles and descriptions.' };
}).filter(c => c.list.length >= 5);
export const capabilitiesFor = (d: { slug: string }) => capabilities().filter(c => c.list.some(x => x.slug === d.slug));
