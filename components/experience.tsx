'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BsArrowUpRight, BsChevronDown } from 'react-icons/bs';
import SectionHeading from './section-heading';
import { experiencesData } from '@/lib/data';
import type { Experience as ExperienceItem } from '@/lib/sheet';
import { useSectionInView } from '@/lib/hooks';
import { useLocale, useTranslations } from 'next-intl';

// ✏️ 경력 항목에 넣을 사진: 회사 주소(url)에 아래 키워드가 들어 있으면 그 항목에 사진이 나옴.
//    사진 파일은 public/experience/ 폴더에 올리세요. 사진을 빼려면 이 목록에서 줄을 지우면 됩니다.
const PHOTOS: { match: string; src: string; caption: { en: string; ko: string } }[] = [
  {
    match: 'miraerokorea',
    src: '/experience/miraero-kbeauty.jpg',
    caption: {
      en: 'PRESENT SKIN booth at the K-Beauty expo: Instagram follow event',
      ko: 'K-뷰티 전시회 PRESENT SKIN 부스: 인스타그램 팔로우 이벤트',
    },
  },
];

export default function Experience({ items = experiencesData }: { items?: ExperienceItem[] }) {
  const { ref } = useSectionInView('Experience', 0.3);
  const h = useTranslations('headings');
  const lang = useLocale() === 'ko' ? 'ko' : 'en';
  const [open, setOpen] = useState<number | null>(0);
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  return (
    <section id="experience" ref={ref} className="scroll-mt-28 mb-28 sm:mb-40 w-full max-w-[42rem]">
      <SectionHeading>{h('Experience')}</SectionHeading>
      <ul className="flex flex-col gap-4">
        {items.map((item, index) => {
          const isOpen = open === index;
          const photo = PHOTOS.find((p) => item.url && item.url.includes(p.match));
          return (
            <motion.li
              key={item.company}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 * index }}
              className="rounded-2xl border border-black/10 bg-white/70 dark:bg-white/5 dark:border-white/10 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : index)}
                className="w-full flex items-start justify-between gap-4 px-5 py-4 text-left hover:bg-gray-100 dark:hover:bg-white/10 transition"
              >
                <span className="flex flex-col">
                  <span className="font-semibold">{item.role}</span>
                  <span className="text-gray-500 dark:text-white/60">{item.company}</span>
                </span>
                <span className="flex items-start gap-3 shrink-0">
                  <span className="flex flex-col items-end text-sm text-gray-600 dark:text-white/60">
                    <span>{item.date}</span>
                    <span>{item.location}</span>
                  </span>
                  <BsChevronDown
                    aria-hidden="true"
                    className={`mt-1 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                  >
                    <div className="px-5 pb-5 pt-1 border-t border-black/5 dark:border-white/10 text-gray-700 dark:text-white/75 leading-relaxed">
                      <div className={photo ? 'sm:flex sm:items-start sm:gap-5' : ''}>
                      <div className="min-w-0 flex-1">
                      <p className="mt-3">{item.summary}</p>
                      <ul className="mt-3 flex flex-col gap-2 list-disc pl-5">
                        {item.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                      </div>
                      {photo && (
                        <figure className="mt-4 w-36 shrink-0 sm:mt-3 sm:w-40">
                          <button
                            type="button"
                            onClick={() => setZoom({ src: photo.src, alt: photo.caption[lang] })}
                            aria-label={photo.caption[lang]}
                            className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-black/10 dark:border-white/10"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={photo.src} alt={photo.caption[lang]} loading="lazy" className="h-auto w-full transition hover:opacity-90" />
                          </button>
                          <figcaption className="mt-1 text-xs leading-5 text-gray-500 dark:text-white/50">{photo.caption[lang]}</figcaption>
                        </figure>
                      )}
                      </div>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="group mt-4 inline-flex items-center gap-1 text-sm font-medium hover:underline"
                        >
                          {h('VisitCompany')}
                          <BsArrowUpRight className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ul>

      {zoom && (
        <div
          className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={zoom.alt}
          onClick={() => setZoom(null)}
        >
          <div className="flex max-w-full flex-col items-stretch" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={zoom.src} alt={zoom.alt} className="max-h-[80vh] max-w-full rounded-lg object-contain shadow-2xl" />
            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="text-sm text-white/80">{zoom.alt}</p>
              <button
                type="button"
                onClick={() => setZoom(null)}
                className="shrink-0 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/25"
              >
                {lang === 'ko' ? '닫기' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
