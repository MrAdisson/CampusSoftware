// Généré depuis la fiche ai/agents/tool-use-mcp (bloc « run-tool.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Session = { cardNumber: string };
type Input = Record<string, unknown>;

export type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  needsApproval: boolean;
  run: (input: Input, session: Session) => Promise<string>;
};

export type ToolCall = { id: string; name: string; input: Input };
export type ToolResult = { callId: string; content: string; isError: boolean };

/** Une erreur que le modèle peut corriger : le message est écrit pour lui. */
export class ToolError extends Error {}

export async function runTool(
  call: ToolCall,
  tools: Tool[],
  session: Session,
  approve: (call: ToolCall) => Promise<boolean>,
): Promise<ToolResult> {
  const reply = (content: string, isError = false) => ({ callId: call.id, content, isError });

  const tool = tools.find((t) => t.name === call.name);
  if (!tool) {
    return reply(`Outil inconnu. Existants : ${tools.map((t) => t.name).join(", ")}`, true);
  }
  if (tool.needsApproval && !(await approve(call))) {
    return reply("La personne a refusé cette action.", true);
  }

  try {
    return reply(await tool.run(call.input, session));
  } catch (error) {
    if (error instanceof ToolError) return reply(error.message, true);
    console.error(call.name, error); // le détail est pour l'équipe, pas pour le modèle
    return reply("L'outil est en panne. Le dire à la personne, sans réessayer.", true);
  }
}
