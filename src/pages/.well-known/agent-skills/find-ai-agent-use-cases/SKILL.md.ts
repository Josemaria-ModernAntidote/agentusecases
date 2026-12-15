import { skillMd } from '../../../../lib/agent-skill';
export async function GET() {
  return new Response(skillMd(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Access-Control-Allow-Origin': '*' } });
}
