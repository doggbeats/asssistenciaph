"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Smile,
  Square,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ChatModel = "Swift" | "Balanced" | "Deep";

export interface ChatAttachment {
  id: string;
  name: string;
  size: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  attachments?: ChatAttachment[];
  stopped?: boolean;
  error?: boolean;
}

export interface ChatMention {
  name: string;
  handle: string;
  avatar: string;
}

export interface ChatComposerProps {
  messages?: ChatMessage[];
  attachments?: ChatAttachment[];
  mentions?: ChatMention[];
  model?: ChatModel;
  maxLength?: number;
  placeholder?: string;
  /** Called when a message is sent. */
  onSend?: (message: { text: string; attachments: ChatAttachment[]; model: ChatModel }) => void;
  className?: string;
  /** Controlled "assistant is replying" state. */
  pending?: boolean;
  /** Called when the user presses stop while pending. */
  onStop?: () => void;
  /** Quick reply suggestions shown under the composer. */
  quickReplies?: string[];
  onQuickReply?: (reply: string) => void;
  /** Short notice above the composer, e.g. a cooldown message. */
  notice?: ReactNode;
  /** Small print under the composer. */
  footerNote?: ReactNode;
  /** Extra content rendered under each message bubble. */
  renderMessageExtra?: (message: ChatMessage) => ReactNode;
  /** Buttons shown in the header, e.g. restart and close. */
  headerActions?: ReactNode;
  showAttachments?: boolean;
  showMentions?: boolean;
  showModelPicker?: boolean;
  threadClassName?: string;
  autoFocus?: boolean;
  assistantName?: string;
  /** Ícone exibido ao lado do nome do assistente no cabeçalho. */
  assistantIcon?: ReactNode;
}

const MODELS: { value: ChatModel; description: string; level: 1 | 2 | 3 }[] = [
  { value: "Swift", description: "Respostas rápidas para tarefas simples", level: 1 },
  { value: "Balanced", description: "Bom equilíbrio entre qualidade e velocidade", level: 2 },
  { value: "Deep", description: "Analisa com mais calma problemas complexos", level: 3 },
];

function LevelBars({ level, className }: { level: 1 | 2 | 3; className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-3 items-end gap-[2px]", className)}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] rounded-full",
            i === 1 ? "h-1.5" : i === 2 ? "h-2.5" : "h-3",
            i <= level ? "bg-ink" : "bg-line",
          )}
        />
      ))}
    </span>
  );
}

const EMOJIS = ["👍", "🎉", "🙏", "🔥", "✨", "👀", "🚀", "💡"];

const DEFAULT_MENTIONS: ChatMention[] = [
  { name: "Maya Chen", handle: "maya", avatar: "https://cdn.21st.dev/assets/mirror/19/198d85287fcb883a1bb9f1c885d0c1d764781ea2e3cd33d318cb459a85374c7b.jpg" },
  { name: "Leo Fischer", handle: "leo", avatar: "https://cdn.21st.dev/assets/mirror/0f/0f13af308f416a759fba7631d1b0f5250d783edd99e9aa0e3e9374841e5206d8.jpg" },
  { name: "Priya Nair", handle: "priya", avatar: "https://cdn.21st.dev/assets/mirror/44/44d7b692dce7679d125396bf6eb4f0ed528dc8b834e73f163115941d1c3218ef.jpg" },
];

const DEFAULT_MESSAGES: ChatMessage[] = [
  { id: "u1", role: "user", text: "Pode resumir o roteiro do terceiro trimestre para a revisão de design?" },
  {
    id: "a1",
    role: "assistant",
    text: "Claro — três temas: um fluxo de onboarding mais rápido, o novo painel de cobrança e a limpeza dos tokens de design antes do lançamento mobile.",
  },
];

const DEFAULT_ATTACHMENTS: ChatAttachment[] = [{ id: "att-1", name: "roteiro-q3.pdf", size: 1_840_000 }];

const REPLIES: Record<ChatModel, string[]> = {
  Swift: ["Feito. Versão curta: lance o onboarding primeiro e a cobrança depois.", "Entendido — vou manter curto e enviar um resumo na conversa."],
  Balanced: [
    "Segue um rascunho: o onboarding reduz a configuração de 6 para 3 etapas, a cobrança adiciona gráficos de uso e os tokens liberam o modo escuro no mobile.",
    "Boa ideia. Eu começaria com as métricas de onboarding, passaria pelas telas de cobrança e fecharia com o cronograma dos tokens.",
  ],
  Deep: [
    "Analisando as dependências, a limpeza dos tokens deve acontecer antes da cobrança — as duas telas usam a nova escala de cores, então fazer primeiro evita uma segunda rodada de QA.",
    "Comparei as três frentes: onboarding tem o maior impacto na ativação, cobrança tem o maior risco e tokens são os mais baratos de paralelizar.",
  ],
};

const formatSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`);
const isImage = (n: string) => /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i.test(n);

let idCounter = 0;
const nid = (p: string) => `${p}-${Date.now().toString(36)}-${idCounter++}`;

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return [open, setOpen, ref] as const;
}

const popoverMotion = {
  initial: { opacity: 0, y: 6, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 6, scale: 0.97 },
  transition: { duration: 0.15 },
};

const POPOVER =
  "absolute bottom-full z-30 mb-2 rounded-xl border border-line bg-paper p-1 shadow-lg shadow-black/10";

const TOOL_BTN =
  "grid h-8 w-8 place-items-center rounded-lg text-neutral-500 transition-colors hover:bg-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30";

export function ChatComposer({
  messages,
  attachments: initialAttachments,
  mentions = DEFAULT_MENTIONS,
  model: initialModel = "Balanced",
  maxLength = 2000,
  placeholder = "Escreva sua mensagem…",
  onSend,
  className,
  pending,
  onStop,
  quickReplies,
  onQuickReply,
  notice,
  footerNote,
  renderMessageExtra,
  headerActions,
  showAttachments = true,
  showMentions = true,
  showModelPicker = true,
  threadClassName,
  autoFocus = false,
  assistantName = "Assistente",
  assistantIcon,
}: ChatComposerProps) {
  const controlled = messages !== undefined;
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>(DEFAULT_MESSAGES);
  const [attachments, setAttachments] = useState<ChatAttachment[]>(
    initialAttachments ?? (showAttachments ? DEFAULT_ATTACHMENTS : []),
  );
  const [text, setText] = useState("");
  const [caret, setCaret] = useState(0);
  const [model, setModel] = useState<ChatModel>(initialModel);
  const [demoSending, setDemoSending] = useState(false);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [mentionDismissed, setMentionDismissed] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const replyTimer = useRef<number | undefined>(undefined);
  const replyCount = useRef(0);
  const [emojiOpen, setEmojiOpen, emojiRef] = usePopover();
  const [modelOpen, setModelOpen, modelRef] = usePopover();
  const uid = useId();

  const list = messages ?? localMessages;
  const sending = pending ?? demoSending;

  useEffect(() => () => window.clearTimeout(replyTimer.current), []);

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [list.length, sending]);

  const before = text.slice(0, caret);
  const mentionMatch = showMentions ? /(^|\s)@(\w*)$/.exec(before) : null;
  const mentionQuery = mentionMatch ? mentionMatch[2].toLowerCase() : null;
  const mentionOptions =
    mentionQuery !== null
      ? mentions.filter((m) => m.handle.startsWith(mentionQuery) || m.name.toLowerCase().includes(mentionQuery))
      : [];
  const mentionOpen = mentionQuery !== null && !mentionDismissed && mentionOptions.length > 0;
  const activeMention = Math.min(mentionIndex, Math.max(0, mentionOptions.length - 1));

  const insertAt = (insert: string, replaceFrom = caret) => {
    const next = (text.slice(0, replaceFrom) + insert + text.slice(caret)).slice(0, maxLength);
    const pos = Math.min(replaceFrom + insert.length, next.length);
    setText(next);
    setCaret(pos);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const pickMention = (m: ChatMention) => {
    const start = caret - (mentionQuery?.length ?? 0) - 1;
    insertAt(`@${m.handle} `, start);
    setMentionIndex(0);
  };

  const send = () => {
    const body = text.trim();
    if ((!body && !attachments.length) || sending) return;
    const sent = attachments;
    onSend?.({ text: body, attachments: sent, model });

    if (!controlled) {
      setLocalMessages((prev) => [...prev, { id: nid("u"), role: "user", text: body, attachments: sent }]);
      setDemoSending(true);
      const delay = model === "Swift" ? 900 : model === "Balanced" ? 1600 : 2600;
      replyTimer.current = window.setTimeout(() => {
        const pool = REPLIES[model];
        const reply = pool[replyCount.current++ % pool.length];
        setLocalMessages((prev) => [...prev, { id: nid("a"), role: "assistant", text: reply }]);
        setDemoSending(false);
      }, delay);
    }

    setText("");
    setCaret(0);
    setAttachments([]);
  };

  const stop = () => {
    if (controlled) {
      onStop?.();
    } else {
      window.clearTimeout(replyTimer.current);
      setDemoSending(false);
      setLocalMessages((prev) => [...prev, { id: nid("a"), role: "assistant", text: "Resposta interrompida.", stopped: true }]);
    }
    textareaRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const d = e.key === "ArrowDown" ? 1 : -1;
        setMentionIndex((activeMention + d + mentionOptions.length) % mentionOptions.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pickMention(mentionOptions[activeMention]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMentionDismissed(true);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const currentModel = MODELS.find((m) => m.value === model) ?? MODELS[1];
  const canSend = (text.trim().length > 0 || attachments.length > 0) && !sending;
  const nearLimit = text.length > maxLength * 0.9;

  return (
    <div
      className={cn(
        "flex w-full flex-col rounded-3xl border border-line bg-paper p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.18)]",
        className,
      )}
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-white">
            {assistantIcon ?? (
              <span className="h-2.5 w-2.5 rounded-full border-2 border-white" />
            )}
          </span>
          <span className="text-sm font-semibold tracking-tight text-ink">{assistantName}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] text-neutral-500">
            <span className={cn("h-1.5 w-1.5 rounded-full", sending ? "animate-pulse bg-amber-500" : "bg-neon-deep")} />
            {sending ? "Digitando" : "Online"}
          </span>
          {headerActions}
        </div>
      </div>

      <div
        ref={threadRef}
        role="log"
        aria-live="polite"
        aria-label="Conversa"
        className={cn(
          "mt-2.5 space-y-2 overflow-y-auto px-1 [scrollbar-width:thin]",
          threadClassName ?? "h-[172px]",
        )}
      >
        <AnimatePresence initial={false}>
          {list.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}
            >
              {m.attachments && m.attachments.length > 0 && (
                <div className="mb-1 flex flex-wrap justify-end gap-1">
                  {m.attachments.map((a) => (
                    <span
                      key={a.id}
                      className="flex items-center gap-1 rounded-lg border border-line bg-paper px-1.5 py-0.5 text-[11px] text-neutral-500"
                    >
                      <FileText className="h-3 w-3" />
                      {a.name}
                    </span>
                  ))}
                </div>
              )}
              {m.text && (
                <p
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-1.5 text-[12.5px] leading-relaxed",
                    m.role === "user"
                      ? "rounded-br-md bg-ink text-white"
                      : m.error
                        ? "rounded-bl-md border border-red-200 bg-red-50 text-red-700"
                        : m.stopped
                          ? "rounded-bl-md border border-dashed border-line text-neutral-500"
                          : "rounded-bl-md bg-mist text-ink",
                  )}
                >
                  {m.text.split(/(@\w+)/g).map((part, i) =>
                    /^@\w+$/.test(part) ? (
                      <span key={i} className={cn("font-medium", m.role === "user" ? "text-neon" : "text-ink")}>
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </p>
              )}
              {renderMessageExtra?.(m)}
            </motion.div>
          ))}
          {sending && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="flex items-start"
            >
              <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-mist px-3 py-2.5" aria-label={`${assistantName} está digitando`}>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-neutral-400"
                    animate={{ y: [0, -3, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                  />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {quickReplies && quickReplies.length > 0 && (
        <div className="mt-2.5 grid gap-1.5">
          {quickReplies.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => onQuickReply?.(reply)}
              className="flex min-h-8 w-full items-center justify-between gap-3 rounded-xl border border-line bg-paper px-2.5 py-1.5 text-left text-[12px] leading-snug text-neutral-700 transition-colors hover:border-ink hover:text-ink"
            >
              <span>{reply}</span>
              <span aria-hidden="true" className="shrink-0 text-[13px] leading-none text-neutral-400">
                →
              </span>
            </button>
          ))}
        </div>
      )}

      {notice}

      <div
        className={cn(
          "relative mt-2.5 rounded-2xl bg-mist/60 transition-colors",
          "focus-within:bg-paper",
        )}
      >
        <AnimatePresence>
          {mentionOpen && (
            <motion.ul
              {...popoverMotion}
              id={`${uid}-mentions`}
              role="listbox"
              aria-label="Mencionar alguém"
              className={cn(POPOVER, "left-2 w-56")}
            >
              {mentionOptions.map((m, i) => (
                <li key={m.handle} role="option" aria-selected={i === activeMention}>
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setMentionIndex(i)}
                    onClick={() => pickMention(m)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors",
                      i === activeMention ? "bg-mist" : "hover:bg-mist/60",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-medium leading-none text-white"
                    >
                      {m.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                    <span className="flex-1 text-xs font-medium text-ink">{m.name}</span>
                    <span className="text-[11px] text-neutral-500">@{m.handle}</span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {showAttachments && attachments.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
                <AnimatePresence initial={false}>
                  {attachments.map((a) => {
                    const Icon = isImage(a.name) ? ImageIcon : FileText;
                    return (
                      <motion.span
                        key={a.id}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.12 } }}
                        className="flex h-8 items-center gap-2 rounded-xl border border-line bg-paper pl-1 pr-1 text-xs"
                      >
                        <span className="grid h-6 w-6 place-items-center rounded-lg bg-mist text-ink">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="max-w-[120px] truncate font-medium text-ink">{a.name}</span>
                        <span className="text-[11px] text-neutral-500">{formatSize(a.size)}</span>
                        <button
                          type="button"
                          aria-label={`Remover ${a.name}`}
                          onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== a.id))}
                          className="grid h-5 w-5 place-items-center rounded-md text-neutral-400 transition-colors hover:bg-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </motion.span>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <label htmlFor={`${uid}-input`} className="sr-only">
          Mensagem
        </label>
        <textarea
          ref={textareaRef}
          id={`${uid}-input`}
          rows={1}
          value={text}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-controls={mentionOpen ? `${uid}-mentions` : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setCaret(e.target.selectionStart);
            setMentionDismissed(false);
          }}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
          onKeyDown={onKeyDown}
          className="assistant-input block max-h-[120px] min-h-[38px] w-full resize-none bg-transparent px-3 pb-1 pt-2.5 text-sm leading-relaxed text-ink outline-none placeholder:text-neutral-400"
        />

        <div className="flex items-center gap-0.5 px-1.5 pb-1.5">
          {showAttachments && (
            <>
              <button type="button" aria-label="Anexar arquivos" onClick={() => fileRef.current?.click()} className={TOOL_BTN}>
                <Paperclip className="h-4 w-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                multiple
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  const list = Array.from(e.target.files ?? []);
                  if (list.length) {
                    setAttachments((prev) => [...prev, ...list.map((f) => ({ id: nid("att"), name: f.name, size: f.size }))]);
                  }
                  e.target.value = "";
                  textareaRef.current?.focus();
                }}
              />
            </>
          )}

          <div ref={emojiRef} className="relative">
            <button
              type="button"
              aria-label="Inserir emoji"
              aria-expanded={emojiOpen}
              onClick={() => setEmojiOpen((o) => !o)}
              className={cn(TOOL_BTN, emojiOpen && "bg-mist text-ink")}
            >
              <Smile className="h-4 w-4" />
            </button>
            <AnimatePresence>
              {emojiOpen && (
                <motion.div {...popoverMotion} className={cn(POPOVER, "left-0 grid w-[168px] grid-cols-4 gap-0.5")}>
                  {EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      aria-label={`Inserir ${em}`}
                      onClick={() => {
                        insertAt(em);
                        setEmojiOpen(false);
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg text-lg transition-transform hover:scale-110 hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                    >
                      {em}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {showMentions && (
            <button
              type="button"
              aria-label="Mencionar alguém"
              onClick={() => {
                const needsSpace = caret > 0 && !/\s/.test(text[caret - 1] ?? "");
                insertAt(needsSpace ? " @" : "@");
                setMentionDismissed(false);
              }}
              className={TOOL_BTN}
            >
              <AtSign className="h-4 w-4" />
            </button>
          )}

          {showModelPicker && (
            <div ref={modelRef} className="relative ml-0.5">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={modelOpen}
                aria-label={`Modelo: ${model}`}
                onClick={() => setModelOpen((o) => !o)}
                className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-neutral-600 transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
              >
                <LevelBars level={currentModel.level} />
                {model}
                <ChevronDown className={cn("h-3 w-3 text-neutral-400 transition-transform", modelOpen && "rotate-180")} />
              </button>
              <AnimatePresence>
                {modelOpen && (
                  <motion.div {...popoverMotion} role="listbox" aria-label="Escolher modelo" className={cn(POPOVER, "-left-16 w-56")}>
                    {MODELS.map((m) => {
                      return (
                        <button
                          key={m.value}
                          type="button"
                          role="option"
                          aria-selected={m.value === model}
                          onClick={() => {
                            setModel(m.value);
                            setModelOpen(false);
                            textareaRef.current?.focus();
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-mist focus-visible:bg-mist focus-visible:outline-none"
                        >
                          <LevelBars level={m.level} className="mt-1 shrink-0" />
                          <span className="flex-1">
                            <span className="block text-xs font-medium text-ink">{m.value}</span>
                            <span className="block text-[11px] leading-snug text-neutral-500">{m.description}</span>
                          </span>
                          {m.value === model && <Check className="mt-0.5 h-3.5 w-3.5 text-neutral-500" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <span
            className={cn(
              "ml-auto mr-1.5 text-[11px] tabular-nums transition-colors",
              nearLimit ? "text-amber-500" : "text-neutral-400",
            )}
            aria-label={`${text.length} de ${maxLength} caracteres`}
          >
            {text.length}/{maxLength}
          </span>

          <motion.button
            type="button"
            onClick={sending ? stop : send}
            disabled={!sending && !canSend}
            aria-label={sending ? "Parar resposta" : "Enviar mensagem"}
            whileTap={{ scale: 0.92 }}
            animate={{ borderRadius: sending ? 10 : 999 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={cn(
              "relative grid h-8 w-8 place-items-center overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
              sending
                ? "bg-ink text-white"
                : canSend
                  ? "bg-neon text-black hover:bg-neon-deep"
                  : "cursor-not-allowed bg-line text-neutral-400",
            )}
          >
            {sending && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-[inherit] border-2 border-transparent border-t-white/70"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              />
            )}
            <AnimatePresence mode="popLayout" initial={false}>
              {sending ? (
                <motion.span
                  key="stop"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                >
                  <Square className="h-3 w-3 fill-current" />
                </motion.span>
              ) : (
                <motion.span
                  key="send"
                  initial={{ scale: 0, y: 6 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0, y: -6 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {footerNote && <div className="mt-2 text-center text-[11px] leading-relaxed text-neutral-500">{footerNote}</div>}
      {(showModelPicker || showMentions) && (
        <p className="mt-2 text-center text-[11px] text-neutral-400">
          <kbd className="font-sans font-medium text-neutral-500">Enter</kbd> para enviar ·{" "}
          <kbd className="font-sans font-medium text-neutral-500">Shift + Enter</kbd> para nova linha
        </p>
      )}
    </div>
  );
}

export default ChatComposer;
