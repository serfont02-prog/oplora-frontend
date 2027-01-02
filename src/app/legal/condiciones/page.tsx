import type { Metadata } from 'next';
import { PaginaLegal, Apartado, P, Lista, Li, Destacado, Enlace } from '@/components/legal/PaginaLegal';
import { TITULAR, NOMBRE_SERVICIO } from '@/lib/legal';

export const metadata: Metadata = { title: 'Condiciones de contratación' };

// ⭐ Precios: los mismos que backend/src/pago/planes.ts. Si cambian allí, hay que cambiarlos aquí.

export default function CondicionesPage() {
  return (
    <PaginaLegal titulo="Condiciones de contratación">
      <P>Estas condiciones regulan el uso de {NOMBRE_SERVICIO} y la contratación de sus planes de pago. Las aceptas al crear tu cuenta y, de nuevo, al pagar. Quien presta el servicio es {TITULAR.nombre} (NIF {TITULAR.nif}), con domicilio en {TITULAR.domicilio} y email {TITULAR.email}.</P>

      <Apartado titulo="1. El servicio">
        <P>{NOMBRE_SERVICIO} es una aplicación web para preparar oposiciones: temario, tests, flashcards con repaso, simulacros, psicotécnicos, duelos entre usuarios y la Liga {NOMBRE_SERVICIO}. Los contenidos disponibles dependen de la oposición que prepares.</P>
      </Apartado>

      <Apartado titulo="2. Tu cuenta">
        <Lista>
          <Li>Para registrarte tienes que tener al menos 14 años y dar datos verdaderos. Para contratar un plan de pago tienes que ser mayor de edad o contar con el consentimiento de tus padres o tutores.</Li>
          <Li>Para pagar tienes que confirmar antes tu email con el enlace que te enviamos.</Li>
          <Li>La cuenta es personal: no puedes compartirla ni ceder el acceso a otras personas.</Li>
          <Li>Eres responsable de guardar tu contraseña. Si crees que alguien la conoce, cámbiala y avísanos.</Li>
          <Li>Preparas una oposición cada vez. Durante los 5 primeros días puedes cambiarla sin límite; después tienes un cambio gratis y, a partir de ahí, un cambio cada 30 días. Tu progreso en cada oposición se conserva.</Li>
        </Lista>
      </Apartado>

      <Apartado titulo="3. Prueba gratuita y acceso gratis">
        <P>Al registrarte tienes <b>5 días de prueba con acceso a todo</b>, sin tarjeta y sin compromiso. Cuando termina, si no contratas un plan, sigues teniendo gratis el Tema 1 de tu oposición (temario, tests y flashcards de ese tema). El resto queda bloqueado hasta que contrates un plan.</P>
        <P><b>Lanzamiento gratuito.</b> Mientras la web y la aplicación anuncien que {NOMBRE_SERVICIO} es gratis hasta una fecha, todas las cuentas tienen acceso a todo hasta ese día y no se puede contratar ningún plan. Cuando termina no se cobra nada: se aplica lo dicho en el párrafo anterior. Si te registraste hace menos de 5 días, conservas los que te falten de prueba.</P>
      </Apartado>

      <Apartado titulo="4. Planes y precios">
        <P>Un solo plan, con acceso a todo y sin límites diarios. Los precios incluyen el IVA:</P>
        <Lista>
          <Li><b>1 mes:</b> 9,95 € (pago único)</Li>
          <Li><b>6 meses:</b> 49,95 € (pago único)</Li>
          <Li><b>12 meses:</b> 79,95 € (pago único)</Li>
          <Li><b>Mensual con renovación automática:</b> 9,95 € al mes</Li>
        </Lista>
        <P><b>Pagos únicos.</b> Te dan acceso durante el periodo pagado y <b>no se renuevan solos</b>. Si compras más tiempo antes de que termine, se suma al que ya tenías. Te avisamos en la aplicación 5 días y 1 día antes de que termine.</P>
        <P><b>Mensual con renovación automática.</b> Se cobra cada mes en la misma tarjeta hasta que lo canceles. Puedes cancelarlo cuando quieras desde Perfil → Mi suscripción → Gestionar o cancelar la suscripción: no se te volverá a cobrar y mantendrás el acceso hasta el final del mes ya pagado. No hay permanencia.</P>
        <P><b>Precio de lanzamiento garantizado.</b> Con el mensual automático, mantienes el precio con el que te suscribiste mientras no canceles, aunque el precio suba para quien llegue después.</P>
        <P>Podemos cambiar los precios para las nuevas contrataciones. Los cambios nunca afectan a lo que ya has pagado ni al precio garantizado de tu suscripción mensual activa.</P>
      </Apartado>

      <Apartado titulo="5. Cómo se paga">
        <P>El pago se hace a través de Stripe, con tarjeta u otros métodos que Stripe ofrezca en ese momento (por ejemplo, Bizum en los pagos únicos). {NOMBRE_SERVICIO} no ve ni guarda los datos de tu tarjeta. El acceso se activa en cuanto Stripe confirma el pago, normalmente en unos segundos.</P>
        <P>Recibirás la factura por email. También puedes descargarla en Perfil → Mi suscripción → Ver facturas.</P>
      </Apartado>

      <Apartado titulo="6. Derecho de desistimiento">
        <Destacado>
          Tienes <b>14 días naturales</b> desde la contratación para desistir, sin dar explicaciones.
        </Destacado>
        <P>Al pagar nos pides que el acceso empiece en ese momento. Por eso, si desistes dentro de esos 14 días, te devolvemos lo que pagaste <b>menos la parte proporcional al tiempo de acceso que ya hayas tenido</b> hasta que nos comuniques que desistes (artículo 108.3 del texto refundido de la Ley General para la Defensa de los Consumidores y Usuarios).</P>
        <P><b>Cómo desistir:</b> en la aplicación, desde Perfil → Mi suscripción → Tus pagos → <b>Desistir del contrato</b>. Te enviaremos un justificante por email. También puedes escribirnos a {TITULAR.email} desde el email de tu cuenta, o desde Perfil → Contactar con soporte, diciendo que desistes del contrato. Puedes usar este modelo, aunque no es obligatorio:</P>
        <div style={{ borderLeft: '3px solid var(--c-borde)', paddingLeft: 12, margin: '0 0 10px', fontSize: 13.5 }}>
          <P>A la atención de {TITULAR.nombre}, {TITULAR.domicilio}, {TITULAR.email}:</P>
          <P>Por la presente le comunico que desisto de mi contrato del servicio {NOMBRE_SERVICIO}, contratado el [fecha]. Nombre: [tu nombre]. Email de la cuenta: [tu email]. Fecha: [fecha].</P>
        </div>
        <P>Te devolveremos el dinero en un plazo máximo de 14 días desde que recibamos tu comunicación, por el mismo medio de pago que usaste. Cuando desistes, el acceso de pago termina.</P>
      </Apartado>

      <Apartado titulo="7. Uso correcto">
        <P>No está permitido:</P>
        <Lista>
          <Li>Copiar, descargar de forma masiva, publicar o vender los contenidos de {NOMBRE_SERVICIO}.</Li>
          <Li>Usar programas o métodos automáticos para acceder a la aplicación o extraer su contenido.</Li>
          <Li>Compartir tu cuenta o crear varias cuentas para aprovechar varias veces la prueba gratuita.</Li>
          <Li>Hacer trampas en duelos o en la Liga, o faltar al respeto a otros usuarios (por ejemplo, con el nick o la foto de perfil).</Li>
          <Li>Intentar saltarse la seguridad o los límites del servicio.</Li>
        </Lista>
        <P>Si no se cumplen estas normas, podremos suspender o cerrar la cuenta. Salvo en casos graves, te avisaremos antes y podrás explicarte.</P>
      </Apartado>

      <Apartado titulo="8. Contenidos y disponibilidad">
        <P>Revisamos los contenidos con cuidado y los actualizamos cuando cambia la normativa, pero son material de estudio: la referencia válida son las bases de cada convocatoria y los diarios oficiales. {NOMBRE_SERVICIO} no garantiza que apruebes la oposición.</P>
        <P>Procuramos que la aplicación funcione siempre, pero puede haber paradas por mantenimiento o por fallos ajenos a nosotros. Si un fallo nuestro te impide usar el servicio de pago durante un tiempo importante, escríbenos y lo compensaremos.</P>
      </Apartado>

      <Apartado titulo="9. Darte de baja">
        <P>Puedes borrar tu cuenta cuando quieras desde Ajustes. Si tienes activa la renovación automática, cancélala antes desde Mi suscripción, para que no se te vuelva a cobrar. Borrar la cuenta no da derecho a la devolución del tiempo pagado que no hayas usado, salvo lo dicho sobre el derecho de desistimiento.</P>
      </Apartado>

      <Apartado titulo="10. Cambios en estas condiciones">
        <P>Si cambiamos estas condiciones de forma importante, te avisaremos en la aplicación antes de que se apliquen. Los cambios no afectan a lo que ya has pagado.</P>
      </Apartado>

      <Apartado titulo="11. Ley aplicable y reclamaciones">
        <P>Estas condiciones se rigen por la ley española. Si tienes una queja, escríbenos primero a {TITULAR.email}: intentaremos resolverla cuanto antes. Si eres consumidor, para cualquier conflicto serán competentes los juzgados de tu domicilio, y también puedes acudir a los servicios de consumo de tu comunidad autónoma.</P>
        <P>El tratamiento de tus datos se explica en la <Enlace href="/legal/privacidad">Política de privacidad</Enlace>.</P>
      </Apartado>
    </PaginaLegal>
  );
}
