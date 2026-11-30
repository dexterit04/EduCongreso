-- CONGRESO EDUCA+ | Ajustes posteriores a crear public.perfiles y el trigger.
-- Ejecutar en Supabase SQL Editor con una cuenta propietaria del proyecto.

-- 1) Permitir que los administradores consulten los perfiles de todos los usuarios,
--    sin exponer CURP/correos a visitantes anónimos.
create or replace function public.es_admin_actual()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles p
    where p.id = (select auth.uid()) and p.rol = 'admin'
  );
$$;

revoke all on function public.es_admin_actual() from public;
grant execute on function public.es_admin_actual() to authenticated;

drop policy if exists "Administradores consultan perfiles" on public.perfiles;
create policy "Administradores consultan perfiles"
on public.perfiles for select to authenticated
using (public.es_admin_actual());

-- 2) Asegurar privilegio de lectura solo al rol autenticado.
grant select on public.perfiles to authenticated;
revoke all on public.perfiles from anon;

-- 3) MIGRACIÓN OPCIONAL DE PERFILES ANTIGUOS.
-- Ejecutar SOLO después de crear las cuentas correspondientes en Auth.
-- Empata por correo, conserva nombre/institución/CURP/rol y NO copia la columna pass.
-- Si ya existen perfiles con esos UUID, no los reemplaza.
insert into public.perfiles (id, nombre, email, institucion, curp, rol)
select
  au.id,
  coalesce(nullif(u.nombre, ''), au.email),
  au.email,
  coalesce(nullif(u.institucion, ''), '-'),
  nullif(u.curp, ''),
  case when u.rol in ('admin','coordinador','ponente','participante','visitante')
       then u.rol else 'participante' end
from public.usuarios u
join auth.users au on lower(au.email) = lower(u.email)
on conflict (id) do nothing;

-- 4) ASIGNAR ADMINISTRADOR INICIAL.
-- Sustituye el correo por el correo real de la cuenta que ya se registró con Auth.
-- Ejecuta esta sentencia por separado, después de crear esa cuenta.
-- update public.perfiles p
-- set rol = 'admin'
-- from auth.users au
-- where p.id = au.id and lower(au.email) = lower('TU_CORREO_ADMIN');
