/** Estado de una fila en la bandeja (inbox). */
export type EstadoCaptura = "pending" | "classified" | "archived";

/** Estado de una tarea. */
export type EstadoTarea = "todo" | "done";

export type FilaCaptura = {
  id: string;
  user_id: string;
  body: string | null;
  link_url: string | null;
  status: EstadoCaptura;
  created_at: string;
  updated_at: string;
};

export type FilaAdjunto = {
  id: string;
  capture_id: string;
  user_id: string;
  storage_path: string;
  original_filename: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  created_at: string;
};

export type FilaNota = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  capture_id: string | null;
  created_at: string;
  updated_at: string;
};

export type FilaTarea = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  status: EstadoTarea;
  due_at: string | null;
  capture_id: string | null;
  created_at: string;
  updated_at: string;
};
