'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// ⭐ Pantalla antigua sin enlaces: solo redirige. Se puede borrar la carpeta.
export default function CompromisoRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/app/onboarding/oposicion'); }, [router]);
  return null;
}
