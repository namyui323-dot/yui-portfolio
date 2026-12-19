import '../styles/globals.css';
import { Inter } from 'next/font/google';
import Header from '@/components/header';
import ActiveSectionContextProvider from '@/context/active-section-context';
import Footer from '@/components/footer';
import ThemeSwitch from '@/components/theme-switch';
import ThemeContextProvider from '@/context/theme-context';
import { NextIntlClientProvider } from 'next-intl';
import { notFound } from 'next/navigation';
import { getMessages, getTranslations } from 'next-intl/server';
import LanguageSelector from '@/components/locale/LanguageSelector';
import { Analytics } from '@vercel/analytics/next';
import Script from 'next/script';
import { GA_MEASUREMENT_ID } from '@/lib/gtag';

const inter = Inter({ subsets: ['latin'] });

// 브라우저 탭 제목·검색 설명 (messages의 site 항목 또는 시트 Settings 탭)
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'site' });
  return {
    metadataBase: new URL('https://yui-portfolio-n7rd.vercel.app'),
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      type: 'website',
      // 링크 미리보기 대표 사진 (링크드인·카톡 등). 프로젝트별 사진은 app/[locale]/project/[id]/page.tsx 참고
      images: [{ url: '/projects/og/home.jpg', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', images: ['/projects/og/home.jpg'] },
  };
  
}

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; 
}

export default async function Layout({ children, params }: LayoutProps) {
  
  const { locale } = await params;

  let messages;
  try {
    messages = await getMessages();
  } catch (error) {
    notFound();
  }
  return (
    <html lang={locale} className="!scroll-smooth">
      <NextIntlClientProvider locale={locale} messages={messages}>
        <body
          className={`${inter.className} relative pt-28 sm:pt-36 min-h-screen bg-gray-50 text-gray-950 dark:bg-gray-900 dark:text-gray-50 dark:text-opacity-90`}
        >
          <div className="bg-[#b0c4de] absolute top-[-6rem] -z-10 right-[11rem] h-[31.25rem] w-[31.25rem] rounded-full blur-[10rem] sm:w-[68.75rem] dark:bg-[#283447]"></div>
          <div className="bg-[#a3b4cc] absolute -z-10 top-[-6rem] left-[-35rem] h-[31.25rem] w-[50rem] rounded-full blur-[10rem] sm:w-[68.7rem] md:left-[-33rem] lg:left-[-28rem] xl:left-[15rem] 2xl:left-[-5rem] dark:bg-[#2b3b51]"></div>
          <ThemeContextProvider>
            <ActiveSectionContextProvider>
              <Header />
              {children}
              <Footer />
              <LanguageSelector />
              <ThemeSwitch />
              {GA_MEASUREMENT_ID && (
                <>
                  {/* Google Analytics 4 (gtag.js) — 방문자 수·페이지뷰·CV 다운로드 이벤트 수집 */}
                  <Script
                    src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                    strategy="afterInteractive"
                  />
                  <Script id="ga4-init" strategy="afterInteractive">
                    {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
                  </Script>
                </>
              )}
              <Analytics />
            </ActiveSectionContextProvider>
          </ThemeContextProvider>
        </body>
      </NextIntlClientProvider>
    </html>
  );
}
