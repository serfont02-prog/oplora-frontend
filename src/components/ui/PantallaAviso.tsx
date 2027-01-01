'use client';

// ⭐ Pantalla para cuando algo no existe o falla del todo (404 y errores). Antes salía el aviso de
// Next en inglés: «This page could not be found» o «Application error».
import { TEXT_PRIMARY, TEXT_SECONDARY, BG_DASHBOARD } from '@/styles/tokens';

const boton = { height: 48, borderRadius: 12, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', textDecoration: 'none', border: 'none', width: '100%' } as const;

export default function PantallaAviso({ titulo, texto, onReintentar }: { titulo: string; texto: string; onReintentar?: () => void }) {
  return (
    <main style={{ minHeight: '100vh', background: BG_DASHBOARD, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}>
      <div style={{ width: '100%', maxWidth: 420, background: 'var(--c-superficie)', borderRadius: 20, boxShadow: 'var(--c-sombra)', padding: '26px 20px', textAlign: 'center' }}>
        <img src="/niveles/oplo-1.webp" alt="" style={{ width: 96, height: 96, objectFit: 'contain' }} />
        <h1 style={{ margin: '12px 0 0', fontSize: 19, fontWeight: 700, color: TEXT_PRIMARY }}>{titulo}</h1>
        <p style={{ margin: '6px 0 18px', fontSize: 14, lineHeight: 1.5, color: TEXT_SECONDARY }}>{texto}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {onReintentar && <button onClick={onReintentar} style={{ ...boton, background: 'var(--c-primario)', color: 'var(--c-primario-texto)' }}>Volver a intentarlo</button>}
          {/* Enlace normal a propósito: recarga la app entera, por si lo que ha fallado sigue en memoria */}
          <a href="/app/dashboard" style={{ ...boton, background: onReintentar ? 'var(--c-superficie-2)' : 'var(--c-primario)', color: onReintentar ? TEXT_PRIMARY : 'var(--c-primario-texto)' }}>Ir a Inicio</a>
        </div>
      </div>
    </main>
  );
}
