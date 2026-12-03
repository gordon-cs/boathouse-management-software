ALTER TABLE public.check_out ENABLE ROW LEVEL SECURITY;

GRANT INSERT (
  object_id,
  user_id,
  time_out,
  time_in,
  notes
) ON TABLE public.check_out TO authenticated;

DO $$
DECLARE
  checkout_id_sequence text;
BEGIN
  checkout_id_sequence := pg_get_serial_sequence(
    'public.check_out',
    'check_out_id'
  );

  IF checkout_id_sequence IS NOT NULL THEN
    EXECUTE format(
      'GRANT USAGE, SELECT ON SEQUENCE %s TO authenticated',
      checkout_id_sequence
    );
  END IF;
END;
$$;

DROP POLICY IF EXISTS "Coaches can create checkouts"
ON public.check_out;
CREATE POLICY "Coaches can create checkouts"
ON public.check_out
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.coaches
    WHERE coach_id = (SELECT auth.uid())
  )
);
