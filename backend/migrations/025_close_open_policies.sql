-- Close tables that anyone with the project's publishable key could read and
-- change. The policies below were written as "owner" policies but used
-- USING (true) without a role, so they applied to everyone. The backend uses
-- the service role, which bypasses RLS, so no policy is needed at all.

DROP POLICY IF EXISTS practice_dialogues_owner_all ON public.practice_dialogues;
DROP POLICY IF EXISTS songs_all ON public.songs;
DROP POLICY IF EXISTS song_lines_all ON public.song_lines;
DROP POLICY IF EXISTS user_song_history_all ON public.user_song_history;
DROP POLICY IF EXISTS review_events_owner_all ON public.review_events;
DROP POLICY IF EXISTS notion_scheduled_checks_all ON public.notion_scheduled_checks;

-- This table never had RLS switched on.
ALTER TABLE public.notion_heading_classifications ENABLE ROW LEVEL SECURITY;

-- Archived entries used to keep their links and embeddings, so they still
-- showed up in the knowledge graph. The backend now removes them on archive;
-- this clears the ones left from before.
WITH archived AS (
    SELECT id FROM public.vocabularies WHERE sync_status = 'archived'
    UNION ALL
    SELECT id FROM public.grammars WHERE sync_status = 'archived'
)
DELETE FROM public.content_links
WHERE source_id IN (SELECT id FROM archived) OR target_id IN (SELECT id FROM archived);

WITH archived AS (
    SELECT id FROM public.vocabularies WHERE sync_status = 'archived'
    UNION ALL
    SELECT id FROM public.grammars WHERE sync_status = 'archived'
)
DELETE FROM public.content_embeddings
WHERE entity_id IN (SELECT id FROM archived);
