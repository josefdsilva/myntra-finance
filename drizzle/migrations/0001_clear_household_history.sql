ALTER TABLE public.households ADD COLUMN history_start timestamptz;
COMMENT ON COLUMN public.households.history_start IS 'Set when the owner clears past history; no cycle or history before this instant is shown.';

CREATE FUNCTION public.clear_household_history(hh uuid, p_owner uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
begin
  if p_owner is null or not exists (select 1 from public.household_members
                 where household_id = hh and user_id = p_owner and role = 'owner') then
    raise exception 'Only a household owner can clear the household history.';
  end if;

  -- Carry each project's current balance forward as its new starting balance,
  -- so removing the funding history does not change what the project holds.
  with act as (
    select bucket_id, sum(d) as d from (
      select a.bucket_id, a.amount as d from public.bucket_allocations a where a.household_id = hh
      union all
      select m.to_id, m.amount from public.account_movements m
        where m.household_id = hh and m.to_type = 'bucket' and m.to_id is not null
      union all
      select m.from_id, -m.amount from public.account_movements m
        where m.household_id = hh and m.from_type = 'bucket' and m.from_id is not null
    ) x group by bucket_id
  )
  update public.buckets b
     set initial_balance = greatest(0, round(coalesce(b.initial_balance, 0) + act.d, 2)),
         initial_funds_date = current_date
    from act
   where b.id = act.bucket_id and b.household_id = hh;

  -- Skip the asset-sync triggers (asset values must stay) — this also skips
  -- foreign-key cascades, so dependent rows are removed explicitly below.
  set local session_replication_role = 'replica';

  delete from public.invoices
   where household_id = hh
     and (expense_id is not null or settlement_id is not null
          or plan_id in (select id from public.plans
                          where household_id = hh and recurrence = 'one_off' and done));
  delete from public.plans where household_id = hh and recurrence = 'one_off' and done;
  update public.plans set done = false, actual_amount = null, expense_id = null
   where household_id = hh;

  delete from public.pending_transactions where household_id = hh;
  delete from public.bank_imports where household_id = hh;
  delete from public.ai_extraction_cache where household_id = hh;
  delete from public.fixed_expense_settlements where household_id = hh;
  delete from public.bucket_allocations where household_id = hh;
  delete from public.account_movements where household_id = hh;
  delete from public.expenses where household_id = hh;
  delete from public.cycle_metrics where household_id = hh;
  delete from public.cycle_reports where household_id = hh;
  delete from public.analysis_overviews where household_id = hh;
  delete from public.savings_commitments where household_id = hh;
  delete from public.coach_messages where household_id = hh and conversation_id is null;

  set local session_replication_role = 'origin';

  update public.households set history_start = now(), coach_run_on = null where id = hh;
end; $function$;

REVOKE EXECUTE ON FUNCTION public.clear_household_history(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clear_household_history(uuid, uuid) TO service_role;