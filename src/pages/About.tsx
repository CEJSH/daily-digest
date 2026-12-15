import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { TopBar, Footer } from "@/components/news";
import { useDocumentTitle } from "@/hooks/use-document-title";

const PRINCIPLES = [
  {
    label: "01",
    title: "내일도 영향을 미칠 이슈",
    description:
      "오늘만 휘발되는 뉴스가 아닌, 앞으로의 판단에 영향을 줄 소식만 다룹니다.",
  },
  {
    label: "02",
    title: "감정 소모를 자극하는 보도 제외",
    description:
      "불안과 분노를 유발하기 위한 자극적인 헤드라인은 다루지 않습니다.",
  },
  {
    label: "03",
    title: "어제와 중복되는 이슈 제외",
    description:
      "새로운 정보가 없는 반복 보도는 건너뜁니다. 의미 있는 변화만 전합니다.",
  },
];

const About = () => {
  useDocumentTitle("편집 원칙 — PICKY");

  return (
    <div className="min-h-screen bg-background">
      <TopBar />

      <div className="mx-auto max-w-prose px-6 md:px-8">
        <main>
          <header className="pb-10 pt-12 md:pb-12 md:pt-16">
            <p className="eyebrow text-accent">About</p>
            <h1 className="mt-4 font-serif text-[2.25rem] font-bold leading-[1.1] tracking-[-0.03em] md:text-[3rem]">
              편집 원칙
            </h1>
            <p className="mt-6 font-serif text-lg leading-[1.6] text-foreground/85 md:text-xl">
              클릭 수가 아니라, <span className="text-foreground">오늘 이후에도</span> 영향을 줄
              정보만 편집합니다. 매일 아침, 최소한으로 선별해 전합니다.
            </p>
          </header>

          <ol className="border-t border-rule">
            {PRINCIPLES.map((p) => (
              <li key={p.label} className="border-b border-border py-8">
                <p className="eyebrow mb-3 text-accent">{p.label}</p>
                <h2 className="font-serif text-xl font-bold leading-snug tracking-[-0.01em]">
                  {p.title}
                </h2>
                <p className="mt-2 text-base leading-relaxed text-foreground/75">
                  {p.description}
                </p>
              </li>
            ))}
          </ol>

          <Link
            to="/"
            className="group mt-10 inline-flex items-center gap-1.5 text-sm text-foreground/75 transition-colors hover:text-foreground"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
              strokeWidth={1.6}
            />
            <span className="border-b border-foreground/30 pb-0.5 transition-colors group-hover:border-foreground">
              오늘의 다이제스트로 돌아가기
            </span>
          </Link>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default About;
