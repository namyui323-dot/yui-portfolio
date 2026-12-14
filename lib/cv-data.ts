// 이력서(CV)와 똑같이 맞춘 경력·학력·역량 데이터.
// 이 세 섹션은 구글 시트 대신 이 파일을 씀 → 내용을 바꾸려면 이 파일을 고쳐서 올리면 됨.
type L = { en: string; ko: string };
type Exp = { role: L; company: L; date: L; location: L; url?: string; summary: L; points: { en: string[]; ko: string[] } };

export const cvExperiences: Exp[] = [
  {
    role: { en: 'International Sales · European Markets', ko: '유럽 시장 전담 해외영업' },
    company: { en: 'MIRAERO KOREA CO., LTD.', ko: '미래로코리아' },
    date: { en: 'Feb 2026 - Present', ko: '2026.02 ~ 현재' },
    location: { en: 'Goyang, South Korea', ko: '경기도 고양시' },
    url: 'https://miraerokorea.kr',
    summary: {
      en: 'K-beauty OEM/ODM and export company. I manage B2B sales for Europe, using competitor analysis and buyer feedback to position products and develop English-language proposals.',
      ko: 'K-뷰티 OEM/ODM·수출 기업에서 유럽 시장을 전담하며, 경쟁 제품과 바이어 요구를 분석해 제품 포지셔닝과 영문 제안 자료를 기획합니다.',
    },
    points: {
      en: [
        'Built and ran an overseas buyer pipeline across 82 prospects in 31 countries, turning tailored proposals and weekly follow-ups into 1 trial order and 3 regular orders',
        'Coordinated a US$420K export project to Poland, visualizing pallet-level allocation across two containers to help the buyer and manufacturer agree on the split-shipment plan',
        'Developed a web-based pricing and ordering tool with a shopping cart and visual minimum order tracker, reducing buyer communication from approximately 7 days to 2 for a US$5K trial order',
      ],
      ko: [
        '31개국 82개 잠재 바이어 규모의 해외 바이어 파이프라인을 구축·운영하며, 맞춤 제안과 주간 후속 연락으로 테스트 오더 1건과 정규 오더 3건으로 연결',
        'USD 420K 규모 폴란드 수출 프로젝트를 조율하며 컨테이너 2대의 팔레트 단위 적재 배분을 시각화해, 바이어와 제조사가 분할 선적 계획에 합의하도록 지원',
        '장바구니와 최소 주문량 달성 현황 표시 기능을 갖춘 웹 기반 가격·주문 도구를 개발해, US$5K 테스트 오더의 바이어 소통 기간을 약 7일에서 2일로 단축',
      ],
    },
  },
  {
    role: { en: 'Regulatory Affairs Associate', ko: '인허가(RA) 담당' },
    company: { en: 'Cynosure Lutronic', ko: '사이노슈어 루트로닉' },
    date: { en: 'May 2025 - Jul 2025', ko: '2025.05 ~ 2025.07' },
    location: { en: 'South Korea', ko: '대한민국' },
    url: 'https://www.lutronic.com',
    summary: {
      en: 'Medical aesthetic device company. I reviewed indications and intended use across regulatory documents.',
      ko: '의료미용기기 기업에서 규제 문서의 적응증과 사용목적을 검토했습니다.',
    },
    points: {
      en: [
        'Supported FDA submission documentation by reviewing medical device indications and intended use for consistency; mapped Korean MFDS requirements in Excel',
        'Created color-coded skin-layer diagrams mapping penetration depths, applicable wavelengths and target lesions of 9 aesthetic devices across the epidermis, dermis and deep dermis; helped RA colleagues compare devices outside their own assignments at a glance',
      ],
      ko: [
        '의료기기 적응증·사용목적의 일관성을 검토해 FDA 제출 문서 작성을 지원하고, 한국 MFDS 요구사항을 Excel로 매핑',
        '표피·진피·심부 진피에 걸쳐 미용기기 9종의 침투 깊이, 적용 파장, 대상 병변을 색으로 구분한 피부층 도식을 제작해, RA 동료들이 담당 외 기기도 한눈에 비교할 수 있도록 지원',
      ],
    },
  },
  {
    role: { en: 'Quality Assurance Intern', ko: '품질보증(QA) 인턴' },
    company: { en: 'PharmaResearch', ko: '파마리서치' },
    date: { en: 'Jan 2025 - Feb 2025', ko: '2025.01 ~ 2025.02' },
    location: { en: 'South Korea', ko: '대한민국' },
    url: 'https://www.pharmaresearch.co.kr',
    summary: { en: 'Regenerative medicine and skin booster company.', ko: '재생의학·스킨부스터 기업' },
    points: {
      en: [
        'Supported labeling reviews and prepared labeling compliance checklists',
        'Built an article-by-article Excel map of the EU Ecodesign for Sustainable Products Regulation (ESPR) as a learning and reference tool for the QA team',
        'Proposed a 3D tour of four manufacturing sites and a digital twin concept for remote monitoring',
      ],
      ko: [
        '라벨링 검토를 지원하고 라벨링 적합성 체크리스트 작성',
        'EU 에코디자인 규정(ESPR)을 조항별로 정리한 Excel 맵을 만들어 QA팀의 학습·참고 자료로 제공',
        '제조 현장 4곳의 3D 투어와 원격 모니터링용 디지털 트윈 개념 제안',
      ],
    },
  },
];

export const cvEducation = [
  {
    degree: { en: "Bachelor's in Marine Biofood Science", ko: '해양바이오식품학 학사' },
    school: { en: 'Kangwon National University', ko: '강원대학교' },
    date: { en: 'Mar 2021 - Feb 2025', ko: '2021.03 ~ 2025.02' },
    location: { en: 'Gangwon, South Korea', ko: '강원도' },
    note: { en: 'GPA 4.02 / 4.5 · Thesis on origin labeling and consumer trust', ko: 'GPA 4.02 / 4.5 · 원산지 표시와 소비자 신뢰 관련 논문' },
  },
];

// icon: lib/icons.ts 이름, badge: 아이콘 대신 보이는 짧은 글자
export const cvSkills: { name: L; icon?: string; badge?: string }[] = [
  { name: { en: 'EU CPNP', ko: 'EU CPNP' }, icon: 'shield' },
  { name: { en: 'EU Regulatory (PPWR)', ko: 'EU 규제 대응 (PPWR)' }, icon: 'recycle' },
  { name: { en: 'European B2B', ko: '유럽 B2B' }, icon: 'handshake' },
  { name: { en: 'OEM/ODM', ko: 'OEM/ODM' }, icon: 'factory' },
  { name: { en: 'Project Management', ko: '프로젝트 관리' }, icon: 'checklist' },
  { name: { en: 'Excel', ko: 'Excel' }, icon: 'sheets' },
  { name: { en: 'Apps Script', ko: 'Apps Script' }, icon: 'appsscript' },
  { name: { en: 'Photoshop', ko: 'Photoshop' }, icon: 'photoshop' },
  { name: { en: 'Illustrator', ko: 'Illustrator' }, icon: 'illustrator' },
  { name: { en: 'PowerPoint', ko: 'PowerPoint' }, icon: 'presentation' },
  { name: { en: 'TOEIC 835', ko: 'TOEIC 835' }, badge: 'EN' },
  { name: { en: 'TOEIC Speaking AL', ko: 'TOEIC Speaking AL' }, badge: 'EN' },
  { name: { en: 'IELTS Academic 6.0', ko: 'IELTS Academic 6.0' }, badge: 'EN' },
];
