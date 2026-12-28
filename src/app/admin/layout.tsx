'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { FileText, Users, BarChart2, BookOpen, Home, ChevronRight, LogOut, Newspaper, Settings,Layers, BookMarked, LifeBuoy, Brain, Trophy, ScrollText, Smartphone, BookCopy, ClipboardList, Flag } from 'lucide-react';
import { BG_NEUTRAL } from '@/styles/tokens';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const navItems = [
  { href: '/admin', label: 'Inicio', icon: Home, exact: true },
  { href: '/admin/oposiciones', label: 'Oposiciones', icon: FileText },
  { href: '/admin/leyes', label: 'Leyes', icon: BookOpen },
  { href: '/admin/noticias', label: 'Noticias', icon: Newspaper },
  { href: '/admin/soporte', label: 'Soporte', icon: LifeBuoy },
  { href: '/admin/avisos', label: 'Avisos de error', icon: Flag },
  { href: '/admin/usuarios', label: 'Usuarios', icon: Users },
  { href: '/admin/estadisticas', label: 'Estadísticas', icon: BarChart2 },
  { href: '/admin/boe', label: 'BOE', icon: ScrollText },
  { href: '/admin/flashcards', label: 'Flashcards', icon: Layers },
  { href: '/admin/test', label: 'Test', icon: ClipboardList },
  { href: '/admin/psicotecnicos', label: 'Psicotécnicos', icon: Brain },
  { href: '/admin/liga', label: 'Liga Oplora', icon: Trophy },
  { href: '/admin/apuntes', label: 'Apuntes OPLORA', icon: BookMarked },
  { href: '/admin/temario-papel', label: 'Temario en papel', icon: BookCopy },
  { href: '/admin/configuracion', label: 'Configuración', icon: Settings },
];

// ⭐ Migas de pan legibles: nombre de sección en vez de la ruta y "Detalle" en vez de ids.
const NOMBRES_RUTA: Record<string, string> = {
  admin: 'Admin', nueva: 'Nueva', temas: 'Temas', convocatorias: 'Convocatorias',
  'banco-preguntas': 'Banco de preguntas', documentos: 'Documentos', examenes: 'Exámenes',
  preguntas: 'Preguntas', 'importar-test': 'Importar test', ...Object.fromEntries(navItems.map((n) => [n.href.split('/').pop() as string, n.label])),
};
function nombreSegmento(seg: string): string {
  if (NOMBRES_RUTA[seg]) return NOMBRES_RUTA[seg];
  if (/^[0-9a-f-]{16,}$/i.test(seg)) return 'Detalle';
  return seg;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { usuario, cargando, logout } = useAuth();
  const esAdmin = usuario?.rol === 'admin';
  // ⭐ Preguntas y flashcards con avisos de error por revisar
  const { data: avisosPendientes = 0 } = useQuery<number>({
    queryKey: ['avisos-error-total'],
    queryFn: async () => (await api.get('/avisos-error/admin/total')).data?.total ?? 0,
    enabled: esAdmin,
    staleTime: 60_000,
  });

  // ⭐ Antes el panel se pintaba a cualquiera con sesión (las acciones fallaban en el
  // servidor, pero se veía todo el panel). Ahora: sin sesión → login; sin rol admin → la app.
  useEffect(() => {
    if (cargando) return;
    if (!usuario) router.replace('/app/login');
    else if (usuario.rol !== 'admin') router.replace('/app/dashboard');
  }, [cargando, usuario, router]);

  if (cargando || !esAdmin) {
    return (
      <div className="op-claro" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BG_NEUTRAL, fontSize: 13, color: '#6b7280' }}>
        {cargando ? 'Comprobando acceso…' : 'Sin acceso al panel de administración'}
      </div>
    );
  }

  const inicial = (usuario?.nombre || usuario?.email || 'A').trim().charAt(0).toUpperCase();

  // ⭐ El panel de administración se queda siempre en claro (clase op-claro)
  return (
    <div className="op-claro" style={{ display: 'flex', height: '100vh', background: BG_NEUTRAL }}>

      {/* Sidebar */}
      <div style={{ width: '220px', background: '#111827', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>

        {/* Logo */}
        <div style={{ padding: '1.5rem 1.25rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '28px', height: '28px', background: '#3b82f6', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>
              📚
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>OPLORA</div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Panel Admin</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0.75rem 0.75rem', overflowY: 'auto' }}>
          <div style={{ fontSize: '10px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px', paddingLeft: '8px' }}>
            General
          </div>
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '7px 10px', borderRadius: '8px', marginBottom: '2px',
                  fontSize: '13px', fontWeight: active ? 500 : 400,
                  color: active ? 'white' : 'rgba(255,255,255,0.5)',
                  background: active ? 'rgba(255,255,255,0.1)' : 'none',
                  textDecoration: 'none', transition: 'all 0.15s',
                }}
              >
                <Icon size={15} />
                {label}
                {href === '/admin/avisos' && avisosPendientes > 0 && (
                  <span aria-label={`${avisosPendientes} por revisar`} style={{ fontSize: 11, fontWeight: 600, lineHeight: '18px', minWidth: 18, padding: '0 5px', boxSizing: 'border-box', borderRadius: 999, background: '#dc2626', color: 'white', textAlign: 'center' }}>{avisosPendientes}</span>
                )}
                {active && <ChevronRight size={12} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
              </Link>
            );
          })}
        </nav>

        {/* Footer sidebar */}
        <div style={{ padding: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            onClick={() => router.push('/app/dashboard')}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.4)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <Smartphone size={14} />
            Ir a la app
          </button>
          <button
            onClick={() => { logout(); router.replace('/app/login'); }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '8px', fontSize: '12px', color: 'rgba(255,255,255,0.4)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <LogOut size={14} />
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Topbar */}
        <div style={{ height: '52px', background: 'white', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', padding: '0 1.5rem', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#9ca3af' }}>
            {pathname.split('/').filter(Boolean).map((segment, i, arr) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {i > 0 && <ChevronRight size={11} />}
                <span style={{ color: i === arr.length - 1 ? '#111827' : '#9ca3af', fontWeight: i === arr.length - 1 ? 500 : 400 }}>
                  {nombreSegmento(segment)}
                </span>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>{usuario?.nombre ?? usuario?.email}</span>
            <div title={usuario?.email} style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, color: 'white' }}>
              {inicial}
            </div>
          </div>
        </div>

        {/* Content */}
        <main style={{ flex: 1, overflow: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}