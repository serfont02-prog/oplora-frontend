import type { Metadata } from 'next';
import { PaginaLegal, Apartado, P, Lista, Li, Enlace } from '@/components/legal/PaginaLegal';
import { TITULAR, NOMBRE_SERVICIO } from '@/lib/legal';

export const metadata: Metadata = { title: 'Política de privacidad' };

export default function PrivacidadPage() {
  return (
    <PaginaLegal titulo="Política de privacidad">
      <P>Esta política explica qué datos personales tratamos cuando usas {NOMBRE_SERVICIO}, para qué y qué derechos tienes, conforme al Reglamento General de Protección de Datos (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).</P>

      <Apartado titulo="1. Responsable del tratamiento">
        <Lista>
          <Li><b>Responsable:</b> {TITULAR.nombre}</Li>
          <Li><b>NIF:</b> {TITULAR.nif}</Li>
          <Li><b>Domicilio:</b> {TITULAR.domicilio}</Li>
          <Li><b>Email para temas de privacidad:</b> {TITULAR.email}</Li>
        </Lista>
      </Apartado>

      <Apartado titulo="2. Qué datos tratamos">
        <Lista>
          <Li><b>Datos de tu cuenta:</b> nombre, apellidos (si los das), nick, email y contraseña. La contraseña se guarda cifrada: nadie, ni siquiera nosotros, puede verla.</Li>
          <Li><b>Foto de perfil</b>, si decides subir una.</Li>
          <Li><b>Tu actividad de estudio:</b> oposición y convocatoria que preparas, tests, respuestas, flashcards y repasos, simulacros, progreso, notas y subrayados, puntos, nivel y racha.</Li>
          <Li><b>Apuntes que subas</b> a la aplicación, que solo ves tú.</Li>
          <Li><b>Duelos y Liga:</b> tus resultados y tu participación.</Li>
          <Li><b>Pagos:</b> plan contratado, importe, fecha e identificadores de Stripe. Los datos de tu tarjeta los trata Stripe directamente: {NOMBRE_SERVICIO} no los ve ni los guarda.</Li>
          <Li><b>Soporte:</b> los mensajes que nos envíes.</Li>
          <Li><b>Datos técnicos:</b> registros de acceso y de errores del servidor (por ejemplo, dirección IP y fecha), necesarios para la seguridad y el funcionamiento.</Li>
        </Lista>
        <P><b>Lo que ven otros usuarios:</b> en los duelos, la Liga y las clasificaciones, los demás usuarios ven tu nick, tu foto o avatar, tu nivel y tus puntuaciones. Nunca ven tu email ni tu nombre completo.</P>
      </Apartado>

      <Apartado titulo="3. Para qué los usamos y con qué base legal">
        <Lista>
          <Li><b>Darte el servicio</b> (tu cuenta, el estudio, tu progreso, los duelos y la Liga) y los avisos dentro de la aplicación. Base: la ejecución del contrato que aceptas al registrarte (art. 6.1.b RGPD).</Li>
          <Li><b>Cobrar y emitir facturas.</b> Base: la ejecución del contrato y el cumplimiento de obligaciones legales, fiscales y contables (art. 6.1.b y 6.1.c RGPD).</Li>
          <Li><b>Enviarte correos del servicio</b>, como recuperar la contraseña, invitaciones que tú pidas o avisos sobre tu cuenta. Base: la ejecución del contrato.</Li>
          <Li><b>Atenderte en soporte.</b> Base: la ejecución del contrato y nuestro interés legítimo en ayudarte.</Li>
          <Li><b>Seguridad y prevención de abusos</b> (por ejemplo, limitar intentos de acceso). Base: nuestro interés legítimo en proteger el servicio y a sus usuarios (art. 6.1.f RGPD).</Li>
        </Lista>
        <P>No enviamos publicidad por correo sin tu consentimiento, no vendemos tus datos y no tomamos decisiones automatizadas que te afecten de forma significativa.</P>
      </Apartado>

      <Apartado titulo="4. Cuánto tiempo los guardamos">
        <P>Mientras tengas la cuenta. Si la borras (desde Ajustes), eliminamos o anonimizamos tus datos y los archivos que hayas subido. Solo conservamos, bloqueado, lo que la ley nos obliga a guardar, como los datos de pagos y facturas, durante los plazos legales (normalmente entre 4 y 6 años). Los registros técnicos se conservan poco tiempo y se borran de forma periódica.</P>
      </Apartado>

      <Apartado titulo="5. Quién más trata tus datos">
        <P>Para funcionar usamos proveedores que tratan datos por cuenta nuestra (encargados del tratamiento), con contratos que les obligan a protegerlos:</P>
        <Lista>
          <Li><b>Railway</b>: servidores y base de datos.</Li>
          <Li><b>Vercel</b>: alojamiento de la web.</Li>
          <Li><b>Supabase</b>: almacenamiento de archivos (fotos de perfil y apuntes).</Li>
          <Li><b>Resend</b>: envío de correos.</Li>
          <Li><b>Stripe</b> (Stripe Payments Europe, Ltd., Irlanda): cobros. Stripe trata además los datos de pago como responsable independiente, según su propia política de privacidad.</Li>
        </Lista>
        <P>Algunos de estos proveedores tienen servidores en Estados Unidos. En esos casos, la transferencia se hace con las garantías que exige el RGPD: el Marco de Privacidad de Datos UE-EE. UU. o cláusulas contractuales tipo aprobadas por la Comisión Europea.</P>
        <P>No cedemos tus datos a nadie más, salvo obligación legal (por ejemplo, a la Agencia Tributaria o a jueces y tribunales).</P>
      </Apartado>

      <Apartado titulo="6. Tus derechos">
        <P>Puedes pedir el acceso a tus datos, su rectificación o supresión, oponerte a su tratamiento o pedir que se limite, y la portabilidad de tus datos. Escríbenos a {TITULAR.email} desde el email de tu cuenta. Te responderemos en el plazo máximo de un mes.</P>
        <P>Muchos datos puedes cambiarlos tú mismo en Perfil y Ajustes, y también puedes borrar tu cuenta desde Ajustes.</P>
        <P>Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos (<Enlace href="https://www.aepd.es">www.aepd.es</Enlace>).</P>
      </Apartado>

      <Apartado titulo="7. Menores de edad">
        <P>Para registrarte tienes que tener al menos 14 años. Para contratar un plan de pago tienes que ser mayor de edad o contar con el consentimiento de tus padres o tutores.</P>
      </Apartado>

      <Apartado titulo="8. Seguridad">
        <P>Aplicamos medidas técnicas y organizativas para proteger tus datos: conexiones cifradas, contraseñas cifradas, accesos restringidos y copias de seguridad.</P>
      </Apartado>

      <Apartado titulo="9. Cambios en esta política">
        <P>Si cambiamos esta política de forma importante, te avisaremos en la aplicación antes de que el cambio se aplique.</P>
      </Apartado>
    </PaginaLegal>
  );
}
