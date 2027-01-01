import type { MetadataRoute } from 'next';
import { PAGINAS_LEGALES } from '@/lib/legal';

export default function sitemap(): MetadataRoute.Sitemap {
  const web = process.env.NEXT_PUBLIC_SITE_URL || 'https://oplora.es';
  return [{ url: `${web}/` }, ...PAGINAS_LEGALES.map((p) => ({ url: `${web}${p.href}` }))];
}
