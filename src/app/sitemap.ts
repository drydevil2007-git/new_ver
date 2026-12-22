import type { MetadataRoute } from 'next';
import { ENGINEERING_COURSES } from '@/data/coursesData';

export const dynamic = 'force-static';

const BASE_URL = 'https://danshyar.ir';
const STATIC_PAGES = [
  '/courses',
  '/formulas',
  '/about',
  '/privacy',
  '/course-sources',
  '/lessons',
  '/lessons/staff-scheduling-integer-program',
  '/lessons/bakery-newsvendor',
  '/lessons/project-crashing-cpm',
  '/lessons/ab-test-sample-size',
  '/lessons/acceptance-sampling-quality-control',
  '/lessons/transportation-shipping',
  '/lessons/reliability-redundancy',
  '/lessons/economic-dispatch',
  '/lessons/traffic-equilibrium',
  '/lessons/prime-ratios-graph-proof',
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
