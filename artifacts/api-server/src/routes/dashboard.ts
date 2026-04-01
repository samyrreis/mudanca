import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, itemsTable, budgetTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetDashboardPorCategoriaResponse,
  GetTimelineResponse,
  GetTopItensResponse,
  GetAlertasResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function toNum(v: string | null | undefined): number {
  if (v == null) return 0;
  return parseFloat(v) || 0;
}

function computeTotalRealFinal(item: {
  valorPago: string | null;
  custoEntrega: string | null;
  custoMontagem: string | null;
  custoExtra: string | null;
}): number | null {
  if (item.valorPago == null) return null;
  return (
    toNum(item.valorPago) +
    toNum(item.custoEntrega) +
    toNum(item.custoMontagem) +
    toNum(item.custoExtra)
  );
}

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const items = await db.select().from(itemsTable);
  const budgets = await db.select().from(budgetTable).limit(1);
  const budget = budgets[0] ?? null;

  const totalPlanejado = items.reduce((sum, i) => sum + toNum(i.valorPlanejado as any), 0);
  const comprados = items.filter((i) => i.comprado);

  let totalGasto = 0;
  let economiaTotal = 0;
  let prejuizoTotal = 0;

  for (const item of comprados) {
    const total = computeTotalRealFinal(item as any);
    if (total == null) continue;
    totalGasto += total;
    const planejado = toNum(item.valorPlanejado as any);
    if (planejado > 0) {
      const diff = planejado - total;
      if (diff > 0) economiaTotal += diff;
      else prejuizoTotal += Math.abs(diff);
    }
  }

  const itensComprados = comprados.length;
  const itensFaltando = items.length - itensComprados;
  const totalItens = items.length;
  const percentualConcluido = totalItens > 0 ? (itensComprados / totalItens) * 100 : 0;

  const essenciais = items.filter((i) => i.categoria === "Essencial" && !i.comprado);
  const faltaGastarEssencial = essenciais.reduce((sum, i) => sum + toNum(i.valorPlanejado as any), 0);

  const basico = items.filter((i) => (i.categoria === "Essencial" || i.categoria === "Básico") && !i.comprado);
  const faltaGastarBasico = basico.reduce((sum, i) => sum + toNum(i.valorPlanejado as any), 0);

  const faltaGastarTudo = items.filter((i) => !i.comprado).reduce((sum, i) => sum + toNum(i.valorPlanejado as any), 0);

  const categorias = ["Essencial", "Básico", "Luxo"];
  const catTotais: Record<string, { planejado: number; gasto: number }> = {};
  for (const cat of categorias) {
    const catItems = items.filter((i) => i.categoria === cat);
    const planejado = catItems.reduce((sum, i) => sum + toNum(i.valorPlanejado as any), 0);
    const gasto = catItems
      .filter((i) => i.comprado)
      .reduce((sum, i) => {
        const t = computeTotalRealFinal(i as any);
        return sum + (t ?? 0);
      }, 0);
    catTotais[cat] = { planejado, gasto };
  }

  const categoriaMaisCara = categorias.reduce((a, b) => (catTotais[a].planejado > catTotais[b].planejado ? a : b));

  let maxEcon = 0;
  let categoriaComMaiorEconomia = "Essencial";
  let maxEstouro = 0;
  let categoriaComMaiorEstouro = "Essencial";
  for (const cat of categorias) {
    const diff = catTotais[cat].planejado - catTotais[cat].gasto;
    if (diff > maxEcon) { maxEcon = diff; categoriaComMaiorEconomia = cat; }
    if (diff < -maxEstouro) { maxEstouro = Math.abs(diff); categoriaComMaiorEstouro = cat; }
  }

  const summary = {
    totalPlanejado,
    totalGasto,
    diferenca: totalPlanejado - totalGasto,
    economiaTotal,
    prejuizoTotal,
    itensComprados,
    itensFaltando,
    totalItens,
    percentualConcluido,
    faltaGastarEssencial,
    faltaGastarBasico,
    faltaGastarTudo,
    categoriaMaisCara,
    categoriaComMaiorEconomia,
    categoriaComMaiorEstouro,
    orcamentoGeral: budget?.orcamentoGeral != null ? parseFloat(budget.orcamentoGeral as string) : null,
  };

  res.json(GetDashboardSummaryResponse.parse(summary));
});

router.get("/dashboard/por-categoria", async (_req, res): Promise<void> => {
  const items = await db.select().from(itemsTable);
  const budgets = await db.select().from(budgetTable).limit(1);
  const budget = budgets[0] ?? null;

  const budgetMap: Record<string, number | null> = {
    Essencial: budget?.orcamentoEssencial != null ? parseFloat(budget.orcamentoEssencial as string) : null,
    Básico: budget?.orcamentoBasico != null ? parseFloat(budget.orcamentoBasico as string) : null,
    Luxo: budget?.orcamentoLuxo != null ? parseFloat(budget.orcamentoLuxo as string) : null,
  };

  const categorias = ["Essencial", "Básico", "Luxo"];
  const result = categorias.map((cat) => {
    const catItems = items.filter((i) => i.categoria === cat);
    const totalPlanejado = catItems.reduce((sum, i) => sum + toNum(i.valorPlanejado as any), 0);
    const comprados = catItems.filter((i) => i.comprado);
    const totalGasto = comprados.reduce((sum, i) => {
      const t = computeTotalRealFinal(i as any);
      return sum + (t ?? 0);
    }, 0);
    return {
      categoria: cat,
      totalPlanejado,
      totalGasto,
      diferenca: totalPlanejado - totalGasto,
      itensComprados: comprados.length,
      totalItens: catItems.length,
      percentualConcluido: catItems.length > 0 ? (comprados.length / catItems.length) * 100 : 0,
      orcamentoCategoria: budgetMap[cat] ?? null,
    };
  });

  res.json(GetDashboardPorCategoriaResponse.parse(result));
});

router.get("/dashboard/timeline", async (_req, res): Promise<void> => {
  const items = await db
    .select()
    .from(itemsTable)
    .where(eq(itemsTable.comprado, true))
    .orderBy(itemsTable.dataCompra, itemsTable.createdAt);

  const timeline = items.map((item) => ({
    id: item.id,
    nome: item.nome,
    categoria: item.categoria,
    valorPago: item.valorPago != null ? parseFloat(item.valorPago as string) : null,
    totalRealFinal: computeTotalRealFinal(item as any),
    dataCompra: item.dataCompra,
    loja: item.loja,
  }));

  res.json(GetTimelineResponse.parse(timeline));
});

router.get("/dashboard/top-itens", async (_req, res): Promise<void> => {
  const items = await db.select().from(itemsTable).orderBy(desc(itemsTable.valorPlanejado));
  const top10 = items.slice(0, 10);

  const result = top10.map((item) => ({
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
    totalRealFinal: computeTotalRealFinal(item as any),
    isDeletable: item.isDeletable,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }));

  res.json(GetTopItensResponse.parse(result));
});

router.get("/dashboard/alertas", async (_req, res): Promise<void> => {
  const items = await db.select().from(itemsTable);
  const budgets = await db.select().from(budgetTable).limit(1);
  const budget = budgets[0] ?? null;

  const alertas: {
    tipo: string;
    titulo: string;
    mensagem: string;
    severidade: string;
    itemId: number | null;
  }[] = [];

  const essenciaisNaoComprados = items.filter(
    (i) => i.categoria === "Essencial" && !i.comprado
  );
  if (essenciaisNaoComprados.length > 0) {
    alertas.push({
      tipo: "essenciais_pendentes",
      titulo: "Itens essenciais pendentes",
      mensagem: `Você ainda tem ${essenciaisNaoComprados.length} item(ns) essenciais por comprar.`,
      severidade: "warning",
      itemId: null,
    });
  }

  for (const item of items.filter((i) => i.comprado)) {
    const total = computeTotalRealFinal(item as any);
    const planejado = toNum(item.valorPlanejado as any);
    if (total != null && planejado > 0) {
      const percentExtra = ((total - planejado) / planejado) * 100;
      if (percentExtra > 20) {
        alertas.push({
          tipo: "item_estourou",
          titulo: `${item.nome} estourou o orçamento`,
          mensagem: `Você pagou ${percentExtra.toFixed(0)}% a mais do que planejado (R$ ${(total - planejado).toFixed(2)} extras).`,
          severidade: "danger",
          itemId: item.id,
        });
      }
    }
  }

  if (budget?.orcamentoGeral != null) {
    const orcamento = parseFloat(budget.orcamentoGeral as string);
    const gastoTotal = items
      .filter((i) => i.comprado)
      .reduce((sum, i) => {
        const t = computeTotalRealFinal(i as any);
        return sum + (t ?? 0);
      }, 0);
    const percentUsado = (gastoTotal / orcamento) * 100;
    if (percentUsado >= 80 && percentUsado < 100) {
      alertas.push({
        tipo: "orcamento_quase_esgotado",
        titulo: "Orçamento quase esgotado",
        mensagem: `Você já usou ${percentUsado.toFixed(0)}% do orçamento total.`,
        severidade: "warning",
        itemId: null,
      });
    } else if (percentUsado >= 100) {
      alertas.push({
        tipo: "orcamento_estourado",
        titulo: "Orçamento geral estourado",
        mensagem: `Você ultrapassou o orçamento total em R$ ${(gastoTotal - orcamento).toFixed(2)}.`,
        severidade: "danger",
        itemId: null,
      });
    }
  }

  res.json(GetAlertasResponse.parse(alertas.slice(0, 10)));
});

export default router;
