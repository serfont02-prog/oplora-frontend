'use client';

// ⭐ Resultado del test — mismo sistema que el resto de Practicar: círculo flotante con el acierto,
// tarjetas blancas con sombra, iconos lucide (sin emojis) y, además, la nota con la penalización de
// tu convocatoria y accesos directos para seguir practicando.

import { useMemo, useState } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useEstadoRepaso, nPreguntas, cuandoToca } from '@/lib/repaso';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAcceso } from '@/lib/acceso';
import { elegirConvocatoria } from '@/lib/convocatoria';
import { Share2, ChevronDown, ChevronRight, X, CheckCircle2, XCircle, MinusCircle, Lightbulb, Target, Layers, LogOut } from 'lucide-react';
import { FooterNavegacion } from '@/components/ui/FooterNavegacion';
import { PuntosGanadosCard } from '@/components/gamificacion/PuntosGanadosCard';
import { BG_DASHBOARD as BG_APP, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, COLOR_FC, COLOR_FC_BG } from '@/styles/tokens';
import RevisionRespuestas from '@/components/test/RevisionRespuestas';
import ErrorCarga from '@/components/ui/ErrorCarga';
import CargaEsqueleto from '@/components/marca/CargaEsqueleto';

const SOMBRA = 'var(--c-sombra)';
const COLOR_TEST = 'var(--hx-4d7c0f)';

/** "1/3" → 0.333…, "0,25" → 0.25, vacío → 0 */
function parseFraccion(f: any): number {
  if (f == null || f === '') return 0;
  const s = String(f).trim().replace(',', '.');
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : 0;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}


export default function ResultadoTestPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { usuario } = useAuth();
  const { acceso } = useAcceso(!!usuario);
  const oposicionId = params.id as string;
  const modo = searchParams.get('modo');
  const ajustes = searchParams.get('ajustes'); // los del test que se acaba de hacer

  const [toast, setToast] = useState<string | null>(null);

  const mostrarToast = (mensaje: string) => {
    setToast(mensaje);
    setTimeout(() => setToast(null), 2500);
  };

  const { data: resultado, isLoading, isError, refetch } = useQuery({
    queryKey: ['ultimo-resultado'],
    queryFn: async () => (await api.get('/test/ultimo-resultado')).data || null, // sin resultados llega vacío, no null
    enabled: !!usuario,
  });

  const { data: convocatoria } = useQuery({
    // ⭐ la convocatoria del usuario, no la «activa» de la lista (ver lib/convocatoria.ts)
    queryKey: ['convocatoria-test', oposicionId, usuario?.oposicionActiva?.convocatoriaActiva?.id ?? null],
    queryFn: async () => {
      const lista = (await api.get(`/convocatorias/oposicion/${oposicionId}`)).data;
      return elegirConvocatoria<any>(lista, usuario, oposicionId);
    },
    enabled: !!usuario && !!oposicionId,
  });

  // ⭐ Repaso inteligente: lo que toca hoy y cuándo vuelve lo que se acaba de fallar
  const { data: repaso } = useEstadoRepaso(oposicionId, !!usuario && modo !== 'primer_reto');

  // Tras un Repaso inteligente, avisamos si además hay flashcards pendientes
  const { data: fcPendientes = [] } = useQuery({
    queryKey: ['fc-pendientes-tras-repaso', oposicionId],
    queryFn: async () => (await api.get(`/flashcards/pendientes/${oposicionId}`, { params: { limite: 20 } })).data ?? [],
    enabled: !!usuario && modo === 'repaso',
  });

  const detalle: any[] = resultado?.detallePreguntas ?? [];

  const compartir = async () => {
    const texto = `Acabo de hacer un test en OPLORA: ${resultado?.porcentaje}% de aciertos (${resultado?.correctas}/${resultado?.totalPreguntas}). ¡A por la plaza!`;
    try {
      if (navigator.share) await navigator.share({ title: 'Mi resultado en OPLORA', text: texto });
      else { await navigator.clipboard.writeText(texto); mostrarToast('Resultado copiado'); }
    } catch { /* compartir cancelado */ }
  };

  // ⭐ Antes, si fallaba la carga, se quedaba en "Cargando resultado…" para siempre
  if (isError && !resultado) return <ErrorCarga pantalla fondo={BG_APP} onReintentar={() => refetch()} />;
  if (!isLoading && usuario && resultado === null) {
    return <ErrorCarga pantalla fondo={BG_APP} titulo="No hay ningún resultado" texto="Todavía no has terminado ningún test en esta oposición." />;
  }

  if (isLoading || !resultado) {
    return <CargaEsqueleto variante="resultado" fondo={BG_APP} texto="Cargando resultado" />;
  }

  const total = resultado.totalPreguntas ?? 0;
  const correctas = resultado.correctas ?? 0;
  const blancos = resultado.blancos ?? 0;
  const falladas = resultado.falladas ?? Math.max(0, total - correctas - blancos);
  const pct = Math.max(0, Math.min(100, resultado.porcentaje ?? 0));
  const tSeg = resultado.tiempoSegundos ?? 0;
  const tiempoTexto = `${Math.floor(tSeg / 60)}:${String(tSeg % 60).padStart(2, '0')}`;
  const medio = total > 0 ? Math.round(tSeg / total) : 0;

  // ⭐ Nota sobre 10 aplicando la penalización de tu convocatoria (antes no se veía en los tests)
  const fraccion = parseFraccion(convocatoria?.fraccionPenalizacion);
  const fraccionBlanco = convocatoria?.permiteBlancos === false ? parseFraccion(convocatoria?.fraccionPenalizacionBlanco) : 0;
  const notaPenalizada = total > 0 ? Math.max(0, ((correctas - falladas * fraccion - blancos * fraccionBlanco) / total) * 10) : 0;
  const hayPenalizacion = fraccion > 0 || fraccionBlanco > 0;

  const colorNota = pct >= 80 ? 'var(--hx-16a34a)' : pct >= 60 ? 'var(--hx-1f7cff)' : pct >= 40 ? 'var(--hx-d97706)' : 'var(--hx-dc2626)';
  const mensaje = pct >= 80 ? 'Excelente' : pct >= 60 ? 'Bien hecho' : pct >= 40 ? 'Sigue practicando' : 'Toca repasar';
  const titulo = modo === 'repaso' ? 'Repaso inteligente' : modo === 'primer_reto' ? 'Primer reto' : 'Resultado del test';

  const repasoHoy = repaso?.pendientesHoy ?? 0;
  // ⭐ Sin suscripción no se ofrece: el repaso está incluido en OPLORA
  const puedeRepasar = modo !== 'primer_reto' && !!repaso && repaso.enRepaso > 0 && acceso?.completo !== false;

  const media = Number.isFinite(resultado.mediaAcierto) ? resultado.mediaAcierto : null;
  const mejor = Number.isFinite(resultado.mejorResultado) ? resultado.mejorResultado : null;

  const D = 140;
  const r = (D - 24 - 10) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 90 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: 18 }}>

        {/* Cabecera */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 4px 0' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: TEXT_MUTED, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Practicar</div>
            <div style={{ fontSize: 19, fontWeight: 700, color: TEXT_PRIMARY, lineHeight: 1.3 }}>{titulo}</div>
          </div>
          <button
            onClick={() => router.push('/app/entrenamiento')}
            aria-label="Cerrar"
            style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
          >
            <X size={18} color={TEXT_PRIMARY} />
          </button>
        </div>

        {/* Acierto */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ position: 'relative', width: D, height: D, borderRadius: '50%', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width={D - 24} height={D - 24} style={{ position: 'absolute', top: 12, left: 12, transform: 'rotate(-90deg)' }}>
              <circle cx={(D - 24) / 2} cy={(D - 24) / 2} r={r} fill="none" stroke="var(--hx-eef0f3)" strokeWidth={10} />
              {pct > 0 && (
                <circle cx={(D - 24) / 2} cy={(D - 24) / 2} r={r} fill="none" stroke={colorNota} strokeWidth={10} strokeLinecap="round"
                  strokeDasharray={circ} strokeDashoffset={circ - (pct / 100) * circ} style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
              )}
            </svg>
            <div style={{ position: 'relative', textAlign: 'center' }}>
              <div style={{ fontSize: 30, fontWeight: 800, color: TEXT_PRIMARY, lineHeight: 1 }}>{pct}%</div>
              <div style={{ fontSize: 11, color: TEXT_MUTED, marginTop: 4 }}>de aciertos</div>
            </div>
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: TEXT_PRIMARY, marginTop: 6 }}>{mensaje}</div>
          {hayPenalizacion && (
            <div style={{ fontSize: 12, color: TEXT_SECONDARY }}>
              Nota con la penalización de tu convocatoria: <strong style={{ color: TEXT_PRIMARY }}>{notaPenalizada.toLocaleString('es-ES', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}</strong> / 10
            </div>
          )}
        </div>

        {/* Cifras */}
        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '14px 4px' }}>
          {[
            { v: correctas, l: 'Aciertos', c: 'var(--hx-16a34a)' },
            { v: falladas, l: 'Fallos', c: 'var(--hx-dc2626)' },
            { v: blancos, l: 'En blanco', c: TEXT_SECONDARY },
            { v: tiempoTexto, l: `${medio}s / pregunta`, c: TEXT_PRIMARY },
          ].map((d, i) => (
            <div key={d.l} style={{ textAlign: 'center', borderLeft: i > 0 ? '1px solid var(--hx-eef0f3)' : 'none' }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: d.c }}>{d.v}</div>
              <div style={{ fontSize: 10, color: TEXT_MUTED, marginTop: 2 }}>{d.l}</div>
            </div>
          ))}
        </div>

        <PuntosGanadosCard id={resultado.id} gamificacion={resultado.gamificacion} porcentaje={resultado.porcentaje} />

        {/* Seguir practicando */}
        {(puedeRepasar || (modo === 'repaso' && fcPendientes.length > 0)) && (
          <section>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY, marginBottom: 8, padding: '0 4px' }}>Sigue practicando</div>
            <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, overflow: 'hidden' }}>
              {puedeRepasar && (
                <button
                  onClick={() => { if (repasoHoy > 0) router.push(`/app/test/${oposicionId}?modo=repaso&n=20`); }}
                  disabled={repasoHoy === 0}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '13px 14px', background: 'none', border: 'none', borderBottom: modo === 'repaso' && fcPendientes.length > 0 ? '1px solid var(--hx-eef0f3)' : 'none', cursor: repasoHoy > 0 ? 'pointer' : 'default', textAlign: 'left' }}
                >
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--hx-f3fae9)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Target size={20} color={COLOR_TEST} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: TEXT_PRIMARY }}>Repaso inteligente</div>
                    <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 1 }}>
                      {repasoHoy > 0
                        ? `${modo === 'repaso' ? 'Te quedan' : 'Hoy tocan'} ${nPreguntas(repasoHoy)}`
                        : repaso?.proxima ? `Lo que falles vuelve solo. Lo próximo, ${cuandoToca(repaso.proxima)}: ${nPreguntas(repaso.preguntasProxima)}` : ''}
                    </div>
                  </div>
                  {repasoHoy > 0 && <ChevronRight size={16} color="var(--hx-c4c9d2)" />}
                </button>
              )}
              {modo === 'repaso' && fcPendientes.length > 0 && (
                <button
                  onClick={() => router.push(`/app/flashcards/repasar?oposicionId=${oposicionId}`)}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '13px 14px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: COLOR_FC_BG, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Layers size={20} color={COLOR_FC} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: TEXT_PRIMARY }}>Completa con flashcards</div>
                    <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 1 }}>
                      {fcPendientes.length} {fcPendientes.length === 1 ? 'tarjeta pendiente' : 'tarjetas pendientes'} de repaso
                    </div>
                  </div>
                  <ChevronRight size={16} color="var(--hx-c4c9d2)" />
                </button>
              )}
            </div>
          </section>
        )}

        {/* Historial */}
        {(media !== null || mejor !== null) && (
          <section>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY, marginBottom: 8, padding: '0 4px' }}>Comparado con tus tests</div>
            <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { l: 'Este test', v: pct, c: colorNota },
                ...(media !== null ? [{ l: 'Tu media', v: media, c: 'var(--hx-94a3b8)' }] : []),
                ...(mejor !== null ? [{ l: 'Tu mejor', v: mejor, c: 'var(--hx-16a34a)' }] : []),
              ].map(({ l, v, c }) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 74, fontSize: 12, color: TEXT_SECONDARY, flexShrink: 0 }}>{l}</div>
                  <div style={{ flex: 1, height: 8, background: 'var(--hx-eef0f3)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(0, Math.min(100, v))}%`, height: '100%', background: c, borderRadius: 999, transition: 'width 0.5s' }} />
                  </div>
                  <div style={{ width: 38, fontSize: 12, fontWeight: 700, color: TEXT_PRIMARY, textAlign: 'right' }}>{v}%</div>
                </div>
              ))}
              {resultado.totalTestsRealizados > 0 && (
                <div style={{ fontSize: 11, color: TEXT_MUTED }}>{resultado.totalTestsRealizados === 1 ? 'Con tu primer test' : `Según tus últimos ${resultado.totalTestsRealizados} tests`}</div>
              )}
            </div>
          </section>
        )}

        {/* Revisión */}
        {detalle.length > 0 && <RevisionRespuestas detalle={detalle} />}

        {/* Acciones */}
        {modo === 'primer_reto' ? (
          <button
            onClick={() => router.push('/app/dashboard')}
            style={{ width: '100%', padding: 14, background: 'var(--hxbg-0f172a)', color: 'var(--c-primario-texto)', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >
            Volver a Inicio
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* ⭐ Otro test sin volver a elegirlo todo */}
            {ajustes && (
              <button
                onClick={() => router.push(`/app/test/${oposicionId}?${ajustes}`)}
                style={{ width: '100%', padding: 14, background: 'var(--hxbg-0f172a)', color: 'var(--c-primario-texto)', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
              >
                Otro test con los mismos ajustes
              </button>
            )}
            <button
              onClick={() => router.push('/app/entrenamiento?abrir=test')}
              style={{ width: '100%', padding: 14, background: ajustes ? 'var(--c-superficie)' : 'var(--hxbg-0f172a)', color: ajustes ? TEXT_PRIMARY : 'var(--c-primario-texto)', boxShadow: ajustes ? SOMBRA : 'none', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
            >
              {ajustes ? 'Elegir otro test' : 'Hacer otro test'}
            </button>
            {/* ⭐ Salir sin tener que subir hasta la X */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={compartir}
                style={{ flex: 1, padding: 13, background: 'var(--c-superficie)', border: 'none', boxShadow: SOMBRA, borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: TEXT_PRIMARY }}
              >
                <Share2 size={15} /> Compartir
              </button>
              <button
                onClick={() => router.push('/app/entrenamiento')}
                style={{ flex: 1, padding: 13, background: 'var(--c-superficie)', border: 'none', boxShadow: SOMBRA, borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: TEXT_PRIMARY }}
              >
                <LogOut size={15} /> Salir
              </button>
            </div>
            <button
              onClick={() => router.push('/app/entrenamiento/historial')}
              style={{ width: '100%', padding: 10, background: 'none', border: 'none', fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY, cursor: 'pointer' }}
            >
              Ver todos mis tests
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div style={{
          position: 'fixed', bottom: 90, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--hxbg-111827)', color: 'var(--c-primario-texto)', fontSize: 13, fontWeight: 600,
          padding: '10px 18px', borderRadius: 999, boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
          zIndex: 100, pointerEvents: 'none', whiteSpace: 'nowrap',
        }}>
          {toast}
        </div>
      )}

      <FooterNavegacion usuario={usuario} oposicionId={oposicionId} activo="practicar" />
    </div>
  );
}
