create function public.keep_alive()
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select true;
$$;

revoke execute on function public.keep_alive() from public, service_role;
grant execute on function public.keep_alive() to anon, authenticated;
