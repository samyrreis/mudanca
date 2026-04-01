import { useListItems, getListItemsQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ItemCard } from "@/components/ItemCard";
import { ItemDialog } from "@/components/ItemDialog";
import { MarkPurchasedDialog } from "@/components/MarkPurchasedDialog";
import { Item } from "@workspace/api-client-react/src/generated/api.schemas";
import { Plus } from "lucide-react";

export default function Items() {
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState<string>("all");
  const [comprado, setComprado] = useState<string>("all");

  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const [markPurchasedDialogOpen, setMarkPurchasedDialogOpen] = useState(false);
  const [purchasingItem, setPurchasingItem] = useState<Item | null>(null);
  const [editPurchaseMode, setEditPurchaseMode] = useState(false);

  const queryParams = {
    ...(categoria !== "all" && { categoria }),
    ...(comprado !== "all" && { comprado }),
    ...(search && { search }),
  };

  const { data: items, isLoading } = useListItems(queryParams, {
    query: { queryKey: getListItemsQueryKey(queryParams) }
  });

  const handleEdit = (item: Item) => {
    setEditingItem(item);
    setItemDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingItem(null);
    setItemDialogOpen(true);
  };

  const handleMarkPurchased = (item: Item) => {
    setPurchasingItem(item);
    setEditPurchaseMode(false);
    setMarkPurchasedDialogOpen(true);
  };

  const handleEditPurchase = (item: Item) => {
    setPurchasingItem(item);
    setEditPurchaseMode(true);
    setMarkPurchasedDialogOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between gap-4 md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Itens</h1>
          <p className="text-muted-foreground">Gerencie todos os itens da sua mudança.</p>
        </div>
        <Button onClick={handleAdd} className="gap-2">
          <Plus className="w-4 h-4" />
          Adicionar Item
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 p-4 bg-card rounded-xl border">
        <Input
          placeholder="Buscar itens..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="md:max-w-xs"
        />
        <Select value={categoria} onValueChange={setCategoria}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as categorias</SelectItem>
            <SelectItem value="Essencial">Essencial</SelectItem>
            <SelectItem value="Básico">Básico</SelectItem>
            <SelectItem value="Luxo">Luxo</SelectItem>
          </SelectContent>
        </Select>
        <Select value={comprado} onValueChange={setComprado}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="true">Comprados</SelectItem>
            <SelectItem value="false">Pendentes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12 text-muted-foreground">Carregando itens...</div>
      ) : (
        <div className="space-y-3">
          {items?.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={handleEdit}
              onMarkPurchased={handleMarkPurchased}
              onEditPurchase={handleEditPurchase}
            />
          ))}
          {items?.length === 0 && (
            <div className="text-center py-16 px-4 bg-card border rounded-xl">
              <p className="text-lg font-medium text-foreground">Nenhum item encontrado.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Tente ajustar os filtros ou crie um novo item.
              </p>
            </div>
          )}
        </div>
      )}

      <ItemDialog
        open={itemDialogOpen}
        onOpenChange={setItemDialogOpen}
        item={editingItem}
      />

      <MarkPurchasedDialog
        open={markPurchasedDialogOpen}
        onOpenChange={setMarkPurchasedDialogOpen}
        item={purchasingItem}
        editMode={editPurchaseMode}
      />
    </div>
  );
}
