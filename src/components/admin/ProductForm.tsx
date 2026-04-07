"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, X, Upload } from "lucide-react";

import { productSchema, type ProductFormValues } from "@/lib/validations/product";
import { createClient } from "@/lib/supabase/client";
import { revalidateCatalog } from "@/app/actions/revalidate";
import type { Category, Product } from "@/types";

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
import { Badge } from "@/components/ui/badge";

interface ProductFormProps {
  categories: Category[];
  product?: Product;
}

const STORAGE_BUCKET = "product-images";

export default function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(product);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>(product?.images ?? []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { resolver: zodResolver(productSchema) as any,
      defaultValues: {
        name: product?.name ?? "",
        description: product?.description ?? "",
        price: product?.price ?? 0,
        category_id: product?.category_id ?? null,
        stock: product?.stock ?? 0,
        active: product?.active ?? true,
      },
    }
  );

  const activeValue = watch("active");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (imageUrls.length + files.length > 5) {
      toast.error("Máximo de 5 imagens por produto");
      return;
    }

    const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"];

    setUploading(true);
    const supabase = createClient();
    const newUrls: string[] = [];

    for (const file of Array.from(files)) {
      if (!ALLOWED_MIME.includes(file.type)) {
        toast.error(`${file.name}: tipo de arquivo não permitido (use JPG, PNG ou WebP)`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} é maior que 5MB`);
        continue;
      }
      const ext = file.name.split(".").pop() ?? "jpg";
      // Use crypto.randomUUID() for collision-free filenames
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { upsert: false });

      if (error) {
        toast.error(`Erro ao fazer upload de ${file.name}: ${error.message}`);
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);

      newUrls.push(publicUrl);
    }

    const updated = [...imageUrls, ...newUrls];
    setImageUrls(updated);
    setUploading(false);
  };

  const removeImage = (url: string) => {
    const updated = imageUrls.filter((u) => u !== url);
    setImageUrls(updated);
  };

  const onSubmit = async (values: ProductFormValues) => {
    setLoading(true);
    const supabase = createClient();

    const payload = {
      name: values.name,
      description: values.description ?? null,
      price: values.price,
      category_id: values.category_id ?? null,
      images: imageUrls,
      stock: values.stock,
      active: values.active,
    };

    if (isEditing) {
      const { error } = await supabase
        .from("products")
        .update(payload)
        .eq("id", product!.id);

      if (error) {
        toast.error("Erro ao atualizar produto");
        setLoading(false);
        return;
      }
      await revalidateCatalog(product!.id);
      toast.success("Produto atualizado com sucesso");
    } else {
      const { error } = await supabase.from("products").insert(payload);
      if (error) {
        toast.error("Erro ao cadastrar produto");
        setLoading(false);
        return;
      }
      await revalidateCatalog();
      toast.success("Produto cadastrado com sucesso");
    }

    router.push("/admin/produtos");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          {/* Name */}
          <div className="space-y-1">
            <Label htmlFor="name">Nome *</Label>
            <Input id="name" placeholder="Ex: Anel Solitário Dourado" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              rows={3}
              placeholder="Descreva os detalhes, materiais e características da peça..."
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Price + Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="price">Preço (R$) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                {...register("price", { valueAsNumber: true })}
              />
              {errors.price && (
                <p className="text-xs text-destructive">{errors.price.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="stock">Estoque *</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                {...register("stock", { valueAsNumber: true })}
              />
              {errors.stock && (
                <p className="text-xs text-destructive">{errors.stock.message}</p>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1">
            <Label>Categoria</Label>
            <Select
              defaultValue={product?.category_id ?? undefined}
              onValueChange={(v) => setValue("category_id", v === "none" ? null : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecionar categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem categoria</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Active toggle */}
          <div className="flex items-center gap-3">
            <Label>Status</Label>
            <button
              type="button"
              onClick={() => setValue("active", !activeValue)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                activeValue ? "bg-rose-500" : "bg-muted"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  activeValue ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </button>
            <span className="text-sm text-muted-foreground">
              {activeValue ? "Visível no catálogo" : "Oculto no catálogo"}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardContent className="pt-6 space-y-3">
          <Label>Imagens (máx. 5)</Label>
          <div className="flex flex-wrap gap-2">
            {imageUrls.map((url) => (
              <div key={url} className="relative group">
                <img
                  src={url}
                  alt="produto"
                  className="h-20 w-20 object-cover rounded-md border"
                />
                <button
                  type="button"
                  onClick={() => removeImage(url)}
                  className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {imageUrls.length < 5 && (
              <label className="h-20 w-20 border-2 border-dashed rounded-md flex flex-col items-center justify-center cursor-pointer hover:bg-muted transition-colors text-muted-foreground">
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    <span className="text-xs mt-1">Upload</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP até 5MB cada. A primeira imagem é a principal.
          </p>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button
          type="submit"
          className="bg-rose-500 hover:bg-rose-600"
          disabled={loading || uploading}
        >
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {isEditing ? "Salvar Alterações" : "Cadastrar Produto"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/produtos")}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
