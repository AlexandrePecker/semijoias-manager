"use client";

import Link from "next/link";
import { Package } from "lucide-react";
import type { Product } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ImageCarousel from "@/components/catalog/ImageCarousel";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const formattedPrice = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(product.price);

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <div className="aspect-square relative bg-muted overflow-hidden">
        {product.images.length > 0 ? (
          <ImageCarousel
            images={product.images}
            alt={product.name}
            className="absolute inset-0"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <Package className="h-12 w-12 opacity-30" />
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 z-30 bg-black/40 flex items-center justify-center pointer-events-none">
            <Badge variant="secondary" className="bg-white text-black font-semibold">
              Esgotado
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-4 pb-2">
        {product.category && (
          <p className="text-xs text-muted-foreground mb-1">{product.category.name}</p>
        )}
        <h3 className="font-semibold text-sm line-clamp-2 mb-1">{product.name}</h3>
        <p className="text-rose-600 font-bold">{formattedPrice}</p>
      </CardContent>

      <CardFooter className="p-4 pt-2">
        <Link href={`/produto/${product.id}`} className={cn(buttonVariants({ size: "sm" }), "w-full bg-rose-500 hover:bg-rose-600")}>
          Ver detalhes
        </Link>
      </CardFooter>
    </Card>
  );
}
