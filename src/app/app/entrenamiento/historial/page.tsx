'use client';

// ⭐ Tests hechos (dic 2026): los tests y simulacros terminados, para volver a ver las respuestas.

import { useRouter } from 'next/navigation';
import { useInfiniteQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronRight, ClipboardCheck, Timer } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { FooterNavegacion } from '@/components/ui/FooterNavegacion';
import ErrorCarga from '@/components/ui/ErrorCarga';
import { colorAcierto, esSimulacro, fechaTest, nombreTest } from '@/components/test/historial';
import { BG_DASHBOARD as BG_APP, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, SOMBRA } from '@/styles/tokens';

export default function HistorialTestsPage() {
  const router = useRouter();
  const { usuario } = useAuth();
  const oposicionId = usuario?.oposicionActiva?.id;

  const { data, isLoading, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['historial-tests', usuario?.id, oposicionId],
    queryFn: async ({ pageParam }) => (await api.get(`/test/historial/${oposicionId}`, { params: { pagina: pageParam } })).data as { tests: any[]; hayMas: boolean },
    initialPageParam: 1,
    getNextPageParam: (ultima, todas) => (ultima.hayMas ? todas.length + 1 : undefined),
    enabled: !!oposicionId,
    refetchOnMount: 'always',
  });
  const tests = data?.pages.flatMap((p) => p.tests) ?? [];

  if (!usuario) return null;

  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 90 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 4px 0' }}>
          <button onClick={() => router.push('/app/entrenamiento')} aria-label="Volver a Practicar" style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
            <ArrowLeft size={18} color={TEXT_PRIMARY} />
          </button>
          <div>
            <div style={{ fontSize: 12, color: TEXT_MUTED, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Practicar</div>
            <div style={{ fontSize: 19, fontWeight: 700, color: TEXT_PRIMARY }}>Tests hechos</div>
          </div>
        </div>

        {isError && !tests.length ? (
          <ErrorCarga onReintentar={() => refetch()} />
        ) : isLoading ? (
          <div style={{ fontSize: 13, color: TEXT_MUTED, padding: 20, textAlign: 'center' }}>Cargando…</div>
        ) : !tests.length ? (
          <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: '26px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY }}>Todavía no has terminado ningún test</div>
            <div style={{ fontSize: 13, color: TEXT_SECONDARY, margin: '6px 0 16px', lineHeight: 1.5 }}>Cuando hagas uno, aquí podrás volver a ver tus respuestas.</div>
            <button onClick={() => router.push('/app/entrenamiento?abrir=test')} style={{ padding: '12px 18px', background: 'var(--hxbg-0f172a)', color: 'var(--c-primario-texto)', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Hacer un test</button>
          </div>
        ) : (
          <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, overflow: 'hidden' }}>
            {tests.map((t, i) => {
              const Icono = esSimulacro(t.tipoTest) ? Timer : ClipboardCheck;
              return (
                <button key={t.id} onClick={() => router.push(`/app/entrenamiento/historial/${t.id}`)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'none', border: 'none', borderTop: i ? '1px solid var(--hx-eef0f3)' : 'none', cursor: 'pointer', textAlign: 'left' }}>
                  <span style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, background: esSimulacro(t.tipoTest) ? 'var(--hx-ede9dd)' : 'var(--hx-f3fae9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icono size={19} color={esSimulacro(t.tipoTest) ? 'var(--hx-6b5f3e)' : 'var(--hx-4d7c0f)'} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 14, fontWeight: 600, color: TEXT_PRIMARY, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nombreTest(t.tipoTest, t.temas)}</span>
                    <span style={{ display: 'block', fontSize: 12, color: TEXT_MUTED, marginTop: 1 }}>{fechaTest(t.creadoEn)} · {t.correctas} de {t.totalPreguntas}</span>
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: colorAcierto(t.porcentaje), flexShrink: 0 }}>{t.porcentaje}%</span>
                  <ChevronRight size={16} color="var(--hx-c4c9d2)" style={{ flexShrink: 0 }} />
                </button>
              );
            })}
            {hasNextPage && (
              <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} style={{ width: '100%', padding: 13, background: 'none', border: 'none', borderTop: '1px solid var(--hx-eef0f3)', fontSize: 13, fontWeight: 700, color: 'var(--c-azul)', cursor: 'pointer' }}>
                {isFetchingNextPage ? 'Cargando…' : 'Ver más'}
              </button>
            )}
          </div>
        )}
      </div>
      <FooterNavegacion usuario={usuario} oposicionId={oposicionId} activo="practicar" />
    </div>
  );
}
