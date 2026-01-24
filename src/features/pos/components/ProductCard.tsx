"use client";

import React, { useMemo, useState } from "react";
import { ChefHat, Plus } from "lucide-react";
import Image from "next/image";
import type { Product } from "../domain/schemas";
import { formatMoney } from "@/src/lib/money";
import { Button } from "@/src/components/ui/Button";
import { cn } from "@/src/lib/cn";

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

const FALLBACK_IMAGE_SRC = "/product-placeholder.svg";
const NEXT_IMAGE_ALLOWED_HOSTS = new Set(["localhost", "127.0.0.1", "assets.epicurious.com"]);

function canUseNextImage(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return NEXT_IMAGE_ALLOWED_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <ProductCardInner
      key={`${product.id}:${product.imageUrl ?? "no-image"}`}
      product={product}
      onAdd={onAdd}
    />
  );
}

function ProductCardInner({ product, onAdd }: ProductCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hadError, setHadError] = useState(false);

  const src = useMemo(() => {
    if (hadError) return FALLBACK_IMAGE_SRC;
    return product.imageUrl?.trim() ? product.imageUrl : FALLBACK_IMAGE_SRC;
  }, [hadError, product.imageUrl]);

  const isFallback = src === FALLBACK_IMAGE_SRC;
  const useNextImage = canUseNextImage(src);

  return (
    <Button
      onClick={() => onAdd(product)}
      variant="ghost"
      className="group w-full bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 hover:shadow-md hover:border-blue-500 dark:hover:border-blue-400 transition-all active:scale-95 flex flex-col justify-between h-full text-left"
      aria-label={`Add ${product.name}`}
    >
      <div
        className={cn(
          "relative h-32 w-full rounded-lg mb-4 overflow-hidden flex items-center justify-center",
          product.color,
        )}
      >
        {useNextImage ? (
          <Image
            src={src}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-contain p-2 transition-opacity duration-300",
              isLoaded ? "opacity-100" : "opacity-0",
            )}
            onLoad={() => setIsLoaded(true)}
            onError={() => {
              setHadError(true);
              setIsLoaded(true);
            }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- fallback for unknown external hostnames
          <img
            src={src}
            alt={product.name}
            className={cn(
              "absolute inset-0 h-full w-full object-contain p-2 transition-opacity duration-300",
              isLoaded ? "opacity-100" : "opacity-0",
            )}
            loading="lazy"
            onLoad={() => setIsLoaded(true)}
            onError={() => {
              setHadError(true);
              setIsLoaded(true);
            }}
          />
        )}

        {/* Skeleton */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-r from-white/30 via-white/60 to-white/30 dark:from-slate-700/30 dark:via-slate-700/50 dark:to-slate-700/30 animate-pulse transition-opacity duration-300",
            isLoaded ? "opacity-0" : "opacity-100",
          )}
          aria-hidden="true"
        />

        {/* Icon overlay for fallback / while loading */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-opacity duration-300",
            isFallback || !isLoaded ? "opacity-60" : "opacity-0",
          )}
          aria-hidden="true"
        >
          <ChefHat size={40} className="group-hover:scale-110 transition-transform duration-300" />
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 leading-tight mb-1">{product.name}</h3>
        <div className="flex justify-between items-center mt-2">
          <span className="font-bold text-slate-900 dark:text-slate-100">{formatMoney(product.price)}</span>
          <span
            className="bg-slate-100 dark:bg-slate-800 p-2 rounded-full text-blue-600 dark:text-blue-300 group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-500 transition-colors"
            aria-hidden="true"
          >
            <Plus size={16} />
          </span>
        </div>
      </div>
    </Button>
  );
}

