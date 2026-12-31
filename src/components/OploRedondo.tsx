import { getOploUrl } from '@/lib/oplo';

/** OPLO dentro de un círculo, sin que se corten la varita ni los laureles. */
export function OploRedondo({ nivel, size }: { nivel: number; size: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', background: 'var(--c-azul-bg)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <img src={getOploUrl(nivel)} alt="" style={{ width: '80%', height: '80%', objectFit: 'contain', display: 'block' }} />
    </span>
  );
}
