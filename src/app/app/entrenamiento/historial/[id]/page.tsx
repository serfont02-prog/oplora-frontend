'use client';

// ⭐ Un test ya hecho: cifras y revisión de las respuestas.

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { FooterNavegacion } from '@/components/ui/FooterNavegacion';
import ErrorCarga from '@/components/ui/ErrorCarga';
import CargaEsqueleto from '@/components/marca/CargaEsqueleto';
import RevisionRespuestas from '@/components/test/RevisionRespuestas';
import { colorAcierto, fechaTest, nombreTest } from '@/components/test/historial';
import { BG_DASHBOARD as BG_APP, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, SOMBRA } from '@/styles/tokens';

export default function TestHechoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { usuario } = useAuth();

  const { data: t, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['historial-test', id],
    queryFn: async () => (await api.get(`/test/historial-detalle/${id}`)).data,
    enabled: !!usuario && !!id,
  });

  if (isError && !t && [400, 404].includes((error as any)?.response?.status)) return <ErrorCarga pantalla fondo={BG_APP} titulo="No encontramos este test" texto="Puede que el enlace no sea correcto." />;
  if (isError && !t) return <ErrorCarga pantalla fondo={BG_APP} onReintentar={() => refetch()} />;
  if (isLoading || !t || !usuario) return <CargaEsqueleto variante="resultado" fondo={BG_APP} texto="Cargando test" />;

  const preguntas: any[] = t.preguntas ?? [];
  const blancos = preguntas.filter((p) => p.enBlanco && !p.anulada).length;
  const fallos = Math.max(0, t.totalPreguntas - t.correctas - blancos);
  const s = t.tiempoSegundos ?? 0;

  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 90 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 4px 0' }}>
          <button onClick={() => router.push('/app/entrenamiento/historial')} aria-label="Volver a los tests hechos" style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
            <ArrowLeft size={18} color={TEXT_PRIMARY} />
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: TEXT_PRIMARY }}>{nombreTest(t.tipoTest)}</div>
            <div style={{ fontSize: 12, color: TEXT_SECONDARY, marginTop: 1 }}>{fechaTest(t.creadoEn)}</div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: colorAcierto(t.porcentaje) }}>{t.porcentaje}%</div>
        </div>

        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '14px 4px' }}>
          {[
            { v: t.correctas, l: 'Aciertos', c: 'var(--hx-16a34a)' },
            { v: fallos, l: 'Fallos', c: 'var(--hx-dc2626)' },
            { v: blancos, l: 'En blanco', c: TEXT_SECONDARY },
            { v: s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '—', l: 'Tiempo', c: TEXT_PRIMARY },
          ].map((d, i) => (
            <div key={d.l} style={{ textAlign: 'center', borderLeft: i > 0 ? '1px solid var(--hx-eef0f3)' : 'none' }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: d.c }}>{d.v}</div>
              <div style={{ fontSize: 10, color: TEXT_MUTED, marginTop: 2 }}>{d.l}</div>
            </div>
          ))}
        </div>

        {preguntas.length > 0
          ? <RevisionRespuestas detalle={preguntas} />
          : <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, fontSize: 13, color: TEXT_SECONDARY }}>De este test no se guardaron las respuestas.</div>}
      </div>
      <FooterNavegacion usuario={usuario} oposicionId={usuario.oposicionActiva?.id} activo="practicar" />
    </div>
  );
}
