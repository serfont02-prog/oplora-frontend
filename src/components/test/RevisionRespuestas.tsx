'use client';

// ⭐ Revisión de las respuestas de un test: la usan el resultado y «Tests hechos».

import { useMemo, useState } from 'react';
import { ChevronDown, CheckCircle2, XCircle, MinusCircle, Lightbulb } from 'lucide-react';
import AvisarError from '@/components/avisos/AvisarError';
import { TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, SOMBRA } from '@/styles/tokens';

const COLOR_TEST = 'var(--hx-4d7c0f)';
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
const limpiar = (op?: string) => (op ?? '').replace(/^[a-fA-F]\)\s*/, '');

export default function RevisionRespuestas({ detalle }: { detalle: any[] }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<'todas' | 'falladas' | 'blanco'>('todas');
  const visibles = useMemo(() => detalle
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => filtro === 'todas' || (filtro === 'falladas' ? !d.correcta && !d.enBlanco : !!d.enBlanco)), [detalle, filtro]);

  return (
    <section>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, padding: '0 4px', gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY }}>Revisa tus respuestas</span>
        <div style={{ display: 'flex', background: 'color-mix(in srgb, var(--c-superficie) 70%, transparent)', borderRadius: 999, padding: 3, gap: 2 }}>
          {([['todas', 'Todas'], ['falladas', 'Fallos'], ['blanco', 'En blanco']] as const).map(([k, l]) => (
            <button key={k} onClick={() => setFiltro(k)} style={{ border: 'none', borderRadius: 999, padding: '5px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer', background: filtro === k ? 'var(--hxbg-0f172a)' : 'transparent', color: filtro === k ? 'var(--c-primario-texto)' : TEXT_SECONDARY }}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, overflow: 'hidden' }}>
        {visibles.length === 0 && <div style={{ padding: 16, fontSize: 13, color: TEXT_MUTED }}>No hay preguntas en este filtro.</div>}
        {visibles.map(({ d, i }, k) => {
          const Icono = d.enBlanco ? MinusCircle : d.correcta ? CheckCircle2 : XCircle;
          const colorEst = d.enBlanco ? 'var(--hx-94a3b8)' : d.correcta ? 'var(--hx-16a34a)' : 'var(--hx-dc2626)';
          const esta = abierta === i;
          return (
            <div key={i} style={{ borderBottom: k < visibles.length - 1 ? '1px solid var(--hx-eef0f3)' : 'none' }}>
              <button
                onClick={() => setAbierta(esta ? null : i)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
              >
                <Icono size={18} color={colorEst} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: TEXT_MUTED, flexShrink: 0 }}>{i + 1}</span>
                <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: TEXT_PRIMARY, lineHeight: 1.4, ...(esta ? {} : { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }) }}>
                  {d.enunciado}
                </span>
                <ChevronDown size={15} color="var(--hx-c4c9d2)" style={{ flexShrink: 0, transform: esta ? 'rotate(180deg)' : 'none' }} />
              </button>
              {esta && (
                <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {Array.isArray(d.opciones) && d.opciones.map((op: string, j: number) => {
                    const esCorrecta = j === d.indiceCorrecta;
                    const esTuya = j === d.indiceSeleccionada;
                    return (
                      <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 10, fontSize: 13, color: TEXT_PRIMARY, background: esCorrecta ? 'var(--hx-f0fdf4)' : esTuya ? 'var(--hx-fef2f2)' : 'var(--hx-f8f9fa)' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: esCorrecta ? 'var(--hx-16a34a)' : esTuya ? 'var(--hx-dc2626)' : TEXT_MUTED }}>{LETRAS[j] ?? j + 1}</span>
                        <span style={{ flex: 1, lineHeight: 1.4 }}>{limpiar(op)}</span>
                        {esCorrecta && <CheckCircle2 size={15} color="var(--hx-16a34a)" />}
                        {esTuya && !esCorrecta && <XCircle size={15} color="var(--hx-dc2626)" />}
                      </div>
                    );
                  })}
                  {!Array.isArray(d.opciones) && d.textoCorrecta && (
                    <div style={{ fontSize: 13, color: TEXT_PRIMARY, lineHeight: 1.45 }}>Respuesta correcta: <strong>{limpiar(d.textoCorrecta)}</strong></div>
                  )}
                  {d.anulada && <div style={{ fontSize: 12, color: 'var(--hx-b45309)' }}>Pregunta anulada: no cuenta en la nota.</div>}
                  {d.enBlanco && <div style={{ fontSize: 12, color: TEXT_MUTED }}>La dejaste en blanco.</div>}
                  {d.explicacion && (
                    <div style={{ display: 'flex', gap: 8, fontSize: 12, color: TEXT_SECONDARY, lineHeight: 1.5, background: 'var(--hx-f8f9fa)', borderRadius: 10, padding: '9px 11px', marginTop: 2 }}>
                      <Lightbulb size={14} color={COLOR_TEST} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{d.explicacion}</span>
                    </div>
                  )}
                  {d.preguntaId && <AvisarError tipo="pregunta" id={d.preguntaId} />}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
