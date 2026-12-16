'use client';

import React from 'react';
import SectionHeading from './section-heading';
import { skillsData } from '@/lib/data';
import type { Skill } from '@/lib/sheet';
import { ICONS } from '@/lib/icons';
import { useSectionInView } from '@/lib/hooks';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';

type GSkill = Skill & { group?: string };

const fadeIn = {
  initial: { opacity: 0, y: 40 },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.03 * index },
  }),
};

export default function Skills({ items = skillsData }: { items?: Skill[] }) {
  const { ref } = useSectionInView('Skills');
  const h = useTranslations('headings');

  // 시트의 group 칸이 같은 것끼리 묶음 (처음 나온 순서 유지). group 칸이 없으면 예전처럼 한 덩어리로 표시
  const groups: { title: string; skills: GSkill[] }[] = [];
  (items as GSkill[]).forEach((s) => {
    const title = s.group ?? '';
    let g = groups.find((x) => x.title === title);
    if (!g) {
      g = { title, skills: [] };
      groups.push(g);
    }
    g.skills.push(s);
  });
  const grouped = groups.some((g) => g.title);
  let n = 0;

  return (
    <section id="skills" ref={ref} className="mb-28 w-full max-w-[53rem] scroll-mt-28 text-center sm:mb-40">
      <SectionHeading>{h('Skills')}</SectionHeading>
      <div className={`flex flex-col gap-7 ${grouped ? 'text-left' : ''}`}>
        {groups.map((g) => (
          <div key={g.title || 'all'}>
            {g.title && (
              <h3 className="mb-3 text-sm font-semibold tracking-wide text-gray-500 dark:text-white/50">{g.title}</h3>
            )}
            <ul className={`flex flex-wrap gap-2 ${grouped ? '' : 'justify-center'}`}>
              {g.skills.map((skill) => {
                const found = skill.icon ? ICONS[skill.icon] : undefined;
                const Icon = found?.icon;
                const color = skill.color || found?.color;
                const index = n++;
                return (
                  <motion.li
                    key={skill.name}
                    variants={fadeIn}
                    initial="initial"
                    whileInView="animate"
                    viewport={{ once: true }}
                    custom={index}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                    className="flex cursor-default items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5 py-2 text-sm text-gray-800 shadow-sm transition-colors duration-200 hover:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:text-white/85 dark:hover:bg-white/15"
                  >
                    {Icon && <Icon aria-hidden="true" className="shrink-0 text-base" style={color ? { color } : undefined} />}
                    {skill.badge && (
                      <span aria-hidden="true" className="shrink-0 rounded-[0.3rem] border-[1.5px] border-current px-1 text-[0.6rem] font-bold leading-[1.1rem]">
                        {skill.badge}
                      </span>
                    )}
                    <span>{skill.name}</span>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
