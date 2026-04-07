"use client";

import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import type { Product } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const mainImage = product.images[0] ?? null;
  const formattedPrice = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(product.price);

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <div className="aspect-square relative bg-muted overflow-hidden">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <Package className="h-12 w-12 opacity-30" />
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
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
