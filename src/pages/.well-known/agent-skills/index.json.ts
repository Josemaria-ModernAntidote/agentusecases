import { SKILL_NAME, SKILL_PATH, SKILL_DESCRIPTION, skillDigest } from '../../../lib/agent-skill';
// Agent Skills discovery index (RFC draft v0.2.0): lists the site's one skill with its sha256 digest.
export async function GET() {
  const idx = { $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills: [{ name: SKILL_NAME, type: 'skill-md', description: SKILL_DESCRIPTION, url: SKILL_PATH, digest: skillDigest() }] };
  return new Response(JSON.stringify(idx, null, 2) + '\n', { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' } });
}
