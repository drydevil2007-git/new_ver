import type { Metadata } from 'next';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export const metadata: Metadata = {
  title: 'دانشیار — پلتفرم جامع آموزش دانشگاهی و مهندسی | DaneshYar',
  description:
    'پلتفرم جامع آموزش مهندسی و دانشگاهی دانشیار (Next.js SSR) با بیش از ۲۶۰ درس تخصصی، دستیار فاینمن، حل گام‌به‌گام فرمول‌ها با LaTeX، نقشه سه‌بعدی دروس، فلش‌کارت لایتنر و ۲۱ ریلز تخصصی.',
  metadataBase: new URL('https://danshyar.ir'),
  openGraph: {
    siteName: 'دانشیار',
    locale: 'fa_IR',
    type: 'website',
    title: 'دانشیار — پلتفرم جامع آموزش دانشگاهی و مهندسی | DaneshYar',
    description:
      'دستیار فاینمن، حل فرمول‌های مهندسی با LaTeX، نقشه سه‌بعدی پیش‌نیازها، فلش‌کارت لایتنر و اتاق مطالعه اشتراکی.',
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
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/fonts/Vazirmatn-Variable.woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/katex/katex.min.css" />
        <script src="/scripts/tailwindcss.js" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.tailwind = window.tailwind || {}; window.tailwind.config = { darkMode: 'class', theme: { extend: { fontFamily: { sans: ['Vazirmatn', 'system-ui', 'sans-serif'] } } } };`,
          }}
        />
      </head>
      <body className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased">
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
