import { API_BASE, fetchWithRetry, request } from "./apiClient";
import { formatApiError } from "./apiTransport";
import type {
  IngestionResponse,
  NotionSyncPreview,
  NotionSyncStatus,
  TextParsePreview,
} from "./apiTypes";

export const ingestionApi = {
  // ── Upload ──
  uploadFile: async (
    file: File,
    focus: "vocabulary" | "grammar" | "both" = "both",
  ): Promise<IngestionResponse> => {
    const form = new FormData();
    form.append("file", file);

    const headers = new Headers();
    const token = localStorage.getItem("access_token");
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const res = await fetchWithRetry(
      `${API_BASE}/api/v1/ingestion/upload?focus=${focus}`,
      { method: "POST", headers, body: form },
      { timeoutMs: 5 * 60_000 },
    );
    if (!res.ok) {
      const detail = await res.text();
      throw new Error(formatApiError(detail, res.statusText));
    }
    return res.json() as Promise<IngestionResponse>;
  },

  parseText: (text: string, focus: "vocabulary" | "grammar" | "both" = "both") =>
    request<TextParsePreview>(
      "/api/v1/ingestion/text/parse",
      { method: "POST", body: JSON.stringify({ text, focus }) },
      { timeoutMs: 5 * 60_000 },
    ),

  confirmTextImport: (parsed: unknown, content_hash: string, focus: "vocabulary" | "grammar" | "both" = "both") =>
    request<IngestionResponse>("/api/v1/ingestion/text/confirm", {
      method: "POST",
      body: JSON.stringify({ parsed, content_hash, focus }),
    }),

  notionSync: (
    focus: "vocabulary" | "grammar" | "both" = "both",
    pageId?: string,
    uploadImages = true,
    forceRefresh = false,
  ) =>
    request<NotionSyncPreview | IngestionResponse>(
      "/api/v1/notion/sync",
      {
        method: "POST",
        body: JSON.stringify({
          focus,
          page_id: pageId || null,
          upload_images: uploadImages,
          force_refresh: forceRefresh,
        }),
      },
      {
        // Notion pages with thousands of blocks are rate-limited on Notion's
        // side and can take minutes to fetch in full; one long attempt beats
        // three short ones that all restart the same expensive work.
        timeoutMs: 30 * 60_000,
        maxAttempts: 1,
        wakeMessage:
          "同步逾時。若 Notion 頁面資料量很大，首次或有大量變更時可能需要數分鐘，請稍後再試一次；若持續逾時請確認後端狀態。",
      },
    ),

  notionConfirm: (
    parsed: NotionSyncPreview["parsed"],
    content_hash: string,
    page_id: string,
    page_title?: string,
    focus: "vocabulary" | "grammar" | "both" = "both",
    options?: {
      force?: boolean;
      force_overwrite_grammar_block_ids?: string[];
      archive_grammar_ids?: string[];
      archive_vocab_ids?: string[];
      vocab_field_overwrites?: Record<string, string[]>;
    },
  ) =>
    request<IngestionResponse>(
      "/api/v1/notion/confirm",
      {
        method: "POST",
        body: JSON.stringify({
          parsed,
          content_hash,
          page_id,
          page_title,
          focus,
          force: options?.force ?? false,
          force_overwrite_grammar_block_ids:
            options?.force_overwrite_grammar_block_ids ?? [],
          archive_grammar_ids: options?.archive_grammar_ids ?? [],
          archive_vocab_ids: options?.archive_vocab_ids ?? [],
          vocab_field_overwrites: options?.vocab_field_overwrites ?? {},
        }),
      },
      {
        timeoutMs: 30 * 60_000,
        maxAttempts: 1,
        wakeMessage:
          "匯入逾時。項目較多時可能需要數分鐘，請稍後再試一次；若持續逾時請確認後端狀態。",
      },
    ),

  notionStatus: () => request<NotionSyncStatus>("/api/v1/notion/status"),
};
