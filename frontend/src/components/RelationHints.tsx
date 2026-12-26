import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, GraphNode, RelationGraph, formatUserFacingError } from "../lib/api";
import { vocabDisplay } from "../lib/vocabDisplay";
import { RELATION_COLORS, RELATION_LABELS, isLooseSameMeaning } from "./RelationLinkList";

type Props = {
  entityId: string;
  entityType: "vocabulary" | "grammar";
  /** Center the box under a fixed-width flashcard instead of the default left-aligned flow. */
  center?: boolean;
};

/** Parse backend graph label `word` or `word（reading）` into display parts. */
function formatVocabNodeLabel(label: string, jlpt?: string): string {
  const m = label.match(/^(.+?)（(.+)）$/);
  const word = m ? m[1] : label;
  const reading = m ? m[2] : undefined;
  const { primary } = vocabDisplay(word, reading);
  return jlpt ? `${primary} · ${jlpt}` : primary;
}

export default function RelationHints({ entityId, entityType, center = false }: Props) {
  const navigate = useNavigate();
  const [graph, setGraph] = useState<RelationGraph | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState("");

  const fetchRelations = () =>
    entityType === "vocabulary"
      ? api.getVocabRelations(entityId, 1)
      : api.getGrammarRelations(entityId, 1);

  const load = () => {
    fetchRelations()
      .then((data) => setGraph(data))
      .catch(() => setGraph(null));
  };

  useEffect(() => {
    let cancelled = false;
    fetchRelations()
      .then((data) => {
        if (!cancelled) setGraph(data);
      })
      .catch(() => {
        if (!cancelled) setGraph(null);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityId, entityType]);

  const relatedGrammars: Array<{ node: GraphNode; label: string; color: string; loose: boolean }> = [];
  const relatedVocab: Array<{ node: GraphNode; label: string; color: string; loose: boolean }> = [];

  if (graph) {
    const center = graph.center_id;
    const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
    // A neighbor can be reached via more than one edge (e.g. multi-sense
    // embeddings creating several same_meaning edges for the same pair), so
    // dedupe by node id — keep the strict (non-loose) match when both exist.
    const grammarMap = new Map<string, { node: GraphNode; label: string; color: string; loose: boolean }>();
    const vocabMap = new Map<string, { node: GraphNode; label: string; color: string; loose: boolean }>();
    for (const edge of graph.edges) {
      const otherId = edge.source === center ? edge.target : edge.source;
      const node = nodeMap.get(otherId);
      if (!node) continue;
      const loose = isLooseSameMeaning(edge);
      const item = {
        node,
        label: loose ? "可能相關" : edge.label_zh || RELATION_LABELS[edge.relation_type],
        color: RELATION_COLORS[edge.relation_type],
        loose,
      };
      const map = node.type === "grammar" ? grammarMap : node.type === "vocabulary" ? vocabMap : null;
      if (!map) continue;
      const existing = map.get(node.id);
      if (!existing || (existing.loose && !loose)) {
        map.set(node.id, item);
      }
    }
    relatedGrammars.push(...grammarMap.values());
    relatedVocab.push(...vocabMap.values());
  }

  const handleSync = async () => {
    setSyncing(true);
    setSyncError("");
    try {
      if (entityType === "vocabulary") {
        await api.syncVocabSemanticLinks(entityId);
      } else {
        await api.syncGrammarSemanticLinks(entityId);
      }
      load();
    } catch (err) {
      setSyncError(formatUserFacingError(err));
    } finally {
      setSyncing(false);
    }
  };

  const goVocab = (node: GraphNode) => {
    navigate("/vocab", {
      state: { vocabularyId: node.id.replace(/^vocabulary:/, "") },
    });
  };

  const goGrammar = (node: GraphNode) => {
    navigate("/grammar", {
      state: { grammarId: node.id.replace(/^grammar:/, "") },
    });
  };

  if (!graph) return null;
  if (relatedGrammars.length === 0 && relatedVocab.length === 0) {
    return (
      <div
        className={`mt-4 w-full max-w-md rounded-xl bg-sky-50/80 px-4 py-3 text-left ring-1 ring-sky-100 ${center ? "mx-auto" : ""}`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-sky-900">尚無語意近義單字／文法連結</p>
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="rounded-full bg-sky-600 px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
          >
            {syncing ? "計算中..." : "計算語意關聯"}
          </button>
        </div>
        {syncError && <p className="mt-2 text-xs text-red-600">{syncError}</p>}
      </div>
    );
  }

  return (
    <div
      className={`mt-4 w-full max-w-md space-y-3 rounded-xl bg-sky-50/80 px-4 py-3 text-left ring-1 ring-sky-100 ${center ? "mx-auto" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-sky-900">語意關聯（跨 JLPT）</p>
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="rounded-full bg-sky-600 px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
        >
          {syncing ? "計算中..." : "重新計算"}
        </button>
      </div>
      {syncError && <p className="text-xs text-red-600">{syncError}</p>}
      {relatedVocab.length > 0 && (
        <div>
          <p className="mb-1 text-[11px] text-sky-800">近義單字</p>
          <ul className="flex flex-wrap gap-2">
            {relatedVocab.slice(0, 8).map(({ node, color, loose, label }) => (
              <li key={node.id}>
                <button
                  type="button"
                  onClick={() => goVocab(node)}
                  title={loose ? `可能相關（非嚴格同義）` : "前往該單字"}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-sky-900 underline-offset-2 ring-1 ring-sky-100 transition hover:bg-sky-100 hover:underline"
                >
                  <span
                    className={loose ? "h-1.5 w-1.5 rounded-full border" : "h-1.5 w-1.5 rounded-full"}
                    style={loose ? { borderColor: color } : { backgroundColor: color }}
                  />
                  {formatVocabNodeLabel(node.label, node.jlpt_level)}
                  {loose && <span className="text-[10px] text-stone-400">（{label}）</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {relatedGrammars.length > 0 && (
        <div>
          <p className="mb-1 text-[11px] text-sky-800">相關文法</p>
          <ul className="flex flex-wrap gap-2">
            {relatedGrammars.slice(0, 8).map(({ node, color, loose, label }) => (
              <li key={node.id}>
                <button
                  type="button"
                  onClick={() => goGrammar(node)}
                  title={loose ? "可能相關（非嚴格同義）" : undefined}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-700 ring-1 ring-sky-100 transition hover:bg-sky-100"
                >
                  <span
                    className={loose ? "h-1.5 w-1.5 rounded-full border" : "h-1.5 w-1.5 rounded-full"}
                    style={loose ? { borderColor: color } : { backgroundColor: color }}
                  />
                  {node.label}
                  {loose && <span className="text-[10px] text-stone-400">（{label}）</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
