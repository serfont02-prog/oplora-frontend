'use client';

// ⭐ «Avisar de un error» en una pregunta o flashcard (dic 2026). Solo se enseña cuando ya se ha
// respondido, para que no distraiga. Los avisos llegan a Admin → Avisos de error.

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMutation } from '@tanstack/react-query';
import { Check, Flag, X } from 'lucide-react';
import { api } from '@/lib/api';
import { TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED } from '@/styles/tokens';

const MOTIVOS: { valor: string; texto: string }[] = [
  { valor: 'respuesta', texto: 'La respuesta correcta no es esa' },
  { valor: 'desactualizada', texto: 'La ley ha cambiado' },
  { valor: 'redaccion', texto: 'Está mal escrita o no se entiende' },
  { valor: 'fuera_temario', texto: 'No entra en mi temario' },
  { valor: 'otro', texto: 'Otra cosa' },
];

export default function AvisarError({ tipo, id }: { tipo: 'pregunta' | 'flashcard'; id?: string | null }) {
  const [abierta, setAbierta] = useState(false);
  const [enviado, setEnviado] = useState<string | null>(null);

  if (!id) return null;
  if (enviado === id) {
    return (
      <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: 'var(--hx-16a34a)', padding: '10px 0' }}>
        <Check size={14} /> Gracias, lo revisaremos
      </div>
    );
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setAbierta(true)}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, margin: '0 auto', padding: '10px 12px', background: 'none', border: 'none', color: TEXT_SECONDARY, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
      >
        <Flag size={14} /> Avisar de un error
      </button>
      {abierta && <HojaAviso tipo={tipo} id={id} onCerrar={() => setAbierta(false)} onEnviado={() => { setAbierta(false); setEnviado(id); }} />}
    </>
  );
}

function HojaAviso({ tipo, id, onCerrar, onEnviado }: { tipo: string; id: string; onCerrar: () => void; onEnviado: () => void }) {
  const [motivo, setMotivo] = useState('');
  const [comentario, setComentario] = useState('');
  const enviar = useMutation({
    mutationFn: async () => (await api.post('/avisos-error', { tipo, id, motivo, comentario: comentario.trim() || undefined })).data,
    onSuccess: onEnviado,
  });
  const faltaTexto = motivo === 'otro' && !comentario.trim();
  const listo = !!motivo && !faltaTexto && !enviar.isPending;

  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onCerrar]);

  const mensajeError = (enviar.error as any)?.response?.data?.message;

  // En un portal: dentro de una tarjeta con animación, «position: fixed» no ocuparía toda la pantalla.
  const destino = document.body;
  return createPortal(
    <div
      onClick={onCerrar}
      style={{ position: 'fixed', inset: 0, background: 'var(--c-overlay)', backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)', zIndex: 95, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Avisar de un error"
        onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box', background: 'var(--c-superficie)', border: '1px solid var(--c-borde)', borderRadius: '22px 22px 0 0', padding: '18px 1.25rem', paddingBottom: 'calc(18px + env(safe-area-inset-bottom))', textAlign: 'left' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ flex: 1, fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY }}>¿Qué le pasa a esta {tipo === 'pregunta' ? 'pregunta' : 'tarjeta'}?</div>
          <button onClick={onCerrar} aria-label="Cerrar" style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', background: 'var(--c-superficie-2, var(--hx-f3f4f6))', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={16} color={TEXT_SECONDARY} />
          </button>
        </div>
        <div role="radiogroup" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {MOTIVOS.map((m) => {
            const activo = motivo === m.valor;
            return (
              <button key={m.valor} role="radio" aria-checked={activo} onClick={() => setMotivo(m.valor)}
                style={{ padding: '12px 14px', borderRadius: 12, textAlign: 'left', fontSize: 14, fontWeight: activo ? 700 : 500, color: TEXT_PRIMARY, cursor: 'pointer', background: 'transparent', border: `1.5px solid ${activo ? 'var(--hx-0f172a)' : 'var(--c-borde)'}` }}>
                {m.texto}
              </button>
            );
          })}
        </div>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          maxLength={1000}
          rows={3}
          aria-label="Comentario"
          placeholder={motivo === 'otro' ? 'Cuéntanos qué le pasa' : 'Si quieres, danos más detalles (opcional)'}
          style={{ width: '100%', boxSizing: 'border-box', marginTop: 10, padding: '11px 13px', borderRadius: 12, border: '1px solid var(--c-borde)', background: 'var(--c-superficie-2, var(--hx-f8f9fa))', color: TEXT_PRIMARY, fontSize: 16, lineHeight: 1.45, fontFamily: 'inherit', resize: 'vertical' }}
        />
        {enviar.isError && (
          <div role="alert" style={{ fontSize: 12.5, color: 'var(--hx-dc2626)', marginTop: 6 }}>
            {typeof mensajeError === 'string' ? mensajeError : 'No se ha podido enviar. Inténtalo de nuevo.'}
          </div>
        )}
        <button
          onClick={() => enviar.mutate()}
          disabled={!listo}
          style={{ width: '100%', height: 50, marginTop: 12, borderRadius: 12, border: 'none', fontSize: 14, fontWeight: 700, cursor: listo ? 'pointer' : 'default', background: listo ? 'var(--hxbg-0f172a)' : 'var(--hx-e5e7eb)', color: listo ? 'var(--c-primario-texto)' : TEXT_MUTED }}
        >
          {enviar.isPending ? 'Enviando…' : 'Enviar aviso'}
        </button>
      </div>
    </div>,
    destino,
  );
}
