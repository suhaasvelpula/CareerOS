"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AgentMessage } from "@/lib/types";

type AgentContextValue = {
  open: boolean;
  openAgent: () => void;
  closeAgent: () => void;
  messages: AgentMessage[];
  loadingHistory: boolean;
  sending: boolean;
  clearing: boolean;
  error: string | null;
  failedText: string | null;
  send: (text: string) => Promise<void>;
  retry: () => void;
  dismissError: () => void;
  clear: () => void;
};

const AgentContext = createContext<AgentContextValue | null>(null);

export function useAgent(): AgentContextValue {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error("useAgent must be used inside AgentProvider");
  return ctx;
}

export function AgentProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedText, setFailedText] = useState<string | null>(null);
  const loaded = useRef(false);
  const sendingRef = useRef(false);

  const loadHistory = useCallback(async () => {
    if (loaded.current) return;
    loaded.current = true;
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/agent", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.ok) setMessages(json.data.messages as AgentMessage[]);
    } catch {
      loaded.current = false;
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  const openAgent = useCallback(() => {
    setOpen(true);
    void loadHistory();
  }, [loadHistory]);

  const closeAgent = useCallback(() => setOpen(false), []);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || sendingRef.current) return;
      sendingRef.current = true;
      setSending(true);
      setError(null);
      setFailedText(null);

      const optimistic: AgentMessage = {
        id: `local-${Date.now()}`,
        role: "user",
        content: message,
        suggestions: [],
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimistic]);

      try {
        const res = await fetch("/api/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, page: pathname }),
        });
        const json = await res.json();

        if (!res.ok || !json.ok) {
          setMessages((prev) => prev.filter((item) => item.id !== optimistic.id));
          setError(json?.error ?? "Your agent could not reply just now. Please try again.");
          setFailedText(message);
          return;
        }

        setMessages((prev) => [
          ...prev.filter((item) => item.id !== optimistic.id),
          json.data.userMessage as AgentMessage,
          json.data.assistantMessage as AgentMessage,
        ]);
      } catch {
        setMessages((prev) => prev.filter((item) => item.id !== optimistic.id));
        setError("You seem to be offline. Check your connection and try again.");
        setFailedText(message);
      } finally {
        sendingRef.current = false;
        setSending(false);
      }
    },
    [pathname],
  );

  const retry = useCallback(() => {
    if (!failedText) return;
    const text = failedText;
    setFailedText(null);
    void send(text);
  }, [failedText, send]);

  const dismissError = useCallback(() => {
    setError(null);
    setFailedText(null);
  }, []);

  const clear = useCallback(async () => {
    setClearing(true);
    setError(null);
    try {
      const res = await fetch("/api/agent", { method: "DELETE" });
      if (res.ok) setMessages([]);
      else setError("Could not clear the conversation. Try again.");
    } catch {
      setError("Could not clear the conversation. Try again.");
    } finally {
      setClearing(false);
    }
  }, []);

  const value = useMemo<AgentContextValue>(
    () => ({
      open,
      openAgent,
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
    }),
    [open, openAgent, closeAgent, messages, loadingHistory, sending, clearing, error, failedText, send, retry, dismissError, clear],
  );

  return <AgentContext.Provider value={value}>{children}</AgentContext.Provider>;
}
