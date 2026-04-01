import { Router, type IRouter } from "express";
import { db, budgetTable } from "@workspace/db";
import {
  UpdateBudgetBody,
  GetBudgetResponse,
  UpdateBudgetResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeBudget(b: typeof budgetTable.$inferSelect) {
  return {
    id: b.id,
    orcamentoGeral: b.orcamentoGeral != null ? parseFloat(b.orcamentoGeral as string) : null,
    orcamentoEssencial: b.orcamentoEssencial != null ? parseFloat(b.orcamentoEssencial as string) : null,
    orcamentoBasico: b.orcamentoBasico != null ? parseFloat(b.orcamentoBasico as string) : null,
    orcamentoLuxo: b.orcamentoLuxo != null ? parseFloat(b.orcamentoLuxo as string) : null,
    notasGerais: b.notasGerais,
  };
}

router.get("/budget", async (_req, res): Promise<void> => {
  let budgets = await db.select().from(budgetTable).limit(1);
  if (budgets.length === 0) {
    const [created] = await db.insert(budgetTable).values({}).returning();
    budgets = [created];
  }
  res.json(GetBudgetResponse.parse(serializeBudget(budgets[0])));
});

router.put("/budget", async (req, res): Promise<void> => {
  const parsed = UpdateBudgetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let budgets = await db.select().from(budgetTable).limit(1);
  if (budgets.length === 0) {
    const [created] = await db.insert(budgetTable).values({}).returning();
    budgets = [created];
  }

  const updateData: Record<string, unknown> = {};
  if ("orcamentoGeral" in parsed.data) updateData.orcamentoGeral = parsed.data.orcamentoGeral != null ? String(parsed.data.orcamentoGeral) : null;
  if ("orcamentoEssencial" in parsed.data) updateData.orcamentoEssencial = parsed.data.orcamentoEssencial != null ? String(parsed.data.orcamentoEssencial) : null;
  if ("orcamentoBasico" in parsed.data) updateData.orcamentoBasico = parsed.data.orcamentoBasico != null ? String(parsed.data.orcamentoBasico) : null;
  if ("orcamentoLuxo" in parsed.data) updateData.orcamentoLuxo = parsed.data.orcamentoLuxo != null ? String(parsed.data.orcamentoLuxo) : null;
  if ("notasGerais" in parsed.data) updateData.notasGerais = parsed.data.notasGerais;

  const [updated] = await db
    .update(budgetTable)
    .set(updateData)
    .returning();

  res.json(UpdateBudgetResponse.parse(serializeBudget(updated)));
});

export default router;
