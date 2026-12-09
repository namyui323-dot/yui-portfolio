'use client';

import React from 'react';
import { motion } from 'framer-motion';
import SectionHeading from './section-heading';
import { educationData } from '@/lib/data';
import type { Education as EducationItem } from '@/lib/sheet';
import { useSectionInView } from '@/lib/hooks';
import { useTranslations } from 'next-intl';

// note 칸 읽는 규칙 (한 줄 = Alt+Enter 로 구분)
//  - "묶음이름 · 과목 · 과목 · 과목" (· 로 3조각 이상) → 묶음 이름 + 과목 칩
//  - 그 외 줄 (예: GPA 4.02 / 4.5) → 일반 문장
function Note({ text }: { text: string }) {
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
  return (
    <div className="mt-2 flex flex-col gap-2.5">
      {lines.map((line, i) => {
        const parts = line.split(/\s*·\s*/).filter(Boolean);
        if (parts.length >= 3) {
          const [label, ...courses] = parts;
          return (
            <div key={i}>
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-white/50">{label}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {courses.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-xs text-gray-700 dark:bg-white/10 dark:text-white/70"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          );
        }
        return (
          <div key={i} className="text-sm font-medium text-gray-700 dark:text-white/70">
            {line}
          </div>
        );
      })}
    </div>
  );
}

export default function Education({ items = educationData }: { items?: EducationItem[] }) {
  const { ref } = useSectionInView('Education', 0.5);
  const h = useTranslations('headings');

  return (
    <section id="education" ref={ref} className="scroll-mt-28 mb-28 sm:mb-40 w-full max-w-[42rem]">
      <SectionHeading>{h('Education')}</SectionHeading>
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => (
          <motion.li
            key={`${item.school}-${index}`}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 * index }}
            className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 rounded-2xl border border-black/10 bg-white/70 px-5 py-4 dark:bg-white/5 dark:border-white/10"
          >
            <div className="flex flex-col">
              <span className="font-medium">{item.degree}</span>
              <span className="text-gray-500 dark:text-white/60">{item.school}</span>
              {item.note && <Note text={item.note} />}
            </div>
            <div className="flex flex-col sm:items-end text-sm text-gray-600 dark:text-white/60 shrink-0">
              <span>{item.date}</span>
              <span>{item.location}</span>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
