import { pgTable, text, serial, timestamp, numeric, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const itemsTable = pgTable("items", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  categoria: text("categoria").notNull(),
  valorPlanejado: numeric("valor_planejado", { precision: 10, scale: 2 }),
  valorPago: numeric("valor_pago", { precision: 10, scale: 2 }),
  comprado: boolean("comprado").notNull().default(false),
  dataCompra: text("data_compra"),
  loja: text("loja"),
  linkProduto: text("link_produto"),
  observacoes: text("observacoes"),
  quantidade: integer("quantidade").notNull().default(1),
  prioridade: text("prioridade").notNull().default("Essencial"),
  formaPagamento: text("forma_pagamento"),
  parcelado: boolean("parcelado").notNull().default(false),
  numeroParcelas: integer("numero_parcelas"),
  custoEntrega: numeric("custo_entrega", { precision: 10, scale: 2 }),
  custoMontagem: numeric("custo_montagem", { precision: 10, scale: 2 }),
  custoExtra: numeric("custo_extra", { precision: 10, scale: 2 }),
  isDeletable: boolean("is_deletable").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertItemSchema = createInsertSchema(itemsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof itemsTable.$inferSelect;
