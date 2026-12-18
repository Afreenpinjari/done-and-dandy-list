-- Tasks completed per day between two dates (inclusive), in the caller's time zone.
-- Runs as the caller, so row-level security limits it to their own tasks.
CREATE FUNCTION public.todos_completed_in_range(from_day date, to_day date, tz text DEFAULT 'UTC')
RETURNS TABLE (day date, completed bigint)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT (t.completed_at AT TIME ZONE tz)::date AS day, count(*) AS completed
  FROM public.todos t
  WHERE t.is_done
    AND t.completed_at >= (from_day::timestamp AT TIME ZONE tz)
    AND t.completed_at < ((to_day + 1)::timestamp AT TIME ZONE tz)
  GROUP BY 1
$$;

REVOKE EXECUTE ON FUNCTION public.todos_completed_in_range(date, date, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.todos_completed_in_range(date, date, text) TO authenticated, service_role;