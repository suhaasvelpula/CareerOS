"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Alert, ArrowLeft, ArrowRight, Check, Sparkles, Target, UserIcon, Layers } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { TagInput } from "@/modules/onboarding/TagInput";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Postgraduate"];

const BRANCHES = [
  "Computer Science & Engineering",
  "Information Technology",
  "Data Science & AI",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Design",
  "Commerce",
  "Economics",
  "Other",
];

const SKILL_SUGGESTIONS = [
  "Python",
  "Java",
  "C++",
  "JavaScript",
  "React",
  "SQL",
  "Git",
  "Machine Learning",
  "Data analysis",
  "Figma",
  "Excel",
  "Writing",
  "Public speaking",
];

const INTEREST_SUGGESTIONS = [
  "AI & ML",
  "Web development",
  "Mobile apps",
  "Data science",
  "Product management",
  "Design & UX",
  "Startups",
  "Research",
  "Cybersecurity",
  "Finance",
  "Consulting",
  "Open source",
  "Robotics",
];

const GOAL_SUGGESTIONS = [
  "Land a summer internship",
  "Crack campus placements",
  "Build a strong portfolio",
  "Explore research",
  "Start a side project",
  "Win a hackathon",
];

type FormState = {
  fullName: string;
  college: string;
  year: string;
  branch: string;
  skills: string[];
  interests: string[];
  goals: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const STEP_META = [
  { title: "About you", caption: "So we know who we're planning for.", icon: UserIcon },
  { title: "Your skills", caption: "What can you already do, even a little?", icon: Layers },
  { title: "Your interests", caption: "What actually makes you curious?", icon: Sparkles },
  { title: "Your goal", caption: "What does a good next year look like?", icon: Target },
  { title: "Review", caption: "One last look before we build your dashboard.", icon: Check },
];

export function OnboardingWizard({
  initial,
  editing,
}: {
  initial: Profile | null;
  editing: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>({
    fullName: initial?.fullName ?? "",
    college: initial?.college ?? "",
    year: initial?.year ?? "",
    branch: initial?.branch ?? "",
    skills: initial?.skills ?? [],
    interests: initial?.interests ?? [],
    goals: initial?.goals ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const progress = useMemo(() => Math.round(((step + 1) / STEP_META.length) * 100), [step]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setSaveError(null);
  }

  function validateStep(index: number): boolean {
    const next: Errors = {};
    if (index === 0) {
      if (form.fullName.trim().length < 2) next.fullName = "Enter your full name.";
      if (!form.year) next.year = "Pick your current year.";
      if (!form.branch.trim()) next.branch = "Pick or type your branch.";
    }
    if (index === 1 && form.skills.length === 0) {
      next.skills = "Add at least one skill — even 'Excel' or 'Writing' counts.";
    }
    if (index === 2 && form.interests.length === 0) {
      next.interests = "Pick at least one interest so we can match paths.";
    }
    if (index === 3 && form.goals.trim().length < 10) {
      next.goals = "Write a sentence about what you want in the next year.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function persist(extra: Record<string, unknown> = {}) {
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.fullName.trim(),
        college: form.college.trim() || null,
        year: form.year || null,
        branch: form.branch.trim() || null,
        skills: form.skills,
        interests: form.interests,
        goals: form.goals.trim() || null,
        ...extra,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json?.error ?? "Could not save your profile. Please try again.");
    }
    return json.data.profile as Profile;
  }

  async function handleNext() {
    if (!validateStep(step)) return;
    setSaving(true);
    setSaveError(null);
    try {
      await persist();
      setStep((prev) => Math.min(prev + 1, STEP_META.length - 1));
    } catch (error) {
      setSaveError((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleFinish() {
    if (saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      await persist({ onboardingComplete: true });
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setSaveError((error as Error).message);
      setSaving(false);
    }
  }

  const meta = STEP_META[step];
  const Icon = meta.icon;

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <div className="mb-8">
        <div className="flex items-center justify-between text-[12px] text-mute">
          <span className="font-medium text-ink-soft">
            Step {step + 1} of {STEP_META.length}
          </span>
          <span>{progress}% complete</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-cloud">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-violet transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="card p-5 sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
            <Icon className="size-5" />
          </span>
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-tight text-ink sm:text-[28px]">
              {editing ? "Edit your profile" : meta.title}
            </h1>
            <p className="mt-1 text-[14px] leading-relaxed text-mute">{meta.caption}</p>
          </div>
        </div>

        <div className="mt-8">
          {step === 0 ? (
            <div className="space-y-5">
              <Field label="Full name" error={errors.fullName}>
                {({ id, describedBy }) => (
                  <Input
                    id={id}
                    autoComplete="name"
                    placeholder="Aarav Mehta"
                    value={form.fullName}
                    onChange={(event) => set("fullName", event.target.value)}
                    invalid={Boolean(errors.fullName)}
                    aria-describedby={describedBy}
                  />
                )}
              </Field>
              <Field label="College" optional hint="Helps with campus-specific opportunities later.">
                {({ id }) => (
                  <Input
                    id={id}
                    placeholder="IIT Bombay"
                    value={form.college}
                    onChange={(event) => set("college", event.target.value)}
                  />
                )}
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Year" error={errors.year}>
                  {({ id, describedBy }) => (
                    <Select
                      id={id}
                      value={form.year}
                      onChange={(event) => set("year", event.target.value)}
                      aria-describedby={describedBy}
                      aria-invalid={Boolean(errors.year) || undefined}
                      className={errors.year ? "border-rose/60" : undefined}
                    >
                      <option value="">Select your year</option>
                      {YEARS.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Branch" error={errors.branch}>
                  {({ id, describedBy }) => (
                    <>
                      <Input
                        id={id}
                        list="branch-options"
                        placeholder="Computer Science"
                        value={form.branch}
                        onChange={(event) => set("branch", event.target.value)}
                        invalid={Boolean(errors.branch)}
                        aria-describedby={describedBy}
                      />
                      <datalist id="branch-options">
                        {BRANCHES.map((branch) => (
                          <option key={branch} value={branch} />
                        ))}
                      </datalist>
                    </>
                  )}
                </Field>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-3">
              <TagInput
                label="Add a skill"
                values={form.skills}
                onChange={(next) => set("skills", next)}
                suggestions={SKILL_SUGGESTIONS}
                placeholder="e.g. Python"
                max={40}
              />
              {errors.skills ? <p className="text-[12.5px] text-rose">{errors.skills}</p> : null}
              <p className="text-[12.5px] text-mute">
                Be honest, not impressive — {form.skills.length ? `${form.skills.length} added.` : "we start from where you are."}
              </p>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-3">
              <TagInput
                label="Add an interest"
                values={form.interests}
                onChange={(next) => set("interests", next)}
                suggestions={INTEREST_SUGGESTIONS}
                placeholder="e.g. AI & ML"
                max={20}
              />
              {errors.interests ? <p className="text-[12.5px] text-rose">{errors.interests}</p> : null}
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {GOAL_SUGGESTIONS.map((goal) => {
                  const active = form.goals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() =>
                        set(
                          "goals",
                          active
                            ? form.goals.replace(goal, "").replace(/^,\s*|,\s*$/g, "").trim()
                            : [form.goals.trim(), goal].filter(Boolean).join(", "),
                        )
                      }
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[12.5px] transition-colors",
                        active
                          ? "border-primary/30 bg-primary-soft font-medium text-primary-dark"
                          : "border-line bg-white text-ink-soft hover:border-primary/30",
                      )}
                    >
                      {active ? "✓ " : "+ "}
                      {goal}
                    </button>
                  );
                })}
              </div>
              <Field label="In your own words" error={errors.goals} hint="One or two sentences is plenty.">
                {({ id, describedBy }) => (
                  <Textarea
                    id={id}
                    placeholder="I want to land a summer internship as a machine learning engineer and graduate with a portfolio that proves I can ship real products."
                    value={form.goals}
                    onChange={(event) => set("goals", event.target.value)}
                    invalid={Boolean(errors.goals)}
                    aria-describedby={describedBy}
                  />
                )}
              </Field>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-line bg-mist p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-primary to-violet text-[15px] font-semibold text-white">
                    {form.fullName
                      .split(" ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase())
                      .join("")}
                  </span>
                  <div>
                    <p className="font-display text-[17px] font-semibold text-ink">{form.fullName}</p>
                    <p className="text-[12.5px] text-mute">
                      {[form.year, form.branch, form.college].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>
                <dl className="mt-5 space-y-3.5">
                  <div>
                    <dt className="eyebrow">Skills</dt>
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                      {form.skills.map((skill) => (
                        <span key={skill} className="rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-ink-soft ring-1 ring-line">
                          {skill}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Interests</dt>
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                      {form.interests.map((interest) => (
                        <span key={interest} className="rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-ink-soft ring-1 ring-line">
                          {interest}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Goal</dt>
                    <dd className="mt-1.5 text-[13.5px] leading-relaxed text-ink">{form.goals}</dd>
                  </div>
                </dl>
              </div>
              <p className="flex items-start gap-2 rounded-xl bg-primary-soft/60 px-3.5 py-3 text-[12.5px] leading-relaxed text-primary-deep">
                <Sparkles className="mt-0.5 size-4 shrink-0" />
                You can change any of this later. Your profile powers every module, so keeping it current keeps
                your recommendations sharp.
              </p>
            </div>
          ) : null}
        </div>

        {saveError ? (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose/20 bg-rose-soft px-3 py-2.5 text-[12.5px] text-rose">
            <Alert className="mt-0.5 size-4 shrink-0" />
            <span>{saveError}</span>
          </div>
        ) : null}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
          <Button
            variant="ghost"
            onClick={() => setStep((prev) => Math.max(0, prev - 1))}
            disabled={step === 0 || saving}
            icon={<ArrowLeft className="size-4" />}
          >
            Back
          </Button>
          {step < STEP_META.length - 1 ? (
            <Button onClick={handleNext} loading={saving} icon={<ArrowRight className="size-4" />}>
              Continue
            </Button>
          ) : (
            <Button onClick={handleFinish} loading={saving} icon={<Check className="size-4" />}>
              {editing ? "Save changes" : "Finish setup"}
            </Button>
          )}
        </div>
      </div>

      {!editing ? (
        <p className="mt-5 text-center text-[12px] text-mute">
          You can skip optional questions — but a richer profile means sharper guidance.
        </p>
      ) : null}
    </div>
  );
}
