import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-9 place-items-center rounded-[11px] bg-gradient-to-br from-primary to-violet shadow-[0_8px_20px_-8px_rgba(90,87,214,0.8)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="size-6" fill="none">
        <circle cx="18" cy="18" r="11" stroke="#D6D3FF" strokeWidth="2.2" strokeDasharray="3 4.4" strokeLinecap="round" />
        <circle cx="18" cy="18" r="5" fill="#fff" />
        <circle cx="18" cy="18" r="5" stroke="#5A57D6" strokeWidth="1.4" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/", className, compact }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="CareerOS home">
      <LogoMark />
      {!compact && (
        <span className="font-display text-[19px] font-bold tracking-tight text-ink">
          career<span className="text-primary">OS</span>
        </span>
      )}
    </Link>
  );
}
