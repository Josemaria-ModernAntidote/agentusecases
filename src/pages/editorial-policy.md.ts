import { items, editorialPolicy, POLICY_PATH, abs, NAME, lastUpdated } from '../lib/site';
// Markdown twin of /editorial-policy/.
export async function GET() {
  let s = `# Editorial policy\n\n> How ${NAME} chooses, verifies, corrects and removes its ${items.length} source-linked AI agent use cases. Last updated ${lastUpdated}.\n\n- Web page: ${abs(POLICY_PATH)}\n\n`;
  for (const sec of editorialPolicy()) s += `## ${sec.h}\n\n${sec.p.join('\n\n')}\n\nLink: ${abs(`${POLICY_PATH}#${sec.id}`)}\n\n`;
  s += `---\nFrom ${NAME} (${abs('/')}). Index for LLMs: ${abs('/llms.txt')}\n`;
  return new Response(s, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
