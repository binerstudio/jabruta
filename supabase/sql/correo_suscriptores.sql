-- Aplicado el 26/12/2026: lista de personas que aceptaron recibir mails (cartel «La parashá en tu mail»).
create table public.correo_suscriptores (
  id bigint generated always as identity primary key,
  email text not null unique,
  idioma text not null default 'es',
  origen text,
  consentimiento text not null,
  creado timestamptz not null default now(),
  confirmado timestamptz,
  baja timestamptz,
  claves uuid[] not null default '{}'
);
alter table public.correo_suscriptores enable row level security;
revoke all on public.correo_suscriptores from anon, authenticated;
grant select on public.correo_suscriptores to authenticated;
create policy "solo admin lee" on public.correo_suscriptores for select to authenticated using ((select public.es_admin()));

create function public.correo_alta(p_email text, p_clave uuid, p_idioma text, p_origen text, p_acepto boolean, p_texto text)
returns text language plpgsql security definer set search_path to '' as $$
declare m text := lower(trim(coalesce(p_email, '')));
begin
  if p_acepto is not true or p_clave is null or length(coalesce(p_texto, '')) < 10 then return 'acepto'; end if;
  if length(m) > 200 or m !~ '^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$' then return 'mail'; end if;
  if (select count(*) from public.correo_suscriptores where creado > now() - interval '1 hour') >= 300 then return 'espera'; end if;
  insert into public.correo_suscriptores as c (email, idioma, origen, consentimiento, claves)
  values (m, case when p_idioma in ('es','en','he') then p_idioma else 'es' end, left(p_origen, 20), left(p_texto, 400), array[p_clave])
  on conflict (email) do update set
    claves = case when cardinality(c.claves) < 10 then array_append(c.claves, p_clave) else c.claves end,
    confirmado = case when c.baja is null then c.confirmado end,
    baja = null, idioma = excluded.idioma, consentimiento = excluded.consentimiento;
  return 'ok';
end $$;

create function public.correo_baja(p_clave uuid)
returns void language sql security definer set search_path to '' as $$
  update public.correo_suscriptores set baja = now() where p_clave = any(claves) and baja is null;
$$;
revoke all on function public.correo_alta(text, uuid, text, text, boolean, text) from public;
revoke all on function public.correo_baja(uuid) from public;
grant execute on function public.correo_alta(text, uuid, text, text, boolean, text) to anon, authenticated;
grant execute on function public.correo_baja(uuid) to anon, authenticated;

-- 26/12/2026: huso horario de cada persona, baja escribiendo el mail y registro de lo enviado (tabla correo_envios).
-- Ver la migración correo_zona_envios_y_baja_por_mail.
