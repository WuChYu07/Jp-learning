import { request } from "./apiClient";
import type {
  ReviewBatchResponse,
  ReviewScoreResult,
  Vocabulary,
  VocabularySummary,
  VocabularyWriteInput,
} from "./apiTypes";

export const vocabApi = {
  listVocab: (params?: { jlpt?: string; q?: string; limit?: number; offset?: number }) => {
    const q = new URLSearchParams();
    if (params?.jlpt) q.set("jlpt", params.jlpt);
    if (params?.q) q.set("q", params.q);
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.offset) q.set("offset", String(params.offset));
    const qs = q.toString();
    return request<{
      items: VocabularySummary[];
      total: number;
      limit: number;
      offset: number;
    }>(`/api/v1/vocab${qs ? `?${qs}` : ""}`);
  },
  getVocab: (id: string) => request<Vocabulary>(`/api/v1/vocab/${id}`),
  updateVocab: (id: string, payload: VocabularyWriteInput) =>
    request<Vocabulary>(`/api/v1/vocab/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  aiEnrichVocab: (id: string) =>
    request<Vocabulary>(
      `/api/v1/vocab/${id}/ai-enrich`,
      { method: "POST" },
      // Structured Gemini generation can legitimately take longer than the
      // default 45s; a retry here just restarts the same slow call.
      { timeoutMs: 5 * 60_000, maxAttempts: 1 },
    ),
  addVocabExampleFromPractice: (id: string, japanese: string, chinese?: string | null) =>
    request<Vocabulary>(`/api/v1/vocab/${id}/examples/from-practice`, {
      method: "POST",
      body: JSON.stringify({ japanese, chinese: chinese ?? null }),
    }),
  deleteVocab: (id: string) =>
    request<void>(`/api/v1/vocab/${id}`, { method: "DELETE" }),
  dueVocab: (limit = 10, offset = 0) =>
    request<ReviewBatchResponse>(
      `/api/v1/vocab/review/due?limit=${limit}&offset=${offset}`,
    ),
  submitReview: (vocabulary_id: string, rating: string) =>
    request<{
      next_review_date: string;
      persisted?: boolean;
      review_score?: number;
      review_points?: number;
      score_delta?: number;
      points_delta?: number;
    }>("/api/v1/vocab/review", {
      method: "POST",
      body: JSON.stringify({ vocabulary_id, rating }),
    }),
  randomVocab: (params?: { exclude_id?: string; jlpt?: string }) => {
    const q = new URLSearchParams();
    if (params?.exclude_id) q.set("exclude_id", params.exclude_id);
    if (params?.jlpt) q.set("jlpt", params.jlpt);
    const qs = q.toString();
    return request<Vocabulary>(`/api/v1/vocab/random${qs ? `?${qs}` : ""}`);
  },
  recordVocabView: (id: string) =>
    request<ReviewScoreResult>(`/api/v1/vocab/${id}/view`, { method: "POST" }),
};
