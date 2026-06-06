"use client";

import { X } from "lucide-react";
import { Button } from "@/src/components/ui/button";

interface CartItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
}

interface CartProps {
  items: CartItem[];
  onRemove: (productId: number) => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onCheckout: () => void;
}

export function Cart({
  items,
  onRemove,
  onUpdateQuantity,
  onCheckout,
}: CartProps) {
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center">
        <p className="text-neutral-600">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-lg border border-neutral-200 bg-white p-8">
      <div>
        <h3 className="font-serif text-xl text-neutral-900">Order Summary</h3>
      </div>

      <div className="space-y-4 border-t border-neutral-200 pt-6">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex items-start justify-between gap-4"
          >
            <div className="flex-1">
              <p className="font-medium text-neutral-900">{item.productName}</p>
              <p className="text-sm text-neutral-600">
                ${item.price.toFixed(2)} each
              </p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="10"
                value={item.quantity}
                aria-label={`Quantity for ${item.productName}`}
                title={`Quantity for ${item.productName}`}
                onChange={(e) =>
                  onUpdateQuantity(
                    item.productId,
                    parseInt(e.target.value) || 1,
                  )
                }
                className="w-12 border border-neutral-300 px-2 py-1 text-center text-sm"
              />
              <p className="w-16 text-right font-medium text-neutral-900">
                ${(item.price * item.quantity).toFixed(2)}
              </p>
              <button
                type="button"
                onClick={() => onRemove(item.productId)}
                className="text-neutral-400 transition-colors hover:text-neutral-600"
                aria-label={`Remove ${item.productName}`}
                title={`Remove ${item.productName}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4 border-t border-neutral-200 pt-6">
        <div className="flex justify-between text-neutral-600">
          <span>Subtotal</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>Shipping</span>
          <span>Calculated at checkout</span>
        </div>
        <div className="border-t border-neutral-200 pt-4">
          <div className="flex justify-between font-serif text-lg font-semibold text-neutral-900">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <Button
        onClick={onCheckout}
        className="w-full bg-neutral-900 py-3 text-white transition-colors hover:bg-neutral-800"
      >
        Proceed to Checkout
      </Button>
    </div>
  );
}
