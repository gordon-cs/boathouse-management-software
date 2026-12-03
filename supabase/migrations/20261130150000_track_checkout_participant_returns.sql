alter table public.check_out
  add column if not exists owner_time_in timestamptz,
  add column if not exists owner_return_report text not null default '';

alter table public.additional_rower
  add column if not exists time_in timestamptz,
  add column if not exists return_report text not null default '';

create or replace function public.finalize_checkout_when_all_rowers_returned()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  checkout_id integer;
  owner_time_in timestamptz;
  checkout_notes text;
  owner_report text;
  additional_reports text;
  combined_report text;
begin
  checkout_id := new.check_out_id;

  select c.owner_time_in, c.notes, c.owner_return_report
  into owner_time_in, checkout_notes, owner_report
  from public.check_out as c
  where c.check_out_id = checkout_id
  for update;

  if not found or owner_time_in is null then
    return new;
  end if;

  if exists (
    select 1
    from public.additional_rower as ar
    where ar.check_out_id = checkout_id
      and ar.time_in is null
  ) then
    return new;
  end if;

  select
    string_agg(nullif(ar.return_report, ''), E'\n' order by ar.additional_rower_id)
  into additional_reports
  from public.additional_rower as ar
  where ar.check_out_id = checkout_id;

  combined_report := concat_ws(
    E'\n',
    nullif(owner_report, ''),
    nullif(additional_reports, '')
  );

  update public.check_out as c
  set notes = concat_ws(
      E'\n',
      nullif(checkout_notes, ''),
      case
        when combined_report is null then null
        else 'Return report: ' || combined_report
      end
    )
  where c.check_out_id = checkout_id
    and c.owner_time_in is not null
    and not exists (
      select 1
      from public.additional_rower as ar
      where ar.check_out_id = checkout_id
        and ar.time_in is null
    );

  return new;
end;
$$;

drop trigger if exists finalize_checkout_after_owner_return
  on public.check_out;
create trigger finalize_checkout_after_owner_return
after update of owner_time_in on public.check_out
for each row
when (new.owner_time_in is not null)
execute function public.finalize_checkout_when_all_rowers_returned();

drop trigger if exists finalize_checkout_after_additional_rower_return
  on public.additional_rower;
create trigger finalize_checkout_after_additional_rower_return
after update of time_in on public.additional_rower
for each row
when (new.time_in is not null)
execute function public.finalize_checkout_when_all_rowers_returned();
