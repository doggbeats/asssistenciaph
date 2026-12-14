"use client";

import { openCookiePreferences } from "@/components/privacy/CookieConsent";

export default function CookiePreferencesButton() {
  return (
    <button
      type="button"
      onClick={openCookiePreferences}
      className="transition-colors hover:text-neon"
    >
      Preferências de cookies
    </button>
  );
}
