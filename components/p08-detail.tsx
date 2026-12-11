'use client';

// P_08 전용 상세 화면 (프로젝트 모달 안에서 id === 'P_08' 일 때만 사용됨)
// - 제목·태그·요약은 시트(기존 데이터)에서 받고, 나머지 구조화된 내용은 아래 CONTENT 에서 한/영으로 관리
// - 다른 프로젝트의 레이아웃·데이터에는 영향 없음

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type Lang = 'en' | 'ko';
type L10n = Record<Lang, string>;
type L10nList = Record<Lang, string[]>;

/* ------------------------------------------------------------------ */
/* 아이콘 (외부 라이브러리 없이 인라인 SVG 라인 아이콘)                  */
/* ------------------------------------------------------------------ */
type IconName =
  | 'flask' | 'cap' | 'trend' | 'neuron' | 'muscle' | 'heart' | 'shield' | 'wind' | 'drop' | 'utensils'
  | 'globe' | 'network' | 'refresh' | 'down' | 'x' | 'left' | 'right';

const ICONS: Record<IconName, ReactNode> = {
  flask: (<><path d="M10 2v6.5L4.5 18a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 8.5V2" /><path d="M8.5 2h7" /><path d="M7 15h10" /></>),
  cap: (<><path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /></>),
  trend: (<><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>),
  neuron: (<><circle cx="6" cy="12" r="2.2" /><circle cx="18" cy="6" r="2.2" /><circle cx="18" cy="18" r="2.2" /><path d="m8.2 11 7.6-4M8.2 13l7.6 4" /></>),
  muscle: (<><path d="M4 7h7M4 12h16M4 17h7M13 7h7M13 17h7" /><path d="M12 5v14" /></>),
  heart: (<path d="M12 21s-7.5-4.6-9.5-9.4A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.5 5.6C19.5 16.4 12 21 12 21z" />),
  shield: (<><path d="M12 3 4.5 6v6c0 4.6 3.2 7.8 7.5 9 4.3-1.2 7.5-4.4 7.5-9V6L12 3z" /><path d="m9 12 2 2 4-4" /></>),
  wind: (<><path d="M3 8h11a3 3 0 1 0-3-3" /><path d="M3 12h16a3 3 0 1 1-3 3" /><path d="M3 16h7" /></>),
  drop: (<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" />),
  utensils: (<><path d="M5 3v8a2 2 0 0 0 2 2v8" /><path d="M9 3v8" /><path d="M5 7h4" /><path d="M17 3c-2 1.5-3 4-3 7 0 1.6 1.3 2.5 3 3v8" /></>),
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>),
  network: (<><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="m11 7-5 10M13 7l5 10M7 19h10" /></>),
  refresh: (<><path d="M21 12a9 9 0 0 1-15.5 6.2" /><path d="M3 12A9 9 0 0 1 18.5 5.8" /><path d="M18.5 2v4h-4" /><path d="M5.5 22v-4h4" /></>),
  down: <path d="m6 9 6 6 6-6" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
};

function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 원본 필기·개념도 (기존 이미지 경로 그대로)                            */
/* ------------------------------------------------------------------ */
type NoteKind = 'hw' | 'annotated' | 'diagram';
type Note = { id: string; src: string; kind: NoteKind; title: L10n; desc: L10n };

const P = '/projects/P_08/';
const NOTES: Note[] = [
  { id: 'neuron-resting', src: `${P}hw-neuron-resting.png`, kind: 'hw',
    title: { en: 'Resting potential', ko: '휴지전위' },
    desc: { en: 'Leak channels and the Na⁺/K⁺ pump that set the resting membrane potential.', ko: 'leak channel과 Na⁺/K⁺ pump가 만드는 휴지막전위.' } },
  { id: 'neuron-ap', src: `${P}hw-neuron-action-potential.png`, kind: 'hw',
    title: { en: 'Action potential', ko: '활동전위' },
    desc: { en: 'Resting, depolarization and repolarization mapped to channel states.', ko: '휴지·탈분극·재분극 단계와 채널 상태를 연결한 정리.' } },
  { id: 'diagram-ap', src: `${P}diagram-action-potential.png`, kind: 'diagram',
    title: { en: 'Action potential concept diagram', ko: '활동전위 개념도' },
    desc: { en: 'Phases of the neuronal action potential and the channels involved.', ko: '신경 활동전위의 단계와 관여하는 채널.' } },
  { id: 'sarcomere', src: `${P}hw-muscle-sarcomere.png`, kind: 'hw',
    title: { en: 'Sarcomere structure', ko: '근절 구조' },
    desc: { en: 'Z line, M line, I band, H zone and A band.', ko: 'Z line, M line, I band, H zone, A band.' } },
  { id: 'contraction', src: `${P}hw-muscle-contraction.png`, kind: 'hw',
    title: { en: 'Muscle contraction', ko: '근수축' },
    desc: { en: 'Relaxed vs. contracting muscle: tropomyosin, troponin and Ca²⁺.', ko: '이완·수축 상태: 트로포미오신, 트로포닌, Ca²⁺.' } },
  { id: 'atp', src: `${P}hw-muscle-atp-cycle.png`, kind: 'hw',
    title: { en: 'Cross-bridge cycle', ko: '교차가교 주기' },
    desc: { en: 'ATP binding, hydrolysis and the power stroke.', ko: 'ATP 결합, 가수분해, power stroke.' } },
  { id: 'heart-structure', src: `${P}hw-blood-heart-structure.png`, kind: 'annotated',
    title: { en: 'Structure of the heart', ko: '심장의 구조' },
    desc: { en: 'Four chambers and the septum.', ko: '4개의 방과 중격.' } },
  { id: 'blood-flow', src: `${P}hw-blood-flow.png`, kind: 'hw',
    title: { en: 'Blood flow through the heart', ko: '심장 내 혈류 경로' },
    desc: { en: 'Body → right heart → lungs → left heart → body.', ko: '몸 → 우심 → 폐 → 좌심 → 몸.' } },
  { id: 'blood-circulation', src: `${P}hw-blood-circulation.png`, kind: 'hw',
    title: { en: 'Systemic & pulmonary circulation', ko: '체순환과 폐순환' },
    desc: { en: 'Valves and the two circuits of the circulatory system.', ko: '판막과 두 갈래의 순환 경로.' } },
  { id: 'sa-node', src: `${P}hw-sa-node.png`, kind: 'hw',
    title: { en: 'SA node', ko: '동방결절' },
    desc: { en: 'The primary pacemaker, about 70–80 beats per minute.', ko: '주 박동원, 분당 약 70–80회.' } },
  { id: 'av-delay', src: `${P}hw-av-delay.png`, kind: 'hw',
    title: { en: 'AV nodal delay', ko: '방실결절 지연' },
    desc: { en: 'A short pause between atrial and ventricular contraction.', ko: '심방 수축과 심실 수축 사이의 짧은 지연.' } },
  { id: 'ecg-qrs', src: `${P}hw-ecg-qrs.png`, kind: 'hw',
    title: { en: 'QRS complex', ko: 'QRS complex' },
    desc: { en: 'Why the ventricular signal appears large on the ECG.', ko: '심실의 전기 신호가 ECG에서 크게 나타나는 이유.' } },
  { id: 'diagram-ecg', src: `${P}diagram-conduction-ecg.png`, kind: 'diagram',
    title: { en: 'Conduction path & ECG concept diagram', ko: '전도 경로·ECG 개념도' },
    desc: { en: 'SA node → AV node → His–Purkinje fibers, linked to the ECG waves.', ko: '동방결절 → 방실결절 → His–Purkinje 섬유와 ECG 파형의 연결.' } },
  { id: 'immune-transfusion', src: `${P}hw-immune-transfusion.png`, kind: 'hw',
    title: { en: 'Transfusion & cross-matching', ko: '수혈과 교차 적합시험' },
    desc: { en: 'Antigen–antibody reactions between donor and recipient blood.', ko: '공여자와 수혈받는 사람 사이의 항원–항체 반응.' } },
  { id: 'immune-antibody', src: `${P}hw-immune-antibody-structure.png`, kind: 'hw',
    title: { en: 'Antibody structure', ko: '항체의 구조' },
    desc: { en: 'Light and heavy chains, variable and constant regions, Fab and Fc regions.', ko: '경쇄·중쇄, 가변부·불변부, Fab·Fc 부위.' } },
  { id: 'immune-response', src: `${P}hw-immune-primary-secondary.png`, kind: 'hw',
    title: { en: 'Primary & secondary immune response', ko: '1차·2차 면역반응' },
    desc: { en: 'IgM in the primary response; a faster, larger IgG response on re-exposure.', ko: '1차 반응의 IgM, 재노출 시 더 빠르고 큰 IgG 반응.' } },
  { id: 'gas-alveolus', src: `${P}hw-gas-alveolus.png`, kind: 'hw',
    title: { en: 'Alveolar gas exchange', ko: '폐포의 가스교환' },
    desc: { en: 'O₂ diffuses into the blood and CO₂ into the alveolus.', ko: 'O₂는 혈액으로, CO₂는 폐포로 확산.' } },
  { id: 'gas-bohr', src: `${P}hw-gas-bohr-effect.png`, kind: 'hw',
    title: { en: 'Bohr effect', ko: '보어 효과 (Bohr effect)' },
    desc: { en: 'CO₂ and H⁺ shift the oxygen dissociation curve to the right.', ko: 'CO₂와 H⁺가 산소 해리 곡선을 오른쪽으로 이동시킴.' } },
  { id: 'gas-co2', src: `${P}hw-gas-co2-transport.png`, kind: 'hw',
    title: { en: 'Carbon dioxide transport', ko: '이산화탄소 운반' },
    desc: { en: 'Dissolved in plasma (10%), carbaminohemoglobin (30%), bicarbonate (60%).', ko: '혈장에 용해(10%), 카르바미노헤모글로빈(30%), 탄산수소이온(60%).' } },
  { id: 'endo-diabetes', src: `${P}hw-endo-diabetes.png`, kind: 'hw',
    title: { en: 'Type 1 vs. Type 2 diabetes', ko: '제1형·제2형 당뇨병' },
    desc: { en: 'Insulin deficiency vs. target cells that no longer respond to insulin.', ko: '인슐린 부족 vs. 표적세포가 인슐린에 반응하지 않는 상태.' } },
  { id: 'endo-thyroid', src: `${P}hw-endo-thyroid-feedback.png`, kind: 'hw',
    title: { en: 'Thyroid axis & feedback', ko: '갑상샘 축과 피드백 조절' },
    desc: { en: 'TRH → TSH → T3/T4 and negative feedback; thyroid vs. pituitary causes.', ko: 'TRH → TSH → T3/T4와 음성 피드백, 갑상샘·뇌하수체 원인 구분.' } },
  { id: 'endo-pth', src: `${P}hw-endo-pth-calcitonin.png`, kind: 'hw',
    title: { en: 'PTH & calcitonin', ko: 'PTH와 칼시토닌' },
    desc: { en: 'Bone, kidney and vitamin D pathways in blood calcium regulation.', ko: '뼈·신장·비타민 D 경로를 통한 혈중 칼슘 조절.' } },
  { id: 'endo-oxytocin', src: `${P}hw-endo-oxytocin.png`, kind: 'hw',
    title: { en: 'Oxytocin & ADH', ko: '옥시토신과 ADH' },
    desc: { en: 'Posterior pituitary hormones: smooth muscle contraction and water reabsorption.', ko: '뇌하수체 후엽 호르몬: 평활근 수축과 수분 재흡수.' } },
  { id: 'digest-canal', src: `${P}hw-digest-canal.png`, kind: 'hw',
    title: { en: 'Alimentary canal', ko: '소화관의 구조' },
    desc: { en: 'The alimentary canal from mouth to anus, with the accessory organs.', ko: '입에서 항문까지 이어지는 소화관과 부속 기관.' } },
  { id: 'digest-saliva', src: `${P}hw-digest-saliva.png`, kind: 'hw',
    title: { en: 'Saliva & salivary amylase', ko: '침과 침 아밀라아제' },
    desc: { en: 'Amylase breaks starch into maltose; lysozyme and NaHCO₃ in saliva.', ko: '아밀라아제가 녹말을 엿당으로 분해, 침 속 라이소자임·NaHCO₃의 역할.' } },
  { id: 'digest-stomach', src: `${P}hw-digest-stomach.png`, kind: 'hw',
    title: { en: 'Parietal cells & intrinsic factor', ko: '벽세포와 내인성 인자' },
    desc: { en: 'HCl secretion, and intrinsic factor for vitamin B12 absorption.', ko: '염산 분비와 비타민 B12 흡수에 필요한 내인성 인자.' } },
  { id: 'digest-pancreas', src: `${P}hw-digest-pancreas.png`, kind: 'hw',
    title: { en: 'Pancreatic exocrine enzymes', ko: '이자 외분비샘의 효소' },
    desc: { en: 'Amylase, lipase and trypsinogen (activated by enterokinase).', ko: '아밀라아제, 리파아제, 트립시노겐(엔테로키나아제로 활성화).' } },
  { id: 'digest-villi', src: `${P}hw-digest-villi.png`, kind: 'hw',
    title: { en: 'Villi & absorption', ko: '융모와 흡수' },
    desc: { en: 'Lacteal absorbs fat; the capillary bed absorbs the rest.', ko: '암죽관은 지방, 모세혈관은 나머지 영양소를 흡수.' } },
  // ---- full handwritten pages (cardiac cycle first) ----
  { id: 'cycle-closeup', src: `${P}hw-cardiac-cycle-pressure-ecg.jpg`, kind: 'hw',
    title: { en: 'ECG × pressure curves (close-up)', ko: 'ECG × 압력 곡선 (확대)' },
    desc: { en: 'Left atrial, left ventricular and aortic pressure drawn on the ECG timeline; valve events marked where the curves cross.', ko: 'ECG 시간축 위에 좌심방·좌심실·대동맥 압력을 그리고, 곡선이 교차하는 지점에 판막 이벤트를 표시.' } },
  { id: 'cycle-page', src: `${P}hw-full-cardiac-cycle.jpg`, kind: 'hw',
    title: { en: 'Cardiac cycle & valve timing', ko: '심장 주기와 판막 타이밍' },
    desc: { en: 'Atrial and ventricular systole/diastole on the ECG, and the pressure rules for each valve (LV > LA, aorta > LV).', ko: 'ECG 위의 심방·심실 수축/이완 구간과 판막별 압력 규칙 (LV > LA, aorta > LV).' } },
  { id: 'conduction-page', src: `${P}hw-full-conduction.jpg`, kind: 'hw',
    title: { en: 'Conduction system', ko: '심장 전도계' },
    desc: { en: 'SA node → AV node → bundle of His → Purkinje fibers, linked to atrial and ventricular systole.', ko: '동방결절 → 방실결절 → His 다발 → Purkinje 섬유를 심방·심실 수축과 연결.' } },
  { id: 'valves-page', src: `${P}hw-full-heart-valves.jpg`, kind: 'hw',
    title: { en: 'Heart valves', ko: '심장 판막' },
    desc: { en: 'Tricuspid, mitral (bicuspid), pulmonary and aortic valves along the blood path.', ko: '혈류 경로를 따라 정리한 삼첨판, 승모판(이첨판), 폐동맥판, 대동맥판.' } },
  { id: 'circulation-page', src: `${P}hw-full-circulation.jpg`, kind: 'hw',
    title: { en: 'Systemic & pulmonary circulation (full page)', ko: '체순환과 폐순환 (전체 페이지)' },
    desc: { en: 'Oxygenated and deoxygenated blood through the four chambers.', ko: '네 개의 방을 지나는 산소 풍부한 혈액과 산소가 적은 혈액.' } },
  { id: 'hr-control-page', src: `${P}hw-full-heart-rate-control.jpg`, kind: 'hw',
    title: { en: 'Heart rate: modulation by the nervous system', ko: '심박수의 신경 조절' },
    desc: { en: 'Cardiovascular center in the medulla, chemoreceptors and CO₂ during exercise.', ko: '연수의 심혈관 중추, 화학수용체, 운동 중 CO₂ 변화.' } },
  { id: 'vessels-page', src: `${P}hw-full-blood-vessels.jpg`, kind: 'hw',
    title: { en: 'Blood vessels', ko: '혈관의 구조' },
    desc: { en: 'Arteries, arterioles, capillaries, venules and veins; vasoconstriction and valves in veins.', ko: '동맥·세동맥·모세혈관·세정맥·정맥, 혈관 수축과 정맥 판막.' } },
  { id: 'bp-page', src: `${P}hw-full-blood-pressure.jpg`, kind: 'hw',
    title: { en: 'Blood pressure & atherosclerosis', ko: '혈압과 동맥경화' },
    desc: { en: 'Normal systolic/diastolic values and the four steps of plaque formation.', ko: '정상 수축기·이완기 혈압과 플라크 형성의 4단계.' } },
  { id: 'autonomic-page', src: `${P}hw-full-autonomic.jpg`, kind: 'hw',
    title: { en: 'Autonomic nervous system', ko: '자율신경계' },
    desc: { en: 'Sympathetic vs. parasympathetic, neurotransmitters and receptor types (N, M, α, β).', ko: '교감 vs. 부교감, 신경전달물질과 수용체 종류 (N, M, α, β).' } },
  { id: 'synapse-page', src: `${P}hw-full-synapse.jpg`, kind: 'hw',
    title: { en: 'Synaptic transmission', ko: '시냅스 신호 전달' },
    desc: { en: 'Ca²⁺ entry, acetylcholine release and nicotinic vs. muscarinic receptors.', ko: 'Ca²⁺ 유입, 아세틸콜린 분비, 니코틴성 vs. 무스카린성 수용체.' } },
  { id: 'resting-ap-page', src: `${P}hw-full-resting-action-potential.jpg`, kind: 'hw',
    title: { en: 'Resting & action potential (full page)', ko: '휴지전위와 활동전위 (전체 페이지)' },
    desc: { en: 'Leak channels vs. voltage-gated channels, threshold and depolarization.', ko: 'leak channel과 voltage-gated channel, 역치와 탈분극.' } },
  { id: 'repolarization-page', src: `${P}hw-full-repolarization.jpg`, kind: 'hw',
    title: { en: 'Repolarization & propagation', ko: '재분극과 신호 전파' },
    desc: { en: 'K⁺ efflux, hyperpolarization, refractory period and the all-or-nothing principle.', ko: 'K⁺ 유출, 과분극, 불응기, 실무율.' } },
  { id: 'neuron-page', src: `${P}hw-full-neuron-structure.jpg`, kind: 'hw',
    title: { en: 'Neuron structure & nervous system', ko: '뉴런 구조와 신경계' },
    desc: { en: 'CNS and PNS, the reflex pathway and the parts of a neuron.', ko: 'CNS와 PNS, 반사 경로, 뉴런의 구조.' } },
];
const noteById = (id: string) => NOTES.find((n) => n.id === id)!;
const indexOfNote = (id: string) => NOTES.findIndex((n) => n.id === id);

/* ------------------------------------------------------------------ */
/* 학습 분야 (Knowledge Map)                                           */
/* ------------------------------------------------------------------ */
type Area = {
  id: string;
  icon: IconName;
  focus?: boolean;
  name: L10n;
  keywords: L10nList;
  details: L10nList;
  notes?: string[];
};

const AREAS: Area[] = [
  {
    id: 'neuro', icon: 'neuron', focus: true,
    name: { en: 'Neurophysiology', ko: '신경 생리학' },
    keywords: { en: ['Membrane potential', 'Action potential', 'Synapse'], ko: ['막전위', '활동전위', '시냅스'] },
    details: {
      en: ['Resting membrane potential and ion concentration gradients', 'K⁺ leak channels and the Na⁺/K⁺ pump', 'Depolarization, repolarization and hyperpolarization', 'Threshold, all-or-nothing principle and refractory period', 'Synaptic transmission and saltatory conduction'],
      ko: ['휴지전위와 이온 농도 기울기', 'K⁺ 누출 채널과 Na⁺/K⁺ 펌프', '탈분극, 재분극, 과분극', '역치, 실무율, 불응기', '시냅스 신호 전달과 도약전도'],
    },
    notes: ['neuron-resting', 'neuron-ap', 'resting-ap-page', 'repolarization-page', 'synapse-page', 'neuron-page', 'autonomic-page'],
  },
  {
    id: 'muscle', icon: 'muscle', focus: true,
    name: { en: 'Muscle Physiology', ko: '근육 생리학' },
    keywords: { en: ['Sarcomere', 'Ca²⁺ regulation', 'Cross-bridge cycle'], ko: ['근절', 'Ca²⁺ 조절', '교차가교 주기'] },
    details: {
      en: ['Sarcomere structure: Z line, M line, I band, H zone and A band', 'Roles of Ca²⁺, troponin and tropomyosin', 'Skeletal muscle contraction and cross-bridge cycling', 'Role of ATP in muscle contraction and relaxation'],
      ko: ['근절 구조: Z line, M line, I band, H zone, A band', 'Ca²⁺, 트로포닌, 트로포미오신의 역할', '골격근 수축과 교차가교 주기', '근수축과 이완 과정에서 ATP의 역할'],
    },
    notes: ['sarcomere', 'contraction', 'atp'],
  },
  {
    id: 'cardio', icon: 'heart', focus: true,
    name: { en: 'Cardiovascular & Blood Physiology', ko: '심혈관·혈액 생리학' },
    keywords: { en: ['Circulation', 'Heart structure', 'Coagulation'], ko: ['순환', '심장 구조', '혈액 응고'] },
    details: {
      en: ['Cardiac cycle: ECG, chamber pressures and valve timing', 'Conduction system and nervous control of heart rate', 'Structural and functional differences between arteries, capillaries and veins', 'Systemic and pulmonary circulation', 'Cardiac chambers, septum and valves', 'Blood pressure, coagulation and atherosclerosis'],
      ko: ['심장 주기: ECG, 방 내 압력, 판막 타이밍', '전도계와 심박수의 신경 조절', '동맥, 모세혈관, 정맥의 구조와 기능', '체순환과 폐순환', '심장의 방, 중격, 판막', '혈압, 혈액 응고, 동맥경화'],
    },
    notes: ['cycle-closeup', 'cycle-page', 'conduction-page', 'valves-page', 'hr-control-page', 'circulation-page', 'vessels-page', 'bp-page', 'heart-structure', 'blood-flow', 'blood-circulation'],
  },
  {
    id: 'immuno', icon: 'shield',
    name: { en: 'Immunology', ko: '면역학' },
    keywords: { en: ['Innate & adaptive', 'B & T cells', 'MHC'], ko: ['선천·적응면역', 'B·T세포', 'MHC'] },
    details: {
      en: ['Innate and adaptive immunity', 'B-cell and T-cell maturation', 'Antigen presentation through MHC class I and II', 'Antibody-mediated immune responses'],
      ko: ['선천면역과 적응면역', 'B세포와 T세포의 성숙', 'MHC Class I·II를 통한 항원 제시', '항체 매개 면역반응'],
    },
    notes: ['immune-transfusion', 'immune-antibody', 'immune-response'],
  },
  {
    id: 'resp', icon: 'wind',
    name: { en: 'Respiratory Physiology', ko: '호흡 생리학' },
    keywords: { en: ['Ventilation', 'Gas exchange', 'Hb dissociation curve'], ko: ['호흡 운동', '가스교환', 'Hb 산소 해리 곡선'] },
    details: {
      en: ['Respiratory anatomy and ventilation mechanics', 'Alveolar gas exchange', 'Hemoglobin–oxygen dissociation curve', 'Bohr and Haldane effects'],
      ko: ['호흡기관의 구조와 호흡 운동', '폐포에서의 가스교환', '헤모글로빈 산소 해리 곡선', 'Bohr 및 Haldane 효과'],
    },
    notes: ['gas-alveolus', 'gas-bohr', 'gas-co2'],
  },
  {
    id: 'endo', icon: 'drop',
    name: { en: 'Endocrinology', ko: '내분비학' },
    keywords: { en: ['Feedback control', 'Hypothalamic–pituitary axis', 'Insulin & glucagon'], ko: ['피드백 조절', '시상하부–뇌하수체 축', '인슐린·글루카곤'] },
    details: {
      en: ['Hypothalamic–pituitary axis', 'Negative feedback mechanisms', 'Insulin and glucagon regulation', 'Thyroid hormone and calcium homeostasis'],
      ko: ['시상하부–뇌하수체 축', '음성 피드백 조절 기전', '인슐린과 글루카곤의 혈당 조절', '갑상선 호르몬과 칼슘 항상성'],
    },
    notes: ['endo-diabetes', 'endo-thyroid', 'endo-pth', 'endo-oxytocin'],
  },
  {
    id: 'digest', icon: 'utensils',
    name: { en: 'Digestive Physiology', ko: '소화 생리학' },
    keywords: { en: ['Enzymatic digestion', 'Bile', 'Villi absorption'], ko: ['효소 소화', '담즙', '융모 흡수'] },
    details: {
      en: ['Enzymatic digestion', 'Role of bile in fat emulsification', 'Nutrient absorption through villi and microvilli'],
      ko: ['효소에 의한 소화 작용', '담즙의 지방 유화 작용', '융모와 미세융모를 통한 영양소 흡수'],
    },
    notes: ['digest-canal', 'digest-saliva', 'digest-stomach', 'digest-pancreas', 'digest-villi'],
  },
];

/* ------------------------------------------------------------------ */
/* 문구 (한/영)                                                        */
/* ------------------------------------------------------------------ */
const CONTENT = {
  en: {
    summary: 'Human physiology studied through private biology tutoring in English, with a closer look at electrical signaling in neurons, skeletal muscle and the heart.',
    stats: [
      { value: 'February 2026', label: 'Learning Since' },
      { value: '7', label: 'Areas of Study' },
      { value: 'English', label: 'Learning Language' },
    ],
    statsNote: 'Private tutoring in English, alongside a full-time career.',
    journey: {
      title: 'Learning Journey',
      stages: [
        { icon: 'flask' as IconName, tag: 'High School', items: ['Scientific curiosity through enzymes', 'Biology II — Korean CSAT'] },
        { icon: 'cap' as IconName, tag: 'University', items: ['Marine Biofood Science', 'Biochemistry', 'Organic Chemistry', 'Microbiology', 'Analytical Chemistry'] },
        { icon: 'trend' as IconName, tag: 'February 2026 – Present', current: true, items: ['Private biology tutoring in English', 'English-language learning materials', 'Continued learning alongside a full-time career'] },
      ],
    },
    areas: { title: 'Core Areas of Study', hint: 'Select an area to see what I studied and the related notes.', focus: 'Focus area', notes: 'Related notes' },
    focus: {
      eyebrow: 'Focus Area',
      heading: 'Electrical Signaling',
      intro: 'Neurons, skeletal muscle and the heart all depend on electrical signals. I studied how each tissue generates and uses them.',
      caution: 'The mechanisms differ between tissues. This is a shared theme, not one continuous pathway.',
      cols: [
        { icon: 'neuron' as IconName, title: 'Neuron', keywords: ['Membrane Potential', 'Action Potential', 'Ion Channels'], image: 'diagram-ap' },
        { icon: 'muscle' as IconName, title: 'Skeletal Muscle', keywords: ['Excitation–Contraction Coupling', 'Ca²⁺ Regulation', 'Cross-Bridge Cycle'], image: 'contraction' },
        { icon: 'heart' as IconName, title: 'Heart', keywords: ['Cardiac Electrical Conduction', 'Pacemaker Activity', 'ECG Fundamentals'], image: 'diagram-ecg' },
      ],
    },
    notes: {
      title: 'Original Study Notes',
      intro: 'The handwritten notes are my own. They mix English terminology with Korean explanations. Select a topic to open its notes.',
      count: 'notes',
      view: 'View larger',
    },
    outcomes: {
      title: 'Key Learning Outcomes',
      items: [
        { icon: 'globe' as IconName, title: 'Scientific English', text: 'Learning scientific concepts through English-language materials.' },
        { icon: 'network' as IconName, title: 'Scientific Understanding', text: 'Understanding and connecting biological mechanisms across cellular and organ levels.' },
        { icon: 'refresh' as IconName, title: 'Continuous Learning', text: 'Keeping up scientific learning alongside a full-time career.' },
      ],
    },
    deep: {
      eyebrow: 'Deep Dive',
      heading: 'The Cardiac Cycle: ECG × Pressure',
      stuckTitle: 'Where I got stuck',
      stuck: 'I could memorize the ECG waves and the valve names, but I could not see how they line up in time.',
      didTitle: 'What I did',
      did: [
        'Drew the ECG together with left atrial, left ventricular and aortic pressure on one timeline',
        'Marked each valve event where the pressure curves cross, instead of memorizing it',
        'Added atrial and ventricular systole/diastole bars and linked valve closure to the heart sounds',
        'Connected the conduction pathway (SA node → AV node → His → Purkinje) to the order of contraction',
      ],
      result: 'Once I saw that each valve simply follows pressure, the whole cycle made sense.',
      videoNote: 'The video at the top is an animation rebuilt from these notes (simplified model, slowed down for clarity).',
      notes: ['cycle-closeup', 'cycle-page', 'conduction-page'],
    },
    ui: { close: 'Close', prev: 'Previous image', next: 'Next image' },
  },
  ko: {
    summary: '영어로 진행되는 생물학 과외를 통해 인체 생리학을 공부하며, 신경세포·골격근·심장의 전기적 신호를 중점적으로 탐구했습니다.',
    stats: [
      { value: '2026년 2월', label: '학습 시작' },
      { value: '7', label: '학습 분야' },
      { value: '영어', label: '학습 언어' },
    ],
    statsNote: '직장 생활과 병행한 영어 생물학 과외.',
    journey: {
      title: '학습 여정',
      stages: [
        { icon: 'flask' as IconName, tag: '고등학교', items: ['효소를 통한 과학적 호기심', '생명과학Ⅱ — 수능'] },
        { icon: 'cap' as IconName, tag: '대학교', items: ['해양바이오식품학과', '생화학', '유기화학', '미생물학', '분석화학'] },
        { icon: 'trend' as IconName, tag: '2026년 2월 – 현재', current: true, items: ['영어로 진행되는 생물학 과외', '영문 학습 자료 활용', '직장 생활과 병행한 학습'] },
      ],
    },
    areas: { title: '주요 학습 분야', hint: '분야를 누르면 학습 내용과 관련 필기를 볼 수 있습니다.', focus: '중점 분야', notes: '관련 필기' },
    focus: {
      eyebrow: '중점 탐구',
      heading: '전기적 신호 전달',
      intro: '신경세포, 골격근, 심장은 모두 전기 신호에 의존합니다. 각 조직이 전기 신호를 만들고 활용하는 방식을 학습했습니다.',
      caution: '조직마다 기전은 다릅니다. 하나로 이어진 경로가 아니라 공통 주제입니다.',
      cols: [
        { icon: 'neuron' as IconName, title: '뉴런', keywords: ['막전위', '활동전위', '이온 채널'], image: 'diagram-ap' },
        { icon: 'muscle' as IconName, title: '골격근', keywords: ['흥분–수축 연결', 'Ca²⁺ 조절', '교차가교 주기'], image: 'contraction' },
        { icon: 'heart' as IconName, title: '심장', keywords: ['심장 전기 전도', '박동원(pacemaker) 활동', 'ECG 기초'], image: 'diagram-ecg' },
      ],
    },
    notes: {
      title: '원본 학습 노트',
      intro: '직접 작성한 필기입니다. 영어 용어와 한국어 설명이 함께 쓰여 있습니다. 주제를 누르면 필기를 볼 수 있습니다.',
      count: '장',
      view: '크게 보기',
    },
    outcomes: {
      title: '핵심 학습 역량',
      items: [
        { icon: 'globe' as IconName, title: '과학 영어', text: '영문 자료로 과학 개념을 학습합니다.' },
        { icon: 'network' as IconName, title: '과학적 이해', text: '세포·기관 수준의 생물학적 기전을 이해하고 연결합니다.' },
        { icon: 'refresh' as IconName, title: '지속적 학습', text: '직장 생활과 병행하며 과학 공부를 이어갑니다.' },
      ],
    },
    deep: {
      eyebrow: '집중 탐구',
      heading: '심장 주기: ECG × 압력',
      stuckTitle: '어려웠던 부분',
      stuck: 'ECG 파형과 판막 이름은 외울 수 있었지만, 이것들이 시간상으로 어떻게 맞물리는지가 보이지 않았습니다.',
      didTitle: '이해하기 위해 한 것',
      did: [
        'ECG와 좌심방·좌심실·대동맥 압력 곡선을 하나의 시간축에 함께 그림',
        '판막 이벤트를 외우지 않고, 압력 곡선이 교차하는 지점에 직접 표시',
        '심방·심실의 수축/이완 구간을 막대로 나누고, 판막이 닫히는 순간을 심음과 연결',
        '전도 경로(동방결절 → 방실결절 → His → Purkinje)를 수축 순서와 연결',
      ],
      result: '판막은 결국 압력을 따라 움직인다는 것을 깨닫자, 심장 주기 전체가 이해되었습니다.',
      videoNote: '맨 위 영상은 이 필기를 바탕으로 다시 만든 애니메이션입니다 (단순화한 모델, 이해를 위해 속도를 늦춤).',
      notes: ['cycle-closeup', 'cycle-page', 'conduction-page'],
    },
    ui: { close: '닫기', prev: '이전 이미지', next: '다음 이미지' },
  },
} as const;

/* ------------------------------------------------------------------ */
/* 공통 조각                                                           */
/* ------------------------------------------------------------------ */
// 부드러운 등장 효과 (움직임 줄이기 설정이면 효과 없이 바로 표시)
function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.3, delay }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
      {n} <span className="mx-1 text-gray-300 dark:text-white/25">/</span> {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Lightbox: 이전/다음, ESC, 방향키, 포커스 이동·복귀                    */
/* ------------------------------------------------------------------ */
function Lightbox({
  index, lang, title, onClose, onNavigate,
}: { index: number; lang: Lang; title: string; onClose: () => void; onNavigate: (dir: 1 | -1) => void }) {
  const ui = CONTENT[lang].ui;
  const note = NOTES[index];
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // 열릴 때 닫기 버튼에 포커스 (닫힌 뒤 원래 위치로 돌아가는 처리는 P08Detail 쪽에서 함)
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  // 캡처 단계에서 키를 먼저 처리해, 아래 프로젝트 모달의 ESC(모달 닫기)가 같이 동작하지 않게 함
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.stopPropagation();
        onNavigate(1);
      } else if (e.key === 'ArrowLeft') {
        e.stopPropagation();
        onNavigate(-1);
      } else if (e.key === 'Tab') {
        const items = Array.from(boxRef.current?.querySelectorAll<HTMLElement>('button') ?? []);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (!active || !boxRef.current?.contains(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, onNavigate]);

  // 앞뒤 이미지를 미리 불러와 넘길 때 끊기지 않게 함
  useEffect(() => {
    [index + 1, index - 1].forEach((i) => {
      const n = NOTES[(i + NOTES.length) % NOTES.length];
      const img = new window.Image();
      img.src = n.src;
    });
  }, [index]);

  const nav = 'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white';

  return createPortal(
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/90 p-4 sm:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div ref={boxRef} className="relative flex max-h-full w-full max-w-5xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={note.src} alt={note.title[lang]} className="max-h-[72vh] max-w-full rounded-lg bg-white object-contain shadow-2xl" />
        <div className="mt-4 flex w-full items-start justify-between gap-4 text-white">
          <div className="min-w-0">
            <p className="font-medium">{note.title[lang]}</p>
            <p className="mt-0.5 text-sm text-white/75">{note.desc[lang]}</p>
            <p className="mt-1 text-xs text-white/55">{index + 1} / {NOTES.length}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <Icon name="x" />
          </button>
        </div>
        <button type="button" onClick={() => onNavigate(-1)} aria-label={ui.prev} className={`${nav} left-0 sm:-left-14`}>
          <Icon name="left" />
        </button>
        <button type="button" onClick={() => onNavigate(1)} aria-label={ui.next} className={`${nav} right-0 sm:-right-14`}>
          <Icon name="right" />
        </button>
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* 학습 분야 카드 (클릭 시 펼침)                                        */
/* ------------------------------------------------------------------ */
// 원본 노트를 학습 분야별로 묶어 접고 펼치는 목록
const NOTE_FALLBACK: Record<string, string> = { 'diagram-ap': 'neuro', 'sa-node': 'cardio', 'av-delay': 'cardio', 'ecg-qrs': 'cardio', 'diagram-ecg': 'cardio' };
const areaOfNote = (id: string) => AREAS.find((a) => a.notes?.includes(id))?.id ?? NOTE_FALLBACK[id];

function NoteGroup({ area, lang, onOpenNote }: { area: Area; lang: Lang; onOpenNote: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const t = CONTENT[lang].notes;
  const notes = NOTES.filter((n) => areaOfNote(n.id) === area.id);
  if (!notes.length) return null;
  const panelId = `p08-notes-${area.id}`;
  return (
    <div className="rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-white/5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${area.focus ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/80'}`}>
          <Icon name={area.icon} className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1 font-semibold text-gray-900 dark:text-white">{area.name[lang]}</span>
        <span className="shrink-0 rounded-full bg-black/5 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-white/10 dark:text-white/70">{notes.length} {t.count}</span>
        <span className={`shrink-0 text-gray-400 transition-transform dark:text-white/40 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}>
          <Icon name="down" className="h-5 w-5" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-3 border-t border-black/5 p-4 dark:border-white/10 sm:grid-cols-3">
              {notes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onOpenNote(n.id)}
                  aria-label={`${t.view}: ${n.title[lang]}`}
                  className="group/g block overflow-hidden rounded-lg border border-black/10 bg-white text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-white/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={n.src} alt={n.title[lang]} loading="lazy" className="aspect-[4/3] w-full cursor-zoom-in bg-white object-cover object-top transition group-hover/g:opacity-90" />
                  <span className="block px-2.5 py-2">
                    <span className="block truncate text-xs font-medium text-gray-900 dark:text-white">{n.title[lang]}</span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-4 text-gray-500 dark:text-white/60">{n.desc[lang]}</span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AreaCard({ area, lang, onOpenNote }: { area: Area; lang: Lang; onOpenNote: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const t = CONTENT[lang].areas;
  const panelId = `p08-area-${area.id}`;

  const tone = area.focus
    ? 'border-blue-600/25 bg-blue-50/70 dark:border-blue-300/25 dark:bg-blue-400/10'
    : 'border-black/10 bg-white dark:border-white/10 dark:bg-white/5';

  return (
    <div className={`rounded-2xl border transition-colors ${tone}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className="group flex w-full items-start gap-3 rounded-2xl p-4 text-left transition hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 motion-reduce:transform-none motion-reduce:transition-none"
      >
        <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${area.focus ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/80'}`}>
          <Icon name={area.icon} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-gray-900 dark:text-white">{area.name[lang]}</span>
            {area.focus && (
              <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-300/15 dark:text-blue-200">{t.focus}</span>
            )}
          </span>
          <span className="mt-2 flex flex-wrap gap-1.5">
            {area.keywords[lang].map((k) => (
              <span key={k} className="rounded-md bg-black/5 px-2 py-0.5 text-xs text-gray-700 dark:bg-white/10 dark:text-white/75">{k}</span>
            ))}
          </span>
        </span>
        <span className={`mt-2 shrink-0 text-gray-400 transition-transform dark:text-white/40 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}>
          <Icon name="down" className="h-5 w-5" />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-black/5 px-4 pb-4 pt-3 dark:border-white/10">
              <ul className="space-y-1.5 text-sm leading-6 text-gray-700 dark:text-white/80">
                {area.details[lang].map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500/70" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              {area.notes && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-gray-500 dark:text-white/55">{t.notes}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {area.notes.map((id) => {
                      const n = noteById(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onOpenNote(id)}
                          aria-label={`${CONTENT[lang].notes.view}: ${n.title[lang]}`}
                          className="group/n block overflow-hidden rounded-lg border border-black/10 bg-white text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-white/10"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={n.src} alt={n.title[lang]} loading="lazy" className="aspect-[4/3] w-full cursor-zoom-in bg-white object-contain transition group-hover/n:opacity-90" />
                          <span className="block truncate px-2 py-1 text-[11px] text-gray-600 dark:bg-white/5 dark:text-white/70">{n.title[lang]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 메인                                                                */
/* ------------------------------------------------------------------ */
export default function P08Detail({
  title, tags, summary, ko,
}: { title: string; tags: string[]; summary?: string; ko: boolean }) {
  const lang: Lang = ko ? 'ko' : 'en';
  const c = CONTENT[lang];
  const [lb, setLb] = useState<number | null>(null);
  // 확대 창을 연 버튼을 기억해 두었다가, 닫으면 그 버튼으로 키보드 포커스를 되돌림
  const openerRef = useRef<HTMLElement | null>(null);

  const openNote = useCallback((id: string) => {
    const i = indexOfNote(id);
    if (i < 0) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    setLb(i);
  }, []);
  const closeLb = useCallback(() => {
    setLb(null);
    const el = openerRef.current;
    setTimeout(() => el?.isConnected && el.focus(), 0);
  }, []);
  const navigate = useCallback((dir: 1 | -1) => setLb((i) => (i === null ? i : (i + dir + NOTES.length) % NOTES.length)), []);

  return (
    <div className="space-y-14">
      {/* Hero: 제목 → 태그 → 요약 → 핵심 지표 */}
      <header>
        <h2 className="text-2xl font-semibold leading-snug sm:text-[28px]">{title}</h2>
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 dark:bg-white/10 dark:text-white/80">{t}</span>
            ))}
          </div>
        )}
        <p className="mt-4 text-base leading-7 text-gray-700 dark:text-white/80 sm:text-lg sm:leading-8">{summary || c.summary}</p>
        <dl className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          {c.stats.map((s) => (
            <div key={s.label} className="rounded-xl bg-gray-50 px-3 py-3 dark:bg-white/5 sm:px-4 sm:py-4">
              <dd className="text-base font-bold leading-tight tracking-tight text-gray-900 dark:text-white sm:text-2xl">{s.value}</dd>
              <dt className="mt-1 text-[11px] text-gray-500 dark:text-white/60 sm:text-xs">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-gray-500 dark:text-white/60">{c.statsNote}</p>
      </header>

      {/* 01 Deep Dive: Cardiac Cycle (ECG × pressure) */}
      <section
        aria-labelledby="p08-deep"
        className="rounded-2xl border border-amber-500/30 bg-amber-50/70 p-5 dark:border-amber-300/25 dark:bg-amber-400/10 sm:p-7"
      >
        <Reveal>
          <Eyebrow n="01">{c.deep.eyebrow}</Eyebrow>
          <h3 id="p08-deep" className="mt-1 text-xl font-semibold text-gray-900 dark:text-white sm:text-2xl">{c.deep.heading}</h3>
        </Reveal>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <Reveal className="space-y-4">
            <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-900/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">{c.deep.stuckTitle}</p>
              <p className="mt-1.5 text-sm leading-6 text-gray-800 dark:text-white/85 sm:text-base">{c.deep.stuck}</p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-900/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">{c.deep.didTitle}</p>
              <ol className="mt-2 space-y-1.5 text-sm leading-6 text-gray-800 dark:text-white/85">
                {c.deep.did.map((d, i) => (
                  <li key={d} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[11px] font-bold text-white">{i + 1}</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="text-base font-medium leading-7 text-gray-900 dark:text-white">{c.deep.result}</p>
            <p className="text-xs leading-5 text-gray-500 dark:text-white/55">{c.deep.videoNote}</p>
          </Reveal>
          <Reveal delay={0.08} className="space-y-3">
            {(() => {
              const thumb = (id: string, wide: boolean) => {
                const n = noteById(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openNote(id)}
                    aria-label={`${c.notes.view}: ${n.title[lang]}`}
                    className="group/d block w-full overflow-hidden rounded-xl border border-black/10 bg-white text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600 dark:border-white/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={n.src} alt={n.title[lang]} loading="lazy" className={`w-full cursor-zoom-in bg-white object-cover transition group-hover/d:opacity-90 ${wide ? 'aspect-[4/3]' : 'aspect-[3/4] object-top'}`} />
                    <span className="block truncate px-3 py-2 text-xs font-medium text-gray-700 dark:bg-white/5 dark:text-white/75">{n.title[lang]}</span>
                  </button>
                );
              };
              const [first, ...rest] = c.deep.notes;
              return (
                <>
                  {thumb(first, true)}
                  <div className="grid grid-cols-2 gap-3">{rest.map((id) => thumb(id, false))}</div>
                </>
              );
            })()}
          </Reveal>
        </div>
      </section>

      {/* 02 Learning Journey */}
      <section aria-labelledby="p08-journey">
        <Reveal>
          <Eyebrow n="02">{c.journey.title}</Eyebrow>
          <h3 id="p08-journey" className="sr-only">{c.journey.title}</h3>
        </Reveal>
        <ol className="relative mt-5 grid gap-8 sm:grid-cols-3 sm:gap-4">
          <div
            aria-hidden="true"
            className="absolute bottom-5 left-5 top-5 w-px bg-gray-200 dark:bg-white/15 sm:bottom-auto sm:left-[16.66%] sm:right-[16.66%] sm:top-5 sm:h-px sm:w-auto"
          />
          {c.journey.stages.map((s, i) => (
            <li key={s.tag} className="relative">
              <Reveal delay={i * 0.12} className="flex gap-4 sm:flex-col sm:items-center sm:text-center">
                <span
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                    'current' in s && s.current
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-gray-300 bg-white text-gray-600 dark:border-white/25 dark:bg-gray-900 dark:text-white/80'
                  }`}
                >
                  <Icon name={s.icon} />
                </span>
                <div className="min-w-0">
                  <p className={`font-semibold ${'current' in s && s.current ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'}`}>{s.tag}</p>
                  <ul className="mt-2 space-y-1 text-sm leading-6 text-gray-600 dark:text-white/70">
                    {s.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* 02 Core Areas of Study */}
      <section aria-labelledby="p08-areas">
        <Reveal>
          <Eyebrow n="03">{c.areas.title}</Eyebrow>
          <h3 id="p08-areas" className="sr-only">{c.areas.title}</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-white/60">{c.areas.hint}</p>
        </Reveal>
        <div className="mt-4 grid items-start gap-3 sm:grid-cols-2">
          {AREAS.map((a, i) => (
            <Reveal key={a.id} delay={Math.min(i, 3) * 0.05}>
              <AreaCard area={a} lang={lang} onOpenNote={openNote} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* 03 Focus Area: Electrical Signaling — 가장 강조 */}
      <section
        aria-labelledby="p08-focus"
        className="rounded-2xl border border-blue-600/20 bg-blue-50 p-5 dark:border-blue-300/20 dark:bg-blue-400/10 sm:p-7"
      >
        <Reveal>
          <Eyebrow n="04">{c.focus.eyebrow}</Eyebrow>
          <h3 id="p08-focus" className="mt-1 text-xl font-semibold text-gray-900 dark:text-white sm:text-2xl">{c.focus.heading}</h3>
          <p className="mt-2 text-sm leading-6 text-gray-700 dark:text-white/80 sm:text-base">{c.focus.intro}</p>
        </Reveal>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {c.focus.cols.map((col, i) => {
            const n = noteById(col.image);
            return (
              <Reveal key={col.title} delay={i * 0.1}>
                <article className="h-full rounded-xl bg-white p-4 shadow-sm dark:bg-gray-900/70">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white"><Icon name={col.icon} className="h-5 w-5" /></span>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">{col.title}</h4>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm leading-6 text-gray-700 dark:text-white/80">
                    {col.keywords.map((k) => (
                      <li key={k} className="flex gap-2">
                        <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500/70" />
                        <span>{k}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => openNote(col.image)}
                    aria-label={`${c.notes.view}: ${n.title[lang]}`}
                    className="mt-3 block w-full overflow-hidden rounded-lg border border-black/10 bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-white/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={n.src} alt={n.title[lang]} loading="lazy" className="aspect-[4/3] w-full cursor-zoom-in object-contain transition hover:opacity-90" />
                  </button>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-gray-600 dark:text-white/65">{c.focus.caution}</p>
      </section>

      {/* 04 Original Study Notes */}
      <section aria-labelledby="p08-notes">
        <Reveal>
          <Eyebrow n="05">{c.notes.title}</Eyebrow>
          <h3 id="p08-notes" className="sr-only">{c.notes.title}</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-white/60">{c.notes.intro}</p>
        </Reveal>
        <div className="mt-4 space-y-2.5">
          {AREAS.map((a) => (
            <NoteGroup key={a.id} area={a} lang={lang} onOpenNote={openNote} />
          ))}
        </div>
      </section>

      {/* 05 Key Learning Outcomes */}
      <section aria-labelledby="p08-outcomes">
        <Reveal>
          <Eyebrow n="06">{c.outcomes.title}</Eyebrow>
          <h3 id="p08-outcomes" className="sr-only">{c.outcomes.title}</h3>
        </Reveal>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {c.outcomes.items.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.08}>
              <div className="h-full rounded-xl bg-gray-50 p-4 dark:bg-white/5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-300/15 dark:text-blue-200"><Icon name={o.icon} /></span>
                <p className="mt-3 font-semibold text-gray-900 dark:text-white">{o.title}</p>
                <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-white/70">{o.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {lb !== null && <Lightbox index={lb} lang={lang} title={title} onClose={closeLb} onNavigate={navigate} />}
    </div>
  );
}
