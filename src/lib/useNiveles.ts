import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import { NIVELES, type Nivel } from './niveles';

/**
 * ⭐ Los niveles del panel de administración (Configuración → Niveles de estudio). Mientras llegan, o si
 * fallan, se usan los de lib/niveles.ts. Antes, cambiar un nombre en el panel no cambiaba nada en la app.
 */
export function useNiveles(): Nivel[] {
  const { data } = useQuery({
    queryKey: ['niveles-estudio'],
    queryFn: async () => (await api.get('/configuracion/niveles_estudio')).data,
    staleTime: 60 * 60_000,
  });
  if (!Array.isArray(data) || !data.length || !data.every((n) => n?.nombre && Number.isFinite(n?.puntosMin))) return NIVELES;
  const orden = [...data].sort((a, b) => a.puntosMin - b.puntosMin);
  // El máximo sale del siguiente nivel, así nunca quedan huecos
  return orden.map((n, i) => ({ nivel: n.nivel, nombre: n.nombre, puntosMin: n.puntosMin, puntosMax: orden[i + 1] ? orden[i + 1].puntosMin - 1 : null }));
}
