"use client";

import { useEffect } from "react";
import { Alert, Refresh } from "@/components/icons";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="card mx-auto mt-6 max-w-md p-8 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-rose-soft text-rose">
        <Alert className="size-5" />
      </span>
      <h1 className="mt-4 font-display text-[20px] font-semibold text-ink">Something went sideways</h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-mute">
        We couldn&apos;t load this part of CareerOS. Your profile is safe — try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-[13px] font-semibold text-white hover:bg-primary-dark"
      >
        <Refresh className="size-4" /> Try again
      </button>
    </div>
  );
}
