ALTER TABLE public.boat
ADD COLUMN is_manually_retired boolean NOT NULL DEFAULT false;

UPDATE public.boat
SET is_manually_retired = is_retired;

CREATE OR REPLACE FUNCTION public.sync_boat_retirement_from_repairs(
  target_boat_id integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  UPDATE public.boat AS b
  SET is_retired =
    b.is_manually_retired
    OR EXISTS (
      SELECT 1
      FROM public.repair AS r
      WHERE r.object_id = target_boat_id
        AND r.status <> 'complete'
        AND NOT r.is_usable
    )
  WHERE b.boat_id = target_boat_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_boat_retirement_after_repair_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.sync_boat_retirement_from_repairs(OLD.object_id);
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.object_id <> NEW.object_id THEN
    PERFORM public.sync_boat_retirement_from_repairs(OLD.object_id);
  END IF;

  PERFORM public.sync_boat_retirement_from_repairs(NEW.object_id);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_boat_retirement_after_manual_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  PERFORM public.sync_boat_retirement_from_repairs(NEW.boat_id);
  RETURN NEW;
END;
$$;

UPDATE public.boat AS b
SET is_retired =
  b.is_manually_retired
  OR EXISTS (
    SELECT 1
    FROM public.repair AS r
    WHERE r.object_id = b.boat_id
      AND r.status <> 'complete'
      AND NOT r.is_usable
  );

CREATE TRIGGER sync_boat_retirement_after_repair_change
AFTER INSERT OR UPDATE OR DELETE ON public.repair
FOR EACH ROW
EXECUTE FUNCTION public.sync_boat_retirement_after_repair_change();

CREATE TRIGGER sync_boat_retirement_after_manual_change
AFTER INSERT OR UPDATE OF is_manually_retired ON public.boat
FOR EACH ROW
EXECUTE FUNCTION public.sync_boat_retirement_after_manual_change();

REVOKE ALL ON FUNCTION public.sync_boat_retirement_from_repairs(integer)
FROM PUBLIC;
REVOKE ALL ON FUNCTION public.sync_boat_retirement_after_repair_change()
FROM PUBLIC;
REVOKE ALL ON FUNCTION public.sync_boat_retirement_after_manual_change()
FROM PUBLIC;

NOTIFY pgrst, 'reload schema';
