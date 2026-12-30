'use client';

// ⭐ Simulacro OPLORA: examen generado con la estructura y el tiempo del ejercicio de tu
// convocatoria. Sustituye a /entrenamiento/simulacro/generado/[ejercicio] y usa la misma pantalla
// de examen que el simulacro oficial (components/entrenamiento/ExamenSimulacro).

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { claveSimulacro, useEnCurso } from '@/lib/enCurso';
import ExamenSimulacro, { SimulacroNoDisponible, CargandoSimulacro } from '@/components/entrenamiento/ExamenSimulacro';

const TIPO_LABEL: Record<string, string> = { test: 'Test', desarrollo: 'Desarrollo', oral: 'Oral', practico: 'Práctico', mixto: 'Mixto' };

export default function SimulacroOploraPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { usuario } = useAuth();
  const oposicionId = usuario?.oposicionActiva?.id;
  const ejercicio = Number(params.ejercicio);

  // Generar crea una sesión en el servidor: no se vuelve a pedir sola (cambiarían las preguntas).
  // ⭐ Si hay uno a medias de este ejercicio se usa ese, sin pedir preguntas nuevas
  const [aMedias, descartarGuardado] = useEnCurso<any>(claveSimulacro(usuario?.id));
  const ref = `oplora:${oposicionId}:${ejercicio}`;
  const guardado = aMedias?.ref === ref ? aMedias : null;

  const { data: nuevo, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['simulacro-oplora', oposicionId, ejercicio],
    queryFn: async () => (await api.get(`/temas/simulacro-oplora/${oposicionId}/${ejercicio}`, { sinHojaSuscripcion: true } as any)).data,
    enabled: !!oposicionId && !!ejercicio && aMedias !== undefined && !guardado,
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const data = guardado?.datos ?? nuevo;

  if (!usuario || aMedias === undefined || isLoading || isFetching) return <CargandoSimulacro />;
  if (!data) {
    return (
      <SimulacroNoDisponible
        error={error}
        onVolver={() => router.push('/app/entrenamiento/simulacro/generado')}
        onPlanes={() => router.push('/app/suscripciones')}
      />
    );
  }

  const ej = data.ejercicio ?? {};
  const preguntas = data.preguntas ?? [];

  return (
    <ExamenSimulacro
      key={data.sesionId ?? 'sim'}
      eyebrow="Simulacro OPLORA"
      titulo={`Ejercicio ${ej.numero ?? ejercicio}${ej.tipo ? ` · ${TIPO_LABEL[ej.tipo] ?? ej.tipo}` : ''}`}
      subtitulo="Preguntas de todo el temario y la normativa"
      preguntas={preguntas}
      tiempoMinutos={ej.tiempoMinutos ?? null}
      fraccionPenalizacion={data.convocatoria?.fraccionPenalizacion}
      notaMinima={data.convocatoria?.notaMinimaAprobado}
      aviso="Examen generado con la misma estructura y el tiempo real de tu convocatoria. Se corrige con la penalización oficial. Cuando se acaba el tiempo, el examen se entrega solo. Si tienes que salir, se guarda y sigues donde lo dejaste."
      enCurso={{ ref, url: `/app/entrenamiento/simulacro-oplora/${ejercicio}`, datos: data }}
      onDescartar={descartarGuardado}
      onVolver={() => router.push('/app/entrenamiento/simulacro/generado')}
      onCorregir={async (respuestas, segundos) => {
        const r = (await api.post(`/temas/simulacro-oplora/${oposicionId}/corregir`, {
          preguntaIds: preguntas.map((p: any) => p.id),
          respuestas,
          sesionId: data.sesionId,
          tiempoSegundos: segundos,
        })).data;
        queryClient.invalidateQueries({ queryKey: ['progreso-periodo'] });
        return r;
      }}
      onSalirFinal={() => router.push('/app/entrenamiento')}
      onOtro={() => { descartarGuardado(); if (!guardado) refetch(); window.scrollTo({ top: 0 }); }}
      textoOtro="Generar otro simulacro"
    />
  );
}
