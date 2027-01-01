// ⭐ Nombres de las modalidades (los mismos que en backend/src/psicotecnico/psicotecnico-tipo.enum.ts).
// Antes en los duelos salía el código tal cual: «Numerico», «Logico», «Velocidad precision».
const NOMBRES: Record<string, string> = {
  numerico: 'Numérico', verbal: 'Verbal', logico: 'Lógico', espacial: 'Espacial', atencion: 'Atención', memoria: 'Memoria',
  mecanico: 'Mecánico', velocidad_precision: 'Velocidad y precisión', personalidad: 'Personalidad', mixto: 'Mixto',
};

export function nombrePsico(tipo?: string | null): string | null {
  if (!tipo) return null;
  return NOMBRES[tipo] ?? tipo.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
}
