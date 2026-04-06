import { pgTable, text, serial, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const poupancaEntriesTable = pgTable("poupanca_entries", {
  id: serial("id").primaryKey(),
  descricao: text("descricao").notNull(),
  valor: numeric("valor", { precision: 10, scale: 2 }).notNull(),
  tipo: text("tipo").notNull().default("entrada"),
  data: text("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPoupancaEntrySchema = createInsertSchema(poupancaEntriesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPoupancaEntry = z.infer<typeof insertPoupancaEntrySchema>;
export type PoupancaEntry = typeof poupancaEntriesTable.$inferSelect;
