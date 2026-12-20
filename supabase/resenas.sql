-- Reseñas de la web. Pégalo entero en Supabase › SQL Editor › New query y pulsa Run (una sola vez).
--
-- Moderación: toda reseña nueva entra con aprobada = false y NO se ve en la web.
-- Para publicarla: Table Editor › resenas › marca la casilla "aprobada". Para descartarla, borra la fila.

create table public.resenas (
  id          bigint generated always as identity primary key,
  creada      timestamptz not null default now(),
  nombre      text not null check (char_length(btrim(nombre)) between 2 and 40),
  estrellas   smallint not null check (estrellas between 1 and 5),
  comentario  text not null check (char_length(btrim(comentario)) between 10 and 600),
  idioma      text not null default 'es' check (idioma in ('es', 'en')),
  aprobada    boolean not null default false
);

alter table public.resenas enable row level security;

-- Visitantes (clave pública): solo ven las aprobadas...
create policy "ver reseñas aprobadas" on public.resenas
  for select to anon using (aprobada);

-- ...y solo pueden enviar reseñas sin aprobar. No pueden editar ni borrar nada.
create policy "enviar reseñas pendientes" on public.resenas
  for insert to anon with check (aprobada = false);

-- Solo pueden rellenar estas columnas (ni la fecha ni "aprobada").
revoke insert, update, delete on public.resenas from anon, authenticated;
grant insert (nombre, estrellas, comentario, idioma) on public.resenas to anon;

-- Anti-spam: si alguien envía reseñas en masa, se rechazan a partir de 20 pendientes en una hora.
create function public.limitar_resenas() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.resenas
      where not aprobada and creada > now() - interval '1 hour') >= 20 then
    raise exception 'Demasiadas reseñas pendientes. Inténtalo más tarde.';
  end if;
  return new;
end $$;
revoke execute on function public.limitar_resenas() from public, anon, authenticated;

create trigger limitar_resenas before insert on public.resenas
  for each row execute function public.limitar_resenas();

-- Media y total de las reseñas aprobadas, para la cabecera de la sección.
create view public.resenas_resumen with (security_invoker = true) as
  select count(*)::int as total, coalesce(round(avg(estrellas), 1), 0)::float8 as media
  from public.resenas where aprobada;

grant select on public.resenas_resumen to anon;
