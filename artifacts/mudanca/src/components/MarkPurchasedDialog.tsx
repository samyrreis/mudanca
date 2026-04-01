import { useState, useEffect } from "react";
import { useMarkItemComprado, getListItemsQueryKey, getGetDashboardSummaryQueryKey, getGetDashboardPorCategoriaQueryKey } from "@workspace/api-client-react";
import { Item, ComprarItemBody } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface MarkPurchasedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Item | null;
}

export function MarkPurchasedDialog({ open, onOpenChange, item }: MarkPurchasedDialogProps) {
  const queryClient = useQueryClient();
  const markComprado = useMarkItemComprado();

  const [formData, setFormData] = useState<Partial<ComprarItemBody>>({
    valorPago: undefined,
    dataCompra: new Date().toISOString().split('T')[0],
    loja: "",
    formaPagamento: "Pix",
    parcelado: false,
    numeroParcelas: 1,
    custoEntrega: undefined,
    custoMontagem: undefined,
    custoExtra: undefined,
    observacoes: ""
  });

  useEffect(() => {
    if (item && open) {
      setFormData(prev => ({
        ...prev,
        valorPago: item.valorPlanejado || undefined,
        loja: item.loja || "",
      }));
    }
  }, [item, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.type === 'number' ? (e.target.value ? Number(e.target.value) : undefined) : e.target.value;
    setFormData(prev => ({ ...prev, [e.target.name]: value }));
  };

  const handleSave = () => {
    if (!item || formData.valorPago === undefined) return;

    const data: ComprarItemBody = {
      valorPago: formData.valorPago,
      dataCompra: formData.dataCompra || null,
      loja: formData.loja || null,
      formaPagamento: formData.formaPagamento || null,
      parcelado: formData.parcelado || false,
      numeroParcelas: formData.parcelado ? (formData.numeroParcelas || 1) : null,
      custoEntrega: formData.custoEntrega || null,
      custoMontagem: formData.custoMontagem || null,
      custoExtra: formData.custoExtra || null,
      observacoes: formData.observacoes || null
    };

    markComprado.mutate({ id: item.id, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardPorCategoriaQueryKey() });
        onOpenChange(false);
      }
    });
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Marcar como Comprado</DialogTitle>
          <DialogDescription>
            Registre os detalhes da compra de <strong>{item.nome}</strong>.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto px-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="valorPago">Valor Pago (R$)*</Label>
              <Input id="valorPago" name="valorPago" type="number" value={formData.valorPago || ""} onChange={handleChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dataCompra">Data da Compra</Label>
              <Input id="dataCompra" name="dataCompra" type="date" value={formData.dataCompra || ""} onChange={handleChange} />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="loja">Loja</Label>
              <Input id="loja" name="loja" value={formData.loja || ""} onChange={handleChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="formaPagamento">Forma de Pagamento</Label>
              <Select value={formData.formaPagamento} onValueChange={(val) => setFormData(prev => ({...prev, formaPagamento: val}))}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pix">Pix</SelectItem>
                  <SelectItem value="Cartão de Crédito">Cartão de Crédito</SelectItem>
                  <SelectItem value="Cartão de Débito">Cartão de Débito</SelectItem>
                  <SelectItem value="Boleto">Boleto</SelectItem>
                  <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Checkbox 
              id="parcelado" 
              checked={formData.parcelado} 
              onCheckedChange={(c) => setFormData(prev => ({...prev, parcelado: !!c}))}
            />
            <Label htmlFor="parcelado">Compra Parcelada?</Label>
          </div>

          {formData.parcelado && (
            <div className="grid gap-2">
              <Label htmlFor="numeroParcelas">Número de Parcelas</Label>
              <Input id="numeroParcelas" name="numeroParcelas" type="number" min="1" value={formData.numeroParcelas || 1} onChange={handleChange} />
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 pt-2 border-t mt-2">
            <div className="grid gap-2">
              <Label htmlFor="custoEntrega">Frete (R$)</Label>
              <Input id="custoEntrega" name="custoEntrega" type="number" value={formData.custoEntrega || ""} onChange={handleChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="custoMontagem">Montagem (R$)</Label>
              <Input id="custoMontagem" name="custoMontagem" type="number" value={formData.custoMontagem || ""} onChange={handleChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="custoExtra">Extra (R$)</Label>
              <Input id="custoExtra" name="custoExtra" type="number" value={formData.custoExtra || ""} onChange={handleChange} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={formData.valorPago === undefined || markComprado.isPending}>
            {markComprado.isPending ? "Salvando..." : "Confirmar Compra"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
