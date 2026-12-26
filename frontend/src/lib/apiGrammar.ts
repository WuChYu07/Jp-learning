import { request } from "./apiClient";
import type {
  Grammar,
  GrammarReviewBatchResponse,
  GrammarSummary,
  GrammarWriteInput,
} from "./apiTypes";

export const grammarApi = {
  listGrammar: (params?: { jlpt?: string; q?: string; limit?: number; offset?: number }) => {
    const q = new URLSearchParams();
    if (params?.jlpt) q.set("jlpt", params.jlpt);
    if (params?.q) q.set("q", params.q);
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.offset) q.set("offset", String(params.offset));
    const qs = q.toString();
    return request<{ items: GrammarSummary[]; total: number }>(
      `/api/v1/grammar${qs ? `?${qs}` : ""}`,
    );
  },
  dueGrammar: (limit = 10, offset = 0) =>
    request<GrammarReviewBatchResponse>(
      `/api/v1/grammar/review/due?limit=${limit}&offset=${offset}`,
    ),
  randomGrammar: (params?: { exclude_id?: string; jlpt?: string }) => {
    const q = new URLSearchParams();
    if (params?.exclude_id) q.set("exclude_id", params.exclude_id);
    if (params?.jlpt) q.set("jlpt", params.jlpt);
    const qs = q.toString();
    return request<Grammar>(`/api/v1/grammar/random${qs ? `?${qs}` : ""}`);
  },
  submitGrammarReview: (grammar_id: string, rating: string) =>
    request<{
      next_review_date: string;
      persisted?: boolean;
      review_score?: number;
      review_points?: number;
      score_delta?: number;
      points_delta?: number;
    }>("/api/v1/grammar/review", {
      method: "POST",
      body: JSON.stringify({ grammar_id, rating }),
    }),
  getGrammar: (id: string) => request<Grammar>(`/api/v1/grammar/${id}`),
  createGrammar: (payload: GrammarWriteInput) =>
    request<Grammar>("/api/v1/grammar", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateGrammar: (id: string, payload: GrammarWriteInput) =>
    request<Grammar>(`/api/v1/grammar/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteGrammar: (id: string) =>
    request<void>(`/api/v1/grammar/${id}`, { method: "DELETE" }),
  enrichGrammar: (id: string, dryRun = true) =>
    request<Grammar>(
      `/api/v1/grammar/${id}/enrich-image?dry_run=${dryRun ? "true" : "false"}`,
      { method: "POST" },
      { timeoutMs: 5 * 60_000, maxAttempts: 1 },
    ),
  aiExplainGrammar: (id: string, dryRun = true) =>
    request<Grammar>(
      `/api/v1/grammar/${id}/ai-explain?dry_run=${dryRun ? "true" : "false"}`,
      { method: "POST" },
      { timeoutMs: 5 * 60_000, maxAttempts: 1 },
    ),
  addGrammarExampleFromPractice: (id: string, japanese: string, chinese?: string | null) =>
    request<Grammar>(`/api/v1/grammar/${id}/examples/from-practice`, {
      method: "POST",
      body: JSON.stringify({ japanese, chinese: chinese ?? null }),
    }),
};
