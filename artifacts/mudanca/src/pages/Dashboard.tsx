import { useGetDashboardSummary, useGetAlertas, useGetTopItens, useGetDashboardPorCategoria } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle2, TrendingDown, TrendingUp, Wallet, ShoppingBag } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: alerts } = useGetAlertas();
  const { data: topItens } = useGetTopItens();
  const { data: catStats } = useGetDashboardPorCategoria();

  if (isLoadingSummary) {
    return <div>Carregando...</div>;
  }

  if (!summary) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral da sua mudança.</p>
      </div>

      {alerts && alerts.length > 0 && (
        <div className="space-y-4">
          {alerts.map((alerta, i) => (
            <Alert key={i} variant={alerta.severidade === 'danger' ? 'destructive' : alerta.severidade === 'warning' ? 'default' : 'default'} className={alerta.severidade === 'warning' ? 'border-yellow-500 text-yellow-700' : ''}>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{alerta.titulo}</AlertTitle>
              <AlertDescription>{alerta.mensagem}</AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Planejado</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalPlanejado)}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gasto</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalGasto)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Falta gastar: {formatCurrency(summary.faltaGastarTudo)}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Economia Total</CardTitle>
            <TrendingDown className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.economiaTotal)}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prejuízo Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatCurrency(summary.prejuizoTotal)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Progresso Geral</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span>{summary.itensComprados} de {summary.totalItens} itens comprados</span>
            <span className="font-bold">{summary.percentualConcluido}%</span>
          </div>
          <Progress value={summary.percentualConcluido} className="h-3" />
        </CardContent>
      </Card>
    </div>
  );
}
