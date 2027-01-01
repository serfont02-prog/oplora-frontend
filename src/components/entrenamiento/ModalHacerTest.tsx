'use client';

import { conPuntos } from '@/lib/niveles';
import { useState  } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { pedirSuscripcion, temaBloqueado, useAcceso } from '@/lib/acceso';
import { X, Search, ChevronLeft, ChevronRight, Lock, AlertTriangle, Check, ClipboardCheck, BookOpen, FolderOpen, Scale, Info } from 'lucide-react';

const BG_MODAL_TEST = 'var(--c-bg-modal-test)';
const BORDER = 'var(--hx-e9eaec)';
const SOMBRA = '0 4px 14px rgba(15, 23, 42, 0.06)';
const COLOR_TEST = 'var(--hx-4d7c0f)';
const TEXT_PRIMARY = 'var(--hx-111827)';
const TEXT_SECONDARY = 'var(--hx-6b7280)';
const TEXT_MUTED = 'var(--hx-9ca3af)';

type TipoTest = 'general' | 'tema' | 'ley' | null;
type Paso = 'tipo' | 'seleccion' | 'ajustes';

export default function ModalHacerTest({
  oposicion,
  convocatoria,
  limites,
  router,
  onClose,
  temaPreseleccionado,
}: any) {

  // ⭐ Sin suscripción solo entra el Tema 1: se ven los candados desde el principio (antes se elegía
  // un tema bloqueado y fallaba al empezar, y el test general prometía «todo el temario»).
  const { acceso, completo } = useAcceso();
  const [busqueda, setBusqueda] = useState('');
  const [esBloque, setEsBloque] = useState(false);
  const [bloqueSeleccionado, setBloqueSeleccionado] = useState<string | null>(null);
  const [paso, setPaso] = useState<Paso>(temaPreseleccionado ? 'ajustes' : 'tipo');
  const [tipoTest, setTipoTest] = useState<TipoTest>(temaPreseleccionado ? 'tema' : null);
  const [temasSeleccionados, setTemasSeleccionados] = useState<string[]>(
    temaPreseleccionado ? [temaPreseleccionado.id] : []
  );
  const [leySeleccionada, setLeySeleccionada] = useState<string | null>(null);

  const [numPreguntas, setNumPreguntas] = useState(5);
  const [modoTiempo, setModoTiempo] = useState<'sin_tiempo' | '30s' | '60s'>('sin_tiempo');
  const [mostrarExplicaciones, setMostrarExplicaciones] = useState(true);
  const [permitirBlancos, setPermitirBlancos] = useState(true);
  
  const [inputManual, setInputManual] = useState('');

  const maxPorTest = tipoTest === 'general'
  ? (limites?.limites?.preguntasPorTest ?? 5)
  : tipoTest === 'tema' && temasSeleccionados.length > 1
    ? (limites?.limites?.preguntasPorTest ?? 5) // ⭐ varios temas → límite de test general
    : (limites?.limites?.preguntasPorTema ?? 5); // ⭐ un solo tema (o ley) → límite por tema

  const limiteDiario = limites?.limites?.preguntasTestDia;
  const preguntasHoy = limites?.consumo?.preguntasTestHoy ?? 0;
  const restantesDia = (limiteDiario !== null && limiteDiario !== undefined)
    ? Math.max(0, limiteDiario - preguntasHoy)
    : null;
  
const excedeMaxPorTest = numPreguntas > maxPorTest;
const excedeRestante = restantesDia !== null && numPreguntas > restantesDia;
const numeroNoValido = inputManual !== '' && !(parseInt(inputManual, 10) > 0); // 0 o negativo
const numeroInvalido = excedeMaxPorTest || excedeRestante || numeroNoValido;

  const { data: temas = [] } = useQuery({
    queryKey: ['temas-modal-test', convocatoria?.id],
    queryFn: async () => {
      const res = await api.get(`/temas/convocatoria/${convocatoria.id}`);
      return res.data;
    },
    enabled: !!convocatoria?.id && (tipoTest === 'tema' || esBloque),
  });

  const bloquesDisponibles = convocatoria?.bloquesTemario ?? [];
  const { data: leyes = [] } = useQuery({
    queryKey: ['leyes-modal-test', oposicion?.id],
    queryFn: async () => {
      const res = await api.get(`/leyes/oposicion/${oposicion.id}`);
      return res.data;
    },
    enabled: !!oposicion?.id && tipoTest === 'ley',
  });

  // ⭐ Para "ley" y "general" basta con el total combinado (una sola ley
  // seleccionable a la vez, o ninguna selección previa en el caso general).
  const filtroListoParaComprobar =
    tipoTest === 'general' || (tipoTest === 'ley' && !!leySeleccionada);

  const { data: disponibilidad, isFetching: comprobandoDisponibilidad } = useQuery({
    queryKey: ['test-disponibles', oposicion?.id, tipoTest, leySeleccionada],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (tipoTest === 'ley' && leySeleccionada) {
        params.set('versionLeyId', leySeleccionada);
      }
      const res = await api.get(`/test/disponibles/${oposicion.id}?${params.toString()}`);
      return res.data as { total: number };
    },
    enabled: !!oposicion?.id && filtroListoParaComprobar && (paso === 'seleccion' || paso === 'ajustes'),
    staleTime: 15000,
  });

  const sinPreguntasDisponibles =
    filtroListoParaComprobar && !comprobandoDisponibilidad && !!disponibilidad && disponibilidad.total === 0;

  // ⭐ Para "tema" y "bloque" (que reutiliza la lógica de tema) necesitamos
  // saber CUÁL de los temas elegidos no tiene preguntas, para avisar sin
  // bloquear el avance si al menos uno de los elegidos sí tiene. Aparece
  // en la misma pantalla de selección, sin pasar a la siguiente.
  const temasParaComprobar = tipoTest === 'tema' ? temasSeleccionados : [];
  const { data: desgloseTemas, isFetching: comprobandoDesglose } = useQuery({
    queryKey: ['test-disponibles-por-tema', oposicion?.id, temasParaComprobar.slice().sort().join(',')],
    queryFn: async () => {
      const res = await api.get(
        `/test/disponibles-por-tema/${oposicion.id}?temasIds=${temasParaComprobar.join(',')}`,
      );
      return res.data as { porTema: Record<string, number>; total: number };
    },
    enabled: !!oposicion?.id && temasParaComprobar.length > 0 && (paso === 'seleccion' || paso === 'ajustes'),
    staleTime: 15000,
  });

  const normal = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const buscado = normal(busqueda.trim());
  const temasVisibles = temas.filter((t: any) =>
    !buscado || (/^\d+$/.test(buscado) ? String(t.numero).startsWith(buscado) : normal(`tema ${t.numero} ${t.titulo}`).includes(buscado)));
  const temasMarcables: string[] = temasVisibles.filter((t: any) => !temaBloqueado(acceso, t.numero)).map((t: any) => t.id);
  const todosMarcados = temasMarcables.length > 0 && temasMarcables.every((id) => temasSeleccionados.includes(id));

  const temasSinPreguntas = temasSeleccionados.filter(
    (id) => desgloseTemas?.porTema && desgloseTemas.porTema[id] === 0,
  );
  const ningunTemaConPreguntas =
    temasSeleccionados.length > 0 &&
    !comprobandoDesglose &&
    !!desgloseTemas &&
    temasSinPreguntas.length === temasSeleccionados.length;

  // ⭐ Preguntas disponibles para lo elegido (para avisar si se piden más de las que hay)
  const disponibles: number | null = tipoTest === 'tema'
    ? (desgloseTemas ? desgloseTemas.total : null)
    : (filtroListoParaComprobar && disponibilidad ? disponibilidad.total : null);
  const pideMasDeLasQueHay = disponibles !== null && disponibles > 0 && numPreguntas > disponibles;

  const elegirTipo = (tipo: TipoTest) => {
    setTipoTest(tipo);
    if (tipo === 'general') {
      setPaso('ajustes');
    } else {
      setPaso('seleccion');
    }
  };

  const continuarASeleccion = () => {
    if (tipoTest === 'tema' && temasSeleccionados.length === 0) return;
    if (tipoTest === 'ley' && !leySeleccionada) return;
    // ⭐ No dejar pasar mientras la comprobación de disponibilidad sigue en
    // curso: si no se espera a la respuesta, un clic rápido en "Continuar"
    // se adelanta al resultado y el aviso solo llega a verse ya en
    // "ajustes" en vez de en esta misma pantalla.
    if (tipoTest === 'tema' && comprobandoDesglose) return;
    if (tipoTest === 'ley' && comprobandoDisponibilidad) return;
    // ⭐ No dejar pasar de la pantalla de selección solo si NINGUNO de los
    // elegidos tiene preguntas. Si al menos uno sí las tiene, se deja
    // continuar (el aviso ya avisó de cuáles no).
    if (tipoTest === 'tema' && ningunTemaConPreguntas) return;
    if (tipoTest === 'ley' && sinPreguntasDisponibles) return;
    setPaso('ajustes');
  };

  const volver = () => {
  if (paso === 'ajustes' && esBloque) {
    setPaso('seleccion');
    setBloqueSeleccionado(null);
    setTemasSeleccionados([]);
  } else if (paso === 'ajustes' && tipoTest !== 'general') {
    setPaso('seleccion');
  } else if (paso === 'ajustes' && tipoTest === 'general') {
    setPaso('tipo');
    setTipoTest(null);
  } else if (paso === 'seleccion') {
    setPaso('tipo');
    setTipoTest(null);
    setEsBloque(false);
  }
};

  const empezarTest = () => {
    const tiempo = modoTiempo !== 'sin_tiempo' ? `&tiempo=${modoTiempo}` : '';
    const base = `explicaciones=${mostrarExplicaciones}&blancos=${permitirBlancos}${tiempo}`;

    if (tipoTest === 'general') {
      router.push(`/app/test/${oposicion.id}?modo=rapido&n=${numPreguntas}&${base}`);
    } else if (tipoTest === 'tema') {
      const temasParam = temasSeleccionados.join(',');
      router.push(`/app/test/${oposicion.id}?modo=tema&n=${numPreguntas}&${base}&temas=${temasParam}`);
    } else if (tipoTest === 'ley') {
      router.push(`/app/test/${oposicion.id}?modo=ley&n=${numPreguntas}&${base}&versionLeyId=${leySeleccionada}`);
    }
    onClose();
  };

  const numerosTemasSeleccionados = temas
  .filter((t: any) => temasSeleccionados.includes(t.id))
  .map((t: any) => t.numero)
  .sort((a: number, b: number) => a - b);
  const formatearListaTemas = (numeros: number[]): string => {
  if (numeros.length === 0) return '';
  if (numeros.length === 1) return `Tema ${numeros[0]}`;
  if (numeros.length === 2) return `Temas ${numeros[0]} y ${numeros[1]}`;
  return `Temas ${numeros.slice(0, -1).join(', ')} y ${numeros[numeros.length - 1]}`;
};

const titulo = paso === 'tipo' ? 'Elige el tipo de test'
  : paso === 'seleccion' ? (esBloque ? 'Elige el bloque' : tipoTest === 'tema' ? 'Elige los temas' : 'Elige la ley')
  : temaPreseleccionado ? `Test — Tema ${temaPreseleccionado.numero}`
  : esBloque && bloqueSeleccionado ? `Test — ${bloqueSeleccionado}`
  : tipoTest === 'tema' ? (numerosTemasSeleccionados.length > 4 ? `Test — ${numerosTemasSeleccionados.length} temas` : `Test — ${formatearListaTemas(numerosTemasSeleccionados)}`)
  : 'Ajustes del test';
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'var(--c-overlay)', backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: BG_MODAL_TEST, borderRadius: '20px', padding: '1.5rem', width: '100%', maxWidth: '560px', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 -4px 20px rgba(0,0,0,0.15)' }}>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {paso !== 'tipo' && !temaPreseleccionado && (
              <button onClick={volver} style={{ background: 'var(--c-superficie)', border: 'none', borderRadius: '8px', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <ChevronLeft size={16} color={TEXT_PRIMARY} />
              </button>
            )}
            <div style={{ fontSize: '15px', fontWeight: 600, color: TEXT_PRIMARY }}>{titulo}</div>
          </div>
          <button
            onClick={onClose}
            style={{
                background: 'var(--c-superficie)', border: 'none', cursor: 'pointer', color: TEXT_SECONDARY,
                width: '32px', height: '32px', borderRadius: '10px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}
            >
            <X size={16} />
          </button>
        </div>

          {/* PASO 1 — Tipo de test */}
          {paso === 'tipo' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                // ⭐ Cada tipo con su color (antes todos verdes sobre el fondo verde del modal)
                { tipo: 'general' as TipoTest, label: 'Test general', desc: completo ? 'Preguntas de todo el temario' : 'Preguntas del Tema 1', Icon: ClipboardCheck, color: 'var(--hx-1f7cff)', fondo: 'var(--hx-eaf0ff)' },
                { tipo: 'tema' as TipoTest, label: 'Test por temas', desc: 'Elige uno o varios temas', Icon: BookOpen, color: 'var(--hx-b7791f)', fondo: 'var(--hx-fef6e4)' },
                { tipo: 'bloque' as any, label: 'Test por bloque', desc: 'Elige un bloque completo del temario', esBloque: true, Icon: FolderOpen, color: 'var(--hx-4f46e5)', fondo: 'var(--hx-e0e7ff)' },
                { tipo: 'ley' as TipoTest, label: 'Test por ley', desc: 'Elige una ley concreta', Icon: Scale, color: 'var(--hx-7c3aed)', fondo: 'var(--hx-f3f0fc)' },
              ].filter(op => !(op as any).esBloque || bloquesDisponibles.length > 0).map(({ tipo, label, desc, Icon, color, fondo }) => {
                const conCandado = !completo && ((tipo as string) === 'bloque' || tipo === 'ley');
                return (
                <button
                  key={tipo}
                  onClick={() => {
                    if (conCandado) {
                      pedirSuscripcion();
                      return;
                    }
                    if (tipo === 'bloque') {
                      setEsBloque(true);
                      setPaso('seleccion');
                    } else {
                      elegirTipo(tipo);
                    }
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '13px 14px', borderRadius: '14px', textAlign: 'left',
                    border: 'none', background: 'var(--c-superficie)', cursor: 'pointer', boxShadow: SOMBRA,
                  }}
                >
                  <span style={{ width: 40, height: 40, borderRadius: 12, background: fondo, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={20} color={color} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: TEXT_PRIMARY }}>{label}</span>
                    <span style={{ fontSize: '12px', color: TEXT_MUTED }}>{desc}</span>
                  </span>
                  {conCandado
                    ? <Lock size={15} color={TEXT_MUTED} aria-label="Incluido en OPLORA" />
                    : <ChevronRight size={16} color="var(--hx-c4c9d2)" />}
                </button>
                );
              })}
            </div>
          )}

        {/* PASO 2 — Selección de tema(s) */}

        {paso === 'seleccion' && tipoTest === 'tema' && !esBloque && (
          <>
            {temas.length > 8 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', marginBottom: 8, background: 'var(--c-superficie)', borderRadius: 12 }}>
                <Search size={15} color={TEXT_MUTED} style={{ flexShrink: 0 }} />
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Busca por número o título"
                  aria-label="Buscar tema"
                  style={{ flex: 1, minWidth: 0, padding: '11px 0', border: 'none', outline: 'none', background: 'transparent', color: TEXT_PRIMARY, fontSize: 16 }}
                />
                {busqueda && (
                  <button onClick={() => setBusqueda('')} aria-label="Borrar búsqueda" style={{ background: 'none', border: 'none', padding: 6, cursor: 'pointer', display: 'flex' }}>
                    <X size={14} color={TEXT_SECONDARY} />
                  </button>
                )}
              </div>
            )}
            {temasMarcables.length > 1 && (
              <button
                onClick={() => setTemasSeleccionados((prev) => todosMarcados
                  ? prev.filter((id) => !temasMarcables.includes(id))
                  : [...new Set([...prev, ...temasMarcables])])}
                style={{ background: 'none', border: 'none', padding: '6px 4px 10px', fontSize: 13, fontWeight: 700, color: TEXT_PRIMARY, cursor: 'pointer' }}
              >
                {todosMarcados ? 'Quitar' : 'Marcar'} {buscado ? `los ${temasMarcables.length} encontrados` : 'todos'}
              </button>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.25rem', maxHeight: '340px', overflowY: 'auto' }}>
              {temas.length > 0 && temasVisibles.length === 0 && (
                <div style={{ fontSize: 13, color: TEXT_SECONDARY, textAlign: 'center', padding: '16px 0' }}>Ningún tema coincide con tu búsqueda.</div>
              )}
              {temasVisibles.map((t: any) => {
                const seleccionado = temasSeleccionados.includes(t.id);
                const bloqueado = temaBloqueado(acceso, t.numero);
                const sinPreguntas = seleccionado && temasSinPreguntas.includes(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      if (bloqueado) {
                        pedirSuscripcion('tema_bloqueado');
                        return;
                      }
                      setTemasSeleccionados(prev =>
                        seleccionado ? prev.filter(id => id !== t.id) : [...prev, t.id]
                      );
                    }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '11px 13px', borderRadius: '12px', textAlign: 'left',
                      border: seleccionado ? '2px solid var(--hx-111827)' : 'none',
                      background: 'var(--c-superficie)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{
                      width: '18px', height: '18px', borderRadius: '5px', flexShrink: 0,
                      border: seleccionado ? 'none' : '2px solid var(--hx-d1d5db)',
                      background: seleccionado ? 'var(--hxbg-111827)' : 'var(--c-superficie)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {seleccionado && <Check size={12} color="var(--c-primario-texto)" strokeWidth={3} />}
                    </div>
                    <span style={{ fontSize: '13px', color: bloqueado ? TEXT_MUTED : TEXT_PRIMARY, fontWeight: 500, flex: 1 }}>
                      T{t.numero} — {t.titulo}
                    </span>
                    {bloqueado && <Lock size={14} color={TEXT_MUTED} style={{ flexShrink: 0 }} aria-label="Incluido en OPLORA" />}
                    {sinPreguntas && (
                      <span style={{
                        fontSize: '10px', fontWeight: 700, color: 'var(--hx-c2410c)',
                        background: 'var(--hx-fff7ed)', border: '1px solid var(--hx-fdba74)',
                        borderRadius: '999px', padding: '2px 8px', flexShrink: 0,
                      }}>
                        Sin preguntas
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <AvisoTemasSinPreguntas deBloque={esBloque}
              temas={temas}
              temasSeleccionados={temasSeleccionados}
              temasSinPreguntas={temasSinPreguntas}
              todosSinPreguntas={ningunTemaConPreguntas}
            />
            <button
              onClick={continuarASeleccion}
              disabled={temasSeleccionados.length === 0 || comprobandoDesglose || ningunTemaConPreguntas}
              style={{ width: '100%', padding: '13px', background: temasSeleccionados.length > 0 && !comprobandoDesglose && !ningunTemaConPreguntas ? 'var(--hxbg-0f172a)' : 'var(--hx-e5e7eb)', color: temasSeleccionados.length > 0 && !comprobandoDesglose && !ningunTemaConPreguntas ? 'var(--c-primario-texto)' : 'var(--hx-9ca3af)', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: temasSeleccionados.length > 0 && !comprobandoDesglose && !ningunTemaConPreguntas ? 'pointer' : 'not-allowed' }}
            >
              {comprobandoDesglose ? 'Comprobando…' : temasSeleccionados.length === 0 ? 'Elige al menos un tema' : `Continuar (${temasSeleccionados.length} ${temasSeleccionados.length === 1 ? 'seleccionado' : 'seleccionados'})`}
            </button>
          </>
        )}

        {/* PASO 2 — Selección de bloque */}

        {paso === 'seleccion' && esBloque && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.25rem' }}>
                {bloquesDisponibles.map((b: any) => {
                  const seleccionado = bloqueSeleccionado === b.nombre;
                  return (
                    <button
                      key={b.nombre}
                      onClick={() => {
                        setBloqueSeleccionado(b.nombre);
                        const idsDelBloque = temas.filter((t: any) => t.bloque === b.nombre).map((t: any) => t.id);
                        setTemasSeleccionados(idsDelBloque);
                        setTipoTest('tema'); // ⭐ reutiliza toda la lógica de "tema" a partir de aquí
                        // ⭐ Ya NO saltamos directamente a "ajustes": nos quedamos en
                        // esta misma pantalla para mostrar el desglose por tema y
                        // dejar que el usuario confirme con "Continuar".
                      }}
                      style={{
                        display: 'flex', flexDirection: 'column', gap: '2px',
                        padding: '13px 14px', borderRadius: '12px', textAlign: 'left',
                        border: seleccionado ? '2px solid var(--hx-111827)' : 'none',
                        background: 'var(--c-superficie)', cursor: 'pointer',
                      }}
                    >
                      <span style={{ fontSize: '13px', fontWeight: 600, color: TEXT_PRIMARY }}>{b.nombre}</span>
                      {b.descripcion && <span style={{ fontSize: '11px', color: TEXT_MUTED }}>{b.descripcion}</span>}
                    </button>
                  );
                })}
              </div>
              {bloqueSeleccionado && (
                <>
                  <AvisoTemasSinPreguntas deBloque={esBloque}
                    temas={temas}
                    temasSeleccionados={temasSeleccionados}
                    temasSinPreguntas={temasSinPreguntas}
                    todosSinPreguntas={ningunTemaConPreguntas}
                  />
                  <button
                    onClick={() => {
                      // ⭐ No dejar pasar mientras aún no sabemos el resultado de la
                      // comprobación (evita que un clic rápido se adelante a la
                      // respuesta del servidor y acabe en "ajustes" sin haber
                      // mostrado antes el aviso).
                      if (comprobandoDesglose || ningunTemaConPreguntas) return;
                      setPaso('ajustes');
                    }}
                    disabled={comprobandoDesglose || ningunTemaConPreguntas}
                    style={{ width: '100%', padding: '13px', background: !comprobandoDesglose && !ningunTemaConPreguntas ? 'var(--hxbg-0f172a)' : 'var(--hx-e5e7eb)', color: !comprobandoDesglose && !ningunTemaConPreguntas ? 'var(--c-primario-texto)' : 'var(--hx-9ca3af)', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: !comprobandoDesglose && !ningunTemaConPreguntas ? 'pointer' : 'not-allowed' }}
                  >
                    {comprobandoDesglose ? 'Comprobando…' : 'Continuar'}
                  </button>
                </>
              )}
            </>
          )}

        {/* PASO 2 — Selección de ley */}
        {paso === 'seleccion' && tipoTest === 'ley' && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.25rem', maxHeight: '340px', overflowY: 'auto' }}>
              {leyes.map((ol: any) => {
                const seleccionado = leySeleccionada === ol.versionLey?.id;
                return (
                  <button
                    key={ol.id}
                    onClick={() => setLeySeleccionada(ol.versionLey?.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '11px 13px', borderRadius: '12px', textAlign: 'left',
                      border: seleccionado ? '2px solid var(--hx-111827)' : 'none',
                      background: 'var(--c-superficie)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{
                      width: '18px', height: '18px', borderRadius: '999px', flexShrink: 0,
                      border: seleccionado ? 'none' : '2px solid var(--hx-d1d5db)',
                      background: seleccionado ? 'var(--hxbg-111827)' : 'var(--c-superficie)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {seleccionado && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--c-superficie)' }} />}
                    </div>
                    <span style={{ fontSize: '13px', color: TEXT_PRIMARY, fontWeight: 500 }}>
                      {ol.ley?.nombre}
                    </span>
                  </button>
                );
              })}
            </div>
            {!!leySeleccionada && (
              <AvisoSinPreguntas
                comprobando={comprobandoDisponibilidad}
                sinPreguntas={sinPreguntasDisponibles}
                mensaje={`La ley "${leyes.find((ol: any) => ol.versionLey?.id === leySeleccionada)?.ley?.nombre ?? ''}" que has seleccionado no tiene preguntas todavía. Elige otra ley.`}
              />
            )}
            <button
              onClick={continuarASeleccion}
              disabled={!leySeleccionada || comprobandoDisponibilidad || sinPreguntasDisponibles}
              style={{ width: '100%', padding: '13px', background: leySeleccionada && !comprobandoDisponibilidad && !sinPreguntasDisponibles ? 'var(--hxbg-0f172a)' : 'var(--hx-e5e7eb)', color: leySeleccionada && !comprobandoDisponibilidad && !sinPreguntasDisponibles ? 'var(--c-primario-texto)' : 'var(--hx-9ca3af)', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: leySeleccionada && !comprobandoDisponibilidad && !sinPreguntasDisponibles ? 'pointer' : 'not-allowed' }}
            >
              {leySeleccionada && comprobandoDisponibilidad ? 'Comprobando…' : 'Continuar'}
            </button>
          </>
        )}

        {/* PASO 3 — Ajustes generales (común a los 3 tipos) */}
        {paso === 'ajustes' && (
          <>

{tipoTest === 'general' && (
  <AvisoSinPreguntas comprobando={comprobandoDisponibilidad} sinPreguntas={sinPreguntasDisponibles} mensaje="OPLORA todavía no tiene preguntas cargadas para el test general. Prueba por tema o por ley mientras se completa el banco." />
)}
{tipoTest === 'tema' && (
  <AvisoTemasSinPreguntas deBloque={esBloque}
    temas={temas}
    temasSeleccionados={temasSeleccionados}
    temasSinPreguntas={temasSinPreguntas}
    todosSinPreguntas={ningunTemaConPreguntas}
  />
)}

<div style={{ marginBottom: '1.25rem' }}>
  <div style={{ fontSize: '12px', fontWeight: 500, color: TEXT_SECONDARY, marginBottom: '8px' }}>
    Número de preguntas
  </div>
  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
    {[5, 10, 20, 50].map(n => {
      const disponible = n <= maxPorTest;
      return (
        <button
          key={n}
          onClick={() => {
            if (!disponible) return;
            setNumPreguntas(n);
            setInputManual('');
          }}
          style={{
            padding: '8px 16px', borderRadius: '999px', border: 'none',
            background: numPreguntas === n && !inputManual ? 'var(--hxbg-0f172a)' : disponible ? 'var(--c-superficie)' : 'var(--hx-f0f0f0)',
            color: numPreguntas === n && !inputManual ? 'var(--c-primario-texto)' : disponible ? TEXT_SECONDARY : 'var(--hx-c0c0c0)',
            fontSize: '13px', fontWeight: numPreguntas === n && !inputManual ? 600 : 400,
            cursor: disponible ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', gap: '4px',
          }}
        >
          {n}
          {!disponible && <Lock size={10} />}
        </button>
      );
    })}

    <input
      type="number"
      min={1}
      placeholder="Otro"
      value={inputManual}
      onChange={(e) => {
        const val = e.target.value;
        setInputManual(val);
        const num = parseInt(val, 10);
        if (!isNaN(num) && num > 0) {
          setNumPreguntas(num);
        }
      }}
      style={{
        width: '70px', padding: '8px 10px', borderRadius: '999px',
        border: inputManual ? '2px solid var(--hx-0f172a)' : `1px solid ${BORDER}`,
        fontSize: '13px', color: TEXT_PRIMARY, outline: 'none', textAlign: 'center',
      }}
    />
  </div>

  {numeroNoValido && (
    <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--hx-b45309)' }}>Escribe un número de 1 en adelante.</div>
  )}

  {excedeMaxPorTest && (
    <div style={{ marginTop: '10px', padding: '12px', background: 'var(--c-superficie)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
      <div style={{ fontSize: '12px', color: TEXT_SECONDARY }}>
        Como máximo {maxPorTest} preguntas por test
      </div>
    </div>
  )}

  {disponibles !== null && disponibles > 0 && (
    <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: pideMasDeLasQueHay ? 'var(--hx-b45309)' : TEXT_MUTED }}>
      <Info size={13} style={{ flexShrink: 0 }} />
      {pideMasDeLasQueHay
        ? `Solo hay ${disponibles} preguntas para esta selección: el test tendrá ${disponibles}.`
        : `Hay ${conPuntos(disponibles)} preguntas disponibles para esta selección.`}
    </div>
  )}

  {!excedeMaxPorTest && excedeRestante && (
    <div style={{ marginTop: '10px', padding: '12px', background: 'var(--c-superficie)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
      <div style={{ fontSize: '12px', color: TEXT_SECONDARY }}>
        Solo te quedan {restantesDia} preguntas hoy
      </div>
    </div>
  )}
</div>

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '12px', fontWeight: 500, color: TEXT_SECONDARY, marginBottom: '8px' }}>Modo tiempo</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { value: 'sin_tiempo', label: 'Sin límite de tiempo', desc: 'Responde a tu ritmo' },
                  { value: '30s', label: '30 segundos por pregunta', desc: 'Ritmo rápido' },
                  { value: '60s', label: '60 segundos por pregunta', desc: 'Ritmo moderado' },
                ].map(({ value, label, desc }) => (
                  <button
                    key={value}
                    onClick={() => setModoTiempo(value as any)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '12px 14px', borderRadius: '12px', textAlign: 'left',
                      border: modoTiempo === value ? '2px solid var(--hx-0f172a)' : 'none',
                      background: 'var(--c-superficie)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: TEXT_PRIMARY }}>{label}</div>
                      <div style={{ fontSize: '11px', color: TEXT_MUTED, marginTop: '1px' }}>{desc}</div>
                    </div>
                    <div style={{
                        width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0,
                        border: modoTiempo === value ? 'none' : '2px solid var(--hx-d1d5db)',
                        background: modoTiempo === value ? 'var(--hxbg-0f172a)' : 'var(--c-superficie)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                        {modoTiempo === value && <Check size={12} color="var(--c-primario-texto)" strokeWidth={3} />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '12px', fontWeight: 500, color: TEXT_SECONDARY, marginBottom: '8px' }}>Explicaciones</div>
              <button
                onClick={() => setMostrarExplicaciones(!mostrarExplicaciones)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '12px 14px', borderRadius: '12px', border: 'none', background: 'var(--c-superficie)', cursor: 'pointer' }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: TEXT_PRIMARY }}>Mostrar explicación tras cada pregunta</div>
                  <div style={{ fontSize: '11px', color: TEXT_MUTED, marginTop: '1px' }}>Aprende mientras practicas</div>
                </div>
                <div style={{ width: '40px', height: '22px', borderRadius: '999px', flexShrink: 0, background: mostrarExplicaciones ? 'var(--hxbg-0f172a)' : 'var(--hx-e5e7eb)', position: 'relative', transition: 'background 0.2s' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'var(--c-superficie)', position: 'absolute', top: '3px', left: mostrarExplicaciones ? '21px' : '3px', transition: 'left 0.2s' }} />
                </div>
              </button>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '12px', fontWeight: 500, color: TEXT_SECONDARY, marginBottom: '8px' }}>Respuestas en blanco</div>
              <button
                onClick={() => setPermitirBlancos(!permitirBlancos)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '12px 14px', borderRadius: '12px', border: 'none', background: 'var(--c-superficie)', cursor: 'pointer' }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: TEXT_PRIMARY }}>Permitir dejar en blanco</div>
                  <div style={{ fontSize: '11px', color: TEXT_MUTED, marginTop: '1px' }}>
                    {convocatoria?.fraccionPenalizacion
                      ? `En tu convocatoria cada fallo resta ${convocatoria.fraccionPenalizacion}: dejar en blanco puede compensar`
                      : 'En tu convocatoria los fallos no restan'}
                  </div>
                </div>
                <div style={{ width: '40px', height: '22px', borderRadius: '999px', flexShrink: 0, background: permitirBlancos ? 'var(--hxbg-0f172a)' : 'var(--hx-e5e7eb)', position: 'relative', transition: 'background 0.2s' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'var(--c-superficie)', position: 'absolute', top: '3px', left: permitirBlancos ? '21px' : '3px', transition: 'left 0.2s' }} />
                </div>
              </button>
            </div>

            <button
            onClick={empezarTest}
            disabled={numeroInvalido || numPreguntas < 1 || sinPreguntasDisponibles || ningunTemaConPreguntas}
            style={{
                width: '100%', padding: '13px',
                background: (numeroInvalido || numPreguntas < 1 || sinPreguntasDisponibles || ningunTemaConPreguntas) ? 'var(--hx-e5e7eb)' : 'var(--hxbg-0f172a)',
                color: (numeroInvalido || numPreguntas < 1 || sinPreguntasDisponibles || ningunTemaConPreguntas) ? 'var(--hx-9ca3af)' : 'var(--c-primario-texto)',
                border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: 600,
                cursor: (numeroInvalido || numPreguntas < 1 || sinPreguntasDisponibles || ningunTemaConPreguntas) ? 'not-allowed' : 'pointer',
            }}
            >
            Empezar test ({pideMasDeLasQueHay ? disponibles : numPreguntas} {(pideMasDeLasQueHay ? disponibles : numPreguntas) === 1 ? 'pregunta' : 'preguntas'})
            </button>
          </>
        )}

      </div>
    </div>
  );
}

/**
 * ⭐ Aviso "informativo" (estilo Oplora, no un alert() del navegador) para
 * combinaciones de selección única (ley, general) que no tienen ninguna
 * pregunta cargada todavía. En estos casos sí bloquea el avance porque no
 * hay "otra parte de la selección" con la que seguir.
 */
function AvisoSinPreguntas({
  comprobando,
  sinPreguntas,
  mensaje,
}: {
  comprobando: boolean;
  sinPreguntas: boolean;
  mensaje?: string;
}) {
  if (comprobando || !sinPreguntas) return null;
  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-start', gap: '10px',
        padding: '12px 14px', borderRadius: '12px', marginBottom: '14px',
        background: 'var(--hx-fff7ed)', border: '1px solid var(--hx-fdba74)',
      }}
    >
      <AlertTriangle size={18} color="var(--hx-c2410c)" style={{ flexShrink: 0, marginTop: '1px' }} />
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--hx-9a3412)' }}>
          Aún no hay preguntas para esta selección
        </div>
        <div style={{ fontSize: '12px', color: 'var(--hx-c2410c)', marginTop: '2px', lineHeight: 1.4 }}>
          {mensaje ?? 'OPLORA todavía no tiene preguntas cargadas para lo que has elegido. Prueba con otra opción.'}
        </div>
      </div>
    </div>
  );
}

/**
 * ⭐ Aviso por tema (usado tanto por "Test por temas" como por "Test por
 * bloque", que internamente es un conjunto de temas): dice explícitamente
 * qué tema(s) seleccionados no tienen preguntas, PERO deja continuar si al
 * menos uno de los elegidos sí las tiene — solo bloquea si TODOS están
 * vacíos. Aparece en la misma pantalla de selección, sin pasar a la
 * siguiente, en cuanto se marca un tema sin preguntas.
 */
function AvisoTemasSinPreguntas({
  temas,
  temasSeleccionados,
  temasSinPreguntas,
  todosSinPreguntas,
  deBloque = false,
}: {
  deBloque?: boolean;
  temas: any[];
  temasSeleccionados: string[];
  temasSinPreguntas: string[];
  todosSinPreguntas: boolean;
}) {
  if (temasSeleccionados.length === 0 || temasSinPreguntas.length === 0) return null;

  const numeros = temas
    .filter((t: any) => temasSinPreguntas.includes(t.id))
    .map((t: any) => t.numero)
    .sort((a: number, b: number) => a - b);

  const listaTemas = numeros.length === 1
    ? `El tema ${numeros[0]}`
    : numeros.length === 2
      ? `Los temas ${numeros[0]} y ${numeros[1]}`
      : `Los temas ${numeros.slice(0, -1).join(', ')} y ${numeros[numeros.length - 1]}`;

  const verbo = numeros.length === 1 ? 'no tiene' : 'no tienen';

  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-start', gap: '10px',
        padding: '12px 14px', borderRadius: '12px', marginBottom: '14px',
        background: 'var(--hx-fff7ed)', border: '1px solid var(--hx-fdba74)',
      }}
    >
      <AlertTriangle size={18} color="var(--hx-c2410c)" style={{ flexShrink: 0, marginTop: '1px' }} />
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--hx-9a3412)' }}>
          {todosSinPreguntas ? 'Ninguno de los temas elegidos tiene preguntas' : `${listaTemas} que has seleccionado ${verbo} preguntas todavía`}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--hx-c2410c)', marginTop: '2px', lineHeight: 1.4 }}>
          {todosSinPreguntas
            ? `Elige otro ${deBloque ? 'bloque' : 'tema'} para poder continuar.`
            : 'Puedes continuar: el test se generará solo con los temas que sí tienen preguntas.'}
        </div>
      </div>
    </div>
  );
}