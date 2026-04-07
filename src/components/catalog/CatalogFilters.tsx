"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { Category } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface CatalogFiltersProps {
  categories: Category[];
  activeCategoryId?: string;
}

export default function CatalogFilters({
  categories,
  activeCategoryId,
}: CatalogFiltersProps) {
  const pathname = usePathname();

  if (categories.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-8">
      <Link href={pathname}>
        <Badge
          variant={!activeCategoryId ? "default" : "outline"}
          className={cn(
            "cursor-pointer transition-colors text-sm px-3 py-1",
            !activeCategoryId
              ? "bg-rose-500 hover:bg-rose-600"
              : "hover:bg-muted"
          )}
        >
          Todos
        </Badge>
      </Link>
      {categories.map((cat) => (
        <Link key={cat.id} href={`${pathname}?categoria=${cat.id}`}>
          <Badge
            variant={activeCategoryId === cat.id ? "default" : "outline"}
            className={cn(
              "cursor-pointer transition-colors text-sm px-3 py-1",
              activeCategoryId === cat.id
                ? "bg-rose-500 hover:bg-rose-600"
                : "hover:bg-muted"
            )}
          >
            {cat.name}
          </Badge>
        </Link>
      ))}
    </div>
  );
}
