// ⭐ Repaso inteligente: cuántas preguntas tocan hoy y cuándo toca la próxima.
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface EstadoRepaso {
  pendientesHoy: number;
  enRepaso: number;
  proxima: string | null; // 'AAAA-MM-DD'
  preguntasProxima: number;
}

export function useEstadoRepaso(oposicionId: string | undefined, enabled = true) {
  return useQuery<EstadoRepaso>({
    queryKey: ['repaso-estado', oposicionId],
    queryFn: async () => (await api.get(`/test/repaso-inteligente/${oposicionId}`)).data,
    enabled: enabled && !!oposicionId,
    refetchOnMount: 'always',
  });
}

export const nPreguntas = (n: number) => `${n} ${n === 1 ? 'pregunta' : 'preguntas'}`;

/** 'AAAA-MM-DD' → «mañana» o «el 3 de enero» (días de España). */
export function cuandoToca(dia: string): string {
  const texto = (d: Date) => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const hoy = new Date(`${texto(new Date())}T12:00:00Z`);
  const fecha = new Date(`${dia}T12:00:00Z`);
  const dias = Math.round((fecha.getTime() - hoy.getTime()) / 86400000);
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'mañana';
  return `el ${fecha.toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long' })}`;
}
