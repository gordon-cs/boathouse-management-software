alter table public.additional_rower
  add column if not exists joined_at timestamptz not null default now();

-- Before participant-level returns existed, check_out.time_in meant everyone had returned.
update public.check_out as c
set owner_time_in = c.time_in
where c.time_in is not null
  and c.owner_time_in is null
  and c.time_out < timestamptz '2026-11-30 15:00:00+00';

update public.additional_rower as ar
set time_in = c.time_in
from public.check_out as c
where c.check_out_id = ar.check_out_id
  and c.time_in is not null
  and ar.time_in is null
  and c.time_out < timestamptz '2026-11-30 15:00:00+00';

create unique index if not exists additional_rower_one_active_boat_per_user
  on public.additional_rower (additional_rower_id)
  where time_in is null;
