import { useState, useEffect } from "react";
import { useCreateItem, useUpdateItem, getListItemsQueryKey, getGetDashboardSummaryQueryKey, getGetDashboardPorCategoriaQueryKey } from "@workspace/api-client-react";
import { Item, CreateItemBody } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface ItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: Item | null;
}

export function ItemDialog({ open, onOpenChange, item }: ItemDialogProps) {
  const queryClient = useQueryClient();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();

  const [formData, setFormData] = useState<Partial<CreateItemBody>>({
    nome: "",
    categoria: "Essencial",
    prioridade: "Alta",
    valorPlanejado: undefined,
    quantidade: 1,
    linkProduto: "",
    observacoes: ""
  });

  useEffect(() => {
    if (item && open) {
      setFormData({
        nome: item.nome,
        categoria: item.categoria,
        prioridade: item.prioridade,
        valorPlanejado: item.valorPlanejado || undefined,
        quantidade: item.quantidade,
        linkProduto: item.linkProduto || "",
        observacoes: item.observacoes || ""
      });
    } else if (open) {
      setFormData({
        nome: "",
        categoria: "Essencial",
        prioridade: "Alta",
        valorPlanejado: undefined,
        quantidade: 1,
        linkProduto: "",
        observacoes: ""
      });
    }
  }, [item, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'number' ? (e.target.value ? Number(e.target.value) : undefined) : e.target.value;
    setFormData(prev => ({ ...prev, [e.target.name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    const data = {
      nome: formData.nome || "",
      categoria: formData.categoria || "Essencial",
      prioridade: formData.prioridade || "Alta",
      valorPlanejado: formData.valorPlanejado,
      quantidade: formData.quantidade || 1,
      linkProduto: formData.linkProduto || null,
      observacoes: formData.observacoes || null
    };

    const onSuccess = () => {
      queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDashboardPorCategoriaQueryKey() });
      onOpenChange(false);
    };

    if (item) {
      updateItem.mutate({ id: item.id, data }, { onSuccess });
    } else {
      createItem.mutate({ data }, { onSuccess });
    }
  };

  const isPending = createItem.isPending || updateItem.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{item ? "Editar Item" : "Novo Item"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" name="nome" value={formData.nome} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="categoria">Categoria</Label>
              <Select value={formData.categoria} onValueChange={(val) => handleSelectChange("categoria", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Essencial">Essencial</SelectItem>
                  <SelectItem value="Básico">Básico</SelectItem>
                  <SelectItem value="Luxo">Luxo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="prioridade">Prioridade</Label>
              <Select value={formData.prioridade} onValueChange={(val) => handleSelectChange("prioridade", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Alta">Alta</SelectItem>
                  <SelectItem value="Média">Média</SelectItem>
                  <SelectItem value="Baixa">Baixa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="valorPlanejado">Valor Planejado (R$)</Label>
              <Input id="valorPlanejado" name="valorPlanejado" type="number" value={formData.valorPlanejado || ""} onChange={handleChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="quantidade">Quantidade</Label>
              <Input id="quantidade" name="quantidade" type="number" min="1" value={formData.quantidade || 1} onChange={handleChange} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="linkProduto">Link do Produto</Label>
            <Input id="linkProduto" name="linkProduto" type="url" value={formData.linkProduto || ""} onChange={handleChange} placeholder="https://" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea id="observacoes" name="observacoes" value={formData.observacoes || ""} onChange={handleChange} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!formData.nome || isPending}>
            {isPending ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
