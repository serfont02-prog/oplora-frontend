import { NIVELES } from './niveles';

// ⭐ Las imágenes van con la web (public/niveles), no en Supabase: se publican a la vez que el código.
// Tienen el fondo transparente: en un círculo, usar <OploRedondo> (components/OploRedondo.tsx).
export function getOploUrl(nivel: number): string {
  const nivelValido = Math.min(NIVELES.length, Math.max(1, nivel || 1));
  return `/niveles/oplo-${nivelValido}.webp`;
}
