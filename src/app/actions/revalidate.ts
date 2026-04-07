"use server";

import { revalidatePath } from "next/cache";

/**
 * Invalidates the ISR cache for all public catalog pages.
 * Call this after any product create/update/delete to ensure
 * the public catalog reflects changes immediately (fixes M5).
 */
export async function revalidateCatalog(productId?: string) {
  revalidatePath("/", "page");
  if (productId) {
    revalidatePath(`/produto/${productId}`, "page");
  }
}
