import { useGetBudget, useUpdateBudget } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Settings() {
  const { data: budget, isLoading } = useGetBudget();
  const updateBudget = useUpdateBudget();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    orcamentoGeral: "",
    orcamentoEssencial: "",
    orcamentoBasico: "",
    orcamentoLuxo: "",
    notasGerais: ""
  });

  const initializedRef = useRef(false);

  useEffect(() => {
    if (budget && !initializedRef.current) {
      setFormData({
        orcamentoGeral: budget.orcamentoGeral?.toString() || "",
        orcamentoEssencial: budget.orcamentoEssencial?.toString() || "",
        orcamentoBasico: budget.orcamentoBasico?.toString() || "",
        orcamentoLuxo: budget.orcamentoLuxo?.toString() || "",
        notasGerais: budget.notasGerais || ""
      });
      initializedRef.current = true;
    }
  }, [budget]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSave = () => {
    updateBudget.mutate(
      {
        data: {
          orcamentoGeral: formData.orcamentoGeral ? Number(formData.orcamentoGeral) : null,
          orcamentoEssencial: formData.orcamentoEssencial ? Number(formData.orcamentoEssencial) : null,
          orcamentoBasico: formData.orcamentoBasico ? Number(formData.orcamentoBasico) : null,
          orcamentoLuxo: formData.orcamentoLuxo ? Number(formData.orcamentoLuxo) : null,
          notasGerais: formData.notasGerais || null
        }
      },
      {
        onSuccess: () => {
          toast({
            title: "Configurações salvas",
            description: "Seu orçamento foi atualizado com sucesso.",
          });
        }
      }
    );
  };

  if (isLoading) return <div>Carregando configurações...</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground">Ajuste seu orçamento geral e metas por categoria.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Orçamentos</CardTitle>
            <CardDescription>Defina seus limites de gastos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orcamentoGeral">Orçamento Geral (R$)</Label>
              <Input 
                id="orcamentoGeral" 
                name="orcamentoGeral" 
                type="number" 
                value={formData.orcamentoGeral} 
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orcamentoEssencial">Orçamento Essencial (R$)</Label>
              <Input 
                id="orcamentoEssencial" 
                name="orcamentoEssencial" 
                type="number" 
                value={formData.orcamentoEssencial} 
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orcamentoBasico">Orçamento Básico (R$)</Label>
              <Input 
                id="orcamentoBasico" 
                name="orcamentoBasico" 
                type="number" 
                value={formData.orcamentoBasico} 
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orcamentoLuxo">Orçamento Luxo (R$)</Label>
              <Input 
                id="orcamentoLuxo" 
                name="orcamentoLuxo" 
                type="number" 
                value={formData.orcamentoLuxo} 
                onChange={handleChange}
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Aparência</CardTitle>
              <CardDescription>Altere o tema da aplicação.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-sm font-medium">Modo Escuro / Claro</span>
              <ThemeToggle />
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Anotações</CardTitle>
              <CardDescription>Notas gerais e considerações para a mudança.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notasGerais">Notas Gerais</Label>
                <Textarea 
                  id="notasGerais" 
                  name="notasGerais" 
                  rows={6} 
                  value={formData.notasGerais} 
                  onChange={handleChange}
                  placeholder="Escreva lembretes importantes aqui..."
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateBudget.isPending}>
          {updateBudget.isPending ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </div>
    </div>
  );
}
