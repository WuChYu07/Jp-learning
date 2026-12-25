import { request } from "./apiClient";
import type {
  ContentLink,
  ContentLinkCreate,
  LinkEntityType,
  RelationGraph,
  SuggestLinksResponse,
} from "./apiTypes";

export const graphApi = {
  // ── Knowledge graph ──
  getGrammarRelations: (id: string, depth = 1) =>
    request<RelationGraph>(`/api/v1/grammar/${id}/relations?depth=${depth}`),
  getVocabRelations: (id: string, depth = 1) =>
    request<RelationGraph>(`/api/v1/vocab/${id}/relations?depth=${depth}`),
  getGlobalGraph: (params?: {
    entity_types?: string;
    jlpt?: string;
    relation_types?: string;
    limit?: number;
    min_confidence?: number;
  }) => {
    const q = new URLSearchParams();
    if (params?.entity_types) q.set("entity_types", params.entity_types);
    if (params?.jlpt) q.set("jlpt", params.jlpt);
    if (params?.relation_types) q.set("relation_types", params.relation_types);
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.min_confidence != null) {
      q.set("min_confidence", String(params.min_confidence));
    }
    const qs = q.toString();
    return request<RelationGraph>(`/api/v1/graph${qs ? `?${qs}` : ""}`);
  },
  pruneWeakLinks: (min_confidence?: number) => {
    const q = new URLSearchParams();
    if (min_confidence != null) q.set("min_confidence", String(min_confidence));
    const qs = q.toString();
    return request<{
      ok: boolean;
      min_confidence: number;
      scanned: number;
      removed: number;
    }>(`/api/v1/graph/prune-weak${qs ? `?${qs}` : ""}`, { method: "POST" });
  },
  recomputeSemanticLinks: (params?: {
    entity_types?: string;
    limit?: number;
    force?: boolean;
    scope?: "recent" | "all_new";
  }) => {
    const q = new URLSearchParams();
    if (params?.entity_types) q.set("entity_types", params.entity_types);
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.force) q.set("force", "true");
    if (params?.scope) q.set("scope", params.scope);
    const qs = q.toString();
    return request<{
      ok: boolean;
      scope: string;
      threshold: number;
      entities: number;
      links_created: number;
      links_updated: number;
      links_removed: number;
      failed: number;
    }>(
      `/api/v1/graph/recompute-semantic${qs ? `?${qs}` : ""}`,
      { method: "POST" },
      // "all_new" can process many entities in one call — give it real headroom.
      params?.scope === "all_new" ? { timeoutMs: 10 * 60_000, maxAttempts: 1 } : undefined,
    );
  },
  suggestGrammarLinks: (id: string) =>
    request<SuggestLinksResponse>(`/api/v1/grammar/${id}/suggest-links`, {
      method: "POST",
    }),
  syncGrammarSemanticLinks: (id: string) =>
    request<{
      ok: boolean;
      links_created?: number;
      links_updated?: number;
      links_removed?: number;
      skipped_embed?: boolean;
      reason?: string;
    }>(`/api/v1/grammar/${id}/sync-semantic-links`, { method: "POST" }),
  syncVocabSemanticLinks: (id: string) =>
    request<{
      ok: boolean;
      links_created?: number;
      links_updated?: number;
      links_removed?: number;
    }>(`/api/v1/vocab/${id}/sync-semantic-links`, { method: "POST" }),
  getForceGraph: (params?: {
    entity_types?: string;
    jlpt?: string;
    limit?: number;
  }) => {
    const q = new URLSearchParams();
    if (params?.entity_types) q.set("entity_types", params.entity_types);
    if (params?.jlpt) q.set("jlpt", params.jlpt);
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return request<{
      nodes: Array<{ id: string; label: string; group?: string }>;
      links: Array<{ source: string; target: string; value: number }>;
    }>(`/api/v1/graph/force${qs ? `?${qs}` : ""}`);
  },
  createLink: (payload: ContentLinkCreate) =>
    request<ContentLink>("/api/v1/graph/links", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  confirmLinks: (source_type: LinkEntityType, source_id: string, links: ContentLinkCreate[]) =>
    request<{ created: ContentLink[]; skipped: number }>("/api/v1/graph/links/confirm", {
      method: "POST",
      body: JSON.stringify({ source_type, source_id, links }),
    }),
  deleteLink: (id: string) =>
    request<void>(`/api/v1/graph/links/${id}`, { method: "DELETE" }),
};
