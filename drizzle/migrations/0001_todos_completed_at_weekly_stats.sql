ALTER TABLE public.todos ADD COLUMN completed_at timestamptz;

UPDATE public.todos SET completed_at = created_at WHERE is_done AND completed_at IS NULL;

CREATE FUNCTION public.set_todo_completed_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.is_done THEN
    IF TG_OP = 'INSERT' OR NOT OLD.is_done THEN
      NEW.completed_at := now();
    ELSE
      NEW.completed_at := OLD.completed_at;
    END IF;
  ELSE
    NEW.completed_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER todos_set_completed_at
  BEFORE INSERT OR UPDATE ON public.todos
  FOR EACH ROW EXECUTE FUNCTION public.set_todo_completed_at();

CREATE INDEX todos_user_id_completed_at_idx ON public.todos (user_id, completed_at) WHERE is_done;

-- Tasks completed per day over the last 7 days, in the caller's time zone.
-- Runs as the caller, so row-level security limits it to their own tasks.
CREATE FUNCTION public.todos_completed_per_day(tz text DEFAULT 'UTC')
RETURNS TABLE (day date, completed bigint)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT (t.completed_at AT TIME ZONE tz)::date AS day, count(*) AS completed
  FROM public.todos t
  WHERE t.is_done
    AND t.completed_at >= (((now() AT TIME ZONE tz)::date - 6)::timestamp AT TIME ZONE tz)
  GROUP BY 1
$$;

REVOKE EXECUTE ON FUNCTION public.todos_completed_per_day(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.todos_completed_per_day(text) TO authenticated, service_role;