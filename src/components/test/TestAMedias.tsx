'use client';

// ⭐ «Tienes un test a medias»: para seguir el test o el simulacro que se dejó sin terminar.

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardCheck, Timer, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { claveSimulacro, claveTest, useEnCurso } from '@/lib/enCurso';
import { ConfirmacionInferior } from '@/components/test/SalirTest';
import { TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, SOMBRA } from '@/styles/tokens';

export default function TestAMedias() {
  const { usuario } = useAuth();
  const oposicionId = usuario?.oposicionActiva?.id;
  const [test, borrarTest] = useEnCurso<any>(claveTest(usuario?.id));
  const [simulacro, borrarSimulacro] = useEnCurso<any>(claveSimulacro(usuario?.id));

  // Solo los de la oposición que prepara ahora
  const filas = [
    { d: test, borrar: borrarTest, Icon: ClipboardCheck, nombre: 'test' },
    { d: simulacro, borrar: borrarSimulacro, Icon: Timer, nombre: 'simulacro' },
  ].filter((f) => f.d && f.d.oposicionId === oposicionId && f.d.contestadas > 0);

  if (!filas.length) return null;
  return <>{filas.map((f) => <Tarjeta key={f.nombre} {...f} />)}</>;
}

function Tarjeta({ d, borrar, Icon, nombre }: { d: any; borrar: () => void; Icon: any; nombre: string }) {
  const router = useRouter();
  const [confirmar, setConfirmar] = useState(false);
  return (
    <div style={{ background: 'var(--c-superficie)', borderRadius: 18, boxShadow: SOMBRA, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--c-azul-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} color="var(--c-azul)" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT_PRIMARY }}>Tienes un {nombre} a medias</div>
        <div style={{ fontSize: 12, color: TEXT_SECONDARY, marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {d.titulo} · {d.contestadas} de {d.total}
        </div>
      </div>
      <button onClick={() => router.push(d.url)} style={{ flexShrink: 0, background: 'var(--c-azul)', color: 'var(--c-sobre-color)', border: 'none', fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '9px 14px', cursor: 'pointer' }}>
        Seguir
      </button>
      <button onClick={() => setConfirmar(true)} aria-label={`Descartar el ${nombre} a medias`} style={{ flexShrink: 0, background: 'none', border: 'none', padding: 4, margin: '0 -6px 0 -4px', cursor: 'pointer', display: 'flex' }}>
        <X size={16} color={TEXT_MUTED} />
      </button>
      <ConfirmacionInferior
        abierta={confirmar}
        titulo={`¿Descartar este ${nombre}?`}
        texto="Se borrarán las respuestas que llevas."
        textoConfirmar="Descartar"
        textoCancelar="Conservar"
        onCancelar={() => setConfirmar(false)}
        onConfirmar={borrar}
      />
    </div>
  );
}
