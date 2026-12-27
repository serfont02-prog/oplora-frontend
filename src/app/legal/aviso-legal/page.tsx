import type { Metadata } from 'next';
import { PaginaLegal, Apartado, P, Lista, Li, Enlace } from '@/components/legal/PaginaLegal';
import { TITULAR, NOMBRE_SERVICIO, WEB } from '@/lib/legal';

export const metadata: Metadata = { title: 'Aviso legal' };

export default function AvisoLegalPage() {
  return (
    <PaginaLegal titulo="Aviso legal">
      <Apartado titulo="1. Titular">
        <P>En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI), te informamos de que {NOMBRE_SERVICIO} ({WEB}) es un servicio de:</P>
        <Lista>
          <Li><b>Titular:</b> {TITULAR.nombre}, profesional autónomo</Li>
          <Li><b>NIF:</b> {TITULAR.nif}</Li>
          <Li><b>Domicilio:</b> {TITULAR.domicilio}</Li>
          <Li><b>Email:</b> {TITULAR.email}</Li>
        </Lista>
      </Apartado>

      <Apartado titulo="2. Qué es OPLORA">
        <P>{NOMBRE_SERVICIO} es una aplicación web para preparar oposiciones: temario, tests, flashcards, simulacros, psicotécnicos, duelos entre usuarios y la Liga {NOMBRE_SERVICIO}. Las condiciones de uso y de pago están en las <Enlace href="/legal/condiciones">Condiciones de contratación</Enlace>.</P>
      </Apartado>

      <Apartado titulo="3. Propiedad intelectual">
        <P>Los temarios, apuntes, preguntas, flashcards, simulacros, textos, diseño, logotipo y el software de {NOMBRE_SERVICIO} pertenecen a su titular o se usan con autorización. Puedes usarlos para tu estudio personal dentro de la aplicación. No está permitido copiarlos, descargarlos de forma masiva, distribuirlos, venderlos ni ponerlos a disposición de terceros sin permiso por escrito.</P>
        <P>Los textos de las leyes y normas que se muestran proceden del Boletín Oficial del Estado y otros diarios oficiales, y no están protegidos por derechos de autor.</P>
      </Apartado>

      <Apartado titulo="4. Responsabilidad sobre los contenidos">
        <P>Elaboramos y revisamos los contenidos con cuidado y los actualizamos cuando cambia la normativa, pero pueden contener errores o no reflejar el último cambio publicado. Son material de estudio: la referencia válida son siempre las bases de cada convocatoria y las normas publicadas en los diarios oficiales.</P>
        <P>{NOMBRE_SERVICIO} no garantiza que superes ninguna oposición ni se responsabiliza de las decisiones que tomes basándote en sus contenidos. Si encuentras un error, avísanos desde Contactar con soporte y lo corregiremos.</P>
      </Apartado>

      <Apartado titulo="5. Enlaces a otras webs">
        <P>La aplicación puede enlazar a webs de terceros, como el BOE o las páginas oficiales de cada convocatoria. No controlamos esas webs ni respondemos de su contenido.</P>
      </Apartado>

      <Apartado titulo="6. Ley aplicable">
        <P>Este aviso legal se rige por la ley española. Si eres consumidor, para cualquier conflicto serán competentes los juzgados de tu domicilio.</P>
      </Apartado>
    </PaginaLegal>
  );
}
