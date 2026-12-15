'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import { projectsData } from '@/lib/data';
import P08Detail from './p08-detail';
import { ICONS } from '@/lib/icons';

type ProjectProps = (typeof projectsData)[number] & { index: number };

// 프로젝트 번호로 찾을 파일 확장자 (앞에서부터 차례로 시도)
const EXTS = ['mp4', 'webm', 'png', 'jpg', 'jpeg', 'webp', 'gif'];

// description 칸에 ## / - / > 로 구조를 쓰면 상세 화면에 섹션형으로 표시됨
const isStructured = (t?: string) => !!t && /^(##|-|>) /m.test(t);

// 카드에 보일 짧은 요약: 첫 섹션(##, -) 앞에 쓴 일반 문장만 사용 (성과 칩 줄은 순서와 상관없이 제외)
function summarize(text: string): string {
  const intro: string[] = [];
  for (const l of text.split(/\n/).map((x) => x.trim()).filter(Boolean)) {
    if (/^(##|-) /.test(l)) break;
    if (l.startsWith('> ') || l.startsWith('# ')) continue; // 성과 문구·성과 칩 줄은 요약에서 제외
    intro.push(l);
  }
  return intro.join(' ').replace(/\*\*/g, '');
}

// "# 한 줄" = 면접관이 가장 궁금한 '그래서 뭘 해냈나'를 숫자 위에 작게 보여주는 문구
function headlineOf(text: string): string {
  const l = text.split(/\n/).map((x) => x.trim()).find((x) => x.startsWith('# '));
  return l ? l.slice(2).replace(/\*\*/g, '') : '';
}

// 카드에 보일 핵심 성과: "> 키워드 | 값" 줄을 작은 칩으로
function metricsOf(text: string): { value: string; label: string }[] {
  return text
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('> '))
    .map((l) => {
      const [label, ...rest] = l.slice(2).split('|');
      return rest.length ? { label: label.trim(), value: rest.join('|').trim() } : { label: '', value: label.trim() };
    });
}

// 문장 안의 **숫자·핵심어**를 형광펜처럼 강조
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i} className="rounded bg-amber-200/70 px-1 font-semibold text-gray-900 dark:bg-amber-300/20 dark:text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

// 시트의 detail 칸 글을 섹션형으로 변환
//  ## 제목        → 번호가 붙은 섹션 (예: 맥락과 목표 / 판단과 실행 / 변화와 성과)
//  - 내용         → 목록 (문장 안 **강조** 가능)
//  > 키워드 | 값  → 큰 숫자 성과 카드 (예: > 시간 | 약 3일 → 하루)
//  ![설명](사진 주소) → 사진 (누르면 사이트 안에서 크게 보기, X·Esc·바깥 클릭으로 닫기)
//  ![설명|s](사진 주소) → 작은 사진 (연속해서 쓰면 작게 나란히, 5개면 가로로 긴 퍼즐 배치(왼2·가운데1·오른2), 누르면 크게 보기)
//  ### 소제목     → 섹션 안의 작은 제목 (예: 01. 제품 포트폴리오)
//  = 층 이름 | 장비1, 장비2 | 짧은 설명 → 피부층처럼 위에서 아래로 쌓이는 표 (줄 순서대로 표피·진피·피하 색)
//  그 외 줄       → 일반 문단
const IMG = /^!\[([^\]]*)\]\((\S+)\)$/;
function imgUrl(v: string): string {
  const m = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]+)/);
  return m ? `https://lh3.googleusercontent.com/d/${m[1]}` : v;
}
// 작은 사진 5개를 퍼즐 조각처럼 배치할 때의 조각 위치(전체 대비 %)와 모양 (왼쪽 2 · 가운데 1 · 오른쪽 2, 사선 틈)
const PUZZLE = [
  { l: 0.00, t: 0.00, w: 24.41, h: 50.53, poly: '0.00% 0.00%, 96.40% 0.00%, 100.00% 100.00%, 0.00% 91.45%' },
  { l: 0.00, t: 50.34, w: 25.27, h: 49.66, poly: '0.00% 0.00%, 96.88% 8.70%, 100.00% 100.00%, 0.00% 100.00%' },
  { l: 24.73, t: 0.00, w: 50.40, h: 100.00, poly: '0.00% 0.00%, 97.12% 0.00%, 100.00% 100.00%, 3.45% 100.00%' },
  { l: 74.88, t: 0.00, w: 25.12, h: 49.65, poly: '0.00% 0.00%, 100.00% 0.00%, 100.00% 91.33%, 2.87% 100.00%' },
  { l: 75.65, t: 49.48, w: 24.35, h: 50.52, poly: '0.00% 8.52%, 100.00% 0.00%, 100.00% 100.00%, 2.75% 100.00%' },
];
function renderDetail(text: string, onZoom?: (src: string, alt: string) => void): ReactNode {
  type Section = { title?: string; nodes: ReactNode[] };
  const sections: Section[] = [{ nodes: [] }];
  let bullets: string[] = [];
  let metrics: { value: string; label: string }[] = [];
  let layers: { name: string; items: string[]; note: string }[] = [];
  const cur = () => sections[sections.length - 1];
  let smalls: { url: string; alt: string }[] = [];

  const flushSmalls = () => {
    if (!smalls.length) return;
    const nodes = cur().nodes;
    const items = smalls;
    smalls = [];
    const tile = (it: { url: string; alt: string }, key: number, cls = '') => (
      <figure key={key} className={cls}>
        <button
          type="button"
          onClick={() => onZoom?.(it.url, it.alt)}
          aria-label={it.alt || 'image'}
          className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-black/10 bg-white dark:border-white/10"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={it.url} alt={it.alt} loading="lazy" className="w-full h-auto transition hover:opacity-90" />
        </button>
        {it.alt && <figcaption className="mt-1 text-xs leading-5 text-gray-500 dark:text-white/50">{it.alt}</figcaption>}
      </figure>
    );
    // 5개: 가로로 긴 퍼즐 — 왼쪽 2(1·2번째) · 가운데 1(3번째, 크게) · 오른쪽 2(4·5번째). 사진은 기울이지 않고 조각 틈만 사선
    if (items.length === 5) {
      nodes.push(
        <div
          key={`s${nodes.length}`}
          className="relative !mt-6 w-full"
          style={{ aspectRatio: '1000 / 290' }}
        >
          {items.map((it, i) => {
            const pc = PUZZLE[i];
            return (
              <button
                key={i}
                type="button"
                title={it.alt}
                aria-label={it.alt || 'image'}
                onClick={() => onZoom?.(it.url, it.alt)}
                className="group absolute block cursor-zoom-in overflow-hidden bg-black"
                style={{ left: `${pc.l}%`, top: `${pc.t}%`, width: `${pc.w}%`, height: `${pc.h}%`, clipPath: `polygon(${pc.poly})` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.url} alt={it.alt} loading="lazy" className="h-full w-full object-cover transition group-hover:brightness-110" />
                {it.alt && (
                  <span className="absolute bottom-1.5 left-[6%] rounded bg-black/55 px-1.5 py-0.5 text-[10px] leading-4 text-white">{it.alt}</span>
                )}
              </button>
            );
          })}
        </div>,
      );
      return;
    }
    // 그 외: 개수에 맞춰 한 줄에 균등 배치 (4개 이하는 한 줄, 6개는 3+3, 그 이상은 4개씩)
    const n = items.length;
    // 1~4개도 한 장의 폭은 1/4로 유지 (1개면 왼쪽에 작게 하나만), 6개는 3+3
    const colsSm = n === 6 ? 3 : 4;
    const SM: Record<number, string> = { 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4' };
    nodes.push(
      <div key={`s${nodes.length}`} className={`!mt-6 grid grid-cols-2 gap-3 ${SM[colsSm]}`}>
        {items.map((it, i) => tile(it, i))}
      </div>,
    );
  };

  const flush = () => {
    const nodes = cur().nodes;
    if (bullets.length) {
      nodes.push(
        <ul key={`u${nodes.length}`} className="space-y-4">
          {bullets.map((b, i) => {
            const at = b.indexOf(' · ');
            const label = at > 0 ? b.slice(0, at) : '';
            const body = at > 0 ? b.slice(at + 3) : b;
            return (
              <li key={i} className="flex gap-3">
                <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400 dark:bg-white/40" />
                <div>
                  {label && <div className="font-medium text-gray-900 dark:text-white">{inline(label)}</div>}
                  <div>{inline(body)}</div>
                </div>
              </li>
            );
          })}
        </ul>,
      );
      bullets = [];
    }
    if (metrics.length) {
      nodes.push(
        <div key={`m${nodes.length}`} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {metrics.map((m, i) => (
            <div key={i} className="rounded-xl border border-black/10 bg-gray-50 p-4 dark:border-white/10 dark:bg-white/5">
              {m.label && <div className="text-sm font-medium text-gray-600 dark:text-white/70">{m.label}</div>}
              <div className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">{m.value}</div>
            </div>
          ))}
        </div>,
      );
      metrics = [];
    }
    if (layers.length) {
      const tone = [
        'bg-amber-100 text-amber-900 dark:bg-amber-300/20 dark:text-amber-100',
        'bg-rose-200 text-rose-900 dark:bg-rose-400/25 dark:text-rose-100',
        'bg-yellow-200 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-100',
        'bg-stone-200 text-stone-900 dark:bg-stone-400/20 dark:text-stone-100',
      ];
      nodes.push(
        <div key={`l${nodes.length}`} className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
          {layers.map((ly, i) => (
            <div key={i} className={`flex flex-col sm:flex-row ${i > 0 ? 'border-t border-black/10 dark:border-white/10' : ''}`}>
              <div className={`flex shrink-0 items-center px-4 py-3 text-sm font-semibold sm:w-36 ${tone[i % tone.length]}`}>{ly.name}</div>
              <div className="flex-1 px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {ly.items.map((it) => (
                    <span key={it} className="rounded-full bg-gray-900 px-3 py-1 text-sm font-medium leading-6 text-white dark:bg-white dark:text-gray-900">{it}</span>
                  ))}
                </div>
                {ly.note && <div className="mt-2 text-sm leading-6 text-gray-600 dark:text-white/65">{inline(ly.note)}</div>}
              </div>
            </div>
          ))}
        </div>,
      );
      layers = [];
    }
  };

  text
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((l) => {
      const img = l.match(IMG);
      const small = !!img && /\|\s*(s|small|작게)\s*$/i.test(img[1]);
      if (!small) flushSmalls();
      if (img && small) {
        if (!smalls.length) flush();
        return void smalls.push({ url: imgUrl(img[2]), alt: img[1].replace(/\s*\|\s*(s|small|작게)\s*$/i, '') });
      }
      if (img) {
        flush();
        const url = imgUrl(img[2]);
        return void cur().nodes.push(
          <figure key={`f${cur().nodes.length}`} className="!mt-6">
            <button
              type="button"
              onClick={() => onZoom?.(url, img[1])}
              aria-label={img[1] || 'image'}
              className="block w-full cursor-zoom-in overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/10"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={img[1]} loading="lazy" className="w-full h-auto transition hover:opacity-90" />
            </button>
            {img[1] && <figcaption className="mt-2 text-sm text-gray-500 dark:text-white/50">{img[1]}</figcaption>}
          </figure>,
        );
      }
      if (l.startsWith('- '))
            if (l.startsWith('@ ')) {
        flush();
        const [label, list = ''] = l.slice(2).split('|');
        const keys = list.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
        return void cur().nodes.push(
          <div key={`t${cur().nodes.length}`} className="flex flex-wrap items-center gap-2">
            {label.trim() && <span className="text-sm font-medium text-gray-500 dark:text-white/60">{label.trim()}</span>}
            {keys.map((k) => {
              const ic = ICONS[k];
              if (!ic) return null;
              const Icon = ic.icon;
              return (
                <span key={k} className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800 dark:bg-white/10 dark:text-white/90">
                  <Icon size={16} color={ic.color} />
                  {k.charAt(0).toUpperCase() + k.slice(1)}
                </span>
              );
            })}
          </div>,
        );
      }{
        if (metrics.length || layers.length) flush();
        return void bullets.push(l.slice(2));
      }
      if (l.startsWith('# ')) {
        flush();
        return void cur().nodes.push(
          <p key={`k${cur().nodes.length}`} className="!mb-[-0.5rem] text-sm font-medium leading-6 text-gray-500 dark:text-white/60">
            {inline(l.slice(2))}
          </p>,
        );
      }
      if (l.startsWith('### ')) {
        flush();
        return void cur().nodes.push(
          <h4 key={`h${cur().nodes.length}`} className="!mt-8 text-lg font-semibold text-gray-900 first:!mt-0 dark:text-white">
            {inline(l.slice(4))}
          </h4>,
        );
      }
      if (l.startsWith('= ')) {
        if (bullets.length || metrics.length) flush();
        const [name, items = '', ...note] = l.slice(2).split('|');
        return void layers.push({
          name: name.trim(),
          items: items.split(',').map((x) => x.trim()).filter(Boolean),
          note: note.join('|').trim(),
        });
      }
      if (l.startsWith('> ')) {
        if (bullets.length || layers.length) flush();
        const [label, ...rest] = l.slice(2).split('|');
        return void metrics.push(rest.length ? { label: label.trim(), value: rest.join('|').trim() } : { label: '', value: label.trim() });
      }
      flush();
      if (l.startsWith('## ')) sections.push({ title: l.slice(3), nodes: [] });
      else cur().nodes.push(<p key={`p${cur().nodes.length}`}>{inline(l)}</p>);
    });
  flushSmalls();
  flush();

  let n = 0;
  return (
    <div className="space-y-10">
      {sections
        .filter((sec) => sec.title || sec.nodes.length)
        .map((sec, i) => (
          <section key={i} className={i > 0 ? 'border-t border-black/10 pt-8 dark:border-white/10' : ''}>
            {sec.title && (
              <h3 className="flex items-center gap-3 text-xl font-semibold text-gray-900 dark:text-white">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm text-white dark:bg-white dark:text-gray-900">
                  {++n}
                </span>
                {sec.title}
              </h3>
            )}
            <div className={`space-y-4 text-base leading-8 text-gray-700 dark:text-white/80 sm:text-[17px] ${sec.title ? 'mt-4 sm:pl-10' : ''}`}>{sec.nodes}</div>
          </section>
        ))}
    </div>
  );
}

const isVideoSrc = (v: string) => /\.(mp4|webm)(\?|$)/i.test(v);

// 카드를 클릭하면 뜨는 상세 화면: 영상은 위에 고정된 채 재생되고, 사진은 내용과 함께 스크롤됨
function ProjectModal({
  id, slug, src, title, description, tags, detail, onClose, ko,
}: { id?: string; slug: string; src: string; title: string; description: string; tags: string[]; detail?: string; onClose: () => void; ko: boolean }) {
  // P_08 은 전용 상세 화면(components/p08-detail.tsx)을 사용하고, 영상 배경도 흰색으로 둠
  const isP08 = id === 'P_08';
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);
  // 상세 안의 사진을 누르면 크게 보는 창 (닫으면 상세 화면으로 돌아감)
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const zoomRef = useRef(zoom);
  // 이 프로젝트의 공유용 주소 복사
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#project=${slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* 복사 실패 시 주소창의 주소를 사용 */ }
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  zoomRef.current = zoom;
  // 주소로 바로 열린 경우(클릭 없이 열림)에는 브라우저가 소리 있는 자동재생을 막음 → 소리를 끄고 재생
  useEffect(() => {
    const v = ref.current;
    if (!v || !isVideoSrc(src)) return;
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => { /* 사용자가 직접 재생 */ });
      });
    }
  }, [src]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (zoomRef.current) setZoom(null);
      else onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const toggleMute = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  // 프로젝트를 연 채로 한국어/영어 전환 (모달이 화면을 덮어서 원래 언어 버튼이 가려지므로 여기에도 둠)
  const switchLang = () => {
    const next = ko ? 'en' : 'ko';
    try {
      document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`;
    } catch {}
    const u = new URL(window.location.href);
    const forced = u.searchParams.has('lang') || u.searchParams.has('locale');
    u.searchParams.delete('lang');
    u.searchParams.delete('locale');
    // 주소의 #project=… 는 그대로 남으므로, 새로고침 뒤에도 같은 프로젝트가 열려 있음
    if (forced) window.location.replace(u.toString());
    else window.location.reload();
  };

  const btn = 'absolute top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80';
  const icon = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-3xl flex-col overflow-hidden bg-white text-gray-900 shadow-2xl dark:bg-gray-900 dark:text-white/90 sm:h-auto sm:max-h-[92vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={switchLang}
          aria-label={ko ? 'Switch to English' : '한국어로 보기'}
          className={`${btn} z-20 right-[6.5rem] text-[13px] font-semibold`}
        >
          {ko ? 'EN' : '한'}
        </button>
        <button type="button" onClick={copyLink} aria-label={ko ? '이 프로젝트 링크 복사' : 'Copy link to this project'} className={`${btn} z-20 right-[3.75rem]`}>
          {copied ? (
            <svg {...icon}><polyline points="20 6 9 17 4 12" /></svg>
          ) : (
            <svg {...icon}><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" /></svg>
          )}
        </button>
        <span role="status" aria-live="polite" className={`pointer-events-none absolute right-3 top-[3.75rem] z-20 rounded-md bg-black/75 px-2.5 py-1 text-xs text-white transition-opacity ${copied ? 'opacity-100' : 'opacity-0'}`}>
          {copied ? (ko ? '링크를 복사했어요' : 'Link copied') : ''}
        </span>
        {isVideoSrc(src) && !isP08 ? (
        <div className="relative shrink-0 bg-black">
          <video
            ref={ref}
            src={src}
            autoPlay
            loop
            playsInline
            controls
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            className="mx-auto max-h-[38vh] w-full object-contain sm:max-h-[50vh]"
          />
          <button type="button" onClick={toggleMute} aria-label={muted ? (ko ? '소리 켜기' : 'Unmute') : ko ? '음소거' : 'Mute'} className={`${btn} left-3`}>
            {muted ? (
              <svg {...icon}><path d="M11 5 6 9H2v6h4l5 4V5z" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></svg>
            ) : (
              <svg {...icon}><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></svg>
            )}
          </button>
          <button type="button" onClick={onClose} aria-label={ko ? '닫기' : 'Close'} className={`${btn} right-3`}>
            <svg {...icon}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        ) : (
        // 사진 카드: 닫기 버튼만 위에 떠 있고, 사진은 아래 내용과 함께 스크롤됨
        <div className="relative z-10 h-0 shrink-0">
          <button type="button" onClick={onClose} aria-label={ko ? '닫기' : 'Close'} className={`${btn} right-3`}>
            <svg {...icon}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        )}
        <div className="flex-1 overflow-y-auto overscroll-contain scroll-smooth">
        {/* P_08: 영상을 고정하지 않고 아래 내용과 함께 스크롤되게 함 (닫기 버튼만 위에 떠 있음) */}
        {isP08 && isVideoSrc(src) && (
          <div className="relative bg-white">
            <video
              ref={ref}
              src={src}
              autoPlay
              loop
              playsInline
              controls
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
              className="mx-auto max-h-[38vh] w-full object-contain sm:max-h-[50vh]"
            />
            <button type="button" onClick={toggleMute} aria-label={muted ? (ko ? '소리 켜기' : 'Unmute') : ko ? '음소거' : 'Mute'} className={`${btn} left-3`}>
              {muted ? (
                <svg {...icon}><path d="M11 5 6 9H2v6h4l5 4V5z" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></svg>
              ) : (
                <svg {...icon}><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></svg>
              )}
            </button>
          </div>
        )}
        {!isVideoSrc(src) && (src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={title} className="block w-full h-auto bg-gray-100 dark:bg-black/40" />
        ) : (
          <div className="h-14" />
        ))}
        <div className="px-6 py-6 pb-12 sm:px-10 sm:py-8 sm:pb-14">
          {isP08 ? (
            <P08Detail title={title} tags={tags} summary={description} ko={ko} />
          ) : (
          <>
          <h2 className="text-2xl font-semibold leading-snug">{title}</h2>
          {tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 dark:bg-white/10 dark:text-white/80">{t}</span>
              ))}
            </div>
          )}
          {description && <p className="mt-4 text-lg leading-8 text-gray-700 dark:text-white/80">{description}</p>}
          {detail && <div className={description ? 'mt-8 border-t border-black/10 pt-8 dark:border-white/10' : 'mt-6'}>{renderDetail(detail, (src, alt) => setZoom({ src, alt }))}</div>}
          </>
          )}
        </div>
        </div>
      </div>
      {zoom && (
        <div
          className="fixed inset-0 z-[1001] flex flex-col items-center justify-center bg-black/90 p-4 sm:p-10"
          role="dialog"
          aria-modal="true"
          aria-label={zoom.alt}
          onClick={(e) => {
            e.stopPropagation();
            setZoom(null);
          }}
        >
          {/* 사진 바로 아래 오른쪽에 닫기 버튼: 마우스를 멀리 움직이지 않아도 되게 */}
          <div className="flex max-w-full flex-col items-stretch" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoom.src}
              alt={zoom.alt}
              className="max-h-[80vh] max-w-full rounded-lg bg-white object-contain shadow-2xl"
            />
            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="text-sm text-white/80">{zoom.alt}</p>
              <button
                type="button"
                onClick={() => setZoom(null)}
                aria-label={ko ? '닫기' : 'Close'}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/25"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                {ko ? '닫기' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 주소에서 열어야 할 프로젝트 번호를 읽음: #project=p_01 (또는 #project/p_01, 인코딩된 형태) 와 ?project=p_01 둘 다 지원.
// utm_source 같은 다른 주소 값이 붙어 있어도 영향 없음
function readProjectKey(): string | null {
  try {
    const clean = (v: string) => v.toLowerCase().replace(/[^\w]+$/, '');
    let h = window.location.hash.replace(/^#/, '');
    try { h = decodeURIComponent(h); } catch { /* 그대로 사용 */ }
    const m = h.match(/(?:^|[&?/])project(?:=|\/|:)([\w.-]+)/i);
    if (m) return clean(m[1]);
    const q = new URLSearchParams(window.location.search).get('project');
    if (q) return clean(q);
  } catch { /* noop */ }
  return null;
}

// 주소에서 project 표시만 지움 (다른 값은 그대로 유지)
function urlWithoutProject(): string {
  const u = new URL(window.location.href);
  u.searchParams.delete('project');
  u.hash = /project/i.test(decodeURIComponentSafe(u.hash)) ? '' : u.hash;
  return `${u.pathname}${u.search}${u.hash}`;
}
function decodeURIComponentSafe(v: string) {
  try { return decodeURIComponent(v); } catch { return v; }
}

export default function Project({ id, translations, tags, imageUrl, imageLink, index }: ProjectProps) {
  const locale = useLocale() as 'en' | 'ko';
  const { title, description: rawDescription, detail: rawDetail } = translations[locale];
  // 구조가 적힌 description은 카드에는 요약만, 상세 화면에는 전체를 섹션형으로 보여줌
  const structured = isStructured(rawDescription);
  const description = structured ? summarize(rawDescription) : rawDescription;
  const detail = rawDetail || (structured ? rawDescription : undefined);
  const chips = structured ? metricsOf(rawDescription) : [];
  const headline = structured ? headlineOf(rawDescription) : '';
  // 미리보기 후보: 시트 image 칸이 있으면 그것, 없으면 public/projects/<번호>.mp4·.png·.jpg … 순서로 찾음
  const candidates = useMemo(() => {
    if (imageUrl) return [imageUrl];
    // 영어 화면이면 <번호>.en.png 같은 영어용 파일을 먼저 찾고, 없으면 기본 파일 사용
    if (id) return [
      ...(locale === 'en' ? EXTS.map((ext) => `/projects/${id}.en.${ext}`) : []),
      ...EXTS.map((ext) => `/projects/${id}.${ext}`),
    ];
    return [];
  }, [imageUrl, id, locale]);
  const [tryIndex, setTryIndex] = useState(0);
  const [open, setOpen] = useState(false);
  // 프로젝트별 고유 주소: 주소 뒤에 #project=<id> 를 붙이면 그 프로젝트 상세가 바로 열림 (새로고침·직접 접속·공유 가능)
  const slug = (id ?? `project-${index + 1}`).toLowerCase();
  const hashKey = `#project=${slug}`;
  useEffect(() => {
    const sync = () => setOpen(readProjectKey() === slug);
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [slug]);
  // 화면이 준비된 뒤에 파일을 찾아야 '없는 파일'을 제대로 감지할 수 있음
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // 파일 확인: 카드가 화면 아래에 있어도(지연 로딩) 상관없이, 실제로 있는 영상·이미지 파일만 후보로 남김.
  // (예전에는 카드가 화면에 보여야 '없는 파일'을 알 수 있어서, 주소로 바로 들어오면 팝업에 깨진 이미지가 보였음)
  // 브라우저 캐시를 쓰지 않고(no-store) 파일 형식(content-type)까지 확인하므로, 없는 파일에 대한 가짜 응답도 걸러냄
  const needsProbe = !imageUrl && !!id;
  const [probed, setProbed] = useState<string[] | null>(null);
  useEffect(() => {
    setTryIndex(0);
    setProbed(null);
    if (!needsProbe) return;
    let alive = true;
    const check = async (u: string) => {
      try {
        const r = await fetch(u, { method: 'HEAD', cache: 'no-store' });
        if (!r.ok) return false;
        const ct = (r.headers.get('content-type') || '').toLowerCase();
        return ct.startsWith('video/') || ct.startsWith('image/') || ct.startsWith('application/octet-stream');
      } catch {
        return true; // 확인에 실패하면 예전 방식(불러오기 오류 시 다음 후보)으로 처리
      }
    };
    Promise.all(candidates.map((c) => check(c as string))).then((ok) => {
      if (alive) setProbed(candidates.filter((_, i) => ok[i]) as string[]);
    });
    return () => { alive = false; };
  }, [candidates, needsProbe]);
  const list: typeof candidates = needsProbe ? probed ?? [] : candidates;
  const waiting = (!mounted && candidates.length > 0) || (needsProbe && probed === null);
  const current = mounted ? list[tryIndex] : undefined;
  const tryNext = () => setTryIndex((i) => i + 1);
  const src = typeof current === 'string' ? current : '';
  const isVideo = /\.(mp4|webm)(\?|$)/i.test(src);
  const isGif = /\.gif(\?|$)/i.test(src);
  // 영상·태그 카드는 16:9 비율로 잘림 없이 보여주고, 정지 이미지 카드만 기존 높이(스크롤 효과) 유지
  // 영상이 있거나 상세 내용(detail)이 있으면 카드를 눌러 상세 화면을 엶
  const clickable = isVideo || !!detail || id === 'P_08';
  // 상세 화면이 있는 카드의 이미지는 영상 카드와 똑같이 16:9 틀에 통째로 보여줌
  const fitImage = !!current && !isVideo && clickable;
  const isStaticImage = !!current && !isVideo && !fitImage;
  const openModal = () => {
    setOpen(true);
    try {
      if (readProjectKey() !== slug) {
        window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${hashKey}`);
      }
    } catch { /* 주소 변경이 막힌 환경에서는 팝업만 열림 */ }
  };
  const closeModal = () => {
    setOpen(false);
    try {
      if (readProjectKey()) {
        window.history.replaceState(null, '', urlWithoutProject());
      }
    } catch { /* noop */ }
  };
  const expandIcon = (
    <span className="pointer-events-none absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white opacity-80 transition group-hover:opacity-100">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" /></svg>
    </span>
  );

  const card = (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: 0.06 * (index % 2) }}
      whileHover={{ y: -6 }}
      className={`group h-full flex flex-col ${clickable ? 'cursor-pointer' : ''}`}
      {...(clickable
        ? {
            role: 'button',
            tabIndex: 0,
            'aria-label': title,
            onClick: openModal,
            onKeyDown: (e: ReactKeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && openModal(),
          }
        : {})}
    >
      {/* 미리보기: 이미지가 있으면 마우스를 올렸을 때 천천히 아래로 스크롤, 없으면 태그가 흐르는 띠 */}
      <div
        className={`relative ${isStaticImage ? 'h-44 sm:h-48' : 'aspect-video'} overflow-hidden rounded-2xl border border-black/10 bg-gray-100 dark:bg-white/5 dark:border-white/10 `}
      >
        {waiting ? null : isVideo ? (
          // 움직이는 미리보기: 짧은 화면 녹화 영상(.mp4/.webm)을 소리 없이 반복 재생
          <>
          <video
            key={src}
            src={src}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={tryNext}
            aria-label={title}
            className="absolute inset-0 h-full w-full object-contain"
          />
          {expandIcon}
          </>
        ) : fitImage ? (
          <>
          <Image
            key={src || 'fit'}
            src={current}
            {...(typeof current === 'string' ? { width: 1600, height: 900, sizes: '(max-width: 640px) 100vw, 420px' } : {})}
            unoptimized={isGif}
            onError={tryNext}
            alt={title}
            quality={90}
            className="absolute inset-0 h-full w-full object-contain"
          />
          {expandIcon}
          </>
        ) : current ? (
          <Image
            key={src || 'static'}
            src={current}
            {...(typeof current === 'string' ? { width: 1200, height: 800, sizes: '(max-width: 640px) 100vw, 420px' } : {})}
            unoptimized={isGif}
            onError={tryNext}
            alt={title}
            quality={90}
            className="w-full h-auto object-cover object-top transition-transform duration-[4000ms] ease-in-out group-hover:-translate-y-[calc(100%-12rem)] motion-reduce:transition-none"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden">
            {[0, 1].map((row) => (
              <div
                key={row}
                className={`flex w-max gap-3 animate-marquee motion-reduce:animate-none ${row === 1 ? '[animation-direction:reverse]' : ''}`}
              >
                {[...tags, ...tags, ...tags, ...tags].map((tag, i) => (
                  <span
                    key={`${row}-${i}`}
                    className="whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm text-gray-700 shadow-sm dark:bg-white/10 dark:text-white/80"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <h3 className="mt-3 text-lg font-medium group-hover:underline underline-offset-4">{title}</h3>
      {description && (
        <p
          className="mt-1 text-gray-600 leading-relaxed dark:text-white/70"
          style={structured ? { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } : undefined}
        >
          {description}
        </p>
      )}
      {chips.length > 0 && (
        <p className="mt-3 text-xs font-medium text-gray-500 dark:text-white/60">{headline || (locale === 'ko' ? '핵심 성과' : 'Key results')}</p>
      )}
      {chips.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-2">
          {chips.map((c, i) => (
            <span key={i} className="rounded-lg bg-gray-100 px-2.5 py-1 text-sm dark:bg-white/10">
              {c.label && <span className="mr-1.5 text-gray-600 dark:text-white/70">{c.label}</span>}
              <b className="font-semibold text-gray-900 dark:text-white">{c.value}</b>
            </span>
          ))}
        </div>
      )}
    </motion.article>
  );

  const modal =
    open && clickable && mounted
      ? createPortal(
          <ProjectModal id={id} slug={slug} src={src} title={title} description={id !== 'P_08' && structured && !rawDetail ? '' : description} tags={tags} detail={detail} ko={locale === 'ko'} onClose={closeModal} />,
          document.body,
        )
      : null;

  // 영상 카드는 클릭 시 큰 화면이 뜨므로 링크로 감싸지 않음
  if (imageLink && !clickable) {
    return (
      <a href={imageLink} target="_blank" rel="noreferrer" className="block h-full">
        {card}
      </a>
    );
  }
  return (
    <>
      {card}
      {modal}
    </>
  );
}
