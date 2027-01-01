'use client';

// ⭐ Duelo de flashcards, con el mismo diseño que los duelos de test y de psicotécnicos (dic 2026):
// portada, tarjetas de verdadero o falso y, al terminar, el resultado con la revisión de cada una
// (antes no se podía ver en qué habías fallado). Lo contestado se guarda para poder seguir.

import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { quedaPlazo } from '@/lib/fechas';
import { borrarEnCurso, claveDuelo, guardarEnCurso, HORAS_DUELO, leerEnCurso, useGuardiaAtras } from '@/lib/enCurso';
import { ArrowLeft, Ban, BookOpen, Check, Clock, Crown, Handshake, Hourglass, Layers, ListChecks, Loader2, RotateCcw, X } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { DueloReto } from '@/app/app/retos/page';
import { ConfirmacionInferior } from '@/components/test/SalirTest';
import CargandoTest from '@/components/test/CargandoTest';
import ResultadoDuelo, { RevisionDuelo } from '@/components/retos/ResultadoDuelo';
import { TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, COLOR_FC, COLOR_FC_BG } from '@/styles/tokens';

const BG_APP = 'var(--c-bg-retos)';
const SOMBRA = 'var(--c-sombra)';

type EstadoFCReto = 'intro' | 'jugando' | 'resultado';

function Cabecera({ titulo, sub, onVolver }: { titulo: string; sub?: string; onVolver: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
      <button
        onClick={onVolver}
        aria-label="Volver a retos"
        style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
      >
        <ArrowLeft size={18} color={TEXT_PRIMARY} />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: TEXT_PRIMARY }}>{titulo}</div>
        {sub && <div style={{ fontSize: 12, color: TEXT_SECONDARY, marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</div>}
      </div>
    </div>
  );
}

function Contenedor({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 40 }}>
      <style>{`@keyframes oplora-girar { to { transform: rotate(360deg); } } @keyframes oplora-aparecer { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }`}</style>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem' }}>{children}</div>
    </div>
  );
}

export default function RetoFCDetallePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { usuario, cargando } = useAuth();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const directo = searchParams.get('directo') === 'true';
  const volver = () => router.push('/app/retos');
  const [confirmarSalir, setConfirmarSalir] = useState(false);

  const [estado, setEstado] = useState<EstadoFCReto>(directo ? 'jugando' : 'intro');
  const [indice, setIndice] = useState(0);
  const [tiempoInicioTarjeta, setTiempoInicioTarjeta] = useState(0);
  const [tiempoInicioReto, setTiempoInicioReto] = useState(0);
  // ⭐ El servidor mide el tiempo del duelo (desempate) desde aquí; solo cuenta la primera vez.
  // ⭐ Auditoría M2: las tarjetas solo llegan después de «Empezar», así que se espera a que el
  // servidor lo apunte y se vuelve a pedir el duelo. Si falla, se vuelve a la portada del duelo.
  const avisarInicio = async () => {
    try {
      await api.post(`/duelos/fc/${id}/empezar`);
    } catch {
      setEstado('intro');
      return;
    }
    await refetchRetos();
  };
  const [respuestas, setRespuestas] = useState<{ flashcardId: string; respuesta: boolean; tiempoRespuesta: number }[]>([]);
  const [resultadoFinal, setResultadoFinal] = useState<{ aciertos: number; fallos: number; tiempoTotal: number; posicion: number | null } | null>(null);
  const yaEnviado = useRef(false);

  useEffect(() => {
    if (!cargando && !usuario) router.push('/app/login');
  }, [usuario, cargando, router]);

  // ⭐ Lo contestado se guarda en este dispositivo para seguir por la tarjeta que tocaba
  const clave = claveDuelo(usuario?.id, id);
  const [aMedias, setAMedias] = useState(false);
  useEffect(() => { setAMedias(!!leerEnCurso(clave)); }, [clave]);
  const inicioRef = useRef(0);
  const retomar = () => {
    const g = leerEnCurso<any>(clave);
    const hechas = g?.respuestas ?? [];
    inicioRef.current = g?.inicio ?? Date.now();
    setRespuestas(hechas);
    setIndice(hechas.length);
    setTiempoInicioReto(inicioRef.current);
    setTiempoInicioTarjeta(Date.now());
    avisarInicio();
  };

  useEffect(() => {
    if (usuario && directo && estado === 'jugando' && tiempoInicioReto === 0) retomar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario, directo, estado, tiempoInicioReto]);

  const { data: misRetosFC = [], isLoading, refetch: refetchRetos } = useQuery({
    queryKey: ['mis-retos-fc'],
    queryFn: async () => {
      const res = await api.get('/flashcards/mis-retos');
      return res.data;
    },
    enabled: !!usuario,
  });

  const reto = misRetosFC.find((r: any) => r.id === id);
  const flashcards: any[] = reto?.flashcards ?? [];
  const fc = flashcards[indice];

  const miResultado = reto?.resultados?.find((r: any) => r.usuario?.id === (usuario as any)?.id);
  const rivalResultado = reto?.resultados?.find((r: any) => r.usuario?.id !== (usuario as any)?.id);
  const rivalUsuario = reto?.retador?.id === (usuario as any)?.id ? reto?.retado : reto?.retador;
  const yaCompleto = !!miResultado?.completado;

  useEffect(() => {
    if (reto && yaCompleto && estado !== 'resultado') {
      setEstado('resultado');
    }
  }, [reto, yaCompleto, estado]);

  // ⭐ Un reto caducado no se puede jugar, ni siquiera entrando por una alerta con ?directo=true.
  const caducadoSinJugar = !!reto && !yaCompleto && (reto.estado === 'expirado' || (!!reto.fechaFin && new Date(reto.fechaFin).getTime() < Date.now()));
  useEffect(() => {
    if (caducadoSinJugar && estado === 'jugando') setEstado('intro');
  }, [caducadoSinJugar, estado]);

  const completar = useMutation({
    mutationFn: async (respuestasFinal: typeof respuestas) => {
      const res = await api.post(`/flashcards/reto/${id}/completar`, { respuestas: respuestasFinal });
      return res.data;
    },
    onSuccess: (data) => {
      borrarEnCurso(clave);
      setResultadoFinal({
        aciertos: data.aciertos,
        fallos: data.fallos,
        tiempoTotal: data.tiempoTotal,
        posicion: data.posicion ?? null,
      });
      queryClient.invalidateQueries({ queryKey: ['mis-retos-fc'] });
      queryClient.invalidateQueries({ queryKey: ['pendientes-fc'] });
      queryClient.invalidateQueries({ queryKey: ['stats-fc'] });
      setEstado('resultado');
    },
  });

  // ⭐ Revancha igual que en test: nuevo duelo contra el mismo rival (con mensaje opcional).
  const enviarRevancha = useMutation({
    mutationFn: async () => {
      const res = await api.post('/flashcards/duelo', {
      retadoNickOEmail: rivalUsuario?.nick ?? rivalUsuario?.email,
      oposicionId: reto?.oposicion?.id,
      numFC: flashcards.length,
      temaId: reto?.tema?.id,
      horasPlazo: 48,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mis-retos-fc'] });
      router.push('/app/retos');
    },
  });

  const empezar = () => {
    setEstado('jugando');
    retomar();
  };

  // ⭐ Corrección en servidor (como test): se envía lo contestado y se pasa a la siguiente
  // tarjeta directamente, sin autoevaluación ni pantalla intermedia.
  const responder = (respuesta: boolean) => {
    if (!fc || completar.isPending || yaEnviado.current) return;
    const tiempoRespuesta = Date.now() - tiempoInicioTarjeta;
    const nuevas = [...respuestas, { flashcardId: fc.id, respuesta, tiempoRespuesta }];
    if (indice + 1 >= flashcards.length) {
      // La última no se apunta hasta que el servidor la acepta: si falla el envío, se vuelve a pulsar
      yaEnviado.current = true;
      // Si falla se vuelve a pedir el duelo: si en realidad ya estaba guardado, sale el resultado
      completar.mutate(nuevas, { onError: () => { yaEnviado.current = false; refetchRetos(); } });
    } else {
      setRespuestas(nuevas);
      guardarEnCurso(clave, { respuestas: nuevas, inicio: inicioRef.current }, inicioRef.current, HORAS_DUELO);
      setIndice((i) => i + 1);
      setTiempoInicioTarjeta(Date.now());
    }
  };

  const salirDeVerdad = useGuardiaAtras(estado === 'jugando' && !completar.isPending, () => setConfirmarSalir(true));

  if (cargando || !usuario) return null;

  if (isLoading) {
    return (
      <Contenedor>
        <Cabecera titulo="Duelo de flashcards" onVolver={volver} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '3rem 0', fontSize: 13, color: TEXT_SECONDARY }}>
          <Loader2 size={18} color={COLOR_FC} style={{ animation: 'oplora-girar 0.8s linear infinite' }} /> Cargando duelo…
        </div>
      </Contenedor>
    );
  }

  if (!reto) {
    return (
      <Contenedor>
        <Cabecera titulo="Duelo de flashcards" onVolver={volver} />
        <div style={{ background: 'var(--c-superficie)', borderRadius: 24, boxShadow: SOMBRA, padding: '2rem 1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY, marginBottom: 6 }}>No hemos encontrado este duelo</div>
          <div style={{ fontSize: 13, color: TEXT_SECONDARY, marginBottom: 16, lineHeight: 1.5 }}>Puede que lo hayan cancelado o que ya no esté disponible.</div>
          <button onClick={volver} style={{ width: '100%', padding: 12, background: 'var(--hxbg-0f172a)', color: 'var(--c-primario-texto)', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Ir a retos</button>
        </div>
      </Contenedor>
    );
  }

  const total = flashcards.length;
  const nombreRival = rivalUsuario?.nick ?? rivalUsuario?.nombre ?? 'tu rival';
  const meRetaron = !!reto.retador && reto.retador.id !== (usuario as any)?.id;
  const ambito = reto.tema ? `Tema ${reto.tema.numero}${reto.tema.titulo ? ` · ${reto.tema.titulo}` : ''}` : 'Toda la oposición';

  // Forma "participaciones" para reutilizar el marcador de los duelos de test
  const participante = (u: any) => {
    const x = reto.resultados?.find((y: any) => y.usuario?.id === u?.id);
    return {
      id: u?.id,
      usuario: u,
      completado: !!x?.completado,
      porcentaje: x?.completado && total ? Math.round(((x.aciertos ?? 0) / total) * 100) : null,
      posicion: x?.posicion ?? null,
    };
  };
  const retoMarcador = { ...reto, creador: reto.retador, participaciones: [participante(reto.retador), participante(reto.retado)] };

  /* ─────────────── INTRO ─────────────── */
  if (estado === 'intro') {
    const filas = [
      { icono: BookOpen, label: 'Contenido', valor: ambito },
      { icono: ListChecks, label: 'Flashcards', valor: `${total} de verdadero o falso` },
      ...(!caducadoSinJugar && reto.fechaFin ? [{ icono: Clock, label: 'Plazo', valor: quedaPlazo(reto.fechaFin) }] : []),
    ];
    return (
      <Contenedor>
        <Cabecera titulo="Duelo de flashcards" sub={`Contra ${nombreRival}`} onVolver={volver} />
        <div style={{ background: 'var(--c-superficie)', borderRadius: 24, boxShadow: SOMBRA, padding: '22px 18px 18px', textAlign: 'center', animation: 'oplora-aparecer 0.25s ease' }}>
          <span style={{ width: 60, height: 60, borderRadius: 18, background: COLOR_FC_BG, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
            <Layers size={28} color={COLOR_FC} />
          </span>
          <div style={{ fontSize: 18, fontWeight: 700, color: TEXT_PRIMARY, lineHeight: 1.3 }}>
            {meRetaron ? `${reto.retador.nick ?? reto.retador.nombre} te ha retado` : `Has retado a ${nombreRival}`}
          </div>
          <div style={{ fontSize: 13, color: TEXT_SECONDARY, marginTop: 4 }}>Gana quien acierte más. Si empatáis, el más rápido.</div>
          {meRetaron && reto.mensaje && (
            <div style={{ background: 'var(--hx-f8fafc)', borderRadius: 14, padding: '10px 14px', fontSize: 13, color: TEXT_PRIMARY, lineHeight: 1.5, marginTop: 14, textAlign: 'left', overflowWrap: 'anywhere' }}>
              “{reto.mensaje}”
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 14, textAlign: 'left' }}>
            {filas.map((f, i) => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 2px', borderTop: i ? '1px solid var(--hx-eef0f3)' : 'none' }}>
                <f.icono size={16} color={COLOR_FC} />
                <span style={{ flex: 1, fontSize: 13, color: TEXT_SECONDARY }}>{f.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, textAlign: 'right', maxWidth: '60%' }}>{f.valor}</span>
              </div>
            ))}
          </div>
          <div style={{ background: 'var(--hx-f8fafc)', borderRadius: 16, padding: 14, marginTop: 10 }}>
            <DueloReto reto={retoMarcador} usuarioActual={usuario} tipo="fc" />
          </div>
          <div style={{ marginTop: 16 }}>
            {caducadoSinJugar ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13, color: 'var(--hx-b91c1c)', fontWeight: 600 }}>
                <Ban size={15} /> Este duelo caducó, ya no se puede jugar
              </div>
            ) : (
              <button
                onClick={empezar}
                style={{ width: '100%', padding: 14, background: 'var(--hxbg-0f172a)', color: 'var(--c-primario-texto)', border: 'none', borderRadius: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}
              >
                <Layers size={16} /> {aMedias ? 'Seguir el duelo' : 'Empezar duelo'}
              </button>
            )}
          </div>
        </div>
      </Contenedor>
    );
  }

  /* ─────────────── JUGANDO ─────────────── */
  if (estado === 'jugando') {
    if (completar.isPending) return <CargandoTest total={total} texto="Corrigiendo duelo…" subtexto="Calculando tu resultado" />;
    if (!fc || fc.oculta) return <CargandoTest total={total} texto="Preparando el duelo…" subtexto="Cargando las tarjetas" />;
    const boton = (color: string, fondo: string, borde: string): React.CSSProperties => ({
      flex: 1, minHeight: 54, background: fondo, border: `1.5px solid ${borde}`, borderRadius: 14, fontSize: 15, fontWeight: 700, color,
      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
    });
    return (
      <Contenedor>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button
            onClick={() => setConfirmarSalir(true)}
            aria-label="Salir del duelo"
            style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', boxShadow: SOMBRA, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
          >
            <X size={17} color={TEXT_PRIMARY} />
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12, color: TEXT_SECONDARY, fontWeight: 600, marginBottom: 6 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Duelo contra {nombreRival}</span>
              <span style={{ flexShrink: 0 }}>{indice + 1} de {total}</span>
            </div>
            <div style={{ height: 6, background: 'color-mix(in srgb, var(--c-superficie) 80%, transparent)', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${((indice + 1) / total) * 100}%`, height: '100%', background: COLOR_FC, borderRadius: 999, transition: 'width 0.3s' }} />
            </div>
          </div>
        </div>

        {completar.isError && (
          <div style={{ background: 'var(--hx-fef2f2)', color: 'var(--hx-991b1b)', borderRadius: 12, padding: '10px 12px', fontSize: 13, marginBottom: 12 }}>
            {(completar.error as any)?.response?.data?.message ?? 'No se ha podido enviar el duelo. Vuelve a contestar esta tarjeta para reintentarlo.'}
          </div>
        )}

        <div style={{ background: 'var(--c-superficie)', borderRadius: 20, boxShadow: SOMBRA, padding: '1.5rem 1.25rem', marginBottom: 16, minHeight: 170, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: TEXT_MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>¿Verdadero o falso?</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: TEXT_PRIMARY, lineHeight: 1.6 }}>{fc.pregunta}</div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => responder(true)} style={boton('var(--hx-15803d)', 'var(--hx-f0fdf4)', 'var(--hx-86efac)')}><Check size={18} /> Verdadero</button>
          <button onClick={() => responder(false)} style={boton('var(--hx-dc2626)', 'var(--hx-fef2f2)', 'var(--hx-fca5a5)')}><X size={18} /> Falso</button>
        </div>

        <ConfirmacionInferior
          abierta={confirmarSalir}
          titulo="¿Salir del duelo?"
          texto="Se guarda lo que llevas y puedes seguir mientras no se acabe el plazo, pero el tiempo sigue contando desde que empezaste."
          onCancelar={() => setConfirmarSalir(false)}
          onConfirmar={() => salirDeVerdad(volver)}
        />
      </Contenedor>
    );
  }

  /* ─────────────── RESULTADO ─────────────── */
  const aciertos = resultadoFinal?.aciertos ?? miResultado?.aciertos ?? 0;
  const fallos = resultadoFinal?.fallos ?? miResultado?.fallos ?? 0;
  const tiempoTotalMs = resultadoFinal?.tiempoTotal ?? miResultado?.tiempoTotal ?? 0;
  const posicion = miResultado?.posicion ?? resultadoFinal?.posicion ?? null;
  const ambosCompletados = !!miResultado?.completado && !!rivalResultado?.completado;
  // ⭐ Empate: ambos completaron y comparten posición (mismos aciertos y mismo tiempo).
  const empate = ambosCompletados && posicion != null && rivalResultado?.posicion === posicion;
  const gane = ambosCompletados && !empate && posicion === 1;
  const perdi = ambosCompletados && !empate && posicion != null && posicion > 1;

  const estadoDuelo = ambosCompletados
    ? (empate
      ? { texto: 'Empate', icono: Handshake, color: 'var(--hx-b45309)', fondo: 'var(--hx-fef3c7)' }
      : gane
        ? { texto: '¡Has ganado!', icono: Crown, color: 'var(--hx-15803d)', fondo: 'var(--hx-dcfce7)' }
        : { texto: `Ha ganado ${nombreRival}`, icono: Crown, color: 'var(--hx-b91c1c)', fondo: 'var(--hx-fee2e2)' })
    : { texto: `Esperando a ${nombreRival}`, icono: Hourglass, color: TEXT_SECONDARY, fondo: 'var(--hx-f1f5f9)' };

  // Las soluciones llegan con el duelo ya completado
  const porId = new Map((miResultado?.respuestas ?? []).map((x: any) => [x.flashcardId, x]));
  const revision: RevisionDuelo[] = porId.size && flashcards.every((f) => f.respuesta !== undefined)
    ? flashcards.map((f) => {
        const x: any = porId.get(f.id) ?? {};
        const buena = String(f.respuesta).trim().toLowerCase() === 'true';
        return {
          enunciado: f.pregunta,
          opciones: ['Verdadero', 'Falso'],
          indiceCorrecta: buena ? 0 : 1,
          indiceSeleccionada: typeof x.respuesta === 'boolean' ? (x.respuesta ? 0 : 1) : null,
          correcta: !!x.correcta,
          enBlanco: false,
          explicacion: f.explicacion ?? null,
        };
      })
    : [];

  return (
    <ResultadoDuelo
      fondo={BG_APP}
      eyebrow="Retos"
      titulo="Resultado del duelo"
      subtitulo={`Contra ${nombreRival} · ${ambito}`}
      total={total}
      correctas={aciertos}
      fallos={fallos}
      blancos={0}
      tiempoSegundos={tiempoTotalMs ? Math.round(tiempoTotalMs / 1000) : null}
      estado={estadoDuelo}
      revision={revision}
      onCerrar={volver}
      duelo={<DueloReto reto={retoMarcador} usuarioActual={usuario} tipo="fc" />}
      acciones={
        <>
          {perdi && (
            <button
              onClick={() => enviarRevancha.mutate()}
              disabled={enviarRevancha.isPending}
              style={{ width: '100%', padding: 14, background: COLOR_FC, color: 'var(--c-sobre-color)', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, opacity: enviarRevancha.isPending ? 0.7 : 1 }}
            >
              <RotateCcw size={16} /> {enviarRevancha.isPending ? 'Enviando…' : 'Pedir la revancha'}
            </button>
          )}
          {enviarRevancha.isError && (
            <div style={{ fontSize: 12, color: 'var(--hx-b91c1c)', textAlign: 'center' }}>
              {(enviarRevancha.error as any)?.response?.data?.message ?? 'No se ha podido enviar la revancha.'}
            </div>
          )}
          <button
            onClick={volver}
            style={{ width: '100%', padding: 14, background: 'var(--hxbg-0f172a)', color: 'var(--c-primario-texto)', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >
            Volver a retos
          </button>
        </>
      }
    />
  );
}
