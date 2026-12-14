"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "code_ph_cookie_consent";
const CONSENT_VERSION = 1;
const OPEN_EVENT = "codeph:cookie-preferences";

type ConsentChoice = "all" | "essential";

type ConsentRecord = {
  version: number;
  choice: ConsentChoice;
  date: string;
};

function readConsent(): ConsentRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentRecord>;
    if (
      parsed.version === CONSENT_VERSION &&
      (parsed.choice === "all" || parsed.choice === "essential") &&
      typeof parsed.date === "string"
    ) {
      return parsed as ConsentRecord;
    }
    return null;
  } catch {
    return null;
  }
}

function writeConsent(choice: ConsentChoice) {
  const record: ConsentRecord = {
    version: CONSENT_VERSION,
    choice,
    date: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Se o navegador bloquear o armazenamento, o aviso reaparece na próxima visita.
  }
  window.dispatchEvent(new Event("codeph:cookie-consent-change"));
}

function subscribeConsent(callback: () => void) {
  window.addEventListener("codeph:cookie-consent-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("codeph:cookie-consent-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getConsentSnapshot() {
  return readConsent() !== null;
}

function getServerConsentSnapshot() {
  return true;
}

function subscribeOpen(callback: () => void) {
  window.addEventListener(OPEN_EVENT, callback);
  return () => window.removeEventListener(OPEN_EVENT, callback);
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export default function CookieConsent() {
  const hasConsent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );
  const [forceOpen, setForceOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    return subscribeOpen(() => {
      setShowDetails(true);
      setForceOpen(true);
    });
  }, []);

  function choose(choice: ConsentChoice) {
    writeConsent(choice);
    setForceOpen(false);
    setShowDetails(false);
  }

  const open = !hasConsent || forceOpen;
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Preferências de cookies"
      className="fixed inset-x-0 bottom-0 z-40 p-3 pr-20 sm:p-5 sm:pr-5"
    >
      <div className="mx-auto max-w-4xl border border-ink-line bg-ink text-white shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="flex items-start justify-between gap-4 border-b border-ink-line px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-1.5 inline-block h-[7px] w-[7px] shrink-0 bg-neon"
            />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-400">
                Cookies e privacidade
              </p>
              <h2 className="mt-1 text-[15px] font-semibold tracking-tight text-white">
                Sua privacidade importa
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => choose("essential")}
            aria-label="Fechar e manter apenas cookies essenciais"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-ink-line text-neutral-400 transition-colors hover:border-neutral-500 hover:text-white"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-4 sm:px-6">
          <p className="max-w-3xl text-[13.5px] leading-relaxed text-neutral-300">
            Usamos cookies <span className="text-white">essenciais</span> para a
            segurança do chat (proteção contra envio indevido de mensagens). Não
            usamos cookies de publicidade, rastreamento ou análise de navegação. Você
            pode aceitar ou manter apenas os essenciais.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px]">
            <Link
              href="/privacidade"
              className="font-semibold text-neon underline decoration-neon/40 underline-offset-4 transition-colors hover:text-white"
            >
              Política de privacidade
            </Link>
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              aria-expanded={showDetails}
              aria-controls="cookie-details"
              className="font-semibold text-neutral-300 underline decoration-neutral-600 underline-offset-4 transition-colors hover:text-white"
            >
              {showDetails ? "Ocultar detalhes" : "Ver detalhes"}
            </button>
          </div>

          {showDetails && (
            <div
              id="cookie-details"
              className="mt-4 border border-ink-line bg-ink-soft"
            >
              <div className="flex items-start justify-between gap-4 border-b border-ink-line px-4 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-white">
                    Essenciais
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-neutral-400">
                    Necessários para o funcionamento seguro do site. Incluem o
                    cookie de segurança do chat (CSRF), que confirma que a mensagem
                    foi enviada pela própria página. Não identificam você e não são
                    usados para propaganda.
                  </p>
                </div>
                <span className="shrink-0 border border-neon/30 bg-neon/10 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-neon">
                  Sempre ativo
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-white">
                    Análise e marketing
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-neutral-400">
                    Não usamos cookies de análise, publicidade ou rastreamento neste
                    site.
                  </p>
                </div>
                <span className="shrink-0 border border-ink-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-neutral-500">
                  Não usado
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-ink-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[11.5px] leading-relaxed text-neutral-500">
            Sua escolha fica salva neste navegador.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => choose("essential")}
              className="inline-flex h-11 items-center justify-center border border-neutral-600 px-5 text-sm font-semibold text-white transition-colors hover:border-neutral-400 hover:bg-white/5"
            >
              Somente essenciais
            </button>
            <button
              type="button"
              onClick={() => choose("all")}
              className="inline-flex h-11 items-center justify-center bg-neon px-5 text-sm font-semibold text-black transition-colors hover:bg-neon-deep"
            >
              Aceitar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
