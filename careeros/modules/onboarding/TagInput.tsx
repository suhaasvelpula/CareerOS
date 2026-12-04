"use client";

import { useState, type KeyboardEvent } from "react";
import { Close, Plus } from "@/components/icons";
import { cn } from "@/lib/utils";

export function TagInput({
  values,
  onChange,
  suggestions = [],
  placeholder = "Type and press Enter",
  max = 20,
  label,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  max?: number;
  label: string;
}) {
  const [draft, setDraft] = useState("");

  function add(raw: string) {
    const value = raw.trim().replace(/,$/, "");
    if (!value) return;
    const exists = values.some((item) => item.toLowerCase() === value.toLowerCase());
    if (exists || values.length >= max) {
      setDraft("");
      return;
    }
    onChange([...values, value]);
    setDraft("");
  }

  function remove(value: string) {
    onChange(values.filter((item) => item !== value));
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && !draft && values.length) {
      remove(values[values.length - 1]);
    }
  }

  const remaining = suggestions.filter(
    (item) => !values.some((value) => value.toLowerCase() === item.toLowerCase()),
  );

  return (
    <div>
      <div
        className={cn(
          "flex min-h-[52px] flex-wrap items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-2 transition-colors focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10",
        )}
      >
        {values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-1 pl-2.5 pr-1 text-[12.5px] font-medium text-primary-dark"
          >
            {value}
            <button
              type="button"
              onClick={() => remove(value)}
              className="grid size-5 place-items-center rounded-full hover:bg-white/70"
              aria-label={`Remove ${value}`}
            >
              <Close className="size-3" />
            </button>
          </span>
        ))}
        <div className="flex min-w-[140px] flex-1 items-center gap-1">
          <Plus className="size-3.5 shrink-0 text-faint" />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => add(draft)}
            placeholder={values.length ? "Add another" : placeholder}
            aria-label={label}
            className="h-8 w-full bg-transparent text-[13.5px] text-ink placeholder:text-faint focus:outline-none"
          />
        </div>
      </div>
      {remaining.length ? (
        <div className="mt-3">
          <p className="text-[11.5px] text-faint">Tap to add</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {remaining.slice(0, 12).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => add(item)}
                className="rounded-full border border-line bg-white px-2.5 py-1 text-[12px] text-ink-soft transition-colors hover:border-primary/40 hover:text-primary-dark"
              >
                + {item}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
