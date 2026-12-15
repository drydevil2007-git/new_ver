import type { MetadataRoute } from 'next';
import { ENGINEERING_COURSES } from '@/data/coursesData';

export const dynamic = 'force-static';

const BASE_URL = 'https://danshyar.ir';
const STATIC_PAGES = [
  '/courses',
  '/about',
  '/privacy',
  '/course-sources',
  '/lessons',
  '/lessons/economic-dispatch',
  '/lessons/traffic-equilibrium',
  '/lessons/inventory-eoq',
  '/lessons/production-planning',
  '/lessons/clinic-queueing',
  '/lessons/bayes-medical-screening',
  '/lessons/battery-dynamic-programming',
  '/lessons/dijkstra-delivery-route',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const courseEntries: MetadataRoute.Sitemap = ENGINEERING_COURSES.map((course) => ({
    url: `${BASE_URL}/courses/${encodeURIComponent(course.code)}`,
  }));

  return [
    { url: BASE_URL },
    ...STATIC_PAGES.map((path) => ({ url: `${BASE_URL}${path}` })),
    ...courseEntries,
  ];
}
