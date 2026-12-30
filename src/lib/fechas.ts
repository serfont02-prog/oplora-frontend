// ⭐ Plazos y fechas en texto, iguales en toda la app.

/** «47 h», «3 días», «25 min». null si ya ha pasado. Se cuenta en horas hasta 48 h. */
export function plazo(fechaFin?: string | null): string | null {
  if (!fechaFin) return null;
  const ms = new Date(fechaFin).getTime() - Date.now();
  if (!(ms > 0)) return null;
  const horas = Math.floor(ms / 3_600_000);
  if (horas < 1) return `${Math.max(1, Math.floor(ms / 60_000))} min`;
  if (horas < 48) return `${horas} h`;
  return `${Math.floor(horas / 24)} días`;
}

/** «Quedan 47 h», «Queda 1 h», «Caducado». */
export function quedaPlazo(fechaFin?: string | null): string {
  if (!fechaFin) return '';
  const p = plazo(fechaFin);
  return p ? `${p.startsWith('1 ') ? 'Queda' : 'Quedan'} ${p}` : 'Caducado';
}

/** Días de calendario (de España) hasta una fecha; negativo si ya pasó. */
export function diasDeCalendario(fecha: string): number {
  const dia = (d: Date) => new Date(`${d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' })}T12:00:00Z`).getTime();
  return Math.round((dia(new Date(fecha)) - dia(new Date())) / 86_400_000);
}

/** Primera letra en mayúscula («viernes, 1 de enero» → «Viernes, 1 de enero»). */
export const conMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
