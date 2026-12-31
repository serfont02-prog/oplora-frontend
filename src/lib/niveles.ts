// ⭐ Niveles de OPLORA (31 dic 2026). Premian la constancia: los puntos miden cuánto se practica.
// Los mismos nombres y puntos están en el servidor: backend/src/config/configuracion.service.ts
// y la tabla "configuracion". Si se cambian aquí, hay que cambiarlos también allí (con migración).
export interface Nivel { nivel: number; nombre: string; puntosMin: number; puntosMax: number | null }

export const NIVELES: Nivel[] = [
  { nivel: 1, nombre: 'Aspirante', puntosMin: 0, puntosMax: 199 },
  { nivel: 2, nombre: 'En marcha', puntosMin: 200, puntosMax: 799 },
  { nivel: 3, nombre: 'Con ritmo', puntosMin: 800, puntosMax: 2499 },
  { nivel: 4, nombre: 'Constante', puntosMin: 2500, puntosMax: 5999 },
  { nivel: 5, nombre: 'Imparable', puntosMin: 6000, puntosMax: 11999 },
  { nivel: 6, nombre: 'Élite', puntosMin: 12000, puntosMax: 24999 },
  { nivel: 7, nombre: 'Leyenda', puntosMin: 25000, puntosMax: null },
];

/** 12000 → «12.000». `toLocaleString` no pone el punto en los números de cuatro cifras. */
export const conPuntos = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const rangoNivel = (n: Nivel) =>
  n.puntosMax === null ? `Desde ${conPuntos(n.puntosMin)} puntos` : `${conPuntos(n.puntosMin)} – ${conPuntos(n.puntosMax)} puntos`;
