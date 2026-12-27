// ⭐ Datos del titular para las páginas legales (aviso legal, privacidad, cookies y condiciones).
// Rellena aquí tus datos una sola vez: se usan en todas las páginas de /legal.
// Mientras sigan entre corchetes, las páginas los muestran tal cual (y Stripe no aceptará la web).

export const TITULAR = {
  nombre: '[NOMBRE Y APELLIDOS]',
  nif: '[NIF]',
  domicilio: '[DOMICILIO COMPLETO: CALLE, NÚMERO, CÓDIGO POSTAL, LOCALIDAD Y PROVINCIA]',
  email: '[EMAIL DE CONTACTO]',
};

export const NOMBRE_SERVICIO = 'OPLORA';
export const WEB = 'https://oplora-frontend.vercel.app';

// Versión de las condiciones y la privacidad. Si cambian de forma importante, sube la fecha aquí
// y en backend/src/common/legal.ts: queda guardada la versión que aceptó cada usuario.
export const VERSION_LEGAL = '2026-12-27';
export const FECHA_LEGAL = '27 de diciembre de 2026';

export const PAGINAS_LEGALES = [
  { href: '/legal/aviso-legal', titulo: 'Aviso legal' },
  { href: '/legal/privacidad', titulo: 'Política de privacidad' },
  { href: '/legal/cookies', titulo: 'Política de cookies' },
  { href: '/legal/condiciones', titulo: 'Condiciones de contratación' },
] as const;
