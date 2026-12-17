import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { getProjects } from '@/lib/sheet';
import ProjectRedirect from '@/components/project-redirect';

// 프로젝트별 공유 주소: /project/p_08
// 링크드인·카톡 등에 이 주소를 붙이면 그 프로젝트의 제목·설명·사진이 미리보기로 뜸.
// 사람이 열면 메인 화면으로 이동해 해당 프로젝트 상세 창이 바로 열림 (/#project=p_08 과 같은 화면).
//
// 미리보기 사진 순서: public/projects/og/<번호>.jpg (예: P_08.jpg, 1200×630 권장)
//   → 시트 Projects 탭 image 칸(사진일 때) → 사이트 대표 커버(og/home.jpg)

export const revalidate = 60;

const SITE = 'https://yui-portfolio-n7rd.vercel.app';

// 사진이 있으면 주소에 버전(?v=…)을 붙여서 돌려줌. 사진을 바꾸면 버전이 바뀌어
// 링크드인·카톡이 예전 사진을 기억하지 않고 새로 읽어 감
async function versioned(path: string) {
  try {
    const res = await fetch(`${SITE}${path}`, { method: 'HEAD', next: { revalidate: 300 } });
    if (!res.ok) return undefined;
    const tag = (res.headers.get('etag') ?? res.headers.get('last-modified') ?? '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
    return tag ? `${path}?v=${tag}` : path;
  } catch {
    return undefined;
  }
}

async function findProject(id: string) {
  const key = decodeURIComponent(id).toUpperCase();
  const projects = await getProjects();
  return projects.find((p) => (p.id ?? '').toUpperCase() === key);
}

// 시트의 description 칸에서 미리보기에 쓸 첫 문장만 뽑음 (#, >, -, = 같은 표시 줄은 건너뜀)
function firstSentence(text = '') {
  const line = text
    .split(/\n/)
    .map((l) => l.trim())
    .find((l) => l && !/^(#|>|-|=|!|\[|\|)/.test(l));
  return (line ?? '').slice(0, 160);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await findProject(id);
  if (!project) return {};
  const locale = (await getLocale()) === 'ko' ? 'ko' : 'en';
  const tr = project.translations[locale];
  const title = `${tr.title} | Yui`;
  const description = firstSentence(tr.description);
  const ID = (project.id ?? '').toUpperCase();

  const sheetImage =
    typeof project.imageUrl === 'string' && !/\.(mp4|webm)$/i.test(project.imageUrl) ? project.imageUrl : undefined;
  const image =
    (await versioned(`/projects/og/${ID}.jpg`)) ?? sheetImage ?? (await versioned('/projects/og/home.jpg')) ?? '/projects/og/home.jpg';

  return {
    title,
    description,
    alternates: { canonical: `/project/${ID.toLowerCase()}` },
    openGraph: {
      title,
      description,
      type: 'article',
      url: `/project/${ID.toLowerCase()}`,
      images: [{ url: image, width: 1200, height: 630, alt: tr.title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function ProjectSharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await findProject(id);
  if (!project) notFound();
  const slug = (project.id ?? '').toLowerCase();
  return <ProjectRedirect slug={slug} />;
}
