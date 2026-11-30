-- coach_messages: roles are constrained and assistant turns are server-only
ALTER TABLE public.coach_messages
  ADD CONSTRAINT coach_messages_role_check CHECK (role IS NULL OR role IN ('user', 'assistant'));

DROP POLICY "members insert coach messages" ON public.coach_messages;
CREATE POLICY "members insert coach messages" ON public.coach_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    private.is_household_member(household_id, auth.uid())
    AND (user_id IS NULL OR user_id = auth.uid())
    AND (role IS NULL OR role = 'user')
  );

CREATE OR REPLACE FUNCTION public.coach_messages_lock_turn()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'authenticated'
     AND (NEW.role IS DISTINCT FROM OLD.role
          OR NEW.content IS DISTINCT FROM OLD.content
          OR NEW.conversation_id IS DISTINCT FROM OLD.conversation_id) THEN
    RAISE EXCEPTION 'chat turns cannot be edited';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER coach_messages_lock_turn
  BEFORE UPDATE ON public.coach_messages
  FOR EACH ROW EXECUTE FUNCTION public.coach_messages_lock_turn();

-- cycle_metrics: members read, only the server writes
DROP POLICY "members manage cycle metrics" ON public.cycle_metrics;
CREATE POLICY "members read cycle metrics" ON public.cycle_metrics
  FOR SELECT TO authenticated
  USING (private.is_household_member(household_id, (select auth.uid())));
REVOKE INSERT, UPDATE, DELETE ON public.cycle_metrics FROM authenticated, anon;

-- reset_household: server-only, owner passed in by the verified server function
DROP FUNCTION public.reset_household(uuid);

CREATE FUNCTION public.reset_household(hh uuid, p_owner uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
declare r record;
  excluded text[] := array['household_members','household_invitations','push_subscriptions','credit_usage'];
begin
  if p_owner is null or not exists (select 1 from public.household_members
                 where household_id = hh and user_id = p_owner and role = 'owner') then
    raise exception 'Only a household owner can reset the household.';
  end if;
  set local session_replication_role = 'replica';
  for r in
    select distinct c.table_name from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema='public' and c.column_name='household_id'
      and t.table_type='BASE TABLE' and c.table_name <> all(excluded)
  loop
    execute format('delete from public.%I where household_id = $1', r.table_name) using hh;
  end loop;
  set local session_replication_role = 'origin';
  update public.households set onboarded_at = null, baseline_budget = 0 where id = hh;
end; $function$;

REVOKE EXECUTE ON FUNCTION public.reset_household(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reset_household(uuid, uuid) TO service_role;