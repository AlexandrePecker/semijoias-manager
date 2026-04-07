"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { revalidateCatalog } from "@/app/actions/revalidate";
import { Button } from "@/components/ui/button";

interface ToggleActiveButtonProps {
  productId: string;
  active: boolean;
}

export default function ToggleActiveButton({ productId, active }: ToggleActiveButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ active: !active })
      .eq("id", productId);

    if (error) {
      toast.error("Erro ao alterar status");
    } else {
      await revalidateCatalog(productId);
      toast.success(active ? "Produto ocultado do catálogo" : "Produto visível no catálogo");
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8"
      onClick={toggle}
      disabled={loading}
      title={active ? "Ocultar do catálogo" : "Tornar visível"}
    >
      {active ? (
        <Eye className="h-4 w-4 text-green-600" />
      ) : (
        <EyeOff className="h-4 w-4 text-muted-foreground" />
      )}
    </Button>
  );
}
