import { useListItems, useGetDashboardSummary } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download } from "lucide-react";

export default function Reports() {
  const { data: items } = useListItems();
  const { data: summary } = useGetDashboardSummary();

  const handleExportCSV = () => {
    if (!items) return;
    
    const headers = ["Nome", "Categoria", "Comprado", "Planejado", "Gasto Final", "Diferença", "Loja", "Data"];
    const csvContent = [
      headers.join(","),
      ...items.map(item => {
        const diferenca = (item.valorPlanejado || 0) - (item.totalRealFinal || 0);
        return [
          `"${item.nome}"`,
          `"${item.categoria}"`,
          item.comprado ? "Sim" : "Não",
          item.valorPlanejado || 0,
          item.totalRealFinal || 0,
          diferenca,
          `"${item.loja || ''}"`,
          `"${item.dataCompra || ''}"`
        ].join(",");
      })
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "relatorio_mudanca.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">Visão tabular de todos os dados e exportação.</p>
        </div>
        <Button onClick={handleExportCSV} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Exportar CSV
        </Button>
      </div>

      <div className="border rounded-lg bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Planejado</TableHead>
                <TableHead className="text-right">Gasto Final</TableHead>
                <TableHead className="text-right">Diferença</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items?.map((item) => {
                const diferenca = (item.valorPlanejado || 0) - (item.totalRealFinal || 0);
                const isOver = diferenca < 0;
                
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.nome}</TableCell>
                    <TableCell>{item.categoria}</TableCell>
                    <TableCell>
                      {item.comprado ? (
                        <span className="text-emerald-600 font-medium">Comprado</span>
                      ) : (
                        <span className="text-muted-foreground">Pendente</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(item.valorPlanejado)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.totalRealFinal)}</TableCell>
                    <TableCell className={`text-right ${isOver ? 'text-destructive' : 'text-emerald-600'}`}>
                      {formatCurrency(diferenca)}
                    </TableCell>
                  </TableRow>
                );
              })}
              {items?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">Nenhum item encontrado.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
