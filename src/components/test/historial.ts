// ⭐ «Tests hechos»: nombre y fecha de cada resultado.

const TIPOS: Record<string, string> = {
  rapido: 'Test general',
  general: 'Test general',
  ley: 'Test de una ley',
  simulacro: 'Simulacro',
  simulacro_oficial: 'Examen oficial',
  simulacro_generado: 'Simulacro OPLORA',
  repaso: 'Repaso inteligente',
  repaso_diario: 'Repaso',
  primer_reto: 'Primer reto',
};

export const esSimulacro = (tipo: string) => tipo.startsWith('simulacro');

/** «Test · Tema 3», «Test · Temas 1, 2 y 5», «Simulacro OPLORA». */
export function nombreTest(tipo: string, temas: number[] = []): string {
  if (TIPOS[tipo]) return TIPOS[tipo];
  if (temas.length === 1) return `Test · Tema ${temas[0]}`;
  if (temas.length > 1 && temas.length <= 4) return `Test · Temas ${temas.slice(0, -1).join(', ')} y ${temas[temas.length - 1]}`;
  if (temas.length > 4) return `Test · ${temas.length} temas`;
  return 'Test';
}

/** «Hoy, 13:58», «Ayer, 9:05», «24 dic, 20:10» (hora de España). */
export function fechaTest(f: string): string {
  const zona = { timeZone: 'Europe/Madrid' } as const;
  const d = new Date(f);
  const dia = (x: Date) => x.toLocaleDateString('sv-SE', zona);
  const hora = d.toLocaleTimeString('es-ES', { ...zona, hour: 'numeric', minute: '2-digit' });
  if (dia(d) === dia(new Date())) return `Hoy, ${hora}`;
  if (dia(d) === dia(new Date(Date.now() - 86_400_000))) return `Ayer, ${hora}`;
  const conAnyo = dia(d).slice(0, 4) !== dia(new Date()).slice(0, 4);
  return `${d.toLocaleDateString('es-ES', { ...zona, day: 'numeric', month: 'short', ...(conAnyo ? { year: 'numeric' } : {}) })}, ${hora}`;
}

export const colorAcierto = (pct: number) =>
  pct >= 80 ? 'var(--hx-16a34a)' : pct >= 60 ? 'var(--hx-1f7cff)' : pct >= 40 ? 'var(--hx-d97706)' : 'var(--hx-dc2626)';
