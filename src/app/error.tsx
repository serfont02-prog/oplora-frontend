'use client';

import { useEffect } from 'react';
import PantallaAviso from '@/components/ui/PantallaAviso';

// ⭐ Tras publicar una versión nueva, a quien tenía la app abierta le pueden faltar archivos de la
// anterior: se recarga una vez (y solo una, para no entrar en bucle).
const FALTA_ARCHIVO = /ChunkLoadError|Loading chunk|Failed to load chunk|dynamically imported module/i;

export default function ErrorPantalla({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
    if (!FALTA_ARCHIVO.test(`${error?.name} ${error?.message}`)) return;
    try {
      const ultima = Number(sessionStorage.getItem('oplora-recarga') ?? 0);
      if (Date.now() - ultima < 60_000) return;
      sessionStorage.setItem('oplora-recarga', String(Date.now()));
      window.location.reload();
    } catch { /* sin sessionStorage: queda el botón */ }
  }, [error]);
  return <PantallaAviso titulo="Algo ha fallado" texto="No es culpa tuya. Vuelve a intentarlo y, si sigue igual, escríbenos desde Soporte." onReintentar={() => window.location.reload()} />;
}
