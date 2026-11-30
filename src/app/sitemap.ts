import type { MetadataRoute } from 'next';
import { ENGINEERING_COURSES } from '@/data/coursesData';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://danshyar.ir';
  const courseEntries: MetadataRoute.Sitemap = ENGINEERING_COURSES.map((c) => ({
    url: `${baseUrl}/courses/${encodeURIComponent(c.code)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...courseEntries,
  ];
}
