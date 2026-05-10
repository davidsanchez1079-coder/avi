/** Propone un título corto a partir del texto o enlace de una captura. */
export function tituloSugeridoDesdeCaptura(body: string | null, link: string | null): string {
  if (body?.trim()) {
    const primera = body.trim().split("\n")[0];
    const corta = primera.slice(0, 200).trim();
    return corta || "Sin título";
  }
  if (link?.trim()) {
    try {
      return new URL(link).hostname.replace(/^www\./, "");
    } catch {
      return link.trim().slice(0, 120);
    }
  }
  return "Captura";
}
