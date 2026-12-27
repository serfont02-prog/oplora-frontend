'use client';

// ⭐ Destino del enlace «Confirmar mi email». Funciona sin sesión (puede abrirse en otro dispositivo).

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { PantallaAuth, BotonAuth, EstadoAuth } from '@/components/auth/PantallaAuth';
import { COLOR_MARCA } from '@/components/marca/LogoOplora';
import { TEXT_SECONDARY } from '@/styles/tokens';

function Comprobando() {
  return (
    <PantallaAuth>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '18px 0', fontSize: 13, color: TEXT_SECONDARY }}>
        <Loader2 size={24} color={COLOR_MARCA} style={{ animation: 'oplora-girar 0.8s linear infinite' }} />
        Confirmando tu email…
      </div>
    </PantallaAuth>
  );
}

function Contenido() {
  const router = useRouter();
  const token = useSearchParams().get('token');
  const { usuario, actualizarUsuario } = useAuth();
  const [estado, setEstado] = useState<'cargando' | 'ok' | 'error'>('cargando');
  const [mensaje, setMensaje] = useState('El enlace no es válido.');
  const pedido = useRef(false);

  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    if (!token) { setEstado('error'); return; }
    api.post('/usuarios/verificar-email', { token })
      .then(async () => {
        setEstado('ok');
        // Si hay sesión en este dispositivo, se actualiza (podría ser otra cuenta: se pregunta al servidor)
        if (localStorage.getItem('token')) {
          const r = await api.get('/usuarios/me').catch(() => null);
          if (r?.data) actualizarUsuario({ emailVerificado: r.data.emailVerificado });
        }
      })
      .catch((e) => {
        const m = e?.response?.data?.message;
        setMensaje((Array.isArray(m) ? m[0] : m) || 'No hemos podido confirmar tu email. Revisa tu conexión y vuelve a abrir el enlace.');
        setEstado('error');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (estado === 'cargando') return <Comprobando />;
  const ir = () => router.push(usuario ? '/app/dashboard' : '/app/login');
  return (
    <PantallaAuth>
      {estado === 'ok' ? (
        <EstadoAuth icono={CheckCircle2} color="var(--hx-16a34a)" fondo="var(--hx-f0fdf4)" titulo="Email confirmado" texto="Gracias. Ya lo tienes todo listo en OPLORA.">
          <BotonAuth type="button" onClick={ir}>{usuario ? 'Seguir estudiando' : 'Entrar'}</BotonAuth>
        </EstadoAuth>
      ) : (
        <EstadoAuth icono={AlertTriangle} color="var(--hx-b45309)" fondo="var(--hx-fffbeb)" titulo="No se ha podido confirmar" texto={mensaje}>
          <BotonAuth type="button" onClick={ir}>{usuario ? 'Ir a OPLORA' : 'Entrar'}</BotonAuth>
        </EstadoAuth>
      )}
    </PantallaAuth>
  );
}

export default function VerificarEmailPage() {
  return <Suspense fallback={<Comprobando />}><Contenido /></Suspense>;
}
