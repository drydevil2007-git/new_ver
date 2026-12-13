import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SentryInit } from '@/components/SentryInit';

export const metadata: Metadata = {
  title: 'دانشیار — دستیار هوشمند آموزش دانشگاهی، چت با جزوه و حل تمرین | DaneshYar',
  description:
    'جزوه‌ات رو بده، تا روز امتحان آماده‌ات می‌کنم! پلتفرم رایگان آموزش دانشگاهی دانشیار با چت هوشمند جزوه PDF، حل گام‌به‌گام سوال از روی عکس، آزمون‌ساز هوشمند و موتور محاسبات مهندسی.',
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
    title: 'دانشیار — دستیار هوشمند آموزش دانشگاهی و آمادگی امتحان | DaneshYar',
    description:
      'چت با جزوه PDF، حل گام‌به‌گام فرمول‌ها از روی عکس، تخته سفید هوشمند، آزمون‌ساز ۵ تا ۲۰ تستی و آزمایشگاه شبیه‌سازی فیزیک و مهندسی.',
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
                    target: 'https://danshyar.ir/?q={search_term_string}',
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
        <ErrorBoundary>{children}</ErrorBoundary>
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "zsj767qxxh");`}
        </Script>
      </body>
    </html>
  );
}
