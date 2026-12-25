export { ApiWakeError, formatUserFacingError } from "./apiClient";
export * from "./apiTypes";

import { authDashboardApi } from "./apiDashboard";
import { vocabApi } from "./apiVocab";
import { grammarApi } from "./apiGrammar";
import { quizApi } from "./apiQuiz";
import { ingestionApi } from "./apiIngestion";
import { graphApi } from "./apiGraph";
import { practiceApi } from "./apiPractice";
import { songsApi } from "./apiSongs";
import { miscApi } from "./apiMisc";

/** Facade kept so existing `api.xxx` call sites work; implementations live in api*.ts by domain. */
export const api = {
  ...authDashboardApi,
  ...vocabApi,
  ...grammarApi,
  ...quizApi,
  ...ingestionApi,
  ...graphApi,
  ...practiceApi,
  ...songsApi,
  ...miscApi,
};
