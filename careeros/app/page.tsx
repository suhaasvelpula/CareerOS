import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Sparkles, ArrowRight, Check, Target } from "@/components/icons";
import { DemoLoginButton } from "@/modules/auth/DemoLoginButton";

export default async function LandingPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-dvh bg-mist">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-mist/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <nav className="flex items-center gap-2">
            <Link href="/login" className="hidden rounded-full px-4 py-2 text-[13.5px] font-medium text-ink-soft hover:text-ink sm:block">
              Log in
            </Link>
            <ButtonLink href="/signup" size="sm">
              Get started
            </ButtonLink>
          </nav>
        </div>
      </header>

      <main>
        <section className="aurora relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-28 lg:pt-24">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3 py-1.5 text-[12px] font-medium text-primary-dark">
                <Sparkles className="size-3.5" />
                Your AI career operating system
              </span>
              <h1 className="mt-6 font-display text-[44px] font-bold leading-[1.04] tracking-tight text-ink sm:text-[56px]">
                One profile.
                <br />
                <span className="bg-gradient-to-r from-primary via-[#6d5ae8] to-violet bg-clip-text text-transparent">
                  Every step
                </span>{" "}
                of your career.
              </h1>
              <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-ink-soft">
                CareerOS turns a ten-minute profile into a semester roadmap, the right free resources, portfolio
                projects, hackathons and internship matches — with an AI agent that knows exactly where you are.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href="/signup" size="lg" icon={<ArrowRight className="size-4" />}>
                  Create your profile
                </ButtonLink>
                <DemoLoginButton />
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-mute">
                {["Free to start", "Built for Indian colleges", "Mobile-first"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-mint" /> {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="animate-fade-up [animation-delay:120ms]">
              <div className="relative mx-auto max-w-[440px]">
                <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-primary/12 via-violet/10 to-sky/15 blur-2xl" />
                <div className="relative rounded-[28px] border border-line bg-white p-5 shadow-[0_40px_80px_-40px_rgba(51,48,127,0.45)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-primary to-violet text-[11px] font-semibold text-white">
                        AM
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold text-ink">Aarav Mehta</p>
                        <p className="text-[11px] text-mute">3rd year · CSE · IIT Bombay</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-soft px-2 py-1 text-[10px] font-semibold text-[#8a5a00]">
                      Sample
                    </span>
                  </div>

                  <div className="mt-5 rounded-2xl bg-mist p-4">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="font-medium text-ink-soft">Journey progress</span>
                      <span className="font-semibold text-primary-dark">3 of 8</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-white">
                      <div className="h-full w-[37.5%] rounded-full bg-gradient-to-r from-primary to-violet" />
                    </div>
                    <div className="mt-3 grid grid-cols-8 gap-1">
                      {Array.from({ length: 8 }).map((_, index) => (
                        <span
                          key={index}
                          className={`h-1.5 rounded-full ${index < 3 ? "bg-primary" : "bg-white"}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-line p-3.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-violet text-white">
                      <Sparkles className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-mute">This week</p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink">
                        Ship the RAG study assistant and add it to your portfolio — it closes the gap for two
                        internship matches.
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {["Discover", "Roadmap", "Learn", "Jobs"].map((item) => (
                      <div key={item} className="rounded-xl border border-line px-3 py-2 text-[11.5px] font-medium text-ink-soft">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="eyebrow">Nine modules, one profile</p>
              <h2 className="mt-3 font-display text-[30px] font-bold tracking-tight text-ink sm:text-[36px]">
                Stop stitching your career together from ten tabs.
              </h2>
              <p className="mt-4 text-[15.5px] leading-relaxed text-ink-soft">
                Everything reads the same profile, so your roadmap, resources, projects and job matches stay in
                sync as you grow.
              </p>
            </div>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.href}
                    className="group rounded-2xl border border-line bg-mist/60 p-5 transition-colors hover:border-primary/25 hover:bg-white"
                  >
                    <span className="grid size-9 place-items-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-line">
                      <Icon className="size-[18px]" />
                    </span>
                    <h3 className="mt-3.5 text-[14.5px] font-semibold text-ink">{item.label}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-mute">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="aurora relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#211f52] via-[#33307f] to-[#5a57d6] px-6 py-12 text-white sm:px-12 lg:px-16">
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">Start in ten minutes</p>
                <h2 className="mt-3 font-display text-[32px] font-bold leading-tight sm:text-[38px]">
                  Your next semester starts with one profile.
                </h2>
                <p className="mt-3 text-[14.5px] leading-relaxed text-white/75">
                  Answer a few friendly questions. Your dashboard, roadmap and AI agent take it from there.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/signup" size="lg" className="bg-white text-primary-deep hover:bg-white/90">
                  Create your account
                </ButtonLink>
                <DemoLoginButton
                  variant="ghost"
                  className="[&>button]:border [&>button]:border-white/25 [&>button]:text-white hover:[&>button]:bg-white/10"
                  label="Try the live demo"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-[12.5px] text-mute sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2">
            <Target className="size-4 text-primary" />
            CareerOS — the calm operating system for your career.
          </div>
          <p>Built with Next.js, Tailwind and Supabase-ready auth.</p>
        </div>
      </footer>
    </div>
  );
}
