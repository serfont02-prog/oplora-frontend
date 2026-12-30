'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ArrowLeft } from 'lucide-react';
import { BG_NEUTRAL as BG_APP, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, SOMBRA } from '@/styles/tokens';

type EstadoTicket = 'abierto' | 'respondido' | 'cerrado';

interface TicketSoporte {
  id: string;
  asunto: string;
  mensaje: string;
  estado: EstadoTicket;
  respuesta: string | null;
  respondidoEn: string | null;
  creadoEn: string;
}

const ESTADO_LABEL: Record<EstadoTicket, string> = {
  abierto: 'Abierto',
  respondido: 'Respondido',
  cerrado: 'Cerrado',
};

const ESTADO_COLOR: Record<EstadoTicket, { bg: string; text: string }> = {
  abierto: { bg: 'var(--hx-fef3c7)', text: 'var(--hx-92400e)' },
  respondido: { bg: 'var(--hx-dcfce7)', text: 'var(--hx-15803d)' },
  cerrado: { bg: 'var(--hx-f1f5f9)', text: 'var(--hx-64748b)' },
};

function formatearFecha(fecha: string): string {
  const d = new Date(fecha);
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
}

export default function SoportePage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');

  const { data: tickets = [], isLoading } = useQuery<TicketSoporte[]>({
    queryKey: ['mis-tickets-soporte'],
    queryFn: async () => (await api.get('/soporte/mis-tickets')).data,
  });

  const mutEnviar = useMutation({
    mutationFn: () => api.post('/soporte', { asunto, mensaje }),
    onSuccess: () => {
      setAsunto('');
      setMensaje('');
      qc.invalidateQueries({ queryKey: ['mis-tickets-soporte'] });
    },
  });

  const enviandoRef = useRef(false); // dos toques seguidos enviaban dos consultas
  const enviar = () => {
    if (!asunto.trim() || !mensaje.trim() || enviandoRef.current) return;
    enviandoRef.current = true;
    mutEnviar.mutate(undefined, { onSettled: () => { enviandoRef.current = false; } });
  };

  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 40 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 4px 0' }}>
          <button
            onClick={() => router.push('/app/perfil')}
            aria-label="Volver al perfil"
            style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
          >
            <ArrowLeft size={18} color={TEXT_PRIMARY} />
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 19, fontWeight: 700, color: TEXT_PRIMARY }}>Soporte</div>
            <div style={{ fontSize: 12, color: TEXT_SECONDARY, marginTop: 1 }}>Cuéntanos qué necesitas y te responderemos aquí</div>
          </div>
        </div>

        {/* Formulario */}
        <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 12 }}>Nueva consulta</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              value={asunto}
              onChange={(e) => setAsunto(e.target.value)}
              placeholder="Asunto"
              maxLength={120}
              style={inputEstilo}
            />
            <textarea
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Cuéntanos en qué podemos ayudarte..."
              maxLength={5000}
              style={{ ...inputEstilo, minHeight: 90, resize: 'vertical' as const }}
            />
            {mutEnviar.isError && (
              <div style={{ fontSize: 12, color: 'var(--hx-b91c1c)' }}>
                {[(mutEnviar.error as any)?.response?.data?.message].flat()[0] ?? 'No se ha podido enviar. Inténtalo de nuevo.'}
              </div>
            )}
            <button
              onClick={enviar}
              disabled={!asunto.trim() || !mensaje.trim() || mutEnviar.isPending}
              style={{
                padding: '12px 0', borderRadius: 12, border: 'none', background: 'var(--hxbg-111827)', color: 'var(--c-primario-texto)',
                fontSize: 13, fontWeight: 700, cursor: 'pointer',
                opacity: (!asunto.trim() || !mensaje.trim() || mutEnviar.isPending) ? 0.5 : 1,
              }}
            >
              {mutEnviar.isPending ? 'Enviando…' : 'Enviar'}
            </button>
          </div>
        </div>

        {/* Lista de consultas */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 10 }}>Mis consultas</div>

          {isLoading ? (
            <div style={{ fontSize: 13, color: TEXT_MUTED, textAlign: 'center', padding: 20 }}>Cargando…</div>
          ) : tickets.length === 0 ? (
            <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 20, textAlign: 'center', fontSize: 13, color: TEXT_MUTED }}>
              Todavía no has enviado ninguna consulta
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {tickets.map((t) => {
                const color = ESTADO_COLOR[t.estado];
                return (
                  <div key={t.id} style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, minWidth: 0, overflowWrap: 'anywhere' }}>{t.asunto}</div>
                      <span style={{ fontSize: 10, padding: '3px 9px', borderRadius: 999, fontWeight: 700, background: color.bg, color: color.text, flexShrink: 0 }}>
                        {ESTADO_LABEL[t.estado]}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: TEXT_MUTED, marginBottom: 8 }}>{formatearFecha(t.creadoEn)}</div>
                    <div style={{ fontSize: 13, color: TEXT_SECONDARY, lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{t.mensaje}</div>

                    {t.respuesta && (
                      <div style={{ marginTop: 10, background: 'var(--hx-eaf0ff)', borderRadius: 12, padding: 12 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--hx-1f7cff)', marginBottom: 4 }}>Respuesta de Oplora:</div>
                        <div style={{ fontSize: 13, color: TEXT_PRIMARY, lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{t.respuesta}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputEstilo: React.CSSProperties = {
  fontSize: 13, padding: '10px 12px', borderRadius: 10, border: '1px solid var(--hx-e5e7eb)',
  outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', background: 'var(--hx-f9fafb)',
};
