import { useGetDashboardPorCategoria } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function Categories() {
  const { data: stats, isLoading } = useGetDashboardPorCategoria();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Categorias</h1>
        <p className="text-muted-foreground">Acompanhe seu orçamento e gastos por categoria.</p>
      </div>

      {isLoading ? (
        <div>Carregando categorias...</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {stats?.map((stat) => (
            <Card key={stat.categoria} className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{stat.categoria}</CardTitle>
                <div className="text-sm text-muted-foreground">
                  {stat.itensComprados} de {stat.totalItens} itens
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progresso</span>
                    <span className="font-medium">{stat.percentualConcluido}%</span>
                  </div>
                  <Progress value={stat.percentualConcluido} className="h-2" />
                </div>
                
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Planejado</span>
                    <span className="font-medium">{formatCurrency(stat.totalPlanejado)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Gasto</span>
                    <span className="font-medium">{formatCurrency(stat.totalGasto)}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t pt-2 mt-2">
                    <span className="font-medium">Diferença</span>
                    <span className={`font-bold ${stat.diferenca < 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                      {formatCurrency(stat.diferenca)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {stats?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">Nenhuma categoria encontrada.</div>
          )}
        </div>
      )}
    </div>
  );
}
