// ⭐ Redes de OPLORA y vídeo de presentación. Se cambian solo aquí.
export const INSTAGRAM = 'https://www.instagram.com/oplora_es';
export const YOUTUBE = 'https://www.youtube.com/@oplora_es';

// Pega entre las comillas el enlace del vídeo de presentación cuando esté publicado en YouTube, por ejemplo
// 'https://youtu.be/XXXXXXXXXXX'. Mientras esté vacío, la portada no enseña el hueco del vídeo.
export const VIDEO_PRESENTACION: string = '';

/** Saca el identificador del vídeo de cualquier enlace de YouTube (normal, corto, Shorts o incrustado). */
export function idVideo(enlace: string): string | null {
  const v = enlace.trim();
  return /^[\w-]{11}$/.test(v) ? v : /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/.exec(v)?.[1] ?? null;
}
