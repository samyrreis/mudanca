import { pgTable, serial, timestamp, numeric, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const budgetTable = pgTable("budget", {
  id: serial("id").primaryKey(),
  orcamentoGeral: numeric("orcamento_geral", { precision: 10, scale: 2 }),
  orcamentoEssencial: numeric("orcamento_essencial", { precision: 10, scale: 2 }),
  orcamentoBasico: numeric("orcamento_basico", { precision: 10, scale: 2 }),
  orcamentoLuxo: numeric("orcamento_luxo", { precision: 10, scale: 2 }),
  notasGerais: text("notas_gerais"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBudgetSchema = createInsertSchema(budgetTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type Budget = typeof budgetTable.$inferSelect;
