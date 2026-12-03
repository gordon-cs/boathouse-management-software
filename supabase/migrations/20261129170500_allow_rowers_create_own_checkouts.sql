DROP POLICY IF EXISTS "Rowers can create own checkouts"
ON public.check_out;

CREATE POLICY "Rowers can create own checkouts"
ON public.check_out
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
);
