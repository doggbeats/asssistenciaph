"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import ChatComposer, { type ChatMessage } from "@/components/ui/chat-composer";
import { cn } from "@/lib/cn";
import {
  ASSISTANT_GREETING,
  ASSISTANT_PRIVACY_NOTE,
} from "@/lib/assistant/labels";
import type {
  AssistantAction,
  AssistantHistoryMessage,
  AssistantResponse,
  AssistantSummary,
} from "@/lib/assistant/types";
import { csrfHeaders, resetCsrfToken } from "@/lib/security/csrf-client";

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  action?: AssistantAction;
  summary?: AssistantSummary;
  quickReplies?: string[];
  needsHumanConfirmation?: boolean;
  error?: boolean;
  stopped?: boolean;
}

interface FailedRequest {
  text: string;
  history: AssistantHistoryMessage[];
}

class AssistantRequestError extends Error {
  retryAfterSeconds?: number;
  code?: string;

  constructor(message: string, retryAfterSeconds?: number, code?: string) {
    super(message);
    this.name = "AssistantRequestError";
    this.retryAfterSeconds = retryAfterSeconds;
    this.code = code;
  }
}

const MAX_MESSAGE_LENGTH = 800;
const REQUEST_TIMEOUT_MS = 25_000;

/** Pausa de "leitura e digitação" antes de mostrar a resposta. */
const THINK_DELAY_MS = 900;
const PER_CHAR_DELAY_MS = 12;
const MAX_TYPING_DELAY_MS = 4_000;
const JITTER_MS = 500;

function humanReplyDelay(reply: string): number {
  const typing = Math.min(MAX_TYPING_DELAY_MS, reply.length * PER_CHAR_DELAY_MS);
  return Math.round(THINK_DELAY_MS + typing + Math.random() * JITTER_MS);
}

function waitWithAbort(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    let timer = 0;
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };

    timer = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Envia a mensagem com o token CSRF. Se o servidor recusar o token (cookie
 * expirado ou renovado), pede um novo e repete a requisição uma única vez.
 */
async function requestChat(
  text: string,
  history: AssistantHistoryMessage[],
  signal: AbortSignal,
): Promise<unknown> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const headers = await csrfHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    });

    const response = await fetch("/api/assistant/chat", {
      method: "POST",
      headers,
      body: JSON.stringify({ message: text, history }),
      signal,
      cache: "no-store",
      credentials: "same-origin",
    });

    const payload: unknown = await response.json().catch(() => null);

    if (response.ok) return payload;

    const error = parseApiError(payload, response.status);

    if (response.status === 403 && error.code === "invalid_csrf" && attempt === 0) {
      resetCsrfToken();
      continue;
    }

    throw error;
  }

  throw new AssistantRequestError(
    "Não consegui validar a sessão de segurança. Recarregue a página e tente novamente.",
  );
}

function createGreeting(): UiMessage {
  return {
    id: "welcome",
    role: "assistant",
    content: ASSISTANT_GREETING,
  };
}

function isAssistantResponse(value: unknown): value is AssistantResponse {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  const summary = data.summary as Record<string, unknown> | null | undefined;
  const hasSummary =
    summary !== null &&
    typeof summary === "object" &&
    Array.isArray(summary.fields) &&
    summary.fields.every(
      (field) =>
        field !== null &&
        typeof field === "object" &&
        typeof (field as Record<string, unknown>).label === "string" &&
        typeof (field as Record<string, unknown>).value === "string",
    ) &&
    typeof summary.report === "string";

  return (
    typeof data.reply === "string" &&
    data.reply.length > 0 &&
    hasSummary &&
    Array.isArray(data.quickReplies) &&
    typeof data.action === "object" &&
    data.action !== null &&
    typeof data.needsHumanConfirmation === "boolean"
  );
}

function parseApiError(payload: unknown, status: number): AssistantRequestError {
  if (payload && typeof payload === "object" && "error" in payload) {
    const error = (payload as { error?: unknown }).error;
    if (error && typeof error === "object") {
      const data = error as Record<string, unknown>;
      const message =
        typeof data.message === "string" && data.message.length > 0
          ? data.message
          : null;
      const retryAfter =
        typeof data.retryAfterSeconds === "number" ? data.retryAfterSeconds : undefined;
      const code = typeof data.code === "string" ? data.code : undefined;

      if (message) return new AssistantRequestError(message, retryAfter, code);
    }
  }

  if (status === 429) {
    return new AssistantRequestError(
      "Muitas mensagens em pouco tempo. Aguarde alguns segundos e tente novamente.",
      30,
    );
  }

  return new AssistantRequestError(
    "Não consegui concluir o atendimento agora. Tente novamente ou fale com a equipe pelo WhatsApp.",
  );
}

function PHCharacter({ size = 28 }: { size?: number }) {
  const width = Math.round(size * 0.86);
  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 32 40"
      fill="none"
      aria-hidden="true"
      className="ph-character"
    >
      <g className="ph-bob">
        {/* Black power */}
        <circle cx="16" cy="10.6" r="8" fill="#1E1A17" />
        <circle cx="9.8" cy="8.4" r="2.3" fill="#1E1A17" />
        <circle cx="22.2" cy="8.4" r="2.3" fill="#1E1A17" />
        <circle cx="8.8" cy="12.6" r="2.1" fill="#1E1A17" />
        <circle cx="23.2" cy="12.6" r="2.1" fill="#1E1A17" />
        <circle cx="11.6" cy="4.6" r="2.2" fill="#1E1A17" />
        <circle cx="16" cy="3.8" r="2.3" fill="#1E1A17" />
        <circle cx="20.4" cy="4.6" r="2.2" fill="#1E1A17" />

        {/* Camiseta */}
        <path d="M12 18.8h8l1.2 6.7H10.8L12 18.8Z" fill="#2D8CDA" />
        <path d="M14.6 18.8h2.8l.4 2.1h-3.6l.4-2.1Z" fill="#3BA0E8" />
        <rect x="12.6" y="21.2" width="6.8" height="3" rx="0.8" fill="#F7F2E8" />
        <text
          x="16"
          y="23.6"
          textAnchor="middle"
          fontSize="2.8"
          fontWeight="800"
          fill="#1E5FA3"
          fontFamily="Arial, sans-serif"
        >
          PH
        </text>

        {/* Shorts */}
        <path d="M10.8 25.5h10.4l-0.8 7.5H11.6l-0.8-7.5Z" fill="#3E4C61" />
        <path d="M16 26v6.9" stroke="#2B3545" strokeWidth="0.6" />

        {/* Pescoço */}
        <path d="M14.7 16.4h2.6v2.8h-2.6z" fill="#7A4B2F" />

        {/* Braço esquerdo (acena) */}
        <g className="ph-arm">
          <path d="M12.3 20.2 8.4 17.5" stroke="#7A4B2F" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="8" cy="17.2" r="1.05" fill="#7A4B2F" />
        </g>

        {/* Braço direito */}
        <path d="M19.7 20.2 23.6 23.6" stroke="#7A4B2F" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="24" cy="23.9" r="1.05" fill="#7A4B2F" />

        {/* Cabeça grande de criança */}
        <circle cx="16" cy="12.2" r="5.6" fill="#8B5A3C" />

        {/* Franja do black power */}
        <path d="M10.9 11.7c.4-3.2 2.3-5.3 5.1-5.3s4.7 2.1 5.1 5.3c-1 .9-2.2 1.4-3.5 1.6-.2-1.1-.6-1.9-1.2-2.5-.9 1.3-2.2 2.1-4 2.4-.6-.3-1.1-.8-1.5-1.5Z" fill="#1E1A17" />

        {/* Brinco argola */}
        <circle cx="10.8" cy="13.4" r="0.7" stroke="#F2C94C" strokeWidth="0.5" />
        <circle cx="21.2" cy="13.4" r="0.7" stroke="#F2C94C" strokeWidth="0.5" />

        {/* Rosto */}
        <path d="M13.1 11.3c.5-.3 1.1-.4 1.6-.2" stroke="#3A2418" strokeWidth="0.55" strokeLinecap="round" />
        <path d="M18.9 11.3c-.5-.3-1.1-.4-1.6-.2" stroke="#3A2418" strokeWidth="0.55" strokeLinecap="round" />
        <circle cx="14" cy="12.7" r="0.8" fill="#2A1A14" />
        <circle cx="18" cy="12.7" r="0.8" fill="#2A1A14" />
        <circle cx="14.34" cy="12.44" r="0.24" fill="#fff" />
        <circle cx="18.34" cy="12.44" r="0.24" fill="#fff" />
        <path d="M15.9 13.5v0.9" stroke="#6A3F2E" strokeWidth="0.55" strokeLinecap="round" />
        <path d="M14.9 15.1c.7.6 1.5.6 2.2 0" stroke="#8C4A5A" strokeWidth="0.75" strokeLinecap="round" />
        <circle cx="12.9" cy="14.1" r="0.7" fill="#C97A8A" opacity="0.55" />
        <circle cx="19.1" cy="14.1" r="0.7" fill="#C97A8A" opacity="0.55" />
      </g>

      {/* Pernas */}
      <g className="ph-leg ph-leg-left">
        <path d="M14.4 33v3.4" stroke="#8B5A3C" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M13 36.4h3" stroke="#5A3A32" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g className="ph-leg ph-leg-right">
        <path d="M17.6 33v3.4" stroke="#8B5A3C" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M16.2 36.4h3" stroke="#5A3A32" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g className="ph-leg ph-leg-back" opacity="0">
        <path d="M0 0" />
      </g>
    </svg>
  );
}

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [phNear, setPhNear] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>(() => [createGreeting()]);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const idCounter = useRef(0);
  const lastFailed = useRef<FailedRequest | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const cancelledRef = useRef(false);
  const [focusInputOnOpen, setFocusInputOnOpen] = useState(false);
  const autoOpenHandled = useRef(false);

  const nextId = useCallback((prefix: string) => {
    idCounter.current += 1;
    return `${prefix}-${idCounter.current}`;
  }, []);

  const openPanel = useCallback((focusInput = false) => {
    autoOpenHandled.current = true;
    setFocusInputOnOpen(focusInput);
    setOpen(true);
  }, []);

  const closePanel = useCallback(() => {
    autoOpenHandled.current = true;
    setFocusInputOnOpen(false);
    setOpen(false);
  }, []);

  useEffect(() => {
    if (autoOpenHandled.current) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        if (autoOpenHandled.current) return;
        autoOpenHandled.current = true;
        setOpen(true);
      },
      reduceMotion ? 0 : 700,
    );

    return () => window.clearTimeout(timer);
  }, []);

  const restart = useCallback(() => {
    if (
      messages.length > 1 &&
      !window.confirm("Reiniciar a conversa? O histórico desta sessão será apagado.")
    ) {
      return;
    }

    lastFailed.current = null;
    setMessages([createGreeting()]);
    setCooldown(0);
    setSending(false);
  }, [messages.length]);

  const runRequest = useCallback(
    async (text: string, history: AssistantHistoryMessage[]) => {
      setSending(true);
      cancelledRef.current = false;
      const controller = new AbortController();
      controllerRef.current = controller;
      const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const payload = await requestChat(text, history, controller.signal);

        if (!isAssistantResponse(payload)) {
          throw new AssistantRequestError(
            "Recebi uma resposta inesperada. Tente novamente em instantes.",
          );
        }

        // Libera o timeout da rede antes da pausa: o "digitando" pode ser mais
        // longo que o tempo de resposta do provedor.
        window.clearTimeout(timeout);
        await waitWithAbort(humanReplyDelay(payload.reply), controller.signal);

        lastFailed.current = null;
        setMessages((current) => [
          ...current,
          {
            id: nextId("assistant"),
            role: "assistant",
            content: payload.reply,
            action: payload.action,
            summary: payload.summary,
            quickReplies: payload.quickReplies,
            needsHumanConfirmation: payload.needsHumanConfirmation,
          },
        ]);
      } catch (error) {
        const aborted = error instanceof DOMException && error.name === "AbortError";
        const requestError = error instanceof AssistantRequestError ? error : null;

        if (aborted && cancelledRef.current) {
          lastFailed.current = null;
          setMessages((current) => [
            ...current,
            {
              id: nextId("assistant"),
              role: "assistant",
              content: "Resposta interrompida.",
              stopped: true,
            },
          ]);
        } else {
          if (requestError?.retryAfterSeconds) {
            setCooldown(Math.max(1, requestError.retryAfterSeconds));
          }

          lastFailed.current = { text, history };

          setMessages((current) => [
            ...current,
            {
              id: nextId("error"),
              role: "assistant",
              content: aborted
                ? "A resposta demorou mais do que o esperado. Verifique sua conexão e tente novamente."
                : requestError?.message ??
                  "Não consegui falar com o PH agora. Verifique sua conexão e tente novamente.",
              error: true,
            },
          ]);
        }
      } finally {
        window.clearTimeout(timeout);
        if (controllerRef.current === controller) controllerRef.current = null;
        setSending(false);
      }
    },
    [nextId],
  );

  const submit = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || sending || cooldown > 0) return;

      const history: AssistantHistoryMessage[] = messages
        .filter((message) => !message.error && !message.stopped)
        .map((message) => ({ role: message.role, content: message.content }))
        .slice(-10);

      setMessages((current) => [
        ...current,
        { id: nextId("user"), role: "user", content: text },
      ]);
      void runRequest(text, history);
    },
    [cooldown, messages, nextId, runRequest, sending],
  );

  const stop = useCallback(() => {
    cancelledRef.current = true;
    controllerRef.current?.abort();
  }, []);

  const retryLast = useCallback(() => {
    const failed = lastFailed.current;
    if (!failed || sending || cooldown > 0) return;

    setMessages((current) => current.filter((message) => !message.error));
    void runRequest(failed.text, failed.history);
  }, [cooldown, runRequest, sending]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1_000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && open) closePanel();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closePanel, open]);

  const chatMessages: ChatMessage[] = messages.map((message) => ({
    id: message.id,
    role: message.role,
    text: message.content,
    error: message.error,
    stopped: message.stopped,
  }));

  const renderMessageExtra = useCallback(
    (message: ChatMessage) => {
      const original = messages.find((item) => item.id === message.id);
      if (!original) return null;

      const summaryFields = original.summary?.fields ?? [];
      const summaryReport = original.summary?.report ?? "";
      const showQuoteSummary =
        original.role === "assistant" &&
        original.action?.type === "quote" &&
        (summaryFields.length > 0 || summaryReport.length > 0);

      if (
        !original.needsHumanConfirmation &&
        !showQuoteSummary &&
        !original.action?.href &&
        !original.error
      ) {
        return null;
      }

      return (
        <>
          {original.needsHumanConfirmation && !original.error && (
            <p className="mt-2 w-full max-w-[92%] rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.06em] text-amber-700">
              A equipe confirma os dados antes da contratação
            </p>
          )}

          {showQuoteSummary && (
            <section
              aria-label="Resumo da solicitação para orçamento"
              className="mt-2 w-full max-w-[92%] overflow-hidden rounded-xl border border-line bg-paper"
            >
              <header className="border-b border-line px-3 py-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-neutral-500">
                  Resumo para orçamento
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-neutral-600">
                  Confira as informações antes de enviar.
                </p>
              </header>

              <dl className="divide-y divide-line">
                {summaryFields.map((field) => (
                  <div
                    key={`${field.label}-${field.value}`}
                    className="grid grid-cols-1 gap-0.5 px-3 py-2 sm:grid-cols-[104px_1fr] sm:gap-2.5"
                  >
                    <dt className="font-mono text-[10px] uppercase leading-snug tracking-[0.05em] text-neutral-500">
                      {field.label}
                    </dt>
                    <dd className="whitespace-pre-line break-words text-[12px] leading-snug text-ink">
                      {field.value}
                    </dd>
                  </div>
                ))}

                {summaryReport && (
                  <div className="px-3 py-2">
                    <dt className="font-mono text-[10px] uppercase leading-snug tracking-[0.05em] text-neutral-500">
                      Relato
                    </dt>
                    <dd className="mt-1 whitespace-pre-line break-words text-[12px] leading-snug text-ink">
                      {summaryReport}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {original.action?.href && (
            <a
              href={original.action.href}
              target={original.action.href.startsWith("http") ? "_blank" : undefined}
              rel={original.action.href.startsWith("http") ? "noopener noreferrer" : undefined}
              onClick={closePanel}
              className="mt-2 inline-flex min-h-9 w-full max-w-[92%] items-center justify-between gap-3 rounded-lg bg-ink px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-white transition-colors hover:bg-ink-soft"
            >
              <span>{original.action.label}</span>
              <span aria-hidden="true" className="text-[13px] leading-none">
                →
              </span>
            </a>
          )}

          {original.error && (
            <button
              type="button"
              onClick={retryLast}
              disabled={sending || cooldown > 0}
              className="mt-2 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
            >
              {cooldown > 0 ? `Aguarde ${cooldown}s` : "Tentar novamente"}
            </button>
          )}
        </>
      );
    },
    [closePanel, cooldown, messages, retryLast, sending],
  );

  return (
    <>
      {!open && (
        <div className="assistant-panel fixed bottom-5 right-5 z-50 flex flex-col items-end md:bottom-7 md:right-7">
          <div className="assistant-greeting-float pointer-events-none relative mb-3 rounded-full border border-line bg-paper px-3.5 py-2 text-[13px] font-medium leading-none text-ink shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            Olá, sou o PH
            <span
              aria-hidden="true"
              className="absolute right-5 top-full h-2.5 w-2.5 -translate-y-1 rotate-45 border-b border-r border-line bg-paper"
            />
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-12 rounded-full"
              onPointerEnter={() => setPhNear(true)}
              onPointerLeave={() => setPhNear(false)}
            />
            <button
              type="button"
              onClick={() => openPanel(true)}
              aria-label="Abrir conversa com o PH"
              aria-expanded={false}
              onPointerEnter={() => setPhNear(true)}
              onPointerLeave={() => setPhNear(false)}
              className={cn(
                "group relative z-10 grid place-items-center rounded-full transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon/70",
                phNear && "ph-near",
              )}
            >
              <PHCharacter size={72} />
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="assistant-panel assistant-panel-in fixed inset-x-3 bottom-3 top-auto z-50 flex h-[min(70dvh,640px)] flex-col sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[min(88dvh,820px)] sm:w-[352px] md:bottom-7 md:right-7">
          <ChatComposer
            messages={chatMessages}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={
              cooldown > 0 ? `Aguarde ${cooldown}s…` : "Descreva o que você precisa…"
            }
            onSend={(message) => submit(message.text)}
            pending={sending}
            onStop={stop}
            notice={
              cooldown > 0 ? (
                <p className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.05em] text-amber-700">
                  Limite temporário: aguarde {cooldown}s para enviar outra mensagem.
                </p>
              ) : undefined
            }
            footerNote={
              <>
                <span>{ASSISTANT_PRIVACY_NOTE}</span>{" "}
                <Link
                  href="/privacidade"
                  onClick={closePanel}
                  className="underline underline-offset-2 transition-colors hover:text-ink"
                >
                  Privacidade
                </Link>
              </>
            }
            renderMessageExtra={renderMessageExtra}
            headerActions={
              <>
                <button
                  type="button"
                  onClick={restart}
                  title="Reiniciar conversa"
                  aria-label="Reiniciar conversa"
                  className="grid h-7 w-7 place-items-center rounded-lg text-neutral-500 transition-colors hover:bg-mist hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closePanel}
                  title="Fechar"
                  aria-label="Fechar o PH"
                  className="grid h-7 w-7 place-items-center rounded-lg text-neutral-500 transition-colors hover:bg-mist hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            }
            showAttachments={false}
            showMentions={false}
            showModelPicker={false}
            threadClassName="min-h-0 flex-1"
            autoFocus={focusInputOnOpen}
            assistantName="Lua"
            assistantIcon={<PHCharacter size={18} />}
            className={cn("h-full min-h-0 max-h-none")}
          />
        </div>
      )}
    </>
  );
}
