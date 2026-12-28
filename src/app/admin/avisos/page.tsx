'use client';

// ⭐ Avisos de error que envían los usuarios desde los tests y las flashcards (dic 2026).
// Agrupados por pregunta o tarjeta: se corrige aquí mismo y se cierran todos sus avisos a la vez.

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { BG_NEUTRAL } from '@/styles/tokens';

type Estado = 'pendiente' | 'corregido' | 'descartado';
interface Aviso { motivo: string; comentario: string | null; creadoEn: string; quien: string }
interface Grupo {
  tipo: 'pregunta' | 'flashcard';
  id: string;
  total: number;
  avisos: Aviso[];
  contenido: {
    cita: string | null; explicacion: string | null; activa: boolean; estado: string;
    enunciado?: string; opciones?: string[]; correcta?: number; origen?: string; // pregunta
    tipoFC?: string; pregunta?: string; respuesta?: string; // flashcard
  };
}

const MOTIVO: Record<string, string> = {
  respuesta: 'La respuesta correcta no es esa',
  desactualizada: 'La ley ha cambiado',
  redaccion: 'Mal escrita o no se entiende',
  fuera_temario: 'No entra en el temario',
  otro: 'Otra cosa',
};
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
const FILTROS: { valor: Estado; texto: string }[] = [
  { valor: 'pendiente', texto: 'Pendientes' },
  { valor: 'corregido', texto: 'Corregidos' },
  { valor: 'descartado', texto: 'Descartados' },
];
const esVF = (t?: string) => t === 'vf' || t === 'trampa';
const mensaje = (e: any) => {
  const m = e?.response?.data?.message;
  return Array.isArray(m) ? m.join(' ') : typeof m === 'string' ? m : 'No se ha podido guardar. Inténtalo de nuevo.';
};

const boton: React.CSSProperties = { fontSize: 13, padding: '7px 13px', borderRadius: 8, border: '1px solid #e5e7eb', background: 'white', color: '#374151', cursor: 'pointer' };
const botonNegro: React.CSSProperties = { ...boton, background: '#111827', border: '1px solid #111827', color: 'white' };
const campo: React.CSSProperties = { width: '100%', boxSizing: 'border-box', fontSize: 13, lineHeight: 1.5, padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb', fontFamily: 'inherit', color: '#111827', background: 'white', resize: 'vertical' };

export default function AvisosErrorPage() {
  const [estado, setEstado] = useState<Estado>('pendiente');
  const { data: grupos = [], isLoading, isError, refetch } = useQuery<Grupo[]>({
    queryKey: ['avisos-error', estado],
    queryFn: async () => (await api.get('/avisos-error/admin', { params: { estado } })).data,
  });

  return (
    <div style={{ padding: '2rem', background: BG_NEUTRAL, minHeight: '100%' }}>
      <h1 style={{ fontSize: 20, fontWeight: 600, color: '#111827', margin: '0 0 4px' }}>Avisos de error</h1>
      <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 18px' }}>Lo que señalan los usuarios en preguntas y flashcards. Arriba, lo que más se repite.</p>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {FILTROS.map((f) => (
          <button key={f.valor} onClick={() => setEstado(f.valor)} aria-pressed={estado === f.valor} style={estado === f.valor ? botonNegro : boton}>{f.texto}</button>
        ))}
      </div>

      {isLoading ? (
        <div style={{ fontSize: 13, color: '#6b7280' }}>Cargando…</div>
      ) : isError ? (
        <div style={{ fontSize: 13, color: '#dc2626' }}>No se han podido cargar los avisos. <button onClick={() => refetch()} style={boton}>Reintentar</button></div>
      ) : grupos.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid #f3f4f6', borderRadius: 12, padding: '2rem', textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
          {estado === 'pendiente' ? 'No hay avisos pendientes.' : 'Aquí no hay nada todavía.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 900 }}>
          {grupos.map((g) => <Tarjeta key={`${estado}-${g.id}`} g={g} pendiente={estado === 'pendiente'} />)}
        </div>
      )}
    </div>
  );
}

function Tarjeta({ g, pendiente }: { g: Grupo; pendiente: boolean }) {
  const qc = useQueryClient();
  const [editando, setEditando] = useState(false);
  const c = g.contenido;
  const esPregunta = g.tipo === 'pregunta';
  const ruta = esPregunta ? `/test/banco/${g.id}` : `/flashcards/admin/${g.id}`;

  const cerrar = useMutation({
    // `cambios`: si los hay, primero se corrige el contenido y después se cierran sus avisos
    mutationFn: async ({ estado, cambios }: { estado: 'corregido' | 'descartado'; cambios?: any }) => {
      if (cambios) await api.patch(ruta, cambios);
      await api.patch(`/avisos-error/admin/${g.tipo}/${g.id}`, { estado });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['avisos-error'] });
      qc.invalidateQueries({ queryKey: ['avisos-error-total'] });
    },
  });

  return (
    <div style={{ background: 'white', border: '1px solid #f3f4f6', borderRadius: 12, padding: 18 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', fontSize: 12, color: '#6b7280', marginBottom: 10 }}>
        <span style={{ fontWeight: 600, color: '#111827' }}>{esPregunta ? 'Pregunta de test' : 'Flashcard'}</span>
        {c.cita && <span>{c.cita}</span>}
        {esPregunta && c.origen === 'convocatoria' && <span style={{ color: '#b45309' }}>De examen oficial</span>}
        {!c.activa && <span style={{ color: '#dc2626' }}>Desactivada</span>}
        <span style={{ marginLeft: 'auto', fontWeight: 600, color: '#dc2626' }}>{g.total} {g.total === 1 ? 'aviso' : 'avisos'}</span>
      </div>

      {editando ? (
        <Editor g={g} guardando={cerrar.isPending} onCancelar={() => { setEditando(false); cerrar.reset(); }} onGuardar={(cambios) => cerrar.mutate({ estado: 'corregido', cambios })} />
      ) : (
        <>
          <div style={{ fontSize: 14, fontWeight: 500, color: '#111827', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{esPregunta ? c.enunciado : c.pregunta}</div>
          {esPregunta ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
              {(c.opciones ?? []).map((o, i) => (
                <div key={i} style={{ fontSize: 13, lineHeight: 1.45, color: i === c.correcta ? '#15803d' : '#374151', fontWeight: i === c.correcta ? 600 : 400 }}>
                  {LETRAS[i]}) {o.replace(/^[a-fA-F]\)\s*/, '')}{i === c.correcta ? ' (correcta)' : ''}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: '#15803d', fontWeight: 600, marginTop: 8, whiteSpace: 'pre-line' }}>
              {esVF(c.tipoFC) ? (c.respuesta === 'true' ? 'Verdadero' : 'Falso') : c.respuesta}
            </div>
          )}
          {c.explicacion && <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5, marginTop: 8, whiteSpace: 'pre-line' }}>{c.explicacion}</div>}
        </>
      )}

      <ul style={{ listStyle: 'none', margin: '14px 0 0', padding: '10px 0 0', borderTop: '1px solid #f3f4f6', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {g.avisos.map((a, i) => (
          <li key={i} style={{ fontSize: 13, color: '#374151', lineHeight: 1.45, overflowWrap: 'anywhere' }}>
            <strong style={{ fontWeight: 600 }}>{MOTIVO[a.motivo] ?? a.motivo}</strong>
            {a.comentario ? `: ${a.comentario}` : ''}
            <span style={{ color: '#6b7280', fontSize: 12 }}> · {a.quien}, {new Date(a.creadoEn).toLocaleDateString('es-ES')}</span>
          </li>
        ))}
      </ul>

      {cerrar.isError && <div role="alert" style={{ fontSize: 13, color: '#dc2626', marginTop: 10 }}>{mensaje(cerrar.error)}</div>}

      {pendiente && !editando && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          <button onClick={() => setEditando(true)} disabled={cerrar.isPending} style={botonNegro}>Corregir</button>
          {c.activa && <button onClick={() => cerrar.mutate({ estado: 'corregido', cambios: { activa: false } })} disabled={cerrar.isPending} style={boton}>Desactivar</button>}
          <button onClick={() => cerrar.mutate({ estado: 'corregido' })} disabled={cerrar.isPending} style={boton}>Ya está corregida</button>
          <button onClick={() => cerrar.mutate({ estado: 'descartado' })} disabled={cerrar.isPending} style={boton}>Está bien, descartar</button>
        </div>
      )}
    </div>
  );
}

function Editor({ g, guardando, onCancelar, onGuardar }: { g: Grupo; guardando: boolean; onCancelar: () => void; onGuardar: (cambios: any) => void }) {
  const c = g.contenido;
  const esPregunta = g.tipo === 'pregunta';
  const [texto, setTexto] = useState((esPregunta ? c.enunciado : c.pregunta) ?? '');
  const [opciones, setOpciones] = useState<string[]>(c.opciones ?? []);
  const [correcta, setCorrecta] = useState(c.correcta ?? 0);
  const [respuesta, setRespuesta] = useState(c.respuesta ?? '');
  const [explicacion, setExplicacion] = useState(c.explicacion ?? '');

  const guardar = () => onGuardar(esPregunta
    ? { enunciado: texto, opciones, correcta, explicacion }
    : { pregunta: texto, respuesta, explicacion });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <textarea aria-label="Pregunta" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} style={campo} />
      {esPregunta ? (
        <div role="radiogroup" aria-label="Opción correcta" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Marca la opción correcta</div>
          {opciones.map((o, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="radio" name={`correcta-${g.id}`} aria-label={`La correcta es la ${LETRAS[i]}`} checked={correcta === i} onChange={() => setCorrecta(i)} />
              <textarea aria-label={`Opción ${LETRAS[i]}`} rows={1} value={o} onChange={(e) => setOpciones((p) => p.map((x, j) => (j === i ? e.target.value : x)))} style={campo} />
            </div>
          ))}
        </div>
      ) : esVF(c.tipoFC) ? (
        <select aria-label="Respuesta" value={respuesta} onChange={(e) => setRespuesta(e.target.value)} style={campo}>
          <option value="true">Verdadero</option>
          <option value="false">Falso</option>
        </select>
      ) : (
        <textarea aria-label="Respuesta" rows={2} value={respuesta} onChange={(e) => setRespuesta(e.target.value)} style={campo} />
      )}
      <textarea aria-label="Explicación" placeholder="Explicación" rows={3} value={explicacion} onChange={(e) => setExplicacion(e.target.value)} style={campo} />
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={guardar} disabled={guardando} style={botonNegro}>{guardando ? 'Guardando…' : 'Guardar y cerrar avisos'}</button>
        <button onClick={onCancelar} disabled={guardando} style={boton}>Cancelar</button>
      </div>
    </div>
  );
}
