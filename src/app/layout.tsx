import type { Metadata } from 'next';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SentryInit } from '@/components/SentryInit';
import { PrivacyConsentBanner } from '@/components/PrivacyConsentBanner';

export const metadata: Metadata = {
  title: 'دانشیار | راهنماهای درسی دانشگاهی، حل تمرین و چت با جزوه',
  description:
    '۲۶۳ راهنمای درسی گزیده در ۸۰ حوزه؛ جست‌وجوی درس، چت با جزوه PDF، حل گام‌به‌گام و ابزارهای آمادگی امتحان. راهنماها جایگزین چارت رسمی نیستند.',
  metadataBase: new URL('https://danshyar.ir'),
  verification: {
    google: 'htbdi9NlYCbMda3gFkMcMWg5dY0PsQvUmq9fIggTS7A',
  },
  alternates: {
    canonical: 'https://danshyar.ir',
  },
  openGraph: {
    siteName: 'دانشیار',
    locale: 'fa_IR',
    type: 'website',
    url: 'https://danshyar.ir',
    title: 'دانشیار | راهنماهای درسی دانشگاهی، حل تمرین و چت با جزوه',
    description:
      '۲۶۳ راهنمای درسی گزیده در ۸۰ حوزه؛ جست‌وجوی درس، چت با جزوه PDF، حل گام‌به‌گام و ابزارهای آمادگی امتحان. راهنماها جایگزین چارت رسمی نیستند.',
    images: [{ url: '/og-image.jpg', alt: 'دانشیار؛ راهنماهای درسی و ابزارهای یادگیری دانشگاهی' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'دانشیار | راهنماهای درسی دانشگاهی، حل تمرین و چت با جزوه',
    description:
      '۲۶۳ راهنمای درسی گزیده در ۸۰ حوزه؛ جست‌وجوی درس، چت با جزوه PDF، حل گام‌به‌گام و ابزارهای آمادگی امتحان.',
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="light">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="stylesheet" href="/katex/katex.min.css" />
        <script src="/scripts/tailwindcss.js" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.tailwind = window.tailwind || {}; window.tailwind.config = { darkMode: 'class', theme: { extend: { fontFamily: { sans: ['Vazirmatn', 'system-ui', 'sans-serif'] } } } };`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  name: 'دانشیار (DaneshYar)',
                  url: 'https://danshyar.ir',
                  logo: 'https://danshyar.ir/og-image.jpg',
                },
                {
                  '@type': 'WebSite',
                  name: 'دانشیار',
                  url: 'https://danshyar.ir',
                  potentialAction: {
                    '@type': 'SearchAction',
                    target: 'https://danshyar.ir/courses?q={search_term_string}',
                    'query-input': 'required name=search_term_string',
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased">
        <SentryInit />
        <PrivacyConsentBanner />
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
