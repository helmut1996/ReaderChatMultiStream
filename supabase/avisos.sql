-- Aviso por correo de cada reseña nueva. Pégalo entero en Supabase › SQL Editor › New query y pulsa Run.
-- Se puede volver a ejecutar sin problema (por ejemplo, tras cambiar algo).
-- Ejecuta antes resenas.sql.
--
-- El aviso se envía a tu formulario de Formspree, así que llega al correo que tengas configurado allí
-- (cuenta como un envío más dentro del límite mensual de Formspree).
-- Si el aviso falla, la reseña se guarda igual.

-- pg_net permite a la base de datos hacer peticiones web. Se envían después de guardar la reseña, sin esperar.
create extension if not exists pg_net with schema extensions;

create or replace function public.avisar_resena() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://formspree.io/f/mnpvgaqe',
    body := jsonb_build_object(
      '_subject',   'Nueva reseña pendiente: ' || new.estrellas || ' de 5 estrellas',
      'nombre',     new.nombre,
      'estrellas',  repeat('★', new.estrellas) || repeat('☆', 5 - new.estrellas),
      'comentario', new.comentario,
      'idioma',     new.idioma,
      'aprobar',    'Abre https://supabase.com/dashboard/project/tclasvgersowforjevob/editor , tabla resenas, '
                    || 'fila ' || new.id || ', y marca "aprobada". Para descartarla, borra la fila.'
    ),
    -- Formspree rechaza peticiones que no parecen venir de una web, así que se presentan como la tuya.
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Accept',       'application/json',
      'Origin',       'https://helmut1996.github.io',
      'Referer',      'https://helmut1996.github.io/ReaderChatMultiStream/',
      'User-Agent',   'Mozilla/5.0 (compatible; ReaderChatMultiStream-avisos/1.0)'
    )
  );
  return new;
exception when others then
  return new; -- un fallo del aviso nunca impide guardar la reseña
end $$;

revoke execute on function public.avisar_resena() from public, anon, authenticated;

drop trigger if exists avisar_resena on public.resenas;
create trigger avisar_resena after insert on public.resenas
  for each row execute function public.avisar_resena();
