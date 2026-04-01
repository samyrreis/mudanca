import { useUpdateItem, useDeleteItem, useCreateItem, useMarkItemComprado, getListItemsQueryKey } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Trash2, Edit2, MoreVertical, Copy } from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Item } from "@workspace/api-client-react/src/generated/api.schemas";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export function ItemCard({ item, onEdit, onMarkPurchased }: { item: Item, onEdit: (item: Item) => void, onMarkPurchased: (item: Item) => void }) {
  const queryClient = useQueryClient();
  const deleteItem = useDeleteItem();
  const createItem = useCreateItem();
  const { toast } = useToast();

  const handleDelete = () => {
    if (confirm("Tem certeza que deseja excluir este item?")) {
      deleteItem.mutate({ id: item.id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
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
        queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
        toast({ title: "Item duplicado com sucesso." });
      }
    });
  };

  const statusColor = () => {
    if (!item.valorPlanejado) return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    if (!item.comprado) return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300";
    
    const diferenca = item.valorPlanejado - (item.totalRealFinal || 0);
    if (diferenca > 0) return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300";
    if (diferenca < 0) return "bg-destructive/10 text-destructive dark:bg-destructive/20";
    return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
  };

  return (
    <div className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-xl bg-card hover:border-primary/20 hover-elevate transition-all gap-4">
      <div className="flex items-start sm:items-center gap-4">
        <Checkbox 
          checked={item.comprado} 
          onCheckedChange={(checked) => {
            if (checked && !item.comprado) {
              onMarkPurchased(item);
            }
          }}
          className="mt-1 sm:mt-0"
        />
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-base">{item.nome}</h3>
            <Badge variant="outline" className="text-xs font-normal">
              {item.categoria}
            </Badge>
            <Badge variant="secondary" className={`text-xs font-normal ${statusColor()} border-transparent`}>
              {item.comprado ? 'Comprado' : 'Pendente'}
            </Badge>
          </div>
          <div className="text-sm text-muted-foreground mt-1 flex items-center gap-3 flex-wrap">
            {item.loja && <span>Loja: {item.loja}</span>}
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
          <div className="text-sm text-muted-foreground">Planejado: {formatCurrency(item.valorPlanejado)}</div>
          {item.comprado && (
            <div className="font-medium text-primary">Gasto: {formatCurrency(item.totalRealFinal)}</div>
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
              Editar
            </DropdownMenuItem>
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
