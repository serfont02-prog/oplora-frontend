'use client';

// ⭐ Una pregunta de verdad para contestar en la portada, sin registrarse (art. 17.2 de la Constitución).
import { useState } from 'react';
import Link from 'next/link';
import s from './portada.module.css';

const OPCIONES = ['24 horas', '48 horas', '72 horas'];
const CORRECTA = 2;

export default function PreguntaPrueba() {
  const [elegida, setElegida] = useState<number | null>(null);
  const hecha = elegida !== null;
  const acierto = elegida === CORRECTA;

  return (
    <div className={s.pregunta}>
      <img className={s.oploAsoma} src={`/niveles/oplo-${hecha && acierto ? 2 : 1}.webp`} alt="" width={132} height={132} />
      <p className={s.preguntaGuia}>Prueba con esta</p>
      <h2 className={s.enunciado}>¿Cuál es el plazo máximo de la detención preventiva?</h2>
      <div className={s.opciones}>
        {OPCIONES.map((texto, i) => {
          const estado = !hecha ? '' : i === CORRECTA ? s.bien : i === elegida ? s.mal : s.apagada;
          return (
            <button key={texto} type="button" className={`${s.opcion} ${estado}`} disabled={hecha} onClick={() => setElegida(i)}>
              <span className={s.letra} aria-hidden="true">{!hecha ? 'ABC'[i] : i === CORRECTA ? '✓' : i === elegida ? '✕' : 'ABC'[i]}</span>
              {texto}
            </button>
          );
        })}
      </div>
      <div role="status" className={s.respuesta}>
        {!hecha && 'Elige una respuesta y te decimos por qué. En la app, cada pregunta lleva su explicación.'}
        {hecha && (
          <>
            <b>{acierto ? '¡Bien! Son 72 horas.' : 'Son 72 horas.'}</b>{' '}
            Pasado ese plazo, hay que poner al detenido en libertad o a disposición judicial (artículo 17.2 de la Constitución).{' '}
            {!acierto && 'En la app, esta pregunta volvería a salir en tu repaso. '}
            <Link href="/app/registro">Seguir practicando</Link>
          </>
        )}
      </div>
    </div>
  );
}
