import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Sale } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

async function getSales(): Promise<Sale[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sales")
    .select("*")
    .order("sold_at", { ascending: false })
    .limit(200);
  return data ?? [];
}

export default async function SalesPage() {
  const sales = await getSales();

  const totalRevenue = sales.reduce((sum, s) => sum + Number(s.total_price), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vendas</h1>
          <p className="text-muted-foreground">
            {sales.length} venda(s) ·{" "}
            <strong>
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(totalRevenue)}
            </strong>{" "}
            em receita
          </p>
        </div>
        <Link href="/admin/vendas/nova" className={cn(buttonVariants(), "bg-rose-500 hover:bg-rose-600 gap-2")}>
          <Plus className="h-4 w-4" />
          Registrar Venda
        </Link>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Produto</TableHead>
              <TableHead className="text-center">Qtd.</TableHead>
              <TableHead className="text-right">Preço Unit.</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-10 text-muted-foreground"
                >
                  Nenhuma venda registrada.{" "}
                  <Link href="/admin/vendas/nova" className="text-rose-500 underline">
                    Registrar primeira venda
                  </Link>
                </TableCell>
              </TableRow>
            ) : (
              sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    {sale.product_name}
                  </TableCell>
                  <TableCell className="text-center">{sale.quantity}</TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(sale.unit_price)}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-rose-600">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(sale.total_price)}
                  </TableCell>
                  <TableCell>
                    {sale.customer_name ?? (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(sale.sold_at).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
