import type { Metadata } from 'next';
import PantallaAviso from '@/components/ui/PantallaAviso';

export const metadata: Metadata = { title: 'Página no encontrada' };

export default function NotFound() {
  return <PantallaAviso titulo="Esta página no existe" texto="Puede que el enlace esté mal escrito o que la hayamos cambiado de sitio." />;
}
