'use client';

import { use, useMemo, useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, ClipboardList, Database, Home, Sparkles, Target, Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { elegirConvocatoria } from '@/lib/convocatoria';
import { ConfirmacionInferior } from '@/components/test/SalirTest';
import { borrarEnCurso, claveTest, guardarEnCurso, leerEnCurso, testValido } from '@/lib/enCurso';
import { nPreguntas, cuandoToca } from '@/lib/repaso';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import CargandoTest from '@/components/test/CargandoTest';
import PreguntaTest from '@/components/test/PreguntaTest';


type TestPageProps = {
  params: Promise<{ id: string }>;
};

type Pregunta = {
  id?: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion?: string;
  articulo?: string;
  temaId?: string;
  articuloId?: string;
};

const sinSeguir = (q: string) => { const sp = new URLSearchParams(q); sp.delete('seguir'); return sp.toString(); };

export default function TestPage({ params }: TestPageProps) {
  const router = useRouter();
  const { usuario } = useAuth();
  const searchParams = useSearchParams();
  const { id: oposicionId } = use(params);
  const temasParam = searchParams.get('temas'); // "id1,id2,id3" o null
  const temaIdParam = searchParams.get('temaId'); // "id" único, usado desde la página de tema
  const temasIds = temasParam
    ? temasParam.split(',')
    : (temaIdParam ? [temaIdParam] : []);
  const versionLeyId = searchParams.get('versionLeyId') ?? undefined;
  const modo = searchParams.get('modo') ?? 'rapido';
  const mostrarExplicaciones = searchParams.get('explicaciones') !== 'false';
  const permitirBlancos = searchParams.get('blancos') !== 'false'; // ⭐ movido aquí arriba
  const tiempoPorPregunta = searchParams.get('tiempo');             // ⭐ movido aquí arriba
  const numPreguntas = Number(searchParams.get('n')) || Number(searchParams.get('num')) || 5;
  const nivel = modo === 'primer_reto' ? 1 : usuario?.oposicionActiva?.nivel;
  const queryClient = useQueryClient();
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [seleccionada, setSeleccionada] = useState<number | null>(null);
  const [respondida, setRespondida] = useState(false);
  const [respuestas, setRespuestas] = useState<{
    preguntaId?: string;
    enBlanco?: boolean;
    enunciado: string;
    correcta: boolean;
    temaId?: string;
    articuloId?: string;
    explicacion?: string;
    opciones?: string[];
    indiceCorrecta?: number;
    indiceSeleccionada?: number | null;
  }[]>([]);

  const respuestasRef = useRef(respuestas);
  const bloqueadoRef = useRef(false);
  useEffect(() => {
    respuestasRef.current = respuestas;
  }, [respuestas]);

  // ⭐ Test a medias: `seguir=1` retoma el guardado (lo pone «Seguir» y también esta pantalla al
  // empezar, para que recargar no lo pierda). undefined = aún no se ha mirado.
  const clave = claveTest(usuario?.id);
  const quiereSeguir = searchParams.get('seguir') === '1';
  const [retomado, setRetomado] = useState<any | null | undefined>(undefined);
  const [inicio, setInicio] = useState(() => Date.now()); // con el tiempo de antes ya descontado
  const empezadoRef = useRef(Date.now()); // cuándo se generó (caducidad)
  const terminadoRef = useRef(false);
  const [sinGuardar, setSinGuardar] = useState(false); // almacenamiento lleno o bloqueado
  const [otroAMedias, setOtroAMedias] = useState<any | null>(null); // hay uno empezado: se pregunta antes de pisarlo
  useEffect(() => {
    if (!clave || retomado !== undefined) return;
    const guardado = leerEnCurso<any>(clave);
    const valido = testValido(guardado) && guardado.oposicionId === oposicionId ? guardado : null;
    if (!quiereSeguir && valido && valido.respuestas.length > 0) {
      setOtroAMedias(valido);
      return;
    }
    const g = quiereSeguir ? valido : null;
    if (quiereSeguir && !g) {
      if (guardado && !testValido(guardado)) borrarEnCurso(clave);
      // Ya se terminó (o caducó): no se genera otro sin querer
      router.replace('/app/entrenamiento');
      return;
    }
    if (g) {
      empezadoRef.current = g.desde;
      setInicio(Date.now() - (g.segundos ?? 0) * 1000);
      setRespuestas(g.respuestas);
      respuestasRef.current = g.respuestas;
      setPreguntaActual(g.actual);
      setSeleccionada(g.seleccionada ?? null);
      setRespondida(!!g.respondida);
      bloqueadoRef.current = !!g.respondida;
    }
    setRetomado(g);
  }, [clave, quiereSeguir, retomado, oposicionId, router]);

  const [guardando, setGuardando] = useState(false);
  // ⭐ Si hoy no toca repasar nada, cuándo toca lo próximo
  const [proximoRepaso, setProximoRepaso] = useState<{ dia: string; preguntas: number } | null>(null);

  const { data: preguntasNuevas = [], isLoading, error: errorGenerar } = useQuery<Pregunta[]>({
  queryKey: ['test', oposicionId, modo, numPreguntas, nivel, temasParam, temaIdParam, versionLeyId],
  queryFn: async () => {
    if (modo === 'repaso') {
      const res = await api.post('/test/repaso-inteligente', {
        oposicionId,
        numPreguntas,
      }, { sinHojaSuscripcion: true } as any);
      setProximoRepaso(res.data?.proxima ? { dia: res.data.proxima, preguntas: res.data.preguntasProxima ?? 1 } : null);
      return res.data?.preguntas ?? [];
    }
    const res = await api.post('/test/generar', {
      oposicionId,
      numPreguntas,
      modo,
      nivel,
      temasIds: temasIds.length > 0 ? temasIds : undefined,
      versionLeyId,
    }, { sinHojaSuscripcion: true } as any);
    return res.data;
  },
  enabled: !!usuario && retomado === null,
  // ⭐ Generar un test crea una sesión en el servidor: no se puede volver a pedir
  // por sí solo (antes, al volver a la app desde otra, llegaban preguntas nuevas
  // a mitad del test). Al salir de la pantalla se descarta (gcTime 0).
  staleTime: Infinity,
  gcTime: 0,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  retry: false,
  });

  const preguntas: Pregunta[] = retomado?.preguntas ?? preguntasNuevas;

  // ⭐ movida aquí arriba antes de cualquier return
  const { data: convocatoria } = useQuery({
    // ⭐ la convocatoria del usuario, no la «activa» de la lista (ver lib/convocatoria.ts)
    queryKey: ['convocatoria-test', oposicionId, usuario?.oposicionActiva?.convocatoriaActiva?.id ?? null],
    queryFn: async () => {
      const res = await api.get(`/convocatorias/oposicion/${oposicionId}`);
      const lista = res.data;
      return elegirConvocatoria<any>(lista, usuario, oposicionId);
    },
    enabled: !!usuario,
  });

  const correctas = useMemo(
    () => respuestas.filter((r) => r.correcta && !r.enBlanco).length,
    [respuestas],
  );

  // ⭐ todas las funciones antes de los returns condicionales
  const pregunta = preguntas[preguntaActual];

  const comprobar = (mostrarCorreccion = true) => {
  if (bloqueadoRef.current) return;
  if (seleccionada === null || respondida) return;
  
  // ⭐ Verificar que no hay ya una respuesta para esta pregunta
  const yaRespondida = respuestasRef.current.some(
    (r) => r.preguntaId === pregunta?.id
  );
  if (yaRespondida) return;
  
  bloqueadoRef.current = true;

  setRespuestas((prev) => [
    ...prev,
    {
      preguntaId: pregunta?.id,
      enunciado: pregunta?.enunciado,
      correcta: seleccionada === pregunta?.correcta,
      temaId: pregunta?.temaId,
      articuloId: pregunta?.articuloId,
      explicacion: pregunta?.explicacion,
      opciones: pregunta?.opciones,
      indiceCorrecta: pregunta?.correcta,
      indiceSeleccionada: seleccionada,
      enBlanco: false,
    },
  ]);

  if (mostrarCorreccion) {
    setRespondida(true);
  }
};
  const dejarEnBlanco = (mostrarCorreccion = true) => {
  if (bloqueadoRef.current) return;
  if (respondida) return;

  // ⭐ Verificar que no hay ya una respuesta para esta pregunta
  const yaRespondida = respuestasRef.current.some(
    (r) => r.preguntaId === pregunta?.id
  );
  if (yaRespondida) return;

  bloqueadoRef.current = true;
  // ⭐ En blanco no se corrige lo que hubiera marcado: se quita la marca para que la corrección
  // solo enseñe la respuesta buena (antes pintaba la marcada en verde o rojo).
  setSeleccionada(null);

  setRespuestas((prev) => [
    ...prev,
    {
      preguntaId: pregunta?.id,
      enunciado: pregunta?.enunciado,
      correcta: false,
      enBlanco: true,
      temaId: pregunta?.temaId,
      articuloId: pregunta?.articuloId,
      explicacion: pregunta?.explicacion,
      opciones: pregunta?.opciones,
      indiceCorrecta: pregunta?.correcta,
      indiceSeleccionada: null,
    },
  ]);

  if (mostrarCorreccion) {
    setRespondida(true);
  }
};

  const [errorGuardado, setErrorGuardado] = useState(false);

  const finalizandoRef = useRef(false);
  const esperaResultadoRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (esperaResultadoRef.current) clearTimeout(esperaResultadoRef.current); }, []);
  // ⭐ La pantalla del resultado se descarga mientras se hace el test
  useEffect(() => { router.prefetch(`/app/test/${oposicionId}/resultado`); }, [router, oposicionId]);
  const finalizar = async () => {
    // ⭐ Evita guardar dos veces (p. ej. pulsar "Ver resultados" justo cuando salta el tiempo)
    if (finalizandoRef.current) return;
    finalizandoRef.current = true;
    const todasLasRespuestas = respuestasRef.current;
    setGuardando(true);
    setErrorGuardado(false);
    try {
      const correctasTotal = todasLasRespuestas.filter((r) => r.correcta && !r.enBlanco).length;
      await api.post('/test/resultado', {
        oposicionId,
        totalPreguntas: preguntas.length,
        correctas: correctasTotal,
        tipoTest: modo,
        tiempoSegundos: Math.round((Date.now() - inicio) / 1000),
        detallePreguntas: todasLasRespuestas,
        sesionId: (preguntas[0] as any)?.sesionId,
      });

      irAlResultado();
    } catch (error: any) {
      // ⭐ Ya estaba guardado (se perdió la respuesta, o se terminó en otra pestaña): se enseña el
      // resultado. Antes «Reintentar» fallaba siempre y no había forma de salir de ahí.
      if (error?.response?.data?.motivo === 'ya_entregado') { irAlResultado(); return; }
      // ⭐ Si falla el guardado no dejamos al usuario atascado en la pantalla de carga
      console.error('Error al guardar el resultado del test', error);
      setErrorGuardado(true);
      setGuardando(false);
      finalizandoRef.current = false;
    }
  };

  const irAlResultado = () => {
      terminadoRef.current = true;
      borrarEnCurso(clave);
      queryClient.invalidateQueries({ queryKey: ['limites', usuario?.id] });
      // ⭐ Sin esto la pantalla de resultado podía mostrar primero el test anterior.
      queryClient.invalidateQueries({ queryKey: ['ultimo-resultado'] });
      queryClient.invalidateQueries({ queryKey: ['repaso-estado'] });

      // ⭐ Con los ajustes de este test, para poder hacer otro igual desde el resultado
      const ajustes = modo === 'repaso' || modo === 'primer_reto' ? '' : `&ajustes=${encodeURIComponent(sinSeguir(searchParams.toString()))}`;
      const destino = `/app/test/${oposicionId}/resultado?modo=${modo}${ajustes}`;
      router.replace(destino);
      // ⭐ Si la pantalla del resultado aún no estaba descargada, a veces la navegación no llegaba a
      // completarse y se quedaba en «Corrigiendo test…». El resultado ya está guardado: se abre recargando.
      esperaResultadoRef.current = setTimeout(() => window.location.replace(destino), 1500);
  };

  
 const siguiente = () => {
  if (preguntaActual + 1 >= preguntas.length) {
    finalizar();
    return;
  }
  bloqueadoRef.current = false;
  setPreguntaActual((prev) => prev + 1);
  setSeleccionada(null);
  setRespondida(false);
};

  const getColorOpcion = (idx: number) => {
    if (!respondida) {
      return seleccionada === idx
        ? { bg: 'var(--hx-eef2ff)', border: 'var(--hx-111827)', color: 'var(--hx-111827)' }
        : { bg: 'var(--c-superficie)', border: 'var(--hx-e5e7eb)', color: 'var(--hx-111827)' };
    }
    if (idx === pregunta?.correcta) {
      return { bg: 'var(--hx-dcfce7)', border: 'var(--hx-16a34a)', color: 'var(--hx-14532d)' };
    }
    if (idx === seleccionada) {
      return { bg: 'var(--hx-fee2e2)', border: 'var(--hx-dc2626)', color: 'var(--hx-7f1d1d)' };
    }
    return { bg: 'var(--c-superficie)', border: 'var(--hx-e5e7eb)', color: 'var(--hx-6b7280)' };
  };

  const titulo = modo === 'repaso' ? 'Repaso inteligente'
    : modo === 'primer_reto' ? 'Primer reto'
    : modo === 'tema' ? (temasIds.length > 1 ? 'Test por temas' : 'Test del tema')
    : modo === 'ley' ? 'Test por ley'
    : 'Test';
  const salirDelTest = () => {
    if (temaIdParam) router.back();
    else router.push('/app/entrenamiento');
  };

  // Guardar lo que lleva en cada cambio
  useEffect(() => {
    if (!clave || !preguntas.length || terminadoRef.current) return;
    // Sin explicaciones la respuesta se apunta un instante antes de pasar: se guarda ya en la siguiente
    const hecha = respuestas.length > preguntaActual && !respondida;
    const ultima = preguntaActual + 1 >= preguntas.length;
    const sp = new URLSearchParams(searchParams.toString());
    sp.set('seguir', '1');
    const guardado = guardarEnCurso(clave, {
      oposicionId, titulo, url: `/app/test/${oposicionId}?${sp.toString()}`, desde: empezadoRef.current,
      preguntas, respuestas, total: preguntas.length, contestadas: respuestas.length,
      actual: hecha && !ultima ? preguntaActual + 1 : preguntaActual,
      seleccionada: hecha && !ultima ? null : seleccionada,
      respondida: respondida || (hecha && ultima),
      segundos: Math.round((Date.now() - inicio) / 1000),
    }, empezadoRef.current);
    setSinGuardar(!guardado);
    if (!quiereSeguir) window.history.replaceState(window.history.state, '', `${window.location.pathname}?${sp.toString()}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, preguntas, respuestas, preguntaActual, respondida, seleccionada]);

  // ⭐ returns condicionales AL FINAL, después de todas las funciones
  // ⭐ Ya hay un test empezado: antes se borraba sin avisar al abrir otro
  if (otroAMedias) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--c-bg-dashboard)' }}>
        <ConfirmacionInferior
          abierta
          titulo="Tienes un test a medias"
          texto={`${otroAMedias.titulo} · ${otroAMedias.contestadas} de ${otroAMedias.total} contestadas. Si empiezas otro, se borrará lo que llevas.`}
          textoCancelar="Seguir con él"
          textoConfirmar="Empezar otro"
          onCancelar={() => { const url = otroAMedias.url; setOtroAMedias(null); router.replace(url); }}
          onConfirmar={() => { borrarEnCurso(clave); setOtroAMedias(null); setRetomado(null); }}
        />
      </main>
    );
  }

  if (isLoading || !usuario || retomado === undefined) return <CargandoTest total={numPreguntas} texto={modo === 'repaso' ? 'Buscando lo que toca repasar…' : 'Preparando test…'} />;

  // ⭐ Antes, si el servidor rechazaba el test (límite del plan, etc.) se mostraba
  // "Aún no hay preguntas", como si faltara el banco.
  if (errorGenerar) {
    let motivo: string | undefined;
    let textoError: string | undefined;
    try {
      const datos = (errorGenerar as any)?.response?.data;
      const m = datos?.message;
      if (datos?.motivo) motivo = datos.motivo;
      else if (typeof m === 'string' && m.startsWith('{')) motivo = JSON.parse(m)?.motivo;
      else if (typeof m === 'string') textoError = m;
    } catch { /* sin detalle */ }
    const esLimite = !!motivo && motivo !== 'simulacro_bloqueado';
    // ⭐ Planes de nov 2026: sin suscripción solo el Tema 1 (y sin simulacros ni repaso)
    const esSuscripcion = motivo === 'requiere_suscripcion' || motivo === 'tema_bloqueado' || motivo === 'simulacro_bloqueado';
    return (
      <main style={{ minHeight: '100vh', padding: '24px 18px 96px', display: 'grid', placeItems: 'center', background: 'var(--c-bg-dashboard)' }}>
        <EmptyState
          icon={<Lock size={28} />}
          eyebrow={titulo}
          title={esSuscripcion ? (motivo === 'tema_bloqueado' ? 'Gratis tienes el Tema 1' : 'Incluido en OPLORA') : esLimite ? 'Demasiadas preguntas para un test' : 'No se ha podido preparar el test'}
          description={esSuscripcion
            ? (motivo === 'tema_bloqueado'
              ? 'Sin suscripción puedes practicar el Tema 1 de tu oposición. Con OPLORA, todos los temas sin límite.'
              : 'Este modo de práctica está incluido en OPLORA, junto con todos los temas y simulacros.')
            : esLimite
            ? 'Elige un número menor de preguntas para este test.'
            : textoError ?? 'Inténtalo de nuevo en unos minutos.'}
          actions={
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
              {esSuscripcion && (
                <Button variant="primary" size="lg" style={{ width: '100%' }} onClick={() => router.push('/app/suscripciones')}>
                  Ver OPLORA
                </Button>
              )}
              <Button variant={esSuscripcion ? 'secondary' : 'primary'} size="lg" iconBefore={<Home size={18} />} style={{ width: '100%' }} onClick={() => router.push('/app/entrenamiento')}>
                Volver a Practicar
              </Button>
            </div>
          }
        />
      </main>
    );
  }

  if (preguntas.length === 0) {
    // ⭐ Distinguimos dos casos: (1) esta selección concreta (tema/ley/
    // varios temas) no tiene preguntas, aunque el resto del banco sí las
    // tenga — mensaje corto, sin dar a entender que falta TODO el banco; y
    // (2) el banco global está vacío (test general sin nada cargado) —
    // mensaje con los pasos para cargarlo. La pantalla de selección de test
    // ya avisa antes de llegar aquí, así que este es solo un respaldo si se
    // entra directamente por URL o desde un enlace desactualizado.
    const esSeleccionConcreta = temasIds.length > 0 || !!versionLeyId;

    return (
      <main className="op-app-surface" style={{ minHeight: '100vh', padding: '24px 18px 96px', display: 'grid', placeItems: 'center', background: 'var(--c-bg-dashboard)' }}>
        {modo === 'repaso' ? (
          <EmptyState
            icon={<Target size={28} />}
            eyebrow="Repaso inteligente"
            title={proximoRepaso ? 'Hoy vas al día' : 'Todavía no hay nada que repasar'}
            description={proximoRepaso
              ? `Lo próximo toca ${cuandoToca(proximoRepaso.dia)}: ${nPreguntas(proximoRepaso.preguntas)}. Cada pregunta que fallas vuelve al día siguiente y, si la aciertas, a los 3, 7 y 21 días.`
              : 'Las preguntas que falles o dejes en blanco volverán aquí al día siguiente, hasta que te las sepas.'}
            actions={
              <Button variant="primary" size="lg" iconBefore={<Home size={18} />} style={{ width: '100%' }} onClick={() => router.push('/app/entrenamiento')}>
                Volver a Practicar
              </Button>
            }
          />
        ) : esSeleccionConcreta ? (
          <EmptyState
            icon={<Database size={28} />}
            eyebrow="Practicar"
            title="Sin preguntas para esta selección"
            description="Todavía no hay preguntas cargadas para el tema o la ley que has elegido. Prueba con otra selección mientras se completa el banco."
            actions={
              <Button
                variant="primary"
                size="lg"
                iconBefore={<Home size={18} />}
                style={{ width: '100%' }}
                onClick={() => router.back()}
              >
                Elegir otra opción
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Database size={28} />}
            eyebrow="Practicar"
            title="Aún no hay preguntas para entrenar"
            description="Todavía no hay preguntas cargadas para tu oposición. En cuanto estén, podrás hacer tests desde aquí."
            details={usuario?.rol === 'admin' ? [
              <EmptyStep key="admin" icon={<ClipboardList size={20} />} text="Carga preguntas desde el panel de administración." />,
              <EmptyStep key="temas" icon={<BookOpen size={20} />} text="Vincúlalas a temas o artículos de la oposición." />,
              <EmptyStep key="test" icon={<Sparkles size={20} />} text="Vuelve aquí y OPLORA creará el test automáticamente." />,
            ] : undefined}
            actions={
              <Button
                variant="primary"
                size="lg"
                iconBefore={<Home size={18} />}
                style={{ width: '100%' }}
                onClick={() => router.push('/app/dashboard')}
              >
                Volver al inicio
              </Button>
            }
          />
        )}
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--c-bg-dashboard)' }}>
      {errorGuardado && (
        <div style={{ maxWidth: 560, margin: '0 auto', padding: '12px 1.25rem 0' }}>
        <div style={{
          background: 'var(--hx-fef2f2)', border: '1px solid var(--hx-fecaca)', color: 'var(--hx-991b1b)',
          borderRadius: 12, padding: '12px 14px', marginBottom: 14,
          fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
        }}>
          <span>No se pudo guardar tu resultado. Comprueba tu conexión.</span>
          <button
            onClick={finalizar}
            style={{ background: '#991b1b', color: 'white', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}
          >
            Reintentar
          </button>
        </div>
        </div>
      )}
      {guardando ? (
        <CargandoTest total={preguntas.length} texto="Corrigiendo test…" subtexto="Calculando tu resultado" />
      ) : (
        <PreguntaTest
          preguntas={preguntas}
          preguntaActual={preguntaActual}
          seleccionada={seleccionada}
          setSeleccionada={setSeleccionada}
          respondida={respondida}
          comprobar={comprobar}
          siguiente={siguiente}
          getColorOpcion={getColorOpcion}
          mostrarExplicaciones={mostrarExplicaciones}
          tiempoPorPregunta={tiempoPorPregunta}
          permitirBlancos={permitirBlancos}
          convocatoria={convocatoria}
          dejarEnBlanco={dejarEnBlanco}
          titulo={titulo}
          avisarErrores
          avisoSalir={sinGuardar && respuestas.length ? 'Este dispositivo no deja guardar el test: si sales, perderás lo que llevas.' : respuestas.length ? 'Se guarda lo que llevas: puedes seguir cuando quieras desde Practicar.' : 'Aún no has contestado ninguna pregunta.'}
          onSalir={salirDelTest}
        />
      )}
    </main>
  );
}

function EmptyStep({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--hx-e6f1fb)', color: 'var(--hx-185fa5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ color: 'var(--hx-4b5563)', fontSize: 13, lineHeight: 1.45, fontWeight: 600 }}>
        {text}
      </div>
    </div>
  );
}
