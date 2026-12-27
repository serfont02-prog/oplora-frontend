'use client';

// ⭐ «Confirma tu email»: aviso en Inicio y en Suscripciones mientras el email no esté verificado.
// Permite reenviar el enlace y corregir la dirección si se escribió mal. La prueba gratuita se puede
// usar sin confirmar; para pagar hace falta.

import { useEffect, useState } from 'react';
import { MailCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { TEXT_PRIMARY, TEXT_SECONDARY, SOMBRA } from '@/styles/tokens';

export default function AvisoEmail({ resaltado = false }: { resaltado?: boolean }) {
  const { usuario, actualizarUsuario } = useAuth();
  const [corrigiendo, setCorrigiendo] = useState(false);
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; error: boolean } | null>(null);
  const pendiente = usuario?.emailVerificado === false;

  // Suele confirmarlo en otra pestaña o en el correo del móvil: al volver a la app se mira otra vez
  useEffect(() => {
    if (!pendiente) return;
    const mirar = () => {
      if (document.visibilityState !== 'visible') return;
      api.get('/usuarios/me').then((r) => { if (r.data?.emailVerificado) actualizarUsuario({ emailVerificado: true }); }).catch(() => {});
    };
    mirar();
    document.addEventListener('visibilitychange', mirar);
    return () => document.removeEventListener('visibilitychange', mirar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendiente]);

  if (!usuario || !pendiente) return null;

  const enviar = async (nuevo?: string) => {
    setEnviando(true);
    setMensaje(null);
    try {
      const r = nuevo
        ? await api.patch('/usuarios/verificacion-email/corregir', { email: nuevo })
        : await api.post('/usuarios/verificacion-email/reenviar');
      if (r.data?.yaVerificado) { actualizarUsuario({ emailVerificado: true }); return; }
      if (r.data?.email) { actualizarUsuario({ email: r.data.email }); setCorrigiendo(false); }
      setMensaje(r.data?.enviado
        ? { texto: 'Enlace enviado. Mira también en la carpeta de spam.', error: false }
        : { texto: 'No hemos podido enviar el correo ahora. Inténtalo más tarde.', error: true });
    } catch (e: any) {
      const m = e?.response?.data?.message;
      setMensaje({
        texto: e?.response?.status === 429 ? 'Espera un minuto antes de pedir otro enlace.' : (Array.isArray(m) ? m[0] : m) || 'No se ha podido enviar. Inténtalo de nuevo.',
        error: true,
      });
    } finally {
      setEnviando(false);
    }
  };

  const enlace = { border: 'none', background: 'none', padding: '6px 0', color: 'var(--c-azul)', fontSize: 13, fontWeight: 700, cursor: enviando ? 'wait' : 'pointer' } as const;

  return (
    <div style={{ background: 'var(--c-superficie)', borderRadius: 16, boxShadow: SOMBRA, padding: '12px 14px', border: `1.5px solid ${resaltado ? 'var(--hx-dc2626)' : 'var(--hx-fde68a)'}` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <span style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--c-azul-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <MailCheck size={18} color="var(--c-azul)" />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: TEXT_PRIMARY }}>Confirma tu email</div>
          <div style={{ fontSize: 12.5, color: TEXT_SECONDARY, marginTop: 2, lineHeight: 1.5, overflowWrap: 'anywhere' }}>
            Te hemos enviado un enlace a <b>{usuario.email}</b>. Lo necesitas para pagar y para recuperar tu contraseña.
          </div>

          {corrigiendo ? (
            <form onSubmit={(e) => { e.preventDefault(); enviar(email.trim()); }} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              <input type="email" required autoFocus aria-label="Email correcto" placeholder="tu@email.com" value={email} onChange={(e) => setEmail(e.target.value)}
                style={{ flex: '1 1 180px', minWidth: 0, height: 40, borderRadius: 10, border: '1px solid var(--c-borde)', background: 'var(--c-superficie-2)', color: TEXT_PRIMARY, padding: '0 12px', fontSize: 16 }} />
              <button type="submit" disabled={enviando} style={{ height: 40, padding: '0 14px', borderRadius: 10, border: 'none', background: 'var(--c-primario)', color: 'var(--c-primario-texto)', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Guardar</button>
              <button type="button" onClick={() => setCorrigiendo(false)} style={enlace}>Cancelar</button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 16px', marginTop: 2 }}>
              <button onClick={() => enviar()} disabled={enviando} style={enlace}>{enviando ? 'Enviando…' : 'Enviar otro enlace'}</button>
              <button onClick={() => { setEmail(usuario.email); setCorrigiendo(true); setMensaje(null); }} disabled={enviando} style={enlace}>Mi email está mal</button>
            </div>
          )}

          {mensaje && (
            <div role="status" style={{ fontSize: 12.5, marginTop: 4, color: mensaje.error ? 'var(--hx-b91c1c)' : 'var(--hx-15803d)' }}>{mensaje.texto}</div>
          )}
        </div>
      </div>
    </div>
  );
}
