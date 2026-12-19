// GA4 측정 ID. Vercel 환경변수 NEXT_PUBLIC_GA_ID가 있으면 그 값을, 없으면 아래 기본값을 씁니다.
// GA4 측정 ID는 모든 방문자 페이지에 노출되는 공개 식별자입니다(비밀값 아님).
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-VC06ZQK26B';

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// GA4 이벤트 전송. gtag 스크립트가 아직 로드되지 않았거나 광고 차단기 등으로 막혔으면 조용히 무시합니다.
export function trackEvent(name: string, params?: EventParams) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
}
