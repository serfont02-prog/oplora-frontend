'use client';

// ⭐ Psicotécnicos con figuras (dic 2026): una opción puede ser texto o un dibujo.
// El dibujo va dentro del propio texto de la opción como `data:image/…` (SVG), así que el servidor
// corrige igual que siempre (compara el texto) y no hay que subir nada al almacenamiento.
// Las figuras llevan su fondo blanco: se ven igual en modo claro y oscuro.

export const esFigura = (texto?: string | null): boolean => !!texto && texto.startsWith('data:image/');

/** true si las opciones de la pregunta son dibujos (se colocan en dos columnas). */
export const opcionesConFigura = (opciones?: string[] | null): boolean => (opciones ?? []).some(esFigura);

/** Contenido de una opción: el dibujo si es una figura o, si no, el texto tal cual. */
export function ContenidoOpcion({ texto, alto = 112, etiqueta }: { texto: string; alto?: number; etiqueta?: string }) {
  if (!esFigura(texto)) return <>{texto}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={texto} alt={etiqueta ? `Figura ${etiqueta}` : 'Figura'} style={{ display: 'block', height: alto, maxWidth: '100%', objectFit: 'contain', margin: '0 auto', borderRadius: 8 }} />
  );
}

/** Imagen del enunciado (modelo, serie, matriz…): a su tamaño y sin pasar del ancho de la tarjeta. */
export function ImagenEnunciado({ src }: { src?: string | null }) {
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Figura del enunciado" style={{ display: 'block', maxWidth: '100%', maxHeight: 230, objectFit: 'contain', margin: '14px auto 0', borderRadius: 3 }} />
  );
}
