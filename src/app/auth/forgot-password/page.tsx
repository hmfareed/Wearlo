"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { forgotPasswordAction } from "@/actions/auth";
import { Mail, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [resetLink, setResetLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await forgotPasswordAction({ email });
      if (!res.success) {
        setError(res.error || "Failed to process request.");
        return;
      }

      setSubmitted(true);
      if (res.data?.resetLink) {
        setResetLink(res.data.resetLink);
      }
    });
  };

  return (
    <div className="bg-neutral-900/70 border border-neutral-800 backdrop-blur-xl p-8 rounded-2xl shadow-2xl">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
          Reset Password
        </h1>
        <p className="text-sm text-neutral-400">
          Enter your registered email address and we will send you a link to reset your password.
        </p>
      </div>

      {submitted ? (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
            <div className="flex items-center gap-2 mb-1 font-semibold">
              <CheckCircle2 className="w-5 h-5" />
              <span>Reset Link Generated</span>
            </div>
            <p className="text-neutral-300 text-xs mt-1">
              If an account with <strong className="text-white">{email}</strong> exists, instructions have been sent. Please check your inbox and spam folder.
            </p>
          </div>

          {resetLink && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs space-y-2">
              <div className="font-semibold flex items-center gap-1.5">
                <span>⚡ Dev / Testing Shortcut:</span>
              </div>
              <p className="break-all text-neutral-300 font-mono text-[11px] bg-neutral-950/80 p-2 rounded border border-neutral-800">
                {resetLink}
              </p>
              <Link
                href={resetLink}
                className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300 underline"
              >
                Click here to reset password directly →
              </Link>
            </div>
          )}

          <Link
            href="/auth/login"
            className="w-full py-3 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all block text-center"
          >
            ← Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium flex items-center gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kwame@wearlo.com"
                className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-white text-neutral-950 font-semibold text-sm hover:bg-neutral-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Reset Link...</span>
              </>
            ) : (
              <>
                <span>Send Reset Link</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-4 text-center">
            <Link
              href="/auth/login"
              className="text-xs text-neutral-400 hover:text-white transition-colors"
            >
              Remember your password? Sign In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
