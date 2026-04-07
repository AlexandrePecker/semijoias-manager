"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";

interface WhatsAppButtonProps {
  product: Product;
}

export default function WhatsAppButton({ product }: WhatsAppButtonProps) {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

  const handleClick = () => {
    const productUrl = `${window.location.origin}/produto/${product.id}`;
    const formattedPrice = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(product.price);

    const message = encodeURIComponent(
      `Olá! Tenho interesse na peça *${product.name}* (${formattedPrice}).\n\nLink: ${productUrl}`
    );

    const url = whatsappNumber
      ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${message}`
      : `https://wa.me?text=${message}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Button
      onClick={handleClick}
      className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold gap-2"
      size="lg"
    >
      <MessageCircle className="h-5 w-5" />
      Tenho Interesse — Chamar no WhatsApp
    </Button>
  );
}
