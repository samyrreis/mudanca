import { useState } from "react";
import { useGetPoupancaSummary, useListPoupancaEntries, useCreatePoupancaEntry, useDeletePoupancaEntry } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetPoupancaSummaryQueryKey, getListPoupancaEntriesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trash2, PiggyBank, TrendingUp, TrendingDown, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const today = () => new Date().toISOString().slice(0, 10);

export default function Poupanca() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: summary, isLoading: loadingSummary } = useGetPoupancaSummary();
  const { data: entries, isLoading: loadingEntries } = useListPoupancaEntries();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getGetPoupancaSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListPoupancaEntriesQueryKey() });
  };

  const createEntry = useCreatePoupancaEntry({
    mutation: {
      onSuccess: () => {
        invalidate();
        setDescricao("");
        setValor("");
        toast({ title: "Entrada registrada com sucesso!" });
      },
      onError: () => toast({ title: "Erro ao registrar entrada", variant: "destructive" }),
    },
  });

  const deleteEntry = useDeletePoupancaEntry({
    mutation: {
      onSuccess: () => {
        invalidate();
        toast({ title: "Entrada removida." });
      },
    },
  });

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState("entrada");
  const [data, setData] = useState(today());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = parseFloat(valor.replace(",", "."));
    if (!descricao || isNaN(v) || v <= 0) {
      toast({ title: "Preencha todos os campos corretamente.", variant: "destructive" });
      return;
    }
    createEntry.mutate({ data: { descricao, valor: v, tipo, data } });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Poupança</h1>
        <p className="text-muted-foreground">Controle o dinheiro que você está guardando para a mudança.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Guardado</CardTitle>
            <PiggyBank className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {loadingSummary ? "..." : fmt(summary?.totalGuardado ?? 0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Gasto</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">
              {loadingSummary ? "..." : fmt(summary?.totalGasto ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">em compras realizadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Saldo Disponível</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${(summary?.saldoDisponivel ?? 0) >= 0 ? "text-blue-600" : "text-red-600"}`}>
              {loadingSummary ? "..." : fmt(summary?.saldoDisponivel ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">guardado − gasto</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Falta pra Meta</CardTitle>
            <Target className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-600">
              {loadingSummary ? "..." : fmt(summary?.faltaParaMeta ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Meta: {loadingSummary ? "..." : fmt(summary?.totalPlanejado ?? 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progress bar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Progresso da Meta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>
              {loadingSummary ? "..." : fmt(summary?.totalGuardado ?? 0)} guardados
            </span>
            <span>
              {loadingSummary ? "..." : `${(summary?.percentualMeta ?? 0).toFixed(1)}%`}
            </span>
            <span>
              Meta: {loadingSummary ? "..." : fmt(summary?.totalPlanejado ?? 0)}
            </span>
          </div>
          <Progress value={summary?.percentualMeta ?? 0} className="h-3" />
          {(summary?.faltaParaMeta ?? 0) === 0 && (
            <p className="text-sm text-green-600 font-medium text-center pt-1">
              Meta atingida! Você guardou o suficiente para tudo.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Add entry form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Registrar Entrada</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 items-end">
            <div className="flex-1 space-y-1">
              <Label>Descrição</Label>
              <Input
                placeholder="Ex: Guardei do salário de abril"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
              />
            </div>
            <div className="w-full md:w-36 space-y-1">
              <Label>Valor (R$)</Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </div>
            <div className="w-full md:w-36 space-y-1">
              <Label>Tipo</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entrada">Entrada</SelectItem>
                  <SelectItem value="retirada">Retirada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full md:w-40 space-y-1">
              <Label>Data</Label>
              <Input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full md:w-auto" disabled={createEntry.isPending}>
              {createEntry.isPending ? "Salvando..." : "Registrar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Entries list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Histórico de Entradas</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingEntries ? (
            <p className="text-muted-foreground text-center py-6">Carregando...</p>
          ) : entries?.length === 0 ? (
            <p className="text-muted-foreground text-center py-6">
              Nenhuma entrada registrada ainda. Comece adicionando o quanto você já guardou.
            </p>
          ) : (
            <div className="space-y-2">
              {entries?.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant={entry.tipo === "entrada" ? "default" : "destructive"} className="text-xs">
                      {entry.tipo === "entrada" ? "Entrada" : "Retirada"}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">{entry.descricao}</p>
                      <p className="text-xs text-muted-foreground">
                        {entry.data
                          ? format(new Date(entry.data + "T00:00:00"), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                          : "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`font-semibold ${entry.tipo === "entrada" ? "text-green-600" : "text-red-600"}`}>
                      {entry.tipo === "entrada" ? "+" : "-"}{fmt(entry.valor)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteEntry.mutate({ id: entry.id })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
