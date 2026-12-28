'use client';

// ⭐ Este paso (tiempo de estudio) se quitó en dic 2026: el dato no se usaba para nada.
// Se mantiene la ruta para quien se quedara a medias del alta.

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ObjetivoPage() {
  const router = useRouter();
  useEffect(() => { router.replace('/app/onboarding/oposicion'); }, [router]);
  return null;
}
