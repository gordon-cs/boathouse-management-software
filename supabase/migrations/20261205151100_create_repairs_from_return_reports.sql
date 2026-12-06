insert into public.repair (
  object_id,
  check_out_id,
  user_id,
  repair_type,
  date,
  status,
  is_usable,
  data
)
select
  c.object_id,
  c.check_out_id,
  c.user_id,
  'Rower return report',
  coalesce(c.owner_time_in, c.time_out)::date,
  'to_do'::public.repair_status,
  false,
  btrim(c.owner_return_report)
from public.check_out as c
where nullif(btrim(c.owner_return_report), '') is not null
  and not exists (
    select 1
    from public.repair as r
    where r.check_out_id = c.check_out_id
      and r.user_id = c.user_id
      and r.repair_type = 'Rower return report'
  );

insert into public.repair (
  object_id,
  check_out_id,
  user_id,
  repair_type,
  date,
  status,
  is_usable,
  data
)
select
  c.object_id,
  c.check_out_id,
  ar.additional_rower_id,
  'Rower return report',
  coalesce(ar.time_in, c.time_out)::date,
  'to_do'::public.repair_status,
  false,
  btrim(ar.return_report)
from public.additional_rower as ar
join public.check_out as c
  on c.check_out_id = ar.check_out_id
where nullif(btrim(ar.return_report), '') is not null
  and not exists (
    select 1
    from public.repair as r
    where r.check_out_id = ar.check_out_id
      and r.user_id = ar.additional_rower_id
      and r.repair_type = 'Rower return report'
  );
