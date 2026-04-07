"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageCarouselProps {
  images: string[];
  alt: string;
  /** extra classes on the outer wrapper */
  className?: string;
  /** passed to next/image sizes attribute */
  sizes?: string;
  /** show dot indicators below the image */
  showDots?: boolean;
  /** prioritise first image (use for above-the-fold) */
  priority?: boolean;
}

export default function ImageCarousel({
  images,
  alt,
  className,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  showDots = false,
  priority = false,
}: ImageCarouselProps) {
  const [index, setIndex] = useState(0);
  const total = images.length;

  const prev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIndex((i) => (i - 1 + total) % total);
  };

  const next = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIndex((i) => (i + 1) % total);
  };

  if (total === 0) {
    return (
      <div className={cn("relative flex items-center justify-center bg-muted", className)}>
        <Package className="h-12 w-12 opacity-30 text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* Images */}
      {images.map((src, i) => (
        <div
          key={src}
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            i === index ? "opacity-100 z-10" : "opacity-0 z-0"
          )}
        >
          <Image
            src={src}
            alt={`${alt} ${i + 1}`}
            fill
            className="object-cover"
            sizes={sizes}
            priority={priority && i === 0}
          />
        </div>
      ))}

      {/* Navigation arrows — only when more than one image */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Imagem anterior"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 z-20 cursor-pointer rounded-full bg-black/40 hover:bg-black/60 text-white p-0.5 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Próxima imagem"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 cursor-pointer rounded-full bg-black/40 hover:bg-black/60 text-white p-0.5 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Counter badge */}
          <span className="absolute bottom-1.5 right-1.5 z-20 rounded-full bg-black/50 text-white text-[10px] font-medium px-1.5 py-0.5 leading-none">
            {index + 1}/{total}
          </span>
        </>
      )}

      {/* Optional dot indicators */}
      {showDots && total > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex gap-1">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIndex(i);
              }}
              aria-label={`Ir para imagem ${i + 1}`}
              className={cn(
                "cursor-pointer rounded-full transition-all",
                i === index ? "bg-white w-4 h-1.5" : "bg-white/50 w-1.5 h-1.5"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
