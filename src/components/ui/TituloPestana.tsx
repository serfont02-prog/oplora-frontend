'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// ⭐ Título de la pestaña y del historial del navegador. Antes todas las pantallas se llamaban igual.
const TITULOS: [RegExp, string][] = [
  [/^\/app\/dashboard/, 'Inicio'],
  [/^\/app\/alertas/, 'Alertas'],
  [/^\/app\/apuntes/, 'Apuntes'],
  [/^\/app\/articulo/, 'Artículo'],
  [/^\/app\/entrenamiento\/historial/, 'Tests hechos'],
  [/^\/app\/entrenamiento\/psicotecnicos/, 'Psicotécnicos'],
  [/^\/app\/entrenamiento\/simulacro/, 'Simulacro'],
  [/^\/app\/entrenamiento/, 'Practicar'],
  [/^\/app\/flashcards/, 'Flashcards'],
  [/^\/app\/invitar/, 'Invitar a un amigo'],
  [/^\/app\/ley/, 'Ley'],
  [/^\/app\/liga/, 'Liga'],
  [/^\/app\/login/, 'Entrar'],
  [/^\/app\/registro/, 'Crear cuenta'],
  [/^\/app\/(recuperar|resetear)-password/, 'Recuperar contraseña'],
  [/^\/app\/verificar-email/, 'Confirmar email'],
  [/^\/app\/onboarding/, 'Bienvenida'],
  [/^\/app\/oposicion\/[^/]+\/ajustes/, 'Ajustes de la oposición'],
  [/^\/app\/oposicion\/[^/]+\/(convocatoria|historial|cambiar)/, 'Convocatoria'],
  [/^\/app\/oposicion\/[^/]+\/noticias/, 'Noticias'],
  [/^\/app\/oposicion\/[^/]+$/, 'Documentos oficiales'],
  [/^\/app\/perfil/, 'Mi perfil'],
  [/^\/app\/preferencias/, 'Notificaciones y avisos'],
  [/^\/app\/retos/, 'Retos'],
  [/^\/app\/soporte/, 'Soporte'],
  [/^\/app\/suscripciones/, 'Suscripción'],
  [/^\/app\/tema\/[^/]+\/\d+/, 'Tema'],
  [/^\/app\/tema\//, 'Temario'],
  [/^\/app\/temario-papel/, 'Temario en papel'],
  [/^\/app\/test\/[^/]+\/resultado/, 'Resultado del test'],
  [/^\/app\/test/, 'Test'],
  [/^\/admin/, 'Administración'],
];

export default function TituloPestana() {
  const ruta = usePathname();
  useEffect(() => {
    const t = TITULOS.find(([r]) => r.test(ruta))?.[1];
    if (t) document.title = `${t} · Oplora`;
  }, [ruta]);
  return null;
}
