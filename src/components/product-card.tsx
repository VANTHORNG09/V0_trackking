"use client";

import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/src/components/ui/button";

interface ProductCardProps {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  onAddToCart: (productId: number, quantity: number) => void;
}

export function ProductCard({
  id,
  name,
  description,
  price,
  imageUrl,
  onAddToCart,
}: ProductCardProps) {
  return (
    <div className="group cursor-pointer transition-all duration-300">
      <div className="relative mb-6 aspect-square overflow-hidden bg-neutral-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 text-neutral-600">
            <span className="text-sm">No image available</span>
          </div>
        )}
      </div>
      <div className="space-y-4">
        <div>
          <h3 className="font-serif text-xl tracking-tight text-neutral-900">
            {name}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-neutral-600">
            {description}
          </p>
        </div>
        <div className="flex items-end justify-between pt-2">
          <p className="font-serif text-2xl text-neutral-900">
            ${price.toFixed(2)}
          </p>
          <Button
            onClick={() => onAddToCart(id, 1)}
            variant="outline"
            size="icon"
            className="border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white"
          >
            <ShoppingCart className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
