"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Sparkles } from "@/components/icons";
import { Spinner, buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function DemoLoginButton({
  variant = "secondary",
  size = "lg",
  className,
  label = "Explore the demo",
}: {
  variant?: "primary" | "secondary" | "soft" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error ?? "The demo is unavailable right now.");
        return;
      }
      const check = await fetch("/api/profile", { cache: "no-store" });
      if (!check.ok) {
        setError("Your browser blocked the sign-in cookie. Open Preview in a new tab and try again.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("You seem to be offline. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={cn("flex flex-col items-start gap-2", className)}>
      <button type="button" onClick={start} disabled={pending} className={buttonClass(variant, size)}>
        {pending ? <Spinner className="size-4" /> : <Sparkles className="size-4" />}
        {pending ? "Opening the demo…" : label}
        <span className="rounded-full bg-amber-soft px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-[#8a5a00]">
          Sample data
        </span>
      </button>
      {error ? (
        <p role="alert" className="flex items-start gap-1.5 text-[12px] text-rose">
          <Alert className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
