import type { Metadata } from 'next';
import { PaginaLegal, Apartado, P, Lista, Li, Enlace } from '@/components/legal/PaginaLegal';
import { NOMBRE_SERVICIO } from '@/lib/legal';
import { VIDEO_PRESENTACION, idVideo } from '@/lib/redes';

export const metadata: Metadata = { title: 'Política de cookies' };

// ⭐ Hoy OPLORA solo usa una cookie técnica (la sesión) y el almacenamiento local del navegador.
// No hay analítica ni publicidad, así que no hace falta pedir consentimiento (art. 22.2 LSSI).
// Si algún día se añade analítica o publicidad, habrá que poner un aviso de cookies con consentimiento.

export default function CookiesPage() {
  return (
    <PaginaLegal titulo="Política de cookies">
      <Apartado titulo="1. Qué son">
        <P>Las cookies son pequeños archivos que una web guarda en tu navegador. El almacenamiento local es algo parecido: datos que la aplicación guarda en tu dispositivo.</P>
      </Apartado>

      <Apartado titulo="2. Qué usamos">
        <P>{NOMBRE_SERVICIO} solo usa elementos técnicos, imprescindibles para que la aplicación funcione:</P>
        <Lista>
          <Li><b>Cookie «token»</b> (propia): mantiene tu sesión iniciada. Dura hasta 30 días o hasta que cierres la sesión.</Li>
          <Li><b>Almacenamiento local</b> (propio): guarda tu sesión y preferencias en este dispositivo, como el modo claro u oscuro, para no pedírtelos cada vez.</Li>
        </Lista>
        <P>No usamos cookies de analítica, de publicidad ni de redes sociales. Por eso no te pedimos consentimiento: la ley exime las cookies técnicas necesarias para darte el servicio que pides (artículo 22.2 de la LSSI).</P>
      </Apartado>

      <Apartado titulo="3. Pagos">
        <P>Cuando pagas, lo haces en la página de Stripe, que usa sus propias cookies para procesar el pago de forma segura y prevenir el fraude. Puedes consultarlas en la <Enlace href="https://stripe.com/es/legal/cookies-policy">política de cookies de Stripe</Enlace>.</P>
      </Apartado>

      {/* ⭐ Solo aparece cuando la portada tiene vídeo (lib/redes.ts) */}
      {idVideo(VIDEO_PRESENTACION) && (
        <Apartado titulo="Vídeo de la portada">
          <P>El vídeo de presentación está en YouTube y no se carga hasta que lo pulsas. Si decides verlo, YouTube (Google) puede guardar sus propias cookies o datos en tu navegador. Puedes consultarlo en la <Enlace href="https://policies.google.com/technologies/cookies?hl=es">información sobre cookies de Google</Enlace>.</P>
        </Apartado>
      )}

      <Apartado titulo="4. Cómo borrarlas">
        <P>Puedes borrar las cookies y el almacenamiento local desde la configuración de tu navegador. Si lo haces, se cerrará tu sesión y tendrás que volver a entrar.</P>
      </Apartado>

      <Apartado titulo="5. Cambios">
        <P>Si en el futuro usamos otro tipo de cookies, actualizaremos esta política y te pediremos el consentimiento cuando sea necesario.</P>
      </Apartado>
    </PaginaLegal>
  );
}
