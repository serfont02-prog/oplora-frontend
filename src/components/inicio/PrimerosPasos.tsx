'use client';

// ⭐ Inicio (dic 2026): un solo Inicio para todos. A quien empieza se le añade esta tarjeta con tres
// pasos que se marcan solos; desaparece al completarlos o al cerrarla. A quien lleva 7 días o más
// sin estudiar, un aviso para volver.

import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, ClipboardCheck, Layers, Check, ChevronRight, X, Flame } from 'lucide-react';
import { api } from '@/lib/api';
import { TEXT_PRIMARY, TEXT_MUTED, SOMBRA, COLOR_FC, COLOR_FC_BG } from '@/styles/tokens';

type Paso = { clave: 'tema' | 'test' | 'flashcards'; hecho: boolean };
type DatosInicio = {
  primerosPasos: { temaId: string; temaNumero: number; pasos: Paso[] } | null;
  diasSinEstudiar: number | null;
};

export function useDatosInicio(oposicionId?: string) {
  return useQuery<DatosInicio>({
    queryKey: ['datos-inicio', oposicionId],
    queryFn: async () => (await api.get(`/test/inicio/${oposicionId}`)).data,
    enabled: !!oposicionId,
    refetchOnMount: 'always',
  });
}

export default function PrimerosPasos({ oposicionId, datos }: { oposicionId: string; datos: NonNullable<DatosInicio['primerosPasos']> }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { temaId, temaNumero, pasos } = datos;
  const hechos = pasos.filter((p) => p.hecho).length;
  const siguiente = pasos.find((p) => !p.hecho)?.clave;

  const INFO = {
    tema: {
      titulo: 'Estudia tu primer tema', texto: `Abre el Tema ${temaNumero} y échale un vistazo`,
      Icon: BookOpen, color: 'var(--c-azul)', bg: 'var(--c-azul-bg)',
      ruta: `/app/tema/${oposicionId}/${temaNumero}`,
    },
    test: {
      titulo: 'Haz tu primer test', texto: `5 preguntas del Tema ${temaNumero}, sin tiempo`,
      Icon: ClipboardCheck, color: 'var(--c-verde)', bg: 'var(--c-verde-bg)',
      ruta: `/app/test/${oposicionId}?modo=tema&temaId=${temaId}&n=5`,
    },
    flashcards: {
      titulo: 'Repasa con flashcards', texto: `5 tarjetas del Tema ${temaNumero}`,
      Icon: Layers, color: COLOR_FC, bg: COLOR_FC_BG,
      ruta: `/app/flashcards/repasar?temaId=${temaId}&oposicionId=${oposicionId}&numeroTema=${temaNumero}&modo=nuevas&n=5`,
    },
  };

  const cerrar = async () => {
    queryClient.setQueryData<DatosInicio>(['datos-inicio', oposicionId], (d) => (d ? { ...d, primerosPasos: null } : d));
    try { await api.post('/test/inicio/ocultar-pasos'); } catch { /* volverá a salir la próxima vez */ }
  };

  return (
    <section style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 14px 10px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY }}>Primeros pasos</div>
          <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 1 }}>{hechos} de {pasos.length} hechos</div>
        </div>
        <button onClick={cerrar} aria-label="Cerrar los primeros pasos" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: TEXT_MUTED, display: 'flex' }}>
          <X size={17} />
        </button>
      </div>
      <div style={{ height: 5, background: 'var(--c-pista)', margin: '0 14px 4px', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${(hechos / pasos.length) * 100}%`, height: '100%', background: 'var(--c-azul)', borderRadius: 999, transition: 'width 0.5s ease' }} />
      </div>
      {pasos.map((p) => {
        const i = INFO[p.clave];
        const toca = p.clave === siguiente;
        return (
          <button
            key={p.clave}
            onClick={() => router.push(i.ruta)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', background: 'none', border: 'none', borderTop: '1px solid var(--c-borde)', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ width: 40, height: 40, borderRadius: 12, background: p.hecho ? 'var(--c-verde-bg)' : i.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {p.hecho ? <Check size={20} color="var(--c-verde)" /> : <i.Icon size={19} color={i.color} />}
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600, color: p.hecho ? TEXT_MUTED : TEXT_PRIMARY }}>{i.titulo}</span>
              <span style={{ display: 'block', fontSize: 12, color: TEXT_MUTED, marginTop: 1 }}>{p.hecho ? 'Hecho' : i.texto}</span>
            </span>
            {toca
              ? <span style={{ flexShrink: 0, background: 'var(--c-primario)', color: 'var(--c-primario-texto)', fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '7px 13px' }}>Empezar</span>
              : <ChevronRight size={16} color="var(--c-chevron)" style={{ flexShrink: 0 }} />}
          </button>
        );
      })}
    </section>
  );
}

/** Aviso de vuelta (7 días o más sin estudiar). */
export function AvisoVuelta({ dias }: { dias: number }) {
  const router = useRouter();
  return (
    <div style={{ background: 'var(--c-hero)', borderRadius: 18, padding: '18px 16px', color: 'white', display: 'flex', flexDirection: 'column', gap: 6, boxShadow: SOMBRA }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, fontWeight: 700 }}><Flame size={17} color="#FB923C" /> Llevas {dias} días sin estudiar</span>
      <span style={{ fontSize: 13, color: '#94a3b8' }}>No pasa nada: hoy es un buen día para volver.</span>
      <button
        onClick={() => router.push('/app/entrenamiento?abrir=test')}
        style={{ marginTop: 8, width: '100%', borderRadius: 12, border: 'none', padding: '12px 16px', background: 'var(--c-boton-claro)', color: '#0f172a', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
      >
        Empezar un test
      </button>
    </div>
  );
}
