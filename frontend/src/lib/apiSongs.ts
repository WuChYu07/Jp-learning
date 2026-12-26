import { request } from "./apiClient";
import type {
  SongCandidate,
  SongDetail,
  SongHistoryItem,
  SongListItem,
} from "./apiTypes";

export const songsApi = {
  // ── Songs (MARUMARU + AI) ──
  searchSongs: (q: string, limit = 12) =>
    request<SongCandidate[]>(`/api/v1/songs/search?q=${encodeURIComponent(q)}&limit=${limit}`),
  recommendSongs: (limit = 10) =>
    request<SongCandidate[]>(`/api/v1/songs/recommend?limit=${limit}`),
  listSongs: (limit = 30) => request<SongListItem[]>(`/api/v1/songs?limit=${limit}`),
  songHistory: (limit = 15) =>
    request<SongHistoryItem[]>(`/api/v1/songs/history?limit=${limit}`),
  getSong: (id: string) => request<SongDetail>(`/api/v1/songs/${id}`),
  selectSong: (payload: {
    marumaru_id?: string | null;
    source_url?: string | null;
    title?: string | null;
    artist?: string | null;
    paste_ja?: string | null;
    paste_zh?: string | null;
    enrich?: boolean;
  }) =>
    request<SongDetail>(
      "/api/v1/songs/select",
      { method: "POST", body: JSON.stringify(payload) },
      { timeoutMs: 5 * 60_000 },
    ),
};
