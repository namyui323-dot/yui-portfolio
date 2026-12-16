'use client';

import { useEffect } from 'react';

// /project/p_08 로 들어온 사람을 메인 화면의 해당 프로젝트 상세 창(/#project=p_08)으로 보내 줌.
// ?lang=en 같은 주소 값은 그대로 넘김
export default function ProjectRedirect({ slug }: { slug: string }) {
  const target = `/#project=${slug}`;
  useEffect(() => {
    window.location.replace(`/${window.location.search}#project=${slug}`);
  }, [slug]);
  return (
    <main className="flex min-h-[40vh] items-center justify-center px-4 text-center text-gray-600 dark:text-gray-300">
      <a href={target} className="underline underline-offset-4">
        Opening project…
      </a>
    </main>
  );
}
