import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Une clases de Tailwind sin conflictos (patrón común en apps Next). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
