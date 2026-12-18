import type { MetadataRoute } from 'next';
import { publicCanonical, publicIndexablePaths } from '../lib/public-indexing';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicIndexablePaths.flatMap(path => {
    const canonical = publicCanonical(path);
    return canonical ? [{ url: canonical.href }] : [];
  });
}
