-- Bucket privado para archivos de capturas. Rutas: {user_id}/{capture_id}/{uuid}_{nombre}

insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

-- Lectura: solo el dueño (primera carpeta del path = auth.uid)
create policy "attachments_storage_select_own"
on storage.objects for select
using (
  bucket_id = 'attachments'
  and split_part(name, '/', 1) = auth.uid()::text
);

-- Subida: solo dentro de la carpeta del usuario
create policy "attachments_storage_insert_own"
on storage.objects for insert
with check (
  bucket_id = 'attachments'
  and split_part(name, '/', 1) = auth.uid()::text
);

-- Actualizar / borrar: mismo criterio
create policy "attachments_storage_update_own"
on storage.objects for update
using (
  bucket_id = 'attachments'
  and split_part(name, '/', 1) = auth.uid()::text
);

create policy "attachments_storage_delete_own"
on storage.objects for delete
using (
  bucket_id = 'attachments'
  and split_part(name, '/', 1) = auth.uid()::text
);
