import { useUpdateItem, useDeleteItem, useCreateItem, getListItemsQueryKey, getGetDashboardSummaryQueryKey, getGetDashboardPorCategoriaQueryKey, getGetTimelineQueryKey, getGetAlertasQueryKey } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Trash2, Edit2, MoreVertical, Copy, ShoppingCart, RotateCcw, Pencil } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Item } from "@workspace/api-client-react/src/generated/api.schemas";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
  queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  queryClient.invalidateQueries({ queryKey: getGetDashboardPorCategoriaQueryKey() });
  queryClient.invalidateQueries({ queryKey: getGetTimelineQueryKey() });
  queryClient.invalidateQueries({ queryKey: getGetAlertasQueryKey() });
}

export function ItemCard({
  item,
  onEdit,
  onMarkPurchased,
  onEditPurchase,
}: {
  item: Item;
  onEdit: (item: Item) => void;
  onMarkPurchased: (item: Item) => void;
  onEditPurchase: (item: Item) => void;
}) {
  const queryClient = useQueryClient();
  const deleteItem = useDeleteItem();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Tem certeza que deseja excluir este item?")) {
      deleteItem.mutate({ id: item.id }, {
        onSuccess: () => {
          invalidateAll(queryClient);
          toast({ title: "Item excluído com sucesso." });
        }
      });
    }
  };

  const handleDuplicate = () => {
    const duplicatedData = {
      nome: `${item.nome} (Cópia)`,
      categoria: item.categoria,
      prioridade: item.prioridade,
      valorPlanejado: item.valorPlanejado,
      quantidade: item.quantidade,
      linkProduto: item.linkProduto,
      observacoes: item.observacoes
    };

    createItem.mutate({ data: duplicatedData }, {
      onSuccess: () => {
        invalidateAll(queryClient);
        toast({ title: "Item duplicado com sucesso." });
      }
    });
  };

  const handleUnmarkPurchased = () => {
    if (confirm(`Desfazer a compra de "${item.nome}"? Os dados de pagamento serão removidos.`)) {
      updateItem.mutate({
        id: item.id,
        data: {
          comprado: false,
          valorPago: null,
          dataCompra: null,
          loja: null,
          formaPagamento: null,
          parcelado: false,
          numeroParcelas: null,
          custoEntrega: null,
          custoMontagem: null,
          custoExtra: null,
        }
      }, {
        onSuccess: () => {
          invalidateAll(queryClient);
          toast({ title: "Compra desfeita.", description: `${item.nome} voltou para pendente.` });
        }
      });
    }
  };

  const handleCheckboxChange = (checked: boolean | string) => {
    if (checked && !item.comprado) {
      onMarkPurchased(item);
    } else if (!checked && item.comprado) {
      handleUnmarkPurchased();
    }
  };

  const statusColor = () => {
    if (!item.valorPlanejado) return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    if (!item.comprado) return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300";

    const diferenca = item.valorPlanejado - (item.totalRealFinal || 0);
    if (diferenca > 0) return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300";
    if (diferenca < 0) return "bg-destructive/10 text-destructive dark:bg-destructive/20";
    return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
  };

  const statusLabel = () => {
    if (!item.comprado) return "Pendente";
    if (!item.valorPlanejado) return "Comprado";
    const diff = item.valorPlanejado - (item.totalRealFinal || 0);
    if (diff > 0) return `Economizou R$ ${diff.toFixed(2).replace('.', ',')}`;
    if (diff < 0) return `Gastou R$ ${Math.abs(diff).toFixed(2).replace('.', ',')} a mais`;
    return "Comprado";
  };

  return (
    <div className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-xl bg-card hover:border-primary/20 hover-elevate transition-all gap-4">
      <div className="flex items-start sm:items-center gap-4">
        <Checkbox
          checked={item.comprado}
          onCheckedChange={handleCheckboxChange}
          className="mt-1 sm:mt-0"
        />
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-base">{item.nome}</h3>
            <Badge variant="outline" className="text-xs font-normal">
              {item.categoria}
            </Badge>
            <Badge variant="secondary" className={`text-xs font-normal ${statusColor()} border-transparent`}>
              {statusLabel()}
            </Badge>
          </div>
          <div className="text-sm text-muted-foreground mt-1 flex items-center gap-3 flex-wrap">
            {item.comprado && item.dataCompra && (
              <span>Comprado em {new Date(item.dataCompra + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
            )}
            {item.loja && <span>Loja: {item.loja}</span>}
            {item.formaPagamento && <span>{item.formaPagamento}{item.parcelado && item.numeroParcelas ? ` (${item.numeroParcelas}x)` : ""}</span>}
            {item.linkProduto && (
              <a href={item.linkProduto} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                <ExternalLink className="h-3 w-3" />
                Link
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-auto w-full pl-8 sm:pl-0">
        <div className="text-left sm:text-right">
          {item.valorPlanejado != null && (
            <div className="text-sm text-muted-foreground">
              Planejado: {formatCurrency(item.valorPlanejado)}
            </div>
          )}
          {item.comprado && (
            <div className="font-medium text-primary">
              Gasto: {formatCurrency(item.totalRealFinal)}
            </div>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(item)}>
              <Edit2 className="mr-2 h-4 w-4" />
              Editar item
            </DropdownMenuItem>
            {item.comprado ? (
              <>
                <DropdownMenuItem onClick={() => onEditPurchase(item)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Editar compra
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleUnmarkPurchased} className="text-destructive focus:text-destructive">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Desfazer compra
                </DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem onClick={() => onMarkPurchased(item)}>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Marcar como comprado
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleDuplicate}>
              <Copy className="mr-2 h-4 w-4" />
              Duplicar
            </DropdownMenuItem>
            {item.isDeletable && (
              <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
