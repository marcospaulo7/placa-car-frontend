import type { MetadataRoute } from 'next';
import { publicIndexingOrigin } from '../lib/public-indexing';

export default function robots(): MetadataRoute.Robots {
  const origin = publicIndexingOrigin();
  if (!origin) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/report', '/checkout', '/demo'] },
    sitemap: new URL('/sitemap.xml', origin).href,
  };
}
