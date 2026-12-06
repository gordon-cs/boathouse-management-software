drop policy if exists "Coaches can clean up erg repairable objects"
on public.repairable_object;

create policy "Coaches can clean up erg repairable objects"
on public.repairable_object
for delete
to authenticated
using (
  type = 'erg'
  and exists (
    select 1
    from public.coaches
    where coach_id = (select auth.uid())
  )
);
