import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types";
import SaleForm from "@/components/admin/SaleForm";

async function getActiveProducts(): Promise<Pick<Product, "id" | "name" | "price" | "stock">[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, name, price, stock")
    .eq("active", true)
    .gt("stock", 0)
    .order("name");
  return (data ?? []) as Pick<Product, "id" | "name" | "price" | "stock">[];
}

export default async function NewSalePage() {
  const products = await getActiveProducts();

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Registrar Venda</h1>
        <p className="text-muted-foreground">Registre uma nova venda realizada</p>
      </div>
      <SaleForm products={products} />
    </div>
  );
}
