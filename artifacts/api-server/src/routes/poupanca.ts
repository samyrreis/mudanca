import { Router } from "express";
import { db } from "@workspace/db";
import { poupancaEntriesTable, itemsTable } from "@workspace/db/schema";
import { desc, eq, sum } from "drizzle-orm";

const router = Router();

router.get("/poupanca/summary", async (_req, res): Promise<void> => {
  const entries = await db.select().from(poupancaEntriesTable);
  const totalGuardado = entries.reduce((acc, e) => acc + parseFloat(e.valor), 0);

  const purchasedItems = await db
    .select()
    .from(itemsTable)
    .where(eq(itemsTable.comprado, true));

  const totalGasto = purchasedItems.reduce((acc, item) => {
    return acc + parseFloat(item.totalRealFinal ?? "0");
  }, 0);

  const allItems = await db.select().from(itemsTable);
  const totalPlanejado = allItems.reduce((acc, item) => {
    return acc + parseFloat(item.valorPlanejado ?? "0");
  }, 0);

  const saldoDisponivel = totalGuardado - totalGasto;
  const faltaParaMeta = Math.max(0, totalPlanejado - totalGuardado);
  const percentualMeta = totalPlanejado > 0 ? Math.min(100, (totalGuardado / totalPlanejado) * 100) : 0;

  res.json({
    totalGuardado,
    totalGasto,
    saldoDisponivel,
    totalPlanejado,
    faltaParaMeta,
    percentualMeta,
  });
});

router.get("/poupanca/entries", async (_req, res): Promise<void> => {
  const entries = await db
    .select()
    .from(poupancaEntriesTable)
    .orderBy(desc(poupancaEntriesTable.createdAt));

  res.json(
    entries.map((e) => ({
      ...e,
      valor: parseFloat(e.valor),
      createdAt: e.createdAt.toISOString(),
    }))
  );
});

router.post("/poupanca/entries", async (req, res): Promise<void> => {
  const { descricao, valor, tipo, data } = req.body;
  if (!descricao || valor == null || !tipo || !data) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [entry] = await db
    .insert(poupancaEntriesTable)
    .values({ descricao, valor: String(valor), tipo, data })
    .returning();

  res.status(201).json({
    ...entry,
    valor: parseFloat(entry!.valor),
    createdAt: entry!.createdAt.toISOString(),
  });
});

router.delete("/poupanca/entries/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(poupancaEntriesTable).where(eq(poupancaEntriesTable.id, id));
  res.status(204).send();
});

export default router;
