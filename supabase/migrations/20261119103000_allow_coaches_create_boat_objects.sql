ALTER TABLE public.repairable_object ENABLE ROW LEVEL SECURITY;

GRANT INSERT (type), SELECT (object_id, type), DELETE
ON TABLE public.repairable_object
TO authenticated;

DO $$
DECLARE
  object_id_sequence text;
BEGIN
  object_id_sequence := pg_get_serial_sequence(
    'public.repairable_object',
    'object_id'
  );

  IF object_id_sequence IS NOT NULL THEN
    EXECUTE format(
      'GRANT USAGE, SELECT ON SEQUENCE %s TO authenticated',
      object_id_sequence
    );
  END IF;
END;
$$;

DROP POLICY IF EXISTS "Coaches can create boat repairable objects"
ON public.repairable_object;
CREATE POLICY "Coaches can create boat repairable objects"
ON public.repairable_object
FOR INSERT
TO authenticated
WITH CHECK (
  type = 'boat'
  AND EXISTS (
    SELECT 1
    FROM public.coaches
    WHERE coach_id = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "Coaches can read boat repairable objects"
ON public.repairable_object;
CREATE POLICY "Coaches can read boat repairable objects"
ON public.repairable_object
FOR SELECT
TO authenticated
USING (
  type = 'boat'
  AND EXISTS (
    SELECT 1
    FROM public.coaches
    WHERE coach_id = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "Coaches can clean up boat repairable objects"
ON public.repairable_object;
CREATE POLICY "Coaches can clean up boat repairable objects"
ON public.repairable_object
FOR DELETE
TO authenticated
USING (
  type = 'boat'
  AND EXISTS (
    SELECT 1
    FROM public.coaches
    WHERE coach_id = (SELECT auth.uid())
  )
);
