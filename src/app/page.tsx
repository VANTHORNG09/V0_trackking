"use client";

import { useState, useEffect } from "react";
import { ProductCard } from "@/src/components/product-card";
import { Cart } from "@/src/components/cart";
import { CheckoutForm } from "@/src/components/checkout-form";
import { apiClient } from "@/src/lib/api-client";
import { Button } from "@/src/components/ui/button";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
}

interface CartItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
}

export default function Page() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [step, setStep] = useState<"shop" | "cart" | "checkout" | "success">(
    "shop",
  );
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getProducts();
      setProducts(data);
    } catch (err) {
      setError("Failed to load products");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (productId: number, quantity: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const existingItem = cart.find((item) => item.productId === productId);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        ),
      );
    } else {
      setCart([
        ...cart,
        {
          productId,
          productName: product.name,
          price: product.price,
          quantity,
        },
      ]);
    }
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
    } else {
      setCart(
        cart.map((item) =>
          item.productId === productId ? { ...item, quantity } : item,
        ),
      );
    }
  };

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-neutral-600">Loading products...</p>
        </div>
      </main>
    );
  }

  if (step === "success") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <div className="max-w-md space-y-6 text-center">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-neutral-900">
              Thank You!
            </h1>
            <p className="text-neutral-600">
              Your order has been confirmed. Check your email for details.
            </p>
          </div>
          <Button
            onClick={() => {
              setStep("shop");
              setCart([]);
              setCustomerEmail("");
              setCustomerName("");
            }}
            className="w-full bg-neutral-900 text-white hover:bg-neutral-800"
          >
            Continue Shopping
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-neutral-200 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-neutral-900">
              Luxury Collections
            </h1>
            <button
              onClick={() => setStep("cart")}
              className="relative text-neutral-600 transition-colors hover:text-neutral-900"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {cart.length > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900 text-xs text-white">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12">
        {error && (
          <div className="mb-8 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {step === "shop" && (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="grid gap-12 sm:grid-cols-2">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    {...product}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="sticky top-8">
                <Cart
                  items={cart}
                  onRemove={handleRemoveFromCart}
                  onUpdateQuantity={handleUpdateQuantity}
                  onCheckout={() => setStep("checkout")}
                />
              </div>
            </div>
          </div>
        )}

        {step === "cart" && (
          <div className="max-w-2xl mx-auto space-y-8">
            <Button
              onClick={() => setStep("shop")}
              variant="outline"
              className="border-neutral-300 text-neutral-900 hover:bg-neutral-50"
            >
              ← Continue Shopping
            </Button>
            <Cart
              items={cart}
              onRemove={handleRemoveFromCart}
              onUpdateQuantity={handleUpdateQuantity}
              onCheckout={() => setStep("checkout")}
            />
          </div>
        )}

        {step === "checkout" && (
          <div className="max-w-2xl mx-auto space-y-8">
            <Button
              onClick={() => setStep("cart")}
              variant="outline"
              className="border-neutral-300 text-neutral-900 hover:bg-neutral-50"
            >
              ← Back to Cart
            </Button>

            <div className="space-y-6">
              <div className="rounded-lg border border-neutral-200 bg-white p-8">
                <h2 className="mb-6 font-serif text-2xl font-semibold text-neutral-900">
                  Shipping Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-900">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full border border-neutral-300 px-4 py-2 rounded text-neutral-900"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-900">
                      Email
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full border border-neutral-300 px-4 py-2 rounded text-neutral-900"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
              </div>

              <CheckoutForm
                items={cart.map((item) => ({
                  productId: item.productId,
                  quantity: item.quantity,
                }))}
                total={totalPrice}
                customerEmail={customerEmail}
                customerName={customerName}
                onSuccess={() => setStep("success")}
                onError={(err) => setError(err)}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
