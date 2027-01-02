import type { Metadata } from 'next';
import Link from 'next/link';
import LogoOplora from '@/components/marca/LogoOplora';
import PreguntaPrueba from '@/components/portada/PreguntaPrueba';
import { NIVELES } from '@/lib/niveles';
import { getOploUrl } from '@/lib/oplo';
import { PAGINAS_LEGALES } from '@/lib/legal';
import { diaFinLanzamiento } from '@/lib/lanzamiento';
import VideoPresentacion from '@/components/portada/VideoPresentacion';
import { INSTAGRAM, YOUTUBE, VIDEO_PRESENTACION, idVideo } from '@/lib/redes';
import s from '@/components/portada/portada.module.css';

// ⭐ Portada pública de oplora.es. A quien ya tiene la sesión abierta, proxy.ts lo lleva a su Inicio.
// Los precios son los de backend/src/pago/planes.ts: si cambian allí, hay que cambiarlos también aquí
// y en app/app/suscripciones/page.tsx.

// Durante el lanzamiento gratuito cambian los botones, el bloque de precios y dos preguntas (lib/lanzamiento.ts).

const DESCRIPCION = 'Temario, leyes, test, flashcards y simulacros para preparar Policía Nacional y Administrativo del Estado.';

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const gratisHasta = await diaFinLanzamiento();
  const description = `${DESCRIPCION} ${gratisHasta ? `Gratis hasta el ${gratisHasta}` : 'Pruébalo 5 días gratis'}, sin tarjeta.`;
  return {
    title: { absolute: 'Oplora · Prepara tu oposición' },
    description,
    alternates: { canonical: '/' },
    openGraph: { type: 'website', locale: 'es_ES', siteName: 'Oplora', url: '/', title: 'Oplora · Prepara tu oposición', description },
  };
}

const OPOSICIONES = [
  {
    nombre: 'Policía Nacional',
    cuerpo: 'Escala Básica',
    puntos: ['Los 45 temas, enlazados con sus leyes', 'Más de 5.000 preguntas con 3 opciones, como en el examen', '2.000 psicotécnicos, también con figuras'],
  },
  {
    nombre: 'Administrativo del Estado',
    cuerpo: 'Cuerpo General Administrativo, C1',
    puntos: ['Los 45 temas, enlazados con sus leyes', 'Más de 2.700 preguntas con 4 opciones, como en el examen', 'La parte de informática: Windows, Word, Excel, Access y Outlook'],
  },
];

// ⭐ Las que se están preparando. Al publicar una, quítala de aquí y añádela arriba.
const PROXIMAS = ['Guardia Civil', 'Auxiliar Administrativo del Estado', 'Administrativo de la Seguridad Social'];

const ACTIVIDADES = [
  {
    clase: s.estudiar,
    titulo: 'Estudia el tema y la ley a la vez',
    texto: 'Cada tema lleva sus apuntes y los artículos que entran. Desde el artículo puedes hacer un test, subrayar, tomar notas o escucharlo.',
    imagen: '/portada/estudiar.webp',
    alt: 'Pantalla de un tema, con sus apuntes y los artículos de la Constitución que entran en él',
  },
  {
    clase: s.practicar,
    titulo: 'Practica y repasa lo que fallas',
    texto: 'Haz test por temas, simulacros con el tiempo y la penalización de tu examen, y flashcards. Las preguntas que fallas vuelven a salir en tu repaso.',
    imagen: '/portada/practicar.webp',
    alt: 'Pantalla Practicar, con el porcentaje de acierto y el acceso a test, flashcards, repaso y simulacros',
  },
  {
    clase: s.competir,
    titulo: 'Mídete con otros opositores',
    texto: 'Reta a quien quieras a un duelo. Y cada fin de semana, juega la jornada de la Liga: los mejores de cada división ascienden a fin de mes.',
    imagen: '/portada/retos.webp',
    alt: 'Pantalla Retos, con los duelos ganados y la jornada abierta de la Liga',
  },
];

const PLANES = [
  { nombre: '1 mes', precio: '9,95 €', detalle: 'Para probarlo con calma' },
  { nombre: '6 meses', precio: '49,95 €', detalle: 'Sale a 8,33 € al mes' },
  { nombre: '12 meses', precio: '79,95 €', detalle: 'Sale a 6,66 € al mes', mejor: true },
];

const DUDAS_PAGO = [
  ['¿Qué pasa cuando acaban los 5 días?', 'No se te cobra nada, porque no pedimos tarjeta. Tu cuenta y tu progreso se quedan, y el Tema 1 de tu oposición sigue siendo gratis.'],
  ['¿Se renueva sola?', 'Los pagos de 1, 6 y 12 meses, no: te avisamos en la app antes de que terminen. Si prefieres olvidarte, hay una opción mensual de 9,95 € que se renueva con tarjeta y se cancela cuando quieras.'],
];

const DUDAS = [
  ['¿Cómo os enteráis de los cambios de ley?', 'Revisamos el BOE y actualizamos el temario, los test y las flashcards. Cuando cambia una ley de tu temario, te avisamos en la app.'],
  ['¿Las preguntas son de exámenes oficiales?', 'Las hay de los dos tipos: preguntas nuestras, hechas a partir de las leyes y del temario, y exámenes oficiales de convocatorias anteriores.'],
  ['¿Tengo que descargar algo?', 'No. Oplora funciona en el navegador del móvil, de la tableta y del ordenador, con la misma cuenta. Todavía no está en Google Play ni en el App Store.'],
];

export default async function Portada() {
  const video = idVideo(VIDEO_PRESENTACION);
  const gratisHasta = await diaFinLanzamiento();
  const boton = gratisHasta ? 'Empezar gratis' : 'Probar 5 días gratis';
  const dudas = [
    ...(gratisHasta
      ? [[`¿Qué pasa después del ${gratisHasta}?`, 'No se te cobra nada, porque no pedimos tarjeta. Tu cuenta y tu progreso se quedan, y el Tema 1 de tu oposición sigue siendo gratis. Para seguir con todo lo demás habrá planes desde 6,66 € al mes.']]
      : DUDAS_PAGO),
    ...DUDAS,
  ];
  return (
    <div className={s.pagina}>
      <header className={s.cabecera}>
        <Link href="/" aria-label="Oplora, portada"><LogoOplora alto={36} /></Link>
        <nav className={s.accesos} aria-label="Tu cuenta">
          <Link href="/app/login" className={s.entrar}>Entrar</Link>
          <Link href="/app/registro" className={`${s.boton} ${s.botonPequeno}`}>Crear cuenta</Link>
        </nav>
      </header>

      <main>
        <section className={s.hero}>
          <div>
            <h1>Todo lo que entra en tu oposición, en una sola app</h1>
            <p className={s.entradilla}>Temario, leyes, test, flashcards y simulacros, conectados entre sí. Para Policía Nacional y Administrativo del Estado.</p>
            <Link href="/app/registro" className={s.boton}>{boton}</Link>
            <p className={s.letraPequena}>{gratisHasta ? <><b>Gratis hasta el {gratisHasta}.</b> Sin tarjeta.</> : 'Sin tarjeta. Tardas un minuto en empezar.'}</p>
          </div>
          <PreguntaPrueba />
        </section>

        {video && <VideoPresentacion id={video} />}

        <section className={s.bloque} aria-labelledby="oposiciones">
          <h2 id="oposiciones">Elige tu oposición</h2>
          <div className={s.oposiciones}>
            {OPOSICIONES.map((o) => (
              <article key={o.nombre} className={s.oposicion}>
                <h3>{o.nombre}</h3>
                <p className={s.cuerpo}>{o.cuerpo}</p>
                <ul>{o.puntos.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
            ))}
          </div>
          <div className={s.proximas}>
            <h3>Próximamente</h3>
            <ul>{PROXIMAS.map((o) => <li key={o}>{o}</li>)}</ul>
            <p>Y después, más. Las anunciamos en <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a> y <a href={YOUTUBE} target="_blank" rel="noopener noreferrer">YouTube</a>.</p>
          </div>
        </section>

        {ACTIVIDADES.map((a) => (
          <section key={a.titulo} className={`${s.franja} ${a.clase}`}>
            <div className={s.franjaDentro}>
              <div className={s.franjaTexto}>
                <h2>{a.titulo}</h2>
                <p>{a.texto}</p>
              </div>
              <div className={s.movil}><img src={a.imagen} alt={a.alt} width={640} height={1296} loading="lazy" /></div>
            </div>
          </section>
        ))}

        <section className={s.bloque} aria-labelledby="oplo">
          <h2 id="oplo">Oplo crece contigo</h2>
          <p className={s.subtitulo}>Ganas puntos cada vez que practicas. Con ellos, Oplo sube de nivel: de Aspirante a Leyenda.</p>
          <ol className={s.niveles}>
            {NIVELES.map((n) => (
              <li key={n.nivel}>
                <img src={getOploUrl(n.nivel)} alt="" width={120} height={120} loading="lazy" />
                <span>{n.nombre}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.bloque} aria-labelledby="precio" id="precio-seccion">
          {gratisHasta ? (
            <>
              <h2 id="precio">Todo gratis hasta el {gratisHasta}</h2>
              <p className={s.subtitulo}>Estamos de lanzamiento. Tienes el temario completo, los test, los simulacros y la Liga, sin límites y sin dar tu tarjeta.</p>
            </>
          ) : (
            <>
              <h2 id="precio">Todo incluido. Tú eliges el tiempo</h2>
              <p className={s.subtitulo}>Precio de lanzamiento, con IVA. Pagas con tarjeta o Bizum y no se renueva solo.</p>
              <div className={s.planes}>
                {PLANES.map((p) => (
                  <div key={p.nombre} className={`${s.plan} ${p.mejor ? s.planMejor : ''}`}>
                    <p className={s.planNombre}>{p.nombre}{p.mejor && <span>Mejor precio</span>}</p>
                    <p className={s.planPrecio}>{p.precio}</p>
                    <p className={s.planDetalle}>{p.detalle}</p>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className={s.centrado}>
            <Link href="/app/registro" className={s.boton}>{boton}</Link>
            <p className={s.letraPequena}>{gratisHasta ? 'Pruébala y cuéntanos qué mejorarías.' : 'Primero lo pruebas. Si te convence, eliges.'}</p>
          </div>
        </section>

        <section className={`${s.bloque} ${s.instalar}`} aria-labelledby="instalar">
          <h2 id="instalar">Llévala en tu móvil</h2>
          <div className={s.pasos}>
            <div>
              <h3>iPhone</h3>
              <p>Abre oplora.es en Safari, toca Compartir y elige «Añadir a pantalla de inicio».</p>
            </div>
            <div>
              <h3>Android</h3>
              <p>Abre oplora.es en Chrome, toca el menú de los tres puntos y elige «Añadir a pantalla de inicio».</p>
            </div>
          </div>
        </section>

        <section className={s.bloque} aria-labelledby="dudas">
          <h2 id="dudas">Preguntas frecuentes</h2>
          <div className={s.dudas}>
            {dudas.map(([p, r]) => (
              <details key={p}>
                <summary>{p}</summary>
                <p>{r}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className={s.pie}>
        <LogoOplora alto={30} colorTexto="#FFFFFF" />
        <nav aria-label="Información legal y redes">
          {PAGINAS_LEGALES.map((p) => <Link key={p.href} href={p.href}>{p.titulo}</Link>)}
          <a href={YOUTUBE} target="_blank" rel="noopener noreferrer">YouTube</a>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
        </nav>
      </footer>
    </div>
  );
}
