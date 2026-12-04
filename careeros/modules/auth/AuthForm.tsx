"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, ArrowRight, Sparkles } from "@/components/icons";
import { Button, Spinner } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [demoPending, setDemoPending] = useState(false);
  const [cookieBlocked, setCookieBlocked] = useState(false);

  /** Confirm the session cookie actually stuck before navigating. */
  async function sessionWorks(): Promise<boolean> {
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
      return res.ok;
    } catch {
      return false;
    }
  }

  function handleCookieBlocked() {
    setCookieBlocked(true);
    setError(
      "You're signed in, but your browser blocked the session cookie — that usually happens when the Preview is embedded in another page.",
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    setPending(true);
    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error ?? "Something went wrong. Please try again.");
        return;
      }
      if (!(await sessionWorks())) {
        handleCookieBlocked();
        return;
      }
      router.push(json.data.redirect);
      router.refresh();
    } catch {
      setError("You seem to be offline. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function handleDemo() {
    if (demoPending) return;
    setError(null);
    setDemoPending(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error ?? "The demo is unavailable right now.");
        return;
      }
      if (!(await sessionWorks())) {
        handleCookieBlocked();
        return;
      }
      router.push(json.data.redirect);
      router.refresh();
    } catch {
      setError("You seem to be offline. Check your connection and try again.");
    } finally {
      setDemoPending(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary-dark">
          <Sparkles className="size-3" />
          {mode === "login" ? "Welcome back" : "Start your journey"}
        </span>
        <h1 className="mt-4 font-display text-[30px] font-bold tracking-tight text-ink">
          {mode === "login" ? "Log in to CareerOS" : "Create your account"}
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-mute">
          {mode === "login"
            ? "Pick up where you left off — your profile and journey are waiting."
            : "One account, one profile. It takes about ten minutes to set up."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {mode === "signup" ? (
          <Field label="Full name">
            {({ id }) => (
              <Input
                id={id}
                name="name"
                autoComplete="name"
                placeholder="Aarav Mehta"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            )}
          </Field>
        ) : null}

        <Field label="Email">
          {({ id }) => (
            <Input
              id={id}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          )}
        </Field>

        <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
          {({ id, describedBy }) => (
            <Input
              id={id}
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby={describedBy}
              required
            />
          )}
        </Field>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose/20 bg-rose-soft px-3 py-2.5 text-[12.5px] text-rose"
          >
            <Alert className="mt-0.5 size-4 shrink-0" />
            <div className="flex-1">
              <span>{error}</span>
              {cookieBlocked ? (
                <button
                  type="button"
                  onClick={() => window.open(`${window.location.origin}/login`, "_blank", "noopener,noreferrer")}
                  className="mt-2 block rounded-full bg-white px-3 py-1.5 text-[11.5px] font-semibold text-rose"
                >
                  Open CareerOS in a new tab
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" loading={pending}>
          {mode === "login" ? "Log in" : "Create account"}
          {!pending ? <ArrowRight className="size-4" /> : null}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-wider text-faint">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        onClick={handleDemo}
        disabled={demoPending}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-amber/50 bg-amber-soft/60 px-4 py-3 text-[13px] font-medium text-[#7a5200] transition-colors hover:bg-amber-soft disabled:opacity-60"
      >
        {demoPending ? <Spinner className="size-4" /> : <Sparkles className="size-4" />}
        Explore with the demo account
        <span className="rounded-full bg-white/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
          Sample data
        </span>
      </button>
      <p className="mt-2 text-center text-[11.5px] text-mute">
        or sign in with <span className="font-medium text-ink-soft">demo@careeros.app</span> /{" "}
        <span className="font-medium text-ink-soft">careeros</span>
      </p>

      <p className="mt-7 text-center text-[13px] text-mute">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/signup" className="font-semibold text-primary hover:text-primary-dark">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:text-primary-dark">
              Log in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
