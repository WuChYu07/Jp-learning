import { request } from "./apiClient";

export const miscApi = {
  // ── Backup ──
  /** Full-data JSON backup. Fetched here instead of through a plain link,
   * because a link cannot send the login token. */
  exportBackup: () =>
    request<unknown>("/api/v1/export", undefined, { timeoutMs: 5 * 60_000 }),

  // ── Speech ──
  /** Gemini-generated speech, cached in Supabase Storage by (voice, text) hash. */
  getSpeechUrl: (text: string, voice?: string) =>
    request<{ url: string }>("/api/v1/speech", {
      method: "POST",
      body: JSON.stringify({ text, voice }),
    }),
  listVoices: () =>
    request<{ voices: { name: string; style: string }[] }>("/api/v1/speech/voices"),
};
