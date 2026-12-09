import type { MetadataRoute } from 'next';
import { publicIndexingOrigin } from '../lib/public-indexing';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = publicIndexingOrigin();
  return origin ? [{ url: origin.href }] : [];
}
