import type { MetadataRoute } from 'next';
import { ENGINEERING_COURSES } from '@/data/coursesData';

export const dynamic = 'force-static';

const FIXED_LAST_MOD = '2026-12-13T10:00:00.000Z';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://danshyar.ir';
  const courseEntries: MetadataRoute.Sitemap = ENGINEERING_COURSES.map((c) => ({
    url: `${baseUrl}/courses/${encodeURIComponent(c.code)}`,
    lastModified: FIXED_LAST_MOD,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: FIXED_LAST_MOD,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...courseEntries,
  ];
}
