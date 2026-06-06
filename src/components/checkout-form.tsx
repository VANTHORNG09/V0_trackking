"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button } from "@/src/components/ui/button";
import { apiClient } from "@/src/lib/api-client";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "",
);

interface CheckoutFormProps {
  items: Array<{ productId: number; quantity: number }>;
  total: number;
  customerEmail: string;
  customerName: string;
  onSuccess: () => void;
  onError: (error: string) => void;
}

function CheckoutFormContent({
  items,
  total,
  customerEmail,
  customerName,
  onSuccess,
  onError,
}: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      onError("Stripe not loaded");
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderResponse = await apiClient.createOrder(
        customerEmail,
        customerName,
        items,
      );

      // Confirm payment with Stripe
      const cardElement = elements.getElement(CardElement);
      const paymentResult = await stripe.confirmCardPayment(
        orderResponse.clientSecret,
        {
          payment_method: {
            card: cardElement!,
            billing_details: {
              email: customerEmail,
              name: customerName,
            },
          },
        },
      );

      if (paymentResult.error) {
        onError(paymentResult.error.message || "Payment failed");
      } else if (paymentResult.paymentIntent?.status === "succeeded") {
        // Confirm order on backend
        await apiClient.confirmOrder(
          orderResponse.orderId,
          paymentResult.paymentIntent.id,
        );
        onSuccess();
      }
    } catch (error) {
      onError(error instanceof Error ? error.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-neutral-900">
            Card Details
          </label>
          <div className="rounded border border-neutral-300 p-4">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: "16px",
                    color: "#262626",
                    "::placeholder": {
                      color: "#a3a3a3",
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        <div className="space-y-4 border-t border-neutral-200 pt-6">
          <div className="flex justify-between font-serif text-lg text-neutral-900">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <Button
        type="submit"
        disabled={!stripe || loading}
        className="w-full bg-neutral-900 py-3 text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {loading ? "Processing..." : "Complete Purchase"}
      </Button>
    </form>
  );
}

export function CheckoutForm(props: CheckoutFormProps) {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutFormContent {...props} />
    </Elements>
  );
}
