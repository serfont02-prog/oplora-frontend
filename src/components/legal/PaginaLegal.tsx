// ⭐ Diseño común de las páginas legales (/legal/...). Son públicas: se ven sin iniciar sesión,
// porque Stripe y los clientes tienen que poder leerlas antes de registrarse o pagar.

import Link from 'next/link';
import LogoOplora from '@/components/marca/LogoOplora';
import { PAGINAS_LEGALES, FECHA_LEGAL } from '@/lib/legal';
import { BG_NEUTRAL, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, SOMBRA } from '@/styles/tokens';

export function PaginaLegal({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: BG_NEUTRAL, padding: '24px 16px 48px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
          <Link href="/app/dashboard" aria-label="Ir a OPLORA"><LogoOplora alto={34} /></Link>
          <Link href="/legal" style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-azul)', textDecoration: 'none' }}>
            Información legal
          </Link>
        </div>

        <main style={{ background: 'var(--c-superficie)', borderRadius: 20, boxShadow: SOMBRA, padding: '26px 22px 28px' }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: TEXT_PRIMARY, margin: 0, lineHeight: 1.25 }}>{titulo}</h1>
          <p style={{ fontSize: 12.5, color: TEXT_MUTED, margin: '6px 0 18px' }}>Última actualización: {FECHA_LEGAL}</p>
          <div style={{ fontSize: 14.5, color: TEXT_SECONDARY, lineHeight: 1.65 }}>{children}</div>
        </main>

        <nav aria-label="Páginas legales" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 16px', marginTop: 18 }}>
          {PAGINAS_LEGALES.map((p) => (
            <Link key={p.href} href={p.href} style={{ fontSize: 12.5, color: TEXT_MUTED, textDecoration: 'none' }}>{p.titulo}</Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function Apartado({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: 22 }}>
      <h2 style={{ fontSize: 16.5, fontWeight: 800, color: TEXT_PRIMARY, margin: '0 0 6px', lineHeight: 1.35 }}>{titulo}</h2>
      {children}
    </section>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return <p style={{ margin: '0 0 10px' }}>{children}</p>;
}

export function Lista({ children }: { children: React.ReactNode }) {
  return <ul style={{ margin: '0 0 10px', paddingLeft: 20 }}>{children}</ul>;
}

export function Li({ children }: { children: React.ReactNode }) {
  return <li style={{ marginBottom: 5 }}>{children}</li>;
}

export function Destacado({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--c-azul-bg)', borderRadius: 12, padding: '12px 14px', margin: '6px 0 12px', color: TEXT_PRIMARY }}>
      {children}
    </div>
  );
}

export function Enlace({ href, children }: { href: string; children: React.ReactNode }) {
  const externo = href.startsWith('http') || href.startsWith('mailto:');
  return externo
    ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" style={{ color: 'var(--c-azul)', fontWeight: 600 }}>{children}</a>
    : <Link href={href} style={{ color: 'var(--c-azul)', fontWeight: 600 }}>{children}</Link>;
}
