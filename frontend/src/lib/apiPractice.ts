import { request } from "./apiClient";
import type {
  PracticeDialogue,
  PracticeGradeResult,
  PracticeHint,
  PracticePrompt,
} from "./apiTypes";

export const practiceApi = {
  // ── AI practice ──
  practiceSession: (
    mode: "speak" | "hint_translate",
    topic: "daily" | "academic" | "travel" | "work" | "random" = "random",
    grammarId?: string,
    vocabId?: string,
  ) =>
    request<PracticePrompt>("/api/v1/practice/session", {
      method: "POST",
      body: JSON.stringify({
        mode,
        topic,
        grammar_id: grammarId ?? null,
        vocab_id: vocabId ?? null,
      }),
    }),
  practiceGrade: (payload: {
    mode: "speak" | "hint_translate" | string;
    topic?: string | null;
    prompt_zh?: string | null;
    prompt_ja?: string | null;
    user_answer: string;
    hints?: PracticeHint[];
  }) =>
    request<PracticeGradeResult>("/api/v1/practice/grade", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  practiceHistory: (limit = 20) =>
    request<PracticeDialogue[]>(`/api/v1/practice/history?limit=${limit}`),
};
