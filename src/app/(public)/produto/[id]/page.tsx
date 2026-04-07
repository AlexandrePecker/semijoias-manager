import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import WhatsAppButton from "@/components/catalog/WhatsAppButton";

export const revalidate = 60;

async function getProduct(id: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("id", id)
    .eq("active", true)
    .single();
  return data ?? null;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) notFound();

  const mainImage = product.images[0] ?? null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao catálogo
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-3">
          <div className="aspect-square relative bg-muted rounded-xl overflow-hidden">
            {mainImage ? (
              <Image
                src={mainImage}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <Package className="h-16 w-16 opacity-30" />
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((img, idx) => (
                <div
                  key={idx}
                  className="aspect-square relative bg-muted rounded-md overflow-hidden"
                >
                  <Image
                    src={img}
                    alt={`${product.name} ${idx + 2}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col gap-4">
          {product.category && (
            <Badge variant="secondary" className="w-fit">
              {product.category.name}
            </Badge>
          )}

          <h1 className="text-2xl font-bold">{product.name}</h1>

          <p className="text-3xl font-bold text-rose-600">
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(product.price)}
          </p>

          {product.description && (
            <>
              <Separator />
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </>
          )}

          <Separator />

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Package className="h-4 w-4" />
            {product.stock > 0 ? (
              <span className="text-green-600 font-medium">
                Em estoque ({product.stock} disponível{product.stock > 1 ? "is" : ""})
              </span>
            ) : (
              <span className="text-red-500 font-medium">Fora de estoque</span>
            )}
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <WhatsAppButton product={product} />
            <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Ver mais peças
            </Link>
          </div>

          <p className="text-xs text-muted-foreground text-center mt-2">
            Ao clicar em &quot;Tenho Interesse&quot; você será redirecionado para o
            WhatsApp com os detalhes da peça.
          </p>
        </div>
      </div>
    </div>
  );
}
