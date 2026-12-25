import { request } from "./apiClient";
import type {
  ClozeBatchResponse,
  ExamAttemptResult,
  JlptPreviewResponse,
  QuizBatchResponse,
  TranslationBatchResponse,
  TranslationGradeResult,
} from "./apiTypes";

export const quizApi = {
  // ── Quiz ──
  quiz4Choice: (count = 10) =>
    request<QuizBatchResponse>(`/api/v1/quiz/vocab?count=${count}`),
  quizGrammar4Choice: (count = 10) =>
    request<QuizBatchResponse>(`/api/v1/quiz/grammar?count=${count}`),
  quizCloze: (count = 10, subject: "vocab" | "grammar" | "both" = "both") =>
    request<ClozeBatchResponse>(
      `/api/v1/quiz/cloze?count=${count}&subject=${subject}`,
    ),
  translationPrompts: (count = 5) =>
    request<TranslationBatchResponse>(
      `/api/v1/quiz/translation/prompts?count=${count}`,
    ),
  jlptPreview: (entity: "vocab" | "grammar" | "both" = "both", limit = 20) =>
    request<JlptPreviewResponse>("/api/v1/jlpt/preview", {
      method: "POST",
      body: JSON.stringify({ entity, limit }),
    }),
  jlptApply: (
    items: Array<{ entity: "vocab" | "grammar"; id: string; jlpt_level: string }>,
  ) =>
    request<{ updated: number }>("/api/v1/jlpt/apply", {
      method: "POST",
      body: JSON.stringify({ items }),
    }),
  gradeTranslation: (source_zh: string, user_answer: string, hint_word?: string) =>
    request<TranslationGradeResult>("/api/v1/quiz/translation/grade", {
      method: "POST",
      body: JSON.stringify({ source_zh, user_answer, hint_word }),
    }),
  submitQuizResult: (payload: {
    subject: "vocab" | "grammar";
    mode: string;
    correct_count: number;
    total_count: number;
    detail?: Record<string, unknown>;
  }) =>
    request<ExamAttemptResult>("/api/v1/quiz/results", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
