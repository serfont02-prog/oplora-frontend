'use client';

import { useState } from 'react';
import { RotateCw } from 'lucide-react';

const BG_APP = 'var(--c-bg-dashboard)';
const TEXT_PRIMARY = 'var(--hx-111827)';
const TEXT_SECONDARY = 'var(--hx-6b7280)';
const TEXT_MUTED = 'var(--hx-9ca3af)';

const flashcards = [
  {
    id: 1,
    front: '¿Cómo funcionan los tests?',
    back: 'Cada test tiene preguntas aleatorias del temario. Responde y aprende con explicaciones claras.',
  },
  {
    id: 2,
    front: '¿Qué son los puntos?',
    back: 'Ganas puntos al acertar preguntas, dominar flashcards y ganar duelos. Con ellos subes de nivel.',
  },
  {
    id: 3,
    front: '¿Qué es el nivel?',
    back: 'Mide tu constancia. Empiezas como Aspirante y, a base de practicar, puedes llegar a Leyenda.',
  },
  {
    id: 4,
    front: '¿Qué pasa si fallo?',
    back: 'Nada. Aprenderás más rápido. Cada fallo te enseña algo nuevo.',
  },
];

type Props = {
  onFinish: () => void;
};

export default function OnboardingFlashcards({ onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);

  const card = flashcards[index];

  const next = () => {
    if (index === flashcards.length - 1) {
      onFinish();
      return;
    }
    setIndex(index + 1);
    setShowBack(false);
  };

  return (
    <main style={{ minHeight: '100vh', background: BG_APP, padding: '1.25rem 1.25rem 96px' }}>
      <section style={{ maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: TEXT_MUTED, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
            Flashcards
          </div>
          <div style={{ fontSize: 19, fontWeight: 700, color: TEXT_PRIMARY }}>
            Conceptos clave de OPLORA
          </div>
        </div>

        {/* Progreso */}
        <div style={{ display: 'flex', gap: 6 }}>
          {flashcards.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1, height: 4, borderRadius: 999,
                background: i <= index ? '#1F7CFF' : 'var(--hx-e5e7eb)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>

        {/* Tarjeta */}
        <div
          onClick={() => setShowBack(!showBack)}
          style={{
            background: 'var(--c-superficie)', borderRadius: '18px', padding: '2rem 1.5rem',
            cursor: 'pointer', minHeight: 200,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
            border: '1px solid var(--hx-f1f5f9)', textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 17, fontWeight: 600, color: TEXT_PRIMARY, lineHeight: 1.5 }}>
            {showBack ? card.back : card.front}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: TEXT_MUTED, marginTop: 8 }}>
            <RotateCw size={12} />
            Toca para {showBack ? 'ver la pregunta' : 'ver la respuesta'}
          </div>
        </div>

        <button
          onClick={next}
          style={{
            width: '100%', padding: '14px 18px', borderRadius: '12px',
            background: 'var(--hxbg-111827)', color: 'var(--c-primario-texto)', fontSize: 14, fontWeight: 700,
            border: 'none', cursor: 'pointer',
          }}
        >
          {index === flashcards.length - 1 ? 'Finalizar' : 'Siguiente'}
        </button>
      </section>
    </main>
  );
}