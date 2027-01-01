'use client';

import { conPuntos } from '@/lib/niveles';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { diasDeCalendario } from '@/lib/fechas';
import { ArrowLeft, ExternalLink, FileText, ChevronRight, CalendarClock, X } from 'lucide-react';
import { useState } from 'react';
import { BG_NEUTRAL as BG_APP } from '@/styles/tokens';
import ErrorCarga from '@/components/ui/ErrorCarga';
import CargaEsqueleto from '@/components/marca/CargaEsqueleto';

const TEXT_PRIMARY = 'var(--hx-111827)';
const TEXT_SECONDARY = 'var(--hx-6b7280)';
const TEXT_MUTED = 'var(--hx-6b7280)';
const SOMBRA = 'var(--c-sombra)';
const COLOR_SIMULACRO = 'var(--hx-6b5f3e)';
const COLOR_SIMULACRO_BG = 'var(--hx-ede9dd)';

/** Días que faltan hasta una fecha (null si ya pasó o no hay) */
function diasHasta(f?: string | null): number | null {
  if (!f) return null;
  const d = diasDeCalendario(f); // ⭐ días de calendario (redondeando horas salía uno de más)
  return d >= 0 ? d : null;
}

const LABEL_TURNO: Record<string, string> = {
  libre: 'Libre',
  promocion_interna: 'Promoción interna',
};

function formatearFecha(fecha: string) {
  return new Date(fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ConvocatoriaFichaPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { usuario } = useAuth();
  const oposicionId = params.id as string;
const convocatoriaIdParam = searchParams.get('convocatoriaId');
const [modalTemas, setModalTemas] = useState(false);

const convocatoriaActivaId = usuario?.oposicionActiva?.convocatoriaActiva?.id;

const { data: convocatorias = [], isLoading, isError, refetch } = useQuery({
  queryKey: ['convocatorias-ficha', oposicionId],
  queryFn: async () => {
    const res = await api.get(`/convocatorias/oposicion/${oposicionId}`);
    return res.data;
  },
});

const convocatoria = convocatoriaIdParam
  ? convocatorias.find((c: any) => c.id === convocatoriaIdParam)
  : (convocatoriaActivaId
      ? convocatorias.find((c: any) => c.id === convocatoriaActivaId)
      : convocatorias.find((c: any) => c.estado === 'activa') ?? convocatorias[0]);

const { data: examenes = [] } = useQuery({
    queryKey: ['examenes-ficha', convocatoria?.id],
    queryFn: async () => {
        const res = await api.get(`/temas/examenes/convocatoria/${convocatoria.id}`);
        return res.data;
    },
    enabled: !!convocatoria?.id,
    });      

const { data: temasModal = [] } = useQuery({
  queryKey: ['temas-convocatoria-ficha', convocatoria?.id],
  queryFn: async () => {
    const res = await api.get(`/temas/convocatoria/${convocatoria.id}`);
    return res.data;
  },
  enabled: !!convocatoria?.id && modalTemas,
});

const volver = () => router.push(convocatoriaIdParam ? `/app/oposicion/${oposicionId}/historial` : '/app/dashboard');

if (isLoading) {
  return <CargaEsqueleto variante="ficha" fondo={BG_APP} texto="Cargando convocatoria" />;
}

if (isError && !convocatorias.length) return <ErrorCarga pantalla fondo={BG_APP} onReintentar={() => refetch()} />;

if (!convocatoria) {
  return (
    <div style={{ minHeight: '100vh', background: BG_APP, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}>
      <div style={{ background: 'var(--c-superficie)', borderRadius: 20, boxShadow: SOMBRA, padding: '1.5rem', maxWidth: 380, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY, marginBottom: 6 }}>No hay convocatoria disponible</div>
        <div style={{ fontSize: 13, color: TEXT_SECONDARY, marginBottom: 16 }}>Todavía no se ha publicado ninguna convocatoria de esta oposición.</div>
        <button onClick={volver} style={{ width: '100%', padding: 12, background: 'var(--hxbg-0f172a)', color: 'var(--c-primario-texto)', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Volver</button>
      </div>
    </div>
  );
}

const diasExamen = diasHasta(convocatoria.fechaExamen);
const inscripcionAbierta = !!convocatoria.plazoInscripcionFin
  && Date.now() <= new Date(convocatoria.plazoInscripcionFin).getTime() + 86400000
  && (!convocatoria.plazoInscripcionInicio || Date.now() >= new Date(convocatoria.plazoInscripcionInicio).getTime());
const esLaMia = convocatoria.id === convocatoriaActivaId;

    
  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 90 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem' }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 4px 0', marginBottom: 16 }}>
          <button onClick={volver} aria-label="Volver" style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
            <ArrowLeft size={18} color={TEXT_PRIMARY} />
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: TEXT_MUTED, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Convocatoria</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 19, fontWeight: 700, color: TEXT_PRIMARY }}>{convocatoria.anyo}</span>
              {esLaMia && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#1F7CFF', color: 'white' }}>La tuya</span>}
              {convocatoria.estado === 'activa' && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'var(--hx-dcfce7)', color: 'var(--hx-15803d)' }}>Activa</span>}
              {convocatoria.estado === 'cerrada' && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'var(--hx-f1f5f9)', color: TEXT_SECONDARY }}>Cerrada</span>}
            </div>
          </div>
        </div>

        {/* Lo importante de un vistazo */}
        {(diasExamen !== null || inscripcionAbierta) && (
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            {diasExamen !== null && (
              <div style={{ flex: 1, background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
                <CalendarClock size={20} color="var(--hx-1f7cff)" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: TEXT_PRIMARY, lineHeight: 1 }}>{diasExamen === 0 ? 'Hoy' : `${diasExamen} ${diasExamen === 1 ? 'día' : 'días'}`}</div>
                  <div style={{ fontSize: 11, color: TEXT_MUTED, marginTop: 2 }}>{diasExamen === 0 ? 'es el examen' : 'para el examen'}</div>
                </div>
              </div>
            )}
            {inscripcionAbierta && (
              <div style={{ flex: 1, background: 'var(--hx-f0fdf4)', borderRadius: 18, boxShadow: SOMBRA, padding: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--hx-15803d)' }}>Inscripción abierta</div>
                <div style={{ fontSize: 11, color: 'var(--hx-166534)', marginTop: 2 }}>Hasta el {formatearFecha(convocatoria.plazoInscripcionFin)}</div>
              </div>
            )}
          </div>
        )}

        {modalTemas && (
        <div
            onClick={() => setModalTemas(false)}
            style={{ position: 'fixed', inset: 0, background: 'var(--c-overlay)', backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 60 }}
        >
            <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: BG_APP, border: '1px solid var(--c-borde)', borderRadius: '20px 20px 0 0', padding: '1.5rem', width: '100%', maxWidth: 560, maxHeight: '75vh', overflowY: 'auto' }}
            >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY }}>Temas de la convocatoria{temasModal.length ? ` · ${temasModal.length}` : ''}</div>
              <button onClick={() => setModalTemas(false)} aria-label="Cerrar" style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={16} color={TEXT_SECONDARY} /></button>
            </div>
            <div style={{ background: 'var(--c-superficie)', borderRadius: 16, boxShadow: SOMBRA, overflow: 'hidden' }}>
                {temasModal.length === 0 && <div style={{ padding: 14, fontSize: 13, color: TEXT_MUTED }}>Cargando…</div>}
                {temasModal.map((t: any, i: number) => (
                <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderBottom: i < temasModal.length - 1 ? '1px solid var(--hx-eef0f3)' : 'none' }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--hx-eaf0ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, color: 'var(--hx-1f7cff)', flexShrink: 0 }}>
                    {t.numero}
                    </div>
                    <div style={{ fontSize: 13, color: TEXT_PRIMARY }}>{t.titulo}</div>
                </div>
                ))}
            </div>
            </div>
        </div>
        )}

        {/* Datos generales */}
        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!!convocatoria.plazas && <Fila label="Plazas" valor={conPuntos(convocatoria.plazas)} />}
            {convocatoria.turno && <Fila label="Turno" valor={LABEL_TURNO[convocatoria.turno] ?? convocatoria.turno} />}
            {convocatoria.fechaConvocatoria && <Fila label="Fecha de convocatoria" valor={formatearFecha(convocatoria.fechaConvocatoria)} />}
            {convocatoria.fechaExamen && <Fila label="Fecha de examen" valor={formatearFecha(convocatoria.fechaExamen)} />}
            {(convocatoria.plazoInscripcionInicio || convocatoria.plazoInscripcionFin) && (
              <Fila
                label="Plazo de inscripción"
                valor={`${convocatoria.plazoInscripcionInicio ? formatearFecha(convocatoria.plazoInscripcionInicio) : '—'} a ${convocatoria.plazoInscripcionFin ? formatearFecha(convocatoria.plazoInscripcionFin) : '—'}`}
              />
            )}
            {convocatoria.numeroSolicitudes && <Fila label="Solicitudes" valor={convocatoria.numeroSolicitudes} />}
            {convocatoria.numeroPresentados && <Fila label="Presentados" valor={convocatoria.numeroPresentados} />}
          </div>
        </div>

        {/* Desglose de plazas */}
        {convocatoria.plazasDesglose && Object.values(convocatoria.plazasDesglose).some((v: any) => v) && (
          <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 10 }}>Desglose de plazas</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {convocatoria.plazasDesglose.libres && <Fila label="Libres" valor={conPuntos(convocatoria.plazasDesglose.libres)} />}
              {convocatoria.plazasDesglose.promocionInterna && <Fila label="Promoción interna" valor={conPuntos(convocatoria.plazasDesglose.promocionInterna)} />}
              {convocatoria.plazasDesglose.militares && <Fila label="Militares" valor={conPuntos(convocatoria.plazasDesglose.militares)} />}
              {convocatoria.plazasDesglose.discapacidad && <Fila label="Discapacidad" valor={conPuntos(convocatoria.plazasDesglose.discapacidad)} />}
            </div>
          </div>
        )}

            {/* Ejercicios */}
        {convocatoria.ejercicios?.length > 0 && (
        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 10 }}>Ejercicios</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {convocatoria.ejercicios.map((ej: any, i: number) => {
                const examenesDelEjercicio = examenes.filter((ex: any) => ex.parte === ej.numero);

                return (
                <div key={i} style={{ padding: '10px 12px', background: 'var(--hx-f9fafb)', borderRadius: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_PRIMARY, textTransform: 'capitalize' }}>
                        Ejercicio {ej.numero} — {ej.tipo}
                    </div>
                    </div>
                    <div style={{ fontSize: 11, color: TEXT_MUTED }}>
                    {ej.numPreguntas ? `${ej.numPreguntas} preguntas` : ''}
                    {ej.numPreguntas && ej.tiempoMinutos ? ' · ' : ''}
                    {ej.tiempoMinutos ? `${ej.tiempoMinutos} min` : ''}
                    </div>
                    {ej.descripcion && <div style={{ fontSize: 11, color: TEXT_SECONDARY, marginTop: 4 }}>{ej.descripcion}</div>}

                    {/* ⭐ Exámenes reales de este ejercicio concreto */}
                    {examenesDelEjercicio.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--hx-f1f5f9)' }}>
                        {examenesDelEjercicio.map((ex: any) => (
                        <div key={ex.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <div style={{ fontSize: 10, color: TEXT_SECONDARY, minWidth: 0 }}>
                            {ex.nombre}{String(ex.nombre ?? '').includes(String(ex.anyo)) ? '' : ` · ${ex.anyo}`}{ex.mes ? ` (${ex.mes})` : ''}
                            {ex.totalPreguntas > 0 && <span style={{ color: TEXT_MUTED }}> · {ex.totalPreguntas} preg.</span>}
                            </div>
                            <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                            {ex.urlArchivo && <a
                                href={ex.urlArchivo}
                                target="_blank"
                                rel="noreferrer"
                                style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 600, color: 'var(--hx-374151)', background: 'var(--c-superficie)', border: '1px solid var(--hx-e5e7eb)', borderRadius: 8, padding: '4px 8px', textDecoration: 'none' }}
                            >
                                <FileText size={12} /> PDF
                            </a>}
                            {ex.totalPreguntas > 0 && (
                                <button
                                onClick={() => router.push(`/app/entrenamiento/simulacro/${ex.id}`)}
                                style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-primario-texto)', background: COLOR_SIMULACRO, border: 'none', borderRadius: 8, padding: '4px 8px', cursor: 'pointer' }}
                                >
                                Hacer examen
                                </button>
                            )}
                            </div>
                        </div>
                        ))}
                    </div>
                    )}
                </div>
                );
            })}
            </div>
            {convocatoria.fraccionPenalizacion && (
            <div style={{ fontSize: 11, color: TEXT_MUTED, marginTop: 10 }}>
                Penalización por error: {convocatoria.fraccionPenalizacion}
            </div>
            )}
            {convocatoria.notaMinimaAprobado && (
            <div style={{ fontSize: 11, color: TEXT_MUTED, marginTop: 4 }}>
                Nota mínima: {Number(convocatoria.notaMinimaAprobado).toLocaleString('es-ES')}
            </div>
            )}
        </div>
        )}

        {/* Bloques del temario */}
        {convocatoria.bloquesTemario?.length > 0 && (
        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY }}>Bloques del temario</div>
            <button
                onClick={() => setModalTemas(true)}
                style={{ fontSize: 12, color: 'var(--hx-1f7cff)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                >
                Ver temas
            </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {convocatoria.bloquesTemario.map((b: any, i: number) => (
                <div key={i}>
                <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_PRIMARY }}>{b.nombre}</div>
                {b.descripcion && <div style={{ fontSize: 11, color: TEXT_MUTED, marginTop: 2 }}>{b.descripcion}</div>}
                </div>
            ))}
            </div>
        </div>
        )}

        {/* Requisitos */}
        {convocatoria.requisitos && (
        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 8 }}>Requisitos</div>
            <div style={{ fontSize: 12, color: TEXT_SECONDARY, lineHeight: 1.7 }}>
            {convocatoria.requisitos.split('\n').filter((l: string) => l.trim()).map((linea: string, i: number) => (
                <p key={i} style={{ margin: i === 0 ? 0 : '6px 0 0' }}>{linea}</p>
            ))}
            </div>
        </div>
        )}

            {/* Fases adicionales */}
            {convocatoria.fasesAdicionales?.length > 0 && (
            <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 10 }}>Fases del proceso</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {convocatoria.fasesAdicionales.map((f: any, i: number) => (
                    <div key={i} style={{ padding: '10px 12px', background: 'var(--hx-f9fafb)', borderRadius: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT_PRIMARY, textTransform: 'capitalize' }}>{f.tipo}</div>
                        {f.nombre && <div style={{ fontSize: 11, fontWeight: 400, color: TEXT_MUTED, marginTop: 1 }}>{f.nombre}</div>}
                        </div>
                        {f.eliminatoria && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--hx-dc2626)', flexShrink: 0 }}>Eliminatoria</span>
                        )}
                    </div>
                    {f.descripcion && <div style={{ fontSize: 11, color: TEXT_SECONDARY, marginTop: 6 }}>{f.descripcion}</div>}
                    </div>
                ))}
                </div>
            </div>
            )}

        {/* Bolsa de empleo */}
        {convocatoria.generaBolsaEmpleo && (
          <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 6 }}>Bolsa de empleo</div>
            <div style={{ fontSize: 12, color: TEXT_SECONDARY, lineHeight: 1.6 }}>{convocatoria.bolsaEmpleoDescripcion}</div>
          </div>
        )}

        {/* Formación posterior */}
        {convocatoria.formacionPosterior && (
          <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 6 }}>Formación posterior</div>
            <div style={{ fontSize: 12, color: TEXT_SECONDARY, lineHeight: 1.6 }}>{convocatoria.formacionPosterior}</div>
          </div>
        )}

        {/* Notas adicionales */}
        {convocatoria.descripcionAdicional && (
        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 6 }}>Notas adicionales</div>
            <div style={{ fontSize: 12, color: TEXT_SECONDARY, lineHeight: 1.7 }}>
            {convocatoria.descripcionAdicional.split('\n').filter((l: string) => l.trim()).map((linea: string, i: number) => (
                <p key={i} style={{ margin: i === 0 ? 0 : '6px 0 0' }}>{linea}</p>
            ))}
            </div>
        </div>
        )}

        {/* Documentación oficial */}
        {convocatoria.urlOficial && (
          <a
            href={convocatoria.urlOficial}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16, textDecoration: 'none', marginBottom: 12 }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--hx-1f7cff)' }}>Ver documentación oficial</span>
            <ExternalLink size={16} color="var(--hx-1f7cff)" />
          </a>
        )}

        {convocatoria.documentos?.length > 0 && (
          <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 10 }}>Documentos ({convocatoria.documentos.length})</div>
            <button
              onClick={() => router.push(`/app/oposicion/${oposicionId}/noticias`)}
              style={{ fontSize: 12, color: 'var(--hx-1f7cff)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
            >
              Ver en Noticias
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

function Fila({ label, valor }: { label: string; valor: any }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
      <span style={{ color: TEXT_MUTED }}>{label}</span>
      <span style={{ color: TEXT_PRIMARY, fontWeight: 500 }}>{valor}</span>
    </div>
  );
}