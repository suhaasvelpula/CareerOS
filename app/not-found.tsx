import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { ArrowLeft } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="aurora flex min-h-dvh flex-col items-center justify-center bg-mist px-6 text-center">
      <Logo />
      <p className="mt-10 font-display text-[56px] font-bold leading-none text-primary">404</p>
      <h1 className="mt-3 font-display text-[22px] font-semibold text-ink">This page isn&apos;t on the roadmap</h1>
      <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-mute">
        The link may be old, or the page may have moved. Your dashboard is still where it should be.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-[13px] font-semibold text-white hover:bg-primary-dark"
      >
        <ArrowLeft className="size-4" /> Back to dashboard
      </Link>
    </div>
  );
}
