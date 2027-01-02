// ⭐ Lanzamiento gratuito en la portada. La fecha la manda el servidor (backend/src/common/lanzamiento.ts
// o la variable LANZAMIENTO_GRATIS_HASTA de Railway): aquí no hay que cambiar nada.

/** «31 de enero» mientras dure el lanzamiento gratuito; null si ha terminado. Se vuelve a mirar cada 10 minutos. */
export async function diaFinLanzamiento(): Promise<string | null> {
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pagos/planes`, { next: { revalidate: 600 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`El servidor responde ${r.status}`);
    const { lanzamientoHasta } = await r.json();
    if (!lanzamientoHasta || new Date(lanzamientoHasta) < new Date()) return null;
    return new Date(lanzamientoHasta).toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long' });
  } catch (e) {
    // Al publicar, si el servidor no contesta se sale con la portada normal («5 días gratis») y se corrige
    // sola después. Ya en marcha, el error hace que Next siga enseñando la última portada buena.
    if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NODE_ENV !== 'production') return null;
    throw e;
  }
}
