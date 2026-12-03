"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import ReactMarkdown from "react-markdown";
import { Close, Refresh, Send, Sparkles, Trash, Alert } from "@/components/icons";
import { Spinner } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { AgentMessage, AgentSuggestion } from "@/lib/types";
import { useAgent } from "@/modules/agent/AgentProvider";

const STARTERS = [
  "What should I do this week?",
  "Which skills should I learn next?",
  "How do I get my first internship?",
  "Review my profile and tell me what's missing.",
];

const GREETING: AgentMessage = {
  id: "greeting",
  role: "assistant",
  content:
    "Hi! I'm your **Career Agent**. I can see your profile and your journey progress, so ask me anything about your next step — or pick one of these to start.",
  suggestions: [],
  createdAt: new Date().toISOString(),
};

function SuggestionChips({
  suggestions,
  onNavigate,
}: {
  suggestions: AgentSuggestion[];
  onNavigate: () => void;
}) {
  if (!suggestions.length) return null;
  return (
    <div className="mt-2.5 flex flex-wrap gap-1.5">
      {suggestions.map((item) => (
        <Link
          key={`${item.href}-${item.label}`}
          href={item.href}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary-soft px-3 py-1.5 text-[12px] font-medium text-primary-dark transition-colors hover:bg-[#e4e1fb]"
        >
          {item.label}
          <span aria-hidden="true">→</span>
        </Link>
      ))}
    </div>
  );
}

function Bubble({ message, onNavigate }: { message: AgentMessage; onNavigate: () => void }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white shadow-[0_8px_18px_-12px_rgba(90,87,214,0.9)]">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2.5">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-violet text-white">
        <Sparkles className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="agent-md rounded-2xl rounded-tl-md border border-line bg-mist px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink">
          <ReactMarkdown
            components={{
              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
              ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>,
              ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>,
              strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
              a: ({ href, children }) => (
                <Link href={href ?? "#"} className="font-medium text-primary underline decoration-primary/30 underline-offset-2">
                  {children}
                </Link>
              ),
              code: ({ children }) => (
                <code className="rounded bg-cloud px-1 py-0.5 font-mono text-[12px]">{children}</code>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
        <SuggestionChips suggestions={message.suggestions} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export function AgentPanel() {
  const {
    open,
    closeAgent,
    messages,
    loadingHistory,
    sending,
    clearing,
    error,
    failedText,
    send,
    retry,
    dismissError,
    clear,
  } = useAgent();

  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 250);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, sending, loadingHistory]);

  useEffect(() => {
    if (failedText) {
      setDraft((current) => (current ? current : failedText));
      inputRef.current?.focus();
    }
  }, [failedText]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") closeAgent();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeAgent]);

  async function submit() {
    const text = draft.trim();
    if (!text || sending) return;
    setDraft("");
    await send(text);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  const visible = messages.length ? messages : [GREETING];

  return (
    <div
      className={cn("fixed inset-0 z-50 lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[424px]", !open && "pointer-events-none")}
      aria-hidden={!open}
    >
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        onClick={closeAgent}
        aria-label="Close the agent"
        className={cn(
          "absolute inset-0 bg-ink/35 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Career Agent"
        inert={!open}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-line bg-white shadow-[0_0_60px_-20px_rgba(25,26,58,0.35)] transition-transform duration-300 ease-out lg:w-[424px]",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <span className="relative grid size-9 place-items-center rounded-full bg-gradient-to-br from-primary to-violet text-white">
            <Sparkles className="size-4" />
            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-mint" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[15px] font-semibold text-ink">Career Agent</h2>
            <p className="text-[11.5px] text-mute">Reads your profile · always on</p>
          </div>
          {confirmClear ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  void clear();
                }}
                disabled={clearing}
                className="rounded-full bg-rose-soft px-2.5 py-1.5 text-[11.5px] font-semibold text-rose"
              >
                {clearing ? "Clearing…" : "Clear"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-full px-2 py-1.5 text-[11.5px] text-mute"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={!messages.length}
              className="grid size-8 place-items-center rounded-lg text-mute transition-colors hover:bg-cloud hover:text-ink disabled:opacity-40"
              aria-label="Clear conversation"
              title="Clear conversation"
            >
              <Trash className="size-4" />
            </button>
          )}
          <button
            type="button"
            onClick={closeAgent}
            className="grid size-8 place-items-center rounded-lg text-mute transition-colors hover:bg-cloud hover:text-ink"
            aria-label="Close"
          >
            <Close className="size-4" />
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {loadingHistory ? (
            <div className="space-y-3" aria-label="Loading conversation">
              <div className="skeleton h-16 w-3/4 rounded-2xl" />
              <div className="skeleton ml-auto h-10 w-1/2 rounded-2xl" />
            </div>
          ) : (
            visible.map((message) => (
              <Bubble key={message.id} message={message} onNavigate={closeAgent} />
            ))
          )}

          {messages.length === 0 && !loadingHistory ? (
            <div className="flex flex-wrap gap-1.5">
              {STARTERS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void send(prompt)}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-left text-[12px] text-ink-soft transition-colors hover:border-primary/40 hover:text-primary-dark"
                >
                  {prompt}
                </button>
              ))}
            </div>
          ) : null}

          {sending ? (
            <div className="flex items-center gap-2.5 text-[12.5px] text-mute">
              <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-primary to-violet text-white">
                <Sparkles className="size-3.5" />
              </span>
              <span className="flex gap-1">
                <span className="size-1.5 rounded-full bg-primary" style={{ animation: "pulse-dot 1s infinite" }} />
                <span className="size-1.5 rounded-full bg-primary" style={{ animation: "pulse-dot 1s infinite 0.15s" }} />
                <span className="size-1.5 rounded-full bg-primary" style={{ animation: "pulse-dot 1s infinite 0.3s" }} />
              </span>
              thinking about your profile…
            </div>
          ) : null}

          {error ? (
            <div className="rounded-xl border border-rose/20 bg-rose-soft px-3 py-2.5 text-[12.5px] text-rose">
              <div className="flex items-start gap-2">
                <Alert className="mt-0.5 size-4 shrink-0" />
                <p className="flex-1">{error}</p>
              </div>
              <div className="mt-2 flex items-center gap-2 pl-6">
                {failedText ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft("");
                      retry();
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-semibold text-rose"
                  >
                    <Refresh className="size-3" /> Retry
                  </button>
                ) : null}
                <button type="button" onClick={dismissError} className="text-[11.5px] font-medium text-rose/70">
                  Dismiss
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-t border-line bg-white px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-end gap-2 rounded-2xl border border-line bg-mist p-1.5 pl-3 transition-colors focus-within:border-primary/50 focus-within:bg-white">
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              maxLength={2000}
              placeholder="Ask about your next step…"
              className="max-h-32 min-h-[38px] flex-1 resize-none bg-transparent py-2 text-[13.5px] text-ink placeholder:text-faint focus:outline-none"
              aria-label="Message the Career Agent"
            />
            <button
              type="button"
              onClick={() => void submit()}
              disabled={!draft.trim() || sending}
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-white transition-colors hover:bg-primary-dark disabled:opacity-40"
              aria-label="Send message"
            >
              {sending ? <Spinner className="size-4" /> : <Send className="size-4" />}
            </button>
          </div>
          <p className="mt-2 text-center text-[10.5px] text-faint">
            AI can make mistakes. Verify deadlines and details.
          </p>
        </div>
      </aside>
    </div>
  );
}
