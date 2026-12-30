'use client';

// ⭐ Tests, simulacros y duelos a medias (dic 2026). Lo contestado se guarda en este dispositivo para
// poder seguir después de salir, recargar o pulsar «atrás», y el «atrás» del móvil pregunta antes de
// salir (antes se iba sin avisar y se perdía todo).

import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIJO = 'oplora-encurso:';
// El servidor acepta un test hasta 72 h después de generarlo: se deja un margen
export const HORAS_EN_CURSO = 71;

type Sobre = { hasta: number; datos: any };

/** Lo guardado con esa clave, o null si no hay nada o ha caducado. */
export function leerEnCurso<T = any>(clave: string | null | undefined): T | null {
  if (!clave) return null;
  try {
    const t = localStorage.getItem(PREFIJO + clave);
    if (!t) return null;
    const s: Sobre = JSON.parse(t);
    if (!s?.datos || !(s.hasta > Date.now())) {
      localStorage.removeItem(PREFIJO + clave);
      return null;
    }
    return s.datos as T;
  } catch {
    return null;
  }
}

/**
 * `desde`: cuándo empezó (la caducidad cuenta desde ahí, no desde cada guardado). Devuelve si se ha
 * podido guardar: con el almacenamiento lleno o bloqueado no hay que prometer que se podrá seguir.
 */
export function guardarEnCurso(clave: string | null | undefined, datos: any, desde: number, horas = HORAS_EN_CURSO): boolean {
  if (!clave) return false;
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify({ hasta: desde + horas * 3_600_000, datos }));
    return true;
  } catch {
    return false;
  }
}

// Los duelos pueden durar hasta 14 días
export const HORAS_DUELO = 14 * 24;

/** Un test guardado al que le falta algo no se puede seguir (dejaba la pantalla rota). */
export const testValido = (g: any): boolean =>
  Array.isArray(g?.preguntas) && g.preguntas.length > 0 && g.preguntas.every((p: any) => p?.id && Array.isArray(p.opciones))
  && Array.isArray(g.respuestas) && Number.isInteger(g.actual) && g.actual >= 0 && g.actual < g.preguntas.length;

export function borrarEnCurso(clave: string | null | undefined): void {
  if (!clave) return;
  try { localStorage.removeItem(PREFIJO + clave); } catch { /* nada que borrar */ }
}

/** Un test y un simulacro a medias por usuario: el último empezado. */
export const claveTest = (usuarioId?: string) => (usuarioId ? `${usuarioId}:test` : null);
export const claveSimulacro = (usuarioId?: string) => (usuarioId ? `${usuarioId}:simulacro` : null);
export const claveDuelo = (usuarioId: string | undefined, id: string) => (usuarioId ? `${usuarioId}:duelo:${id}` : null);

/** Lee algo guardado después de montar (el servidor no tiene localStorage). undefined = aún no leído. */
export function useEnCurso<T = any>(clave: string | null | undefined): [T | null | undefined, () => void] {
  const [valor, setValor] = useState<T | null | undefined>(undefined);
  useEffect(() => { setValor(clave ? leerEnCurso<T>(clave) : undefined); }, [clave]);
  const borrar = useCallback(() => { borrarEnCurso(clave); setValor(null); }, [clave]);
  return [valor, borrar];
}

// Quitar la entrada extra del historial se retrasa un instante: si otra pantalla de examen ocupa su
// lugar enseguida, la aprovecha en vez de quitarla y volver a ponerla.
let limpiezaPendiente: ReturnType<typeof setTimeout> | null = null;
const hayGuardia = () => !!(window.history.state as any)?.oploraGuardia;

/**
 * Mientras `activo`, el «atrás» del móvil o del navegador llama a `alPulsarAtras` en vez de salir.
 * Para salir de verdad se usa la función que devuelve: `salir(() => router.push(…))`.
 */
export function useGuardiaAtras(activo: boolean, alPulsarAtras: () => void): (despues: () => void) => void {
  const ref = useRef(alPulsarAtras);
  useEffect(() => { ref.current = alPulsarAtras; });
  const activoRef = useRef(false);

  useEffect(() => {
    if (!activo) return;
    activoRef.current = true;
    if (limpiezaPendiente) { clearTimeout(limpiezaPendiente); limpiezaPendiente = null; }
    const poner = () => {
      if (!hayGuardia()) window.history.pushState({ ...window.history.state, oploraGuardia: true }, '', window.location.href);
    };
    // Un instante después, por si la pantalla cambia su dirección al empezar (?seguir=1): así las
    // dos entradas del historial tienen la misma y volver a ellas nunca empieza otro examen
    const inicial = setTimeout(poner, 0);
    const alVolver = () => {
      if (!activoRef.current) return;
      poner();
      ref.current();
    };
    window.addEventListener('popstate', alVolver);
    return () => {
      clearTimeout(inicial);
      window.removeEventListener('popstate', alVolver);
      if (!activoRef.current) return; // ya se ha salido con `salir`
      activoRef.current = false;
      limpiezaPendiente = setTimeout(() => {
        limpiezaPendiente = null;
        if (hayGuardia()) window.history.back();
      }, 60);
    };
  }, [activo]);

  return useCallback((despues: () => void) => {
    activoRef.current = false;
    if (!hayGuardia()) { despues(); return; }
    let hecho = false;
    const seguir = () => {
      if (hecho) return;
      hecho = true;
      window.removeEventListener('popstate', seguir);
      despues();
    };
    window.addEventListener('popstate', seguir);
    setTimeout(seguir, 400);
    window.history.back();
  }, []);
}
