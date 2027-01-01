'use client';

// ⭐ Vídeo de presentación. YouTube no se carga hasta que se pulsa: así la portada va rápida y
// YouTube no guarda nada en el navegador de quien no lo ve (ver Política de cookies).
import { useState } from 'react';
import s from './portada.module.css';

export default function VideoPresentacion({ id }: { id: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <section className={`${s.bloque} ${s.bloqueVideo}`} aria-label="Vídeo de presentación">
      <div className={s.video}>
        {abierto ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
            title="Vídeo de presentación de Oplora"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setAbierto(true)}>
            <img src="/niveles/oplo-5.webp" alt="" width={200} height={200} />
            <span className={s.videoTexto}>
              <span className={s.videoTitulo}>Así funciona Oplora</span>
              <span className={s.play}><svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M2 1.6v16.8a1 1 0 0 0 1.5.9l13.6-8.4a1 1 0 0 0 0-1.8L3.5.7A1 1 0 0 0 2 1.6Z" fill="currentColor" /></svg>Ver el vídeo</span>
            </span>
          </button>
        )}
      </div>
      <p className={s.letraPequena}>Al darle a ver se carga YouTube, que puede usar sus propias cookies.</p>
    </section>
  );
}
