'use client';

// ⭐ Último recurso: si falla hasta la base de la app, no hay estilos ni componentes disponibles.
export default function ErrorGlobal() {
  return (
    <html lang="es">
      <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#EAF0FF', color: '#0F172A', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
        <div style={{ padding: 24 }}>
          <h1 style={{ fontSize: 20 }}>Algo ha fallado</h1>
          <p style={{ fontSize: 15 }}>Recarga la página para seguir.</p>
          <button onClick={() => window.location.reload()} style={{ height: 48, padding: '0 24px', border: 'none', borderRadius: 12, background: '#0F172A', color: '#FFFFFF', fontSize: 15, fontWeight: 700 }}>Recargar</button>
        </div>
      </body>
    </html>
  );
}
