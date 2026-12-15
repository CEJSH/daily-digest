import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/** 메인에 남기는 편집 원칙 한 줄. 전문은 /about. */
export function EditorialLine() {
  return (
    <p className="border-b border-border py-4 text-[0.8125rem] leading-relaxed text-foreground/75">
      내일도 영향을 미칠 이슈만 골랐습니다.{" "}
      <Link
        to="/about"
        className="group inline-flex items-center gap-1 whitespace-nowrap text-foreground/85 underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
      >
        편집 원칙
        <ArrowRight
          aria-hidden
          className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
          strokeWidth={1.8}
        />
      </Link>
    </p>
  );
}
