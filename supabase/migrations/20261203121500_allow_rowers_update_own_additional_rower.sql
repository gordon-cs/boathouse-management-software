drop policy if exists "Rowers can update their own additional rower membership"
  on public.additional_rower;

create policy "Rowers can update their own additional rower membership"
  on public.additional_rower
  for update
  to authenticated
  using (additional_rower_id = (select auth.uid()))
  with check (additional_rower_id = (select auth.uid()));
