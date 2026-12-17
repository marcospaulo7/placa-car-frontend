import type { Metadata } from 'next';
import { publicCanonical, type PublicIndexablePath } from './public-indexing';

export function publicPageMetadata(path: PublicIndexablePath, title: string, description: string): Metadata {
  const canonical = publicCanonical(path);
  const socialTitle = `${title} | Placa Car`;
  return {
    title,
    description,
    robots: { index: canonical !== null, follow: canonical !== null },
    ...(canonical ? { alternates: { canonical: canonical.href } } : {}),
    openGraph: {
      title: socialTitle,
      description,
      siteName: 'Placa Car',
      locale: 'pt_BR',
      type: 'website',
      ...(canonical ? {
        url: canonical.href,
        images: [{ url: new URL('/images/vehicle-studio.webp', canonical).href, alt: 'Imagem ilustrativa de um automóvel' }],
      } : {}),
    },
    twitter: {
      card: canonical ? 'summary_large_image' : 'summary',
      title: socialTitle,
      description,
      ...(canonical ? { images: [new URL('/images/vehicle-studio.webp', canonical).href] } : {}),
    },
  };
}
