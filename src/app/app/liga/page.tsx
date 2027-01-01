'use client';

// ⭐ Liga Oplora — pantalla principal: división, jornada del fin de semana y tu posición.
// Las clasificaciones completas están en /app/liga/clasificacion; el palmarés en el perfil
// y los avisos en Preferencias.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronRight, Trophy, ArrowUp, BarChart3, Bell } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { FooterNavegacion } from '@/components/ui/FooterNavegacion';
import { useMiLiga } from '@/components/liga/TarjetaLiga';
import {
  COLOR_LIGA, BG_LIGA,
  CopaBadge, AvatarMini, nombreVisible, estadoJornada, cuentaAtras,
  nombreMes, formatoPuntos, formatoNota, formatoTiempo, mensajeError, diaHora,
} from '@/components/liga/ligaUtils';

const TEXT_PRIMARY = 'var(--hx-111827)';
const TEXT_MUTED = 'var(--hx-6b7280)';
const BG_APP = 'var(--c-bg-retos)';

export default function LigaPage() {
  const router = useRouter();
  const { usuario } = useAuth();
  const oposicionId = (usuario as any)?.oposicionActiva?.id;
  const { data, isLoading, error } = useMiLiga(!!usuario);

  if (!usuario) return null;

  return (
    <div style={{ minHeight: '100vh', background: BG_APP, paddingBottom: 90 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Cabecera */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => router.push('/app/retos')}
            aria-label="Volver"
            style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'var(--c-superficie)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
          >
            <ArrowLeft size={17} color={TEXT_PRIMARY} />
          </button>
          <div>
            <div style={{ fontSize: 12, color: TEXT_MUTED, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Liga Oplora{data?.liga && data.temporada ? ` · Temporada ${data.temporada}` : ''}
            </div>
            <div style={{ fontSize: 19, fontWeight: 700, color: TEXT_PRIMARY }}>Compite cada fin de semana</div>
          </div>
        </div>

        {isLoading && <Caja><div style={{ fontSize: 13, color: TEXT_MUTED }}>Cargando la liga…</div></Caja>}
        {error && <Caja><div style={{ fontSize: 13, color: 'var(--hx-b91c1c)' }}>{mensajeError(error, 'No se ha podido cargar la liga')}</div></Caja>}

        {data && !data.liga && <SinLiga motivo={data.motivo} oposicionId={oposicionId} />}

        {data?.liga && (
          <>
            <TarjetaDivision data={data} />
            <TarjetaJornada data={data} />

            {data.descanso
              ? data.descanso.anterior && <TarjetaTemporadaTerminada anterior={data.descanso.anterior} />
              : <TarjetaPosicion division={data.division} porcentaje={data.liga.porcentajeAscenso} />}
            <ComoFunciona data={data} />
          </>
        )}
      </div>

      <FooterNavegacion usuario={usuario} oposicionId={oposicionId} activo="retos" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Caja({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background: 'var(--c-superficie)', borderRadius: 18, padding: 14, border: '1px solid var(--hx-f1f5f9)', ...style }}>{children}</div>;
}

function SinLiga({ motivo, oposicionId }: { motivo?: string; oposicionId?: string }) {
  const router = useRouter();
  const sinOposicion = motivo === 'sin_oposicion' || motivo === 'sin_convocatoria';
  return (
    <Caja style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', textAlign: 'center', padding: '24px 18px' }}>
      <div style={{ width: 52, height: 52, borderRadius: 16, background: BG_LIGA, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Trophy size={26} color={COLOR_LIGA} />
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY }}>
        {sinOposicion ? 'Elige tu oposición' : 'Tu liga aún no ha empezado'}
      </div>
      <div style={{ fontSize: 13, color: TEXT_MUTED, lineHeight: 1.5 }}>
        {sinOposicion
          ? 'Cada oposición tiene su Liga Oplora. Elige la tuya para entrar.'
          : 'Cuando se abra la liga de tu oposición entrarás automáticamente en Quinta división. Te avisaremos.'}
      </div>
      {sinOposicion && (
        <button
          onClick={() => router.push(oposicionId ? `/app/oposicion/${oposicionId}/convocatoria` : '/app/onboarding/oposicion')}
          style={{ marginTop: 4, border: 'none', borderRadius: 12, padding: '11px 18px', background: 'var(--hxbg-111827)', color: 'var(--c-primario-texto)', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
        >
          Elegir oposición
        </button>
      )}
    </Caja>
  );
}

function TarjetaDivision({ data }: { data: any }) {
  const copas = data.copas ?? {};
  return (
    <div style={{ background: 'var(--hxhero-111827)', borderRadius: 18, padding: '16px 16px', color: 'white', display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{data.division}ª</span>
        <span style={{ fontSize: 9, color: 'var(--hx-94a3b8)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>div.</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{data.nombreDivision} división</div>
        <div style={{ fontSize: 12, color: 'var(--hx-94a3b8)', marginTop: 2 }}>
          {data.division > 1
            ? `Asciende el ${data.liga.porcentajeAscenso}% mejor de cada mes`
            : 'La división de los mejores'}
          {data.liga.estado === 'pausada' ? ' · Liga en pausa' : ''}
          {data.liga.estado === 'cerrada' ? ' · Temporada terminada' : ''}
        </div>
      </div>
      {copas.total > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <CopaBadge color={copas.color ?? (copas.temporadas ? 'temporada' : null)} veces={copas.veces || copas.temporadas} size={30} />
          <span style={{ fontSize: 10, color: 'var(--hx-94a3b8)' }}>{copas.total} {copas.total === 1 ? 'copa' : 'copas'}</span>
        </div>
      )}
    </div>
  );
}

function TarjetaJornada({ data }: { data: any }) {
  const router = useRouter();
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const estado = estadoJornada(data);
  // En el descanso y la semana del examen no se enseña la jornada anterior
  const sinJornada = !!data.descanso || (!!data.examen && data.jornada?.estado !== 'abierta');
  const j = sinJornada ? null : data.jornada;
  const r = sinJornada ? null : data.miResultado;

  let reloj: string | null = null;
  if (data.descanso) reloj = `Faltan ${cuentaAtras(data.descanso.iniciaEn, ahora)}`;
  if (j?.estado === 'programada') reloj = `Abre en ${cuentaAtras(j.fechaApertura, ahora)}`;
  if (j?.estado === 'abierta') reloj = `Cierra en ${cuentaAtras(j.fechaCierre, ahora)}`;

  return (
    <Caja style={{ border: estado.destacado ? `1.5px solid ${COLOR_LIGA}` : '1px solid var(--hx-f1f5f9)', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: estado.destacado ? COLOR_LIGA : TEXT_MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {estado.etiqueta}
        </span>
        {reloj && (
          <span style={{ fontSize: 11, fontWeight: 700, color: COLOR_LIGA, background: BG_LIGA, borderRadius: 999, padding: '3px 9px' }}>{reloj}</span>
        )}
      </div>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY }}>{estado.titulo}</div>
        <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 3, lineHeight: 1.45 }}>{estado.detalle}</div>
      </div>

      {r?.enviado && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {[
            ['Aciertos', r.aciertos],
            ['Fallos', r.fallos],
            ['En blanco', r.blancos],
            ['Tiempo', formatoTiempo(r.tiempoMs)],
          ].map(([label, valor]) => (
            <div key={label as string} style={{ background: 'var(--hx-f8f9fa)', borderRadius: 10, padding: '8px 4px', textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: TEXT_PRIMARY }}>{valor ?? '—'}</div>
              <div style={{ fontSize: 10, color: TEXT_MUTED }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {j && (j.estado === 'abierta' || j.estado === 'cerrada') && (
        <div style={{ fontSize: 11, color: TEXT_MUTED }}>
          {data.participantes > 0 ? `${data.participantes} ${data.participantes === 1 ? 'opositor ha entregado' : 'opositores han entregado'} en tu división` : 'Nadie ha entregado todavía en tu división'}
        </div>
      )}

      {j?.estado === 'abierta' && !r?.iniciado && (
        <div style={{ fontSize: 11, color: TEXT_MUTED, lineHeight: 1.45, background: 'var(--hx-f8f9fa)', borderRadius: 10, padding: '8px 10px' }}>
          Un solo intento. En cuanto empieces corre el reloj, aunque salgas de la app. Los fallos restan como en el examen.
        </div>
      )}

      {estado.accion && (
        <button
          onClick={() => router.push(estado.accion!.href)}
          style={{ width: '100%', border: 'none', borderRadius: 12, padding: 12, background: estado.destacado ? COLOR_LIGA : 'var(--c-primario)', color: 'var(--c-primario-texto)', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
        >
          {estado.accion.label}
        </button>
      )}
    </Caja>
  );
}

/** ⭐ Descanso entre temporadas: cómo te fue en la que ha terminado y quién la ganó. */
function TarjetaTemporadaTerminada({ anterior }: { anterior: any }) {
  const router = useRouter();
  const yo = anterior.yo;
  const campeones: any[] = anterior.campeones ?? [];
  return (
    <Caja style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div style={{ fontSize: 10, fontWeight: 700, color: TEXT_MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Temporada {anterior.temporada} · terminada
        </div>
        <div style={{ fontSize: 16, fontWeight: 800, color: TEXT_PRIMARY, marginTop: 3 }}>
          {yo ? `Quedaste ${yo.posicion}.º de ${anterior.participantes}` : 'No jugaste esta temporada'}
        </div>
        <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 2 }}>
          {yo
            ? `En la clasificación general${anterior.nombreDivision ? `, y terminaste en ${anterior.nombreDivision}` : ''}.`
            : 'En la próxima empiezas desde la primera jornada, como todos.'}
        </div>
      </div>

      {yo && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {[
            ['Puntos', formatoPuntos(yo.puntos)],
            ['Jornadas', yo.jornadas],
            ['Mejor nota', formatoNota(yo.mejorNota)],
          ].map(([label, valor]) => (
            <div key={label as string} style={{ background: 'var(--hx-f8f9fa)', borderRadius: 10, padding: '8px 4px', textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: TEXT_PRIMARY }}>{valor}</div>
              <div style={{ fontSize: 10, color: TEXT_MUTED }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {campeones.map((c, i) => (
        <div key={c.usuario?.id ?? i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AvatarMini usuario={c.usuario} size={28} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: TEXT_PRIMARY, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nombreVisible(c.usuario)}</div>
            <div style={{ fontSize: 11, color: TEXT_MUTED }}>Campeón de la temporada</div>
          </div>
          <CopaBadge color="temporada" size={24} />
        </div>
      ))}

      {anterior.participantes > 0 && (
        <button
          onClick={() => router.push('/app/liga/clasificacion?tab=general')}
          style={{ width: '100%', border: `1px solid color-mix(in srgb, ${COLOR_LIGA} 33%, transparent)`, background: 'var(--c-superficie)', color: COLOR_LIGA, borderRadius: 12, padding: 11, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          <BarChart3 size={15} /> Ver cómo quedó todo
        </button>
      )}
    </Caja>
  );
}

/** Tu puesto del mes, distancia al ascenso, podio de tu división y acceso a las clasificaciones. */
function TarjetaPosicion({ division, porcentaje }: { division: number; porcentaje: number }) {
  const router = useRouter();
  const { data: mia } = useMiLiga();
  const j = mia?.jornada;
  // ⭐ Ya la ha jugado y todavía no ha cerrado: los puntos llegan al cerrar
  const entregada = j?.estado === 'abierta' && !!mia?.miResultado?.enviado;
  const { data, isLoading } = useQuery({
    queryKey: ['liga-mensual', null, division],
    queryFn: async () => (await api.get('/liga/clasificacion/mensual', { params: { division } })).data,
    staleTime: 60_000,
  });

  const filas: any[] = data?.filas ?? [];
  const yo = filas.find((f) => f.esYo);
  const plazas: number = data?.plazasAscenso ?? 0;
  const corte = plazas > 0 ? filas[plazas - 1] : null;
  const enZona = !!yo?.zonaAscenso;
  const faltan = !enZona && yo && corte ? Math.max(0, Number(corte.puntos) - Number(yo.puntos)) : null;
  const podio = filas.slice(0, 3);

  let titular = 'Aún sin puntos este mes';
  let detalle = entregada
    ? `Ya has jugado la jornada: tus puntos llegan el ${diaHora(j.fechaCierre)}.`
    : 'Juega la jornada del fin de semana para entrar en la clasificación.';
  if (yo) {
    titular = `${yo.posicion}.º de ${filas.length} · ${formatoPuntos(yo.puntos)} puntos`;
    detalle = division === 1
      ? 'Primera división: el primero del mes gana la copa de oro.'
      : enZona
        ? `Estás en zona de ascenso (sube el ${porcentaje}% mejor).`
        : faltan != null
          ? `Te ${Number(faltan) === 1 ? 'falta 1 punto' : `faltan ${formatoPuntos(faltan)} puntos`} para la zona de ascenso.`
          : `Sube el ${porcentaje}% mejor de la división al cerrar el mes.`;
  }

  return (
    <Caja style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div style={{ fontSize: 10, fontWeight: 700, color: TEXT_MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Tu posición{data?.mes ? ` · ${nombreMes(data.mes)}` : ''}
        </div>
        {isLoading ? (
          <div style={{ fontSize: 13, color: TEXT_MUTED, marginTop: 4 }}>Cargando…</div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: TEXT_PRIMARY }}>{titular}</span>
              {enZona && <ArrowUp size={15} color="var(--hx-16a34a)" />}
            </div>
            <div style={{ fontSize: 12, color: enZona ? 'var(--hx-16a34a)' : TEXT_MUTED, marginTop: 2 }}>{detalle}</div>
          </>
        )}
      </div>

      {podio.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {podio.map((f: any) => (
            <div key={f.usuario?.id ?? f.posicion} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 18, fontSize: 12, fontWeight: 800, color: f.posicion === 1 ? '#EAB308' : f.posicion === 2 ? 'var(--hx-94a3b8)' : 'var(--hx-b45309)' }}>{f.posicion}</span>
              <AvatarMini usuario={f.usuario} size={24} />
              <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: f.esYo ? 800 : 600, color: TEXT_PRIMARY, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {nombreVisible(f.usuario)}{f.esYo ? ' (tú)' : ''}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: TEXT_PRIMARY }}>{formatoPuntos(f.puntos)} pts</span>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => router.push('/app/liga/clasificacion')}
        style={{ width: '100%', border: `1px solid ${`color-mix(in srgb, ${COLOR_LIGA} 33%, transparent)`}`, background: 'var(--c-superficie)', color: COLOR_LIGA, borderRadius: 12, padding: 11, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
      >
        <BarChart3 size={15} /> Ver clasificaciones
      </button>
    </Caja>
  );
}

function ComoFunciona({ data }: { data: any }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  return (
    <Caja>
      <button
        onClick={() => setAbierto((v) => !v)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
      >
        <span style={{ fontSize: 13, fontWeight: 700, color: TEXT_PRIMARY }}>¿Cómo funciona la liga?</span>
        <ChevronRight size={16} color={TEXT_MUTED} style={{ transform: abierto ? 'rotate(90deg)' : 'none', transition: 'transform .15s' }} />
      </button>
      {abierto && (
        <ul style={{ margin: '10px 0 0', paddingLeft: 18, fontSize: 12, color: TEXT_MUTED, lineHeight: 1.6 }}>
          <li>Cada fin de semana hay una jornada: abre el viernes a las {data.liga.horaApertura} y cierra el domingo a las {data.liga.horaCierre}.</li>
          <li>El lunes te avisamos de los temas que entran. Toda tu división hace el mismo test, con un solo intento.</li>
          <li>Se corrige como el examen: los fallos restan. A igualdad de nota, gana quien tarde menos.</li>
          <li>Puntos por jornada según tu puesto (hasta 100) y 10 más solo por participar.</li>
          <li>Al cerrar el mes asciende el {data.liga.porcentajeAscenso}% mejor de cada división. Durante la temporada nadie desciende.</li>
          <li>El campeón de cada división gana una copa: oro en Primera, plata en Segunda, bronce en Tercera, azul en Cuarta y verde en Quinta.</li>
          <li>La temporada termina con el examen: esa semana no hay jornada y el primero de la general gana la copa de temporada.</li>
          <li>La siguiente empieza un día 1, con al menos dos semanas de descanso. Todos salen una división por debajo de la que tenían, y los puntos vuelven a cero.</li>
        </ul>
      )}
      <button
        onClick={() => router.push('/app/preferencias')}
        style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 12, color: TEXT_MUTED }}
      >
        <Bell size={13} /> Configurar los avisos de la liga
      </button>
    </Caja>
  );
}
