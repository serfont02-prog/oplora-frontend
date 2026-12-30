'use client';

// ⭐ Cambiar la contraseña desde el Perfil (antes solo se podía con «He olvidado mi contraseña»).

import { useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { AvisoAuth, BotonAuth, CampoAuth, EnlaceAuth } from '@/components/auth/PantallaAuth';
import { BG_NEUTRAL, TEXT_PRIMARY, TEXT_SECONDARY } from '@/styles/tokens';

const PASS_MIN = 8;

export default function CambiarPassword({ onCerrar }: { onCerrar: () => void }) {
  const { usuario, cambiarToken } = useAuth();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [hecho, setHecho] = useState(false);

  const guardar = async () => {
    if (!actual) return setError('Escribe tu contraseña actual');
    if (nueva.length < PASS_MIN) return setError(`La contraseña nueva debe tener al menos ${PASS_MIN} caracteres`);
    if (nueva !== repetida) return setError('Las contraseñas nuevas no coinciden');
    if (nueva === actual) return setError('La contraseña nueva tiene que ser distinta de la actual');
    setGuardando(true);
    setError('');
    try {
      const { data } = await api.post('/auth/cambiar-password', { actual, nueva });
      cambiarToken(data.token);
      setHecho(true);
    } catch (e: any) {
      const m = e?.response?.data?.message;
      setError((Array.isArray(m) ? m[0] : m) || 'No se ha podido cambiar. Inténtalo de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div onClick={() => !guardando && onCerrar()} style={{ position: 'fixed', inset: 0, background: 'var(--c-overlay)', backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 60 }}>
      <div role="dialog" aria-modal="true" aria-label="Cambiar contraseña" onClick={(e) => e.stopPropagation()} style={{ background: BG_NEUTRAL, border: '1px solid var(--c-borde)', borderRadius: '20px 20px 0 0', padding: '1.25rem', width: '100%', maxWidth: 480, maxHeight: '92vh', overflowY: 'auto', boxSizing: 'border-box' }}>
        {hecho ? (
          <div style={{ textAlign: 'center', padding: '6px 0' }}>
            <CheckCircle2 size={34} color="var(--hx-16a34a)" />
            <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, marginTop: 8 }}>Contraseña cambiada</div>
            <div style={{ fontSize: 13, color: TEXT_SECONDARY, margin: '6px 0 16px', lineHeight: 1.5 }}>Aquí sigues dentro. En tus otros dispositivos tendrás que volver a entrar.</div>
            <BotonAuth type="button" onClick={onCerrar}>Hecho</BotonAuth>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); guardar(); }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY, textAlign: 'center' }}>Cambiar contraseña</div>
            {/* Para que el gestor de contraseñas sepa de qué cuenta es */}
            <input type="text" name="username" autoComplete="username" value={usuario?.email ?? ''} readOnly hidden />
            <CampoAuth icono={Lock} label="Contraseña actual" conOjo autoComplete="current-password" value={actual} onChange={setActual} />
            <CampoAuth icono={Lock} label="Contraseña nueva" conOjo autoComplete="new-password" placeholder={`Mínimo ${PASS_MIN} caracteres`} value={nueva} onChange={setNueva} />
            <CampoAuth icono={Lock} label="Repite la contraseña nueva" conOjo autoComplete="new-password" value={repetida} onChange={setRepetida} />
            {error && <AvisoAuth>{error}</AvisoAuth>}
            <BotonAuth cargando={guardando}>Cambiar contraseña</BotonAuth>
            <div style={{ fontSize: 12, color: TEXT_SECONDARY, textAlign: 'center' }}>
              ¿No recuerdas la actual? <EnlaceAuth href="/app/recuperar-password">Recupérala por email</EnlaceAuth>
            </div>
            <button type="button" onClick={onCerrar} disabled={guardando} style={{ width: '100%', padding: 10, background: 'none', border: 'none', color: TEXT_SECONDARY, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Cancelar</button>
          </form>
        )}
      </div>
    </div>
  );
}
