export type ExampleSentence = {
  japanese: string;
  reading?: string;
  chinese?: string;
  /** Legacy single substring of japanese that is the target grammar form. */
  highlight?: string;
  /** Substrings of japanese that are the target grammar form(s). */
  highlights?: string[];
};

export type MeaningBlock = {
  text: string;
  variant: "emphasis" | "note" | "caution" | "default";
};

export type SupplementaryBlock = {
  title: string;
  summary_zh: string;
  example_sentences: ExampleSentence[];
};

export type VocabDefinition = {
  id: string;
  sort_order: number;
  part_of_speech: string;
  meaning_zh: string;
  example_sentences: ExampleSentence[];
  notes_zh?: string | null;
};

export type Vocabulary = {
  id: string;
  word: string;
  reading?: string;
  jlpt_level: string;
  definitions: VocabDefinition[];
  review_score?: number | null;
};

/** Lightweight list row from GET /vocab */
export type VocabularySummary = {
  id: string;
  word: string;
  reading?: string;
  jlpt_level: string;
  meaning_zh?: string | null;
  review_score?: number | null;
};

export type ReviewScoreResult = {
  vocabulary_id: string;
  review_score: number;
  review_points: number;
  score_delta: number;
  points_delta: number;
  viewed_bonus_applied: boolean;
};

export type ExamAttemptResult = {
  id: string;
  subject: string;
  mode: string;
  correct_count: number;
  total_count: number;
  score_percent: number;
  completed_at: string;
};

export type VocabularyWriteInput = {
  word: string;
  reading?: string;
  jlpt_level: string;
  meaning_zh: string;
  part_of_speech: string;
  example_sentences: ExampleSentence[];
  notes_zh?: string;
};

export type GrammarUsage = {
  id: string;
  sort_order: number;
  semantic_concept: string;
  connection_rule: string;
  meaning_zh?: string;
  meaning_en?: string;
  meaning_blocks?: MeaningBlock[];
  example_sentences: ExampleSentence[];
};

export type Grammar = {
  id: string;
  grammar_point: string;
  jlpt_level: string;
  usages: GrammarUsage[];
  image_urls?: string[];
  supplementary_blocks?: SupplementaryBlock[];
  sync_status?: "synced" | "needs_ai" | "archived";
  needs_enrichment?: boolean;
  manual_edited?: boolean;
};

/** Lightweight list row from GET /grammar */
export type GrammarSummary = {
  id: string;
  grammar_point: string;
  jlpt_level: string;
  usage_count?: number;
  image_count?: number;
  sync_status?: "synced" | "needs_ai" | "archived";
  needs_enrichment?: boolean;
  manual_edited?: boolean;
};

export type GrammarUsageWrite = {
  semantic_concept: string;
  connection_rule: string;
  meaning_zh?: string;
  meaning_en?: string;
  meaning_blocks?: MeaningBlock[];
  example_sentences: ExampleSentence[];
};

export type GrammarWriteInput = {
  grammar_point: string;
  jlpt_level: string;
  usages: GrammarUsageWrite[];
};

export type ReviewBatchResponse = {
  items: Vocabulary[];
  has_more: boolean;
  next_offset: number;
  total: number;
};

// ── Quiz types ──

export type ChoiceOption = {
  id: string;
  text: string;
};

export type FourChoiceQuestion = {
  question_id: string;
  word: string;
  reading?: string;
  prompt: string;
  mode: string;
  options: ChoiceOption[];
  correct_option_id: string;
};

export type QuizBatchResponse = {
  questions: FourChoiceQuestion[];
  total_available: number;
};

export type TranslationPrompt = {
  question_id: string;
  source_zh: string;
  source_en?: string;
  hint_word: string;
  hint_reading?: string;
};

export type TranslationBatchResponse = {
  prompts: TranslationPrompt[];
  total_available: number;
};

export type ClozeQuestion = {
  question_id: string;
  subject: "vocab" | "grammar" | string;
  entity_id: string;
  sentence_blanked: string;
  sentence_full: string;
  sentence_reading?: string | null;
  sentence_zh?: string | null;
  blank_answer: string;
  prompt: string;
  options: ChoiceOption[];
  correct_option_id: string;
};

export type ClozeBatchResponse = {
  questions: ClozeQuestion[];
  total_available: number;
};

export type TranslationGradeResult = {
  score: number;
  feedback: string;
  correction?: string;
  grammar_notes?: string;
};

export type PracticeHint = {
  kind: "vocab" | "grammar" | string;
  label: string;
  detail?: string | null;
};

export type PracticePrompt = {
  mode: "speak" | "hint_translate" | string;
  topic: string;
  prompt_zh?: string | null;
  prompt_ja?: string | null;
  hints: PracticeHint[];
  daily_ai_limit_reached?: boolean;
  forced_grammar?: string | null;
};

export type PracticeGradeResult = {
  id: string;
  score: number;
  feedback_zh: string;
  model_answer?: string | null;
  daily_ai_limit_reached?: boolean;
};

export type PracticeDialogue = {
  id: string;
  mode: string;
  topic?: string | null;
  prompt_zh?: string | null;
  prompt_ja?: string | null;
  user_answer: string;
  score?: number | null;
  feedback_zh?: string | null;
  model_answer?: string | null;
  hints_json?: PracticeHint[];
  created_at: string;
};

export type SongCandidate = {
  marumaru_id: string;
  title: string;
  artist: string;
  source_url: string;
  release_date?: string | null;
  category?: string | null;
  cached_song_id?: string | null;
  cached_status?: string | null;
};

export type SongLine = {
  id?: string | null;
  line_no: number;
  text_ja: string;
  text_zh?: string | null;
  grammar_zh?: string | null;
  note_zh?: string | null;
  jlpt_hints?: string[];
};

export type SongDetail = {
  id: string;
  title: string;
  artist: string;
  release_date?: string | null;
  marumaru_id?: string | null;
  source_url?: string | null;
  category?: string | null;
  difficulty?: number | null;
  youtube_url?: string | null;
  status: string;
  lyrics_source?: string | null;
  zh_source?: string | null;
  overview_zh?: string | null;
  error_message?: string | null;
  fetched_at?: string | null;
  enriched_at?: string | null;
  created_at?: string | null;
  lines: SongLine[];
};

export type SongListItem = {
  id: string;
  title: string;
  artist: string;
  status: string;
  marumaru_id?: string | null;
  source_url?: string | null;
  enriched_at?: string | null;
  updated_at?: string | null;
  line_count: number;
};

export type SongHistoryItem = {
  song_id: string;
  title: string;
  artist: string;
  status: string;
  last_opened_at: string;
};

export type SyncReport = {
  vocab_source_rows: number;
  vocab_new: number;
  vocab_updated: number;
  vocab_skipped: number;
  vocab_dedupe_removed: number;
  grammar_source_rows: number;
  grammar_new: number;
  grammar_updated: number;
  grammar_skipped: number;
  grammar_dedupe_removed: number;
};

export type IngestionResponse = {
  ingestion_id: string;
  content_hash: string;
  cached: boolean;
  vocabulary_count: number;
  grammar_count: number;
  report?: SyncReport | null;
};

export type TextParsePreview = {
  parsed: unknown;
  content_hash: string;
  vocabulary_count: number;
  grammar_count: number;
};

export type NotionGrammarItem = {
  grammar_point: string;
  jlpt_level?: string;
  image_urls?: string[];
  notion_block_id?: string;
  source_content_hash?: string;
  sync_change?: "new" | "updated" | "unchanged";
  force_overwrite?: boolean;
  usages: Array<{
    semantic_concept: string;
    connection_rule: string;
    meaning_zh?: string;
    example_sentences?: ExampleSentence[];
  }>;
};

export type NotionVocabItem = {
  word: string;
  reading?: string;
  sync_change?: "new" | "updated" | "unchanged";
  vocab_id?: string;
  current_meaning_zh?: string;
  current_notes_zh?: string;
  current_example_sentences?: ExampleSentence[];
  definitions: Array<{
    part_of_speech?: string;
    meaning_zh: string;
    example_sentences?: ExampleSentence[];
    notes_zh?: string;
  }>;
};

export type NotionOrphanedGrammar = {
  id: string;
  grammar_point: string;
  notion_block_id?: string;
  notion_page_id?: string;
};

export type NotionOrphanedVocab = {
  id: string;
  word: string;
  reading?: string;
  notion_page_id?: string;
};

export type NotionUnclassifiedHeading = {
  notion_block_id: string;
  heading_text: string;
};

export type NotionPageSource = {
  focus: "vocabulary" | "grammar";
  page_id: string;
  page_title: string;
  content_hash: string;
  last_edited_time?: string;
  image_count: number;
  section_count: number;
};

export type NotionSyncPreview = {
  focus: "vocabulary" | "grammar" | "both";
  page_id: string;
  page_title: string;
  content_hash: string;
  last_edited_time?: string;
  parsed: {
    vocabularies: NotionVocabItem[];
    grammars: NotionGrammarItem[];
  };
  vocabulary_count: number;
  grammar_count: number;
  image_count: number;
  section_count: number;
  orphan_image_count: number;
  unchanged: boolean;
  grammar_new_count: number;
  grammar_updated_count: number;
  grammar_unchanged_count: number;
  vocab_new_count: number;
  vocab_updated_count: number;
  vocab_unchanged_count: number;
  orphaned_grammars: NotionOrphanedGrammar[];
  orphaned_vocabularies: NotionOrphanedVocab[];
  unclassified_headings: NotionUnclassifiedHeading[];
  sources: NotionPageSource[];
};

export type NotionScheduledCheck = {
  checked_at: string;
  has_changes: boolean;
  grammar_new_count: number;
  grammar_updated_count: number;
  vocab_new_count: number;
  vocab_updated_count: number;
  orphaned_grammar_count: number;
  orphaned_vocab_count: number;
  unclassified_count: number;
  error: string | null;
};

export type NotionSyncStatus = {
  synced: boolean;
  last_synced_at?: string;
  pages?: Array<{
    page_id: string;
    page_title?: string;
    focus?: string;
    last_synced_at?: string;
    grammar_count?: number;
    vocabulary_count?: number;
    image_count?: number;
  }>;
  scheduled_check?: NotionScheduledCheck | null;
};

export type DashboardStats = {
  vocab_total: number;
  grammar_total: number;
  vocab_due_count: number;
  grammar_due_count: number;
  streak_days: number;
  daily_goal: number;
  reviewed_today: number;
  review_points: number;
  review_score_avg: number;
  exam_vocab_avg: number | null;
  exam_grammar_avg: number | null;
  exam_vocab_count: number;
  exam_grammar_count: number;
};

export type DailyReviewCount = {
  date: string;
  count: number;
};

export type JlptMastery = {
  jlpt_level: string;
  total: number;
  reviewed: number;
  avg_score: number;
};

export type DashboardTrends = {
  daily_counts: DailyReviewCount[];
  vocab_jlpt: JlptMastery[];
  grammar_jlpt: JlptMastery[];
};

export type ReviewPoolCounts = {
  due: number;
  new: number;
  early: number;
};

export type ReviewPools = {
  vocab: ReviewPoolCounts;
  grammar: ReviewPoolCounts;
};

export type GrammarReviewBatchResponse = {
  items: Grammar[];
  has_more: boolean;
  next_offset: number;
  total: number;
};

export type JlptSuggestion = {
  entity: "vocab" | "grammar";
  id: string;
  label: string;
  detail?: string;
  current: string;
  suggested_jlpt: string;
};

export type JlptPreviewResponse = {
  items: JlptSuggestion[];
  remaining_unknown: number;
};

// ── Knowledge graph ──

export type LinkEntityType = "grammar" | "vocabulary" | "concept";

export type LinkRelationType =
  | "same_meaning"
  | "contrast"
  | "confusable"
  | "prerequisite"
  | "derived";

export type GraphNode = {
  id: string;
  type: LinkEntityType;
  label: string;
  jlpt_level?: string;
  group?: string;
};

export type GraphEdge = {
  id: string;
  source: string;
  target: string;
  relation_type: LinkRelationType;
  label_zh?: string;
  note_zh?: string;
  confidence?: number;
  /** same_meaning below the strict threshold: shown as "possibly related". */
  loose?: boolean;
};

export type RelationGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  center_id: string;
};

export type SuggestedLink = {
  target_type: LinkEntityType;
  target_id?: string;
  target_label: string;
  relation_type: LinkRelationType;
  label_zh?: string;
  note_zh?: string;
  confidence: number;
};

export type SuggestLinksResponse = {
  suggestions: SuggestedLink[];
  center_id: string;
  center_label: string;
};

export type ContentLinkCreate = {
  source_type: LinkEntityType;
  source_id: string;
  target_type: LinkEntityType;
  target_id: string;
  relation_type: LinkRelationType;
  label_zh?: string;
  note_zh?: string;
  confidence?: number;
  origin?: string;
  bidirectional?: boolean;
};

export type ContentLink = ContentLinkCreate & {
  id: string;
};
