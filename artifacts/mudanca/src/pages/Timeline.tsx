import { useGetTimeline } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Clock } from "lucide-react";

export default function Timeline() {
  const { data: timeline, isLoading } = useGetTimeline();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Timeline</h1>
        <p className="text-muted-foreground">Histórico cronológico das suas compras.</p>
      </div>

      {isLoading ? (
        <div>Carregando timeline...</div>
      ) : (
        <div className="relative border-l border-muted ml-3 space-y-8 pl-8 py-2">
          {timeline?.map((entry) => (
            <div key={entry.id} className="relative">
              <div className="absolute -left-[41px] bg-primary text-primary-foreground rounded-full p-1 ring-4 ring-background">
                <Clock className="w-4 h-4" />
              </div>
              <Card className="shadow-sm">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">
                        {formatDate(entry.dataCompra)}
                      </div>
                      <h3 className="font-semibold text-lg">{entry.nome}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground ring-1 ring-inset ring-secondary-border">
                          {entry.categoria}
                        </span>
                        {entry.loja && (
                          <span className="text-sm text-muted-foreground">Loja: {entry.loja}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="font-bold text-xl text-primary">{formatCurrency(entry.totalRealFinal)}</div>
                      {entry.valorPago !== entry.totalRealFinal && (
                        <div className="text-xs text-muted-foreground mt-1">Valor base: {formatCurrency(entry.valorPago)}</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
          {timeline?.length === 0 && (
            <div className="text-muted-foreground">Nenhuma compra registrada ainda.</div>
          )}
        </div>
      )}
    </div>
  );
}
