import type { Metadata } from 'next';
import Link from 'next/link';
import { PaginaLegal, P } from '@/components/legal/PaginaLegal';
import { PAGINAS_LEGALES, TITULAR } from '@/lib/legal';
import { TEXT_PRIMARY } from '@/styles/tokens';

export const metadata: Metadata = { title: 'Información legal' };

export default function LegalPage() {
  return (
    <PaginaLegal titulo="Información legal">
      <P>Aquí tienes las condiciones y políticas que se aplican a OPLORA.</P>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '14px 0 16px' }}>
        {PAGINAS_LEGALES.map((p) => (
          <Link key={p.href} href={p.href}
            style={{ display: 'block', padding: '13px 14px', borderRadius: 12, border: '1px solid var(--c-borde)', color: TEXT_PRIMARY, fontWeight: 700, textDecoration: 'none' }}>
            {p.titulo}
          </Link>
        ))}
      </div>
      <P>Para cualquier duda, escríbenos a {TITULAR.email} o desde Perfil → Contactar con soporte.</P>
    </PaginaLegal>
  );
}
