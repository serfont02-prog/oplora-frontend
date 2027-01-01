import type { MetadataRoute } from 'next';

// ⭐ Los buscadores ven la portada y las páginas legales; la app por dentro, no.
export default function robots(): MetadataRoute.Robots {
  const web = process.env.NEXT_PUBLIC_SITE_URL || 'https://oplora.es';
  return { rules: { userAgent: '*', allow: '/', disallow: ['/app/', '/admin'] }, sitemap: `${web}/sitemap.xml` };
}
