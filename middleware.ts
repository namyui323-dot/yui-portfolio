import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { routing } from './src/i18n/routing';

const intlMiddleware = createMiddleware({ ...routing, localeDetection: true });

// 주소에 ?lang=en (또는 ?lang=ko) 가 있으면 그 언어를 우선 사용.
// 그 외(예: utm_source 같은 값)는 그대로 두고, 기존 언어 감지(쿠키 → 브라우저 언어 → 기본값)도 그대로 유지
export default function middleware(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('lang') ?? request.nextUrl.searchParams.get('locale');
  const forced = raw ? routing.locales.find((l) => l === raw.toLowerCase().slice(0, 2)) : undefined;
  if (forced) {
    request.cookies.set('NEXT_LOCALE', forced);
    const response = intlMiddleware(request);
    response.cookies.set('NEXT_LOCALE', forced, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 });
    return response;
  }
  return intlMiddleware(request);
}

export const config = { matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)'] };
