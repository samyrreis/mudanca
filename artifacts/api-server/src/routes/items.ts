import { Router, type IRouter } from "express";
import { eq, and, ilike, sql } from "drizzle-orm";
import { db, itemsTable } from "@workspace/db";
import {
  ListItemsQueryParams,
  CreateItemBody,
  GetItemParams,
  UpdateItemParams,
  UpdateItemBody,
  DeleteItemParams,
  MarkItemCompradoParams,
  MarkItemCompradoBody,
  ListItemsResponse,
  GetItemResponse,
  UpdateItemResponse,
  MarkItemCompradoResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function computeTotalRealFinal(item: {
  valorPago: string | null;
  custoEntrega: string | null;
  custoMontagem: string | null;
  custoExtra: string | null;
}): number | null {
  if (item.valorPago == null) return null;
  const pago = parseFloat(item.valorPago) || 0;
  const entrega = parseFloat(item.custoEntrega ?? "0") || 0;
  const montagem = parseFloat(item.custoMontagem ?? "0") || 0;
  const extra = parseFloat(item.custoExtra ?? "0") || 0;
  return pago + entrega + montagem + extra;
}

function serializeItem(item: typeof itemsTable.$inferSelect) {
  const totalRealFinal = computeTotalRealFinal(item as any);
  return {
    id: item.id,
    nome: item.nome,
    categoria: item.categoria,
    valorPlanejado: item.valorPlanejado != null ? parseFloat(item.valorPlanejado as string) : null,
    valorPago: item.valorPago != null ? parseFloat(item.valorPago as string) : null,
    comprado: item.comprado,
    dataCompra: item.dataCompra,
    loja: item.loja,
    linkProduto: item.linkProduto,
    observacoes: item.observacoes,
    quantidade: item.quantidade,
    prioridade: item.prioridade,
    formaPagamento: item.formaPagamento,
    parcelado: item.parcelado,
    numeroParcelas: item.numeroParcelas,
    custoEntrega: item.custoEntrega != null ? parseFloat(item.custoEntrega as string) : null,
    custoMontagem: item.custoMontagem != null ? parseFloat(item.custoMontagem as string) : null,
    custoExtra: item.custoExtra != null ? parseFloat(item.custoExtra as string) : null,
    totalRealFinal,
    isDeletable: item.isDeletable,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

router.get("/items", async (req, res): Promise<void> => {
  const params = ListItemsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.categoria) {
    conditions.push(eq(itemsTable.categoria, params.data.categoria));
  }
  if (params.data.comprado != null) {
    const isComprado = params.data.comprado === "true";
    conditions.push(eq(itemsTable.comprado, isComprado));
  }
  if (params.data.prioridade) {
    conditions.push(eq(itemsTable.prioridade, params.data.prioridade));
  }
  if (params.data.search) {
    conditions.push(ilike(itemsTable.nome, `%${params.data.search}%`));
  }

  const items = await db
    .select()
    .from(itemsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(itemsTable.categoria, itemsTable.nome);

  res.json(ListItemsResponse.parse(items.map(serializeItem)));
});

router.post("/items", async (req, res): Promise<void> => {
  const parsed = CreateItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.insert(itemsTable).values({
    nome: parsed.data.nome,
    categoria: parsed.data.categoria,
    valorPlanejado: parsed.data.valorPlanejado != null ? String(parsed.data.valorPlanejado) : null,
    quantidade: parsed.data.quantidade ?? 1,
    prioridade: parsed.data.prioridade,
    linkProduto: parsed.data.linkProduto ?? null,
    observacoes: parsed.data.observacoes ?? null,
    isDeletable: true,
  }).returning();

  res.status(201).json(GetItemResponse.parse(serializeItem(item as any)));
});

router.get("/items/:id", async (req, res): Promise<void> => {
  const params = GetItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.select().from(itemsTable).where(eq(itemsTable.id, params.data.id));
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.json(GetItemResponse.parse(serializeItem(item as any)));
});

router.patch("/items/:id", async (req, res): Promise<void> => {
  const params = UpdateItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.nome != null) updateData.nome = parsed.data.nome;
  if (parsed.data.categoria != null) updateData.categoria = parsed.data.categoria;
  if ("valorPlanejado" in parsed.data) updateData.valorPlanejado = parsed.data.valorPlanejado != null ? String(parsed.data.valorPlanejado) : null;
  if ("valorPago" in parsed.data) updateData.valorPago = parsed.data.valorPago != null ? String(parsed.data.valorPago) : null;
  if ("comprado" in parsed.data) updateData.comprado = parsed.data.comprado;
  if ("dataCompra" in parsed.data) updateData.dataCompra = parsed.data.dataCompra;
  if ("loja" in parsed.data) updateData.loja = parsed.data.loja;
  if ("linkProduto" in parsed.data) updateData.linkProduto = parsed.data.linkProduto;
  if ("observacoes" in parsed.data) updateData.observacoes = parsed.data.observacoes;
  if (parsed.data.quantidade != null) updateData.quantidade = parsed.data.quantidade;
  if (parsed.data.prioridade != null) updateData.prioridade = parsed.data.prioridade;
  if ("formaPagamento" in parsed.data) updateData.formaPagamento = parsed.data.formaPagamento;
  if ("parcelado" in parsed.data) updateData.parcelado = parsed.data.parcelado;
  if ("numeroParcelas" in parsed.data) updateData.numeroParcelas = parsed.data.numeroParcelas;
  if ("custoEntrega" in parsed.data) updateData.custoEntrega = parsed.data.custoEntrega != null ? String(parsed.data.custoEntrega) : null;
  if ("custoMontagem" in parsed.data) updateData.custoMontagem = parsed.data.custoMontagem != null ? String(parsed.data.custoMontagem) : null;
  if ("custoExtra" in parsed.data) updateData.custoExtra = parsed.data.custoExtra != null ? String(parsed.data.custoExtra) : null;

  const [updated] = await db
    .update(itemsTable)
    .set(updateData)
    .where(eq(itemsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.json(UpdateItemResponse.parse(serializeItem(updated as any)));
});

router.delete("/items/:id", async (req, res): Promise<void> => {
  const params = DeleteItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(itemsTable)
    .where(and(eq(itemsTable.id, params.data.id), eq(itemsTable.isDeletable, true)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Item not found or not deletable" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/items/:id/comprar", async (req, res): Promise<void> => {
  const params = MarkItemCompradoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = MarkItemCompradoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(itemsTable)
    .set({
      comprado: true,
      valorPago: String(parsed.data.valorPago),
      dataCompra: parsed.data.dataCompra ?? new Date().toISOString().split("T")[0],
      loja: parsed.data.loja ?? null,
      observacoes: parsed.data.observacoes ?? null,
      formaPagamento: parsed.data.formaPagamento ?? null,
      parcelado: parsed.data.parcelado ?? false,
      numeroParcelas: parsed.data.numeroParcelas ?? null,
      custoEntrega: parsed.data.custoEntrega != null ? String(parsed.data.custoEntrega) : null,
      custoMontagem: parsed.data.custoMontagem != null ? String(parsed.data.custoMontagem) : null,
      custoExtra: parsed.data.custoExtra != null ? String(parsed.data.custoExtra) : null,
    })
    .where(eq(itemsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.json(MarkItemCompradoResponse.parse(serializeItem(updated as any)));
});

export default router;
