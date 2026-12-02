-- SPIELPLAN – Datenbank für Supabase
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen.

create table if not exists public.items (
  coll text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);

-- Realtime: bei Löschungen sollen alle Spalten mitgeschickt werden
alter table public.items replica identity full;

-- Zugriff: Das Spiel braucht keinen Login. Alle mit dem Link dürfen lesen und schreiben.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.items to anon, authenticated;
alter table public.items enable row level security;
drop policy if exists "items lesen" on public.items;
drop policy if exists "items einfuegen" on public.items;
drop policy if exists "items aendern" on public.items;
drop policy if exists "items loeschen" on public.items;
create policy "items lesen"     on public.items for select to anon, authenticated using (true);
create policy "items einfuegen" on public.items for insert to anon, authenticated with check (true);
create policy "items aendern"   on public.items for update to anon, authenticated using (true) with check (true);
create policy "items loeschen"  on public.items for delete to anon, authenticated using (true);

-- Echtzeit-Updates aktivieren
do $$ begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null; end $$;

-- Ein Feld innerhalb von data setzen, löschen (p_value = null) oder hochzählen (p_inc).
-- Fehlende Zwischen-Objekte werden automatisch angelegt.
create or replace function public.item_patch(
  p_coll text, p_id text, p_path text[], p_value jsonb default null, p_inc numeric default null
) returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  d jsonb;
  i int;
begin
  insert into public.items (coll, id, data) values (p_coll, p_id, '{}'::jsonb)
    on conflict (coll, id) do nothing;
  select data into d from public.items where coll = p_coll and id = p_id for update;

  for i in 1 .. coalesce(array_length(p_path, 1), 0) - 1 loop
    if jsonb_typeof(d #> p_path[1:i]) is distinct from 'object' then
      d := jsonb_set(d, p_path[1:i], '{}'::jsonb, true);
    end if;
  end loop;

  if p_inc is not null then
    d := jsonb_set(d, p_path, to_jsonb(coalesce((d #>> p_path)::numeric, 0) + p_inc), true);
  elsif p_value is null then
    d := d #- p_path;
  else
    d := jsonb_set(d, p_path, p_value, true);
  end if;

  update public.items set data = d, updated_at = now() where coll = p_coll and id = p_id;
end $$;

grant execute on function public.item_patch(text, text, text[], jsonb, numeric) to anon, authenticated;
