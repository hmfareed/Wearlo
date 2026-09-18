"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  const isMock = searchParams.get("mock") === "true";

  const [status, setStatus] = useState<"verifying" | "success" | "failed">("verifying");
  const [errorMessage, setErrorMessage] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!reference) {
      setStatus("failed");
      setErrorMessage("No payment reference found.");
      return;
    }

    async function checkPayment() {
      try {
        const res = await fetch(`/api/payments/verify?reference=${encodeURIComponent(reference || "")}&mock=${isMock}`);
        const data = await res.json();

        if (data.success && data.orderId) {
          setStatus("success");
          setOrderId(data.orderId);
          setTimeout(() => {
            router.push(`/orders/${data.orderId}/confirmation`);
          }, 2000);
        } else {
          setStatus("failed");
          setErrorMessage(data.error || "Payment verification could not be completed.");
        }
      } catch (err: any) {
        setStatus("failed");
        setErrorMessage(err.message || "Network error while verifying payment.");
      }
    }

    checkPayment();
  }, [reference, isMock, router]);

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-6 text-center text-white">
      <div className="w-full max-w-md p-8 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl space-y-5">
        {status === "verifying" && (
          <>
            <Loader2 className="w-10 h-10 animate-spin text-amber-500 mx-auto" />
            <h1 className="text-xl font-bold">Verifying Payment...</h1>
            <p className="text-xs text-neutral-400">
              Please wait while we confirm your Paystack transaction. Do not refresh this page.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h1 className="text-xl font-bold text-emerald-400">Payment Confirmed!</h1>
            <p className="text-xs text-neutral-400">
              Your transaction was verified successfully. Redirecting to your receipt...
            </p>
            {orderId && (
              <Link
                href={`/orders/${orderId}/confirmation`}
                className="inline-block mt-3 px-4 py-2 rounded-xl bg-white text-neutral-950 text-xs font-bold"
              >
                View Order Receipt →
              </Link>
            )}
          </>
        )}

        {status === "failed" && (
          <>
            <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
            <h1 className="text-xl font-bold text-rose-400">Verification Unsuccessful</h1>
            <p className="text-xs text-neutral-400">{errorMessage}</p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/cart"
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white"
              >
                Return to Cart
              </Link>
              <Link
                href="/"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-bold text-neutral-950"
              >
                Return Home
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function CheckoutVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-xs text-neutral-400">
          Loading verification...
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
