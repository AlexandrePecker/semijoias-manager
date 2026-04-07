"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { saleSchema, type SaleFormValues } from "@/lib/validations/sale";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface SaleFormProps {
  products: Pick<Product, "id" | "name" | "price" | "stock">[];
}

export default function SaleForm({ products }: SaleFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<
    (typeof products)[number] | null
  >(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SaleFormValues>({
    resolver: zodResolver(saleSchema),
    defaultValues: { quantity: 1 },
  });

  const quantity = watch("quantity") || 1;
  const unitPrice = watch("unit_price") || 0;
  const total = quantity * unitPrice;

  const handleProductChange = (productId: string | null | undefined) => {
    if (!productId) return;
    const product = products.find((p) => p.id === productId);
    if (product) {
      setSelectedProduct(product);
      setValue("product_id", product.id);
      setValue("unit_price", product.price);
    }
  };

  const onSubmit = async (values: SaleFormValues) => {
    if (!selectedProduct) {
      toast.error("Selecione um produto antes de registrar a venda");
      return;
    }

    if (values.quantity > selectedProduct.stock) {
      toast.error(
        `Estoque insuficiente. Disponível: ${selectedProduct.stock} unidade(s)`
      );
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const totalPrice = values.quantity * values.unit_price;

    // Atomic sale insert + stock decrement via DB function (prevents race conditions)
    const { error } = await supabase.rpc("register_sale", {
      p_product_id: values.product_id,
      p_product_name: selectedProduct.name,
      p_quantity: values.quantity,
      p_unit_price: values.unit_price,
      p_total_price: totalPrice,
      p_customer_name: values.customer_name || null,
      p_customer_phone: values.customer_phone || null,
      p_notes: values.notes || null,
      p_sold_at: new Date().toISOString(),
    });

    if (error) {
      // Surface DB-level stock/validation errors to the user
      const message = error.message.includes("Estoque insuficiente")
        ? error.message
        : "Erro ao registrar venda. Tente novamente.";
      toast.error(message);
      setLoading(false);
      return;
    }

    toast.success("Venda registrada com sucesso!");
    router.push("/admin/vendas");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-1">
            <Label>Produto *</Label>
            <Select
              onValueChange={handleProductChange}
              defaultValue={undefined}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecionar produto" />
              </SelectTrigger>
              <SelectContent>
                {products.length === 0 ? (
                  <SelectItem value="none" disabled>
                    Nenhum produto com estoque
                  </SelectItem>
                ) : (
                  products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} — {" "}
                      {new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(p.price)}{" "}
                      ({p.stock} em estoque)
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {errors.product_id && (
              <p className="text-xs text-destructive">{errors.product_id.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="quantity">Quantidade *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={selectedProduct?.stock ?? 999}
                {...register("quantity", { valueAsNumber: true })}
              />
              {errors.quantity && (
                <p className="text-xs text-destructive">{errors.quantity.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="unit_price">Preço unitário (R$) *</Label>
              <Input
                id="unit_price"
                type="number"
                step="0.01"
                min="0.01"
                {...register("unit_price", { valueAsNumber: true })}
              />
              {errors.unit_price && (
                <p className="text-xs text-destructive">{errors.unit_price.message}</p>
              )}
            </div>
          </div>

          {total > 0 && (
            <div className="rounded-md bg-rose-50 border border-rose-100 px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium">Total da venda:</span>
              <span className="text-xl font-bold text-rose-600">
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(total)}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <p className="text-sm font-medium text-muted-foreground">
            Dados do cliente (opcional)
          </p>
          <div className="space-y-1">
            <Label htmlFor="customer_name">Nome do cliente</Label>
            <Input
              id="customer_name"
              placeholder="Maria Silva"
              {...register("customer_name")}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="customer_phone">Telefone / WhatsApp</Label>
            <Input
              id="customer_phone"
              placeholder="+55 11 99999-9999"
              {...register("customer_phone")}
            />
            {errors.customer_phone && (
              <p className="text-xs text-destructive">{errors.customer_phone.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              rows={2}
              placeholder="Ex: Pagamento via PIX, entrega por motoboy..."
              {...register("notes")}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button
          type="submit"
          className="bg-rose-500 hover:bg-rose-600"
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Registrar Venda
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/vendas")}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
