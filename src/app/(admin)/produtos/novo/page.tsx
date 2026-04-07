import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types";
import ProductForm from "@/components/admin/ProductForm";

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("name");
  return data ?? [];
}

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Novo Produto</h1>
        <p className="text-muted-foreground">Cadastre uma nova peça no catálogo</p>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
