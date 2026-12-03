import { Logo } from "@/components/ui/Logo";
import { Sparkles } from "@/components/icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="aurora relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1e1c4b] via-[#33307f] to-[#5a57d6] p-12 text-white lg:flex">
        <Logo href="/" className="[&_span:last-child]:text-white" />
        <div className="relative z-10 max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">One profile, every step</p>
          <h2 className="mt-4 font-display text-[40px] font-bold leading-[1.1] tracking-tight">
            Your whole career,
            <br />
            finally in one place.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/75">
            Discovery, roadmaps, learning, projects, opportunities and internships — all personalised from a
            single student profile.
          </p>
          <div className="mt-10 space-y-3">
            {[
              "A semester-by-semester roadmap that adapts to you",
              "Free resources mapped to every step",
              "An AI agent that knows where you are",
            ].map((line) => (
              <div key={line} className="flex items-center gap-3 text-[13.5px] text-white/85">
                <span className="grid size-6 place-items-center rounded-full bg-white/12">
                  <Sparkles className="size-3.5" />
                </span>
                {line}
              </div>
            ))}
          </div>
        </div>
        <p className="text-[12px] text-white/45">Built for college students who want direction, not noise.</p>
      </aside>

      <div className="flex flex-col">
        <div className="px-6 pt-6 lg:hidden">
          <Logo href="/" />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
