import { Link } from "react-router-dom";
import { Logo } from "./Logo";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { FontSwitcher } from "./FontSwitcher";

export function TopBar() {
  return (
    <div className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-editorial items-center justify-between px-6 py-3 md:px-8">
        <Link to="/" className="group flex flex-col items-start leading-tight md:flex-row md:items-center md:gap-3">
          <Logo size="md" />
          {/* Subtitle — 60% 농도, 모바일에서도 항상 노출 (정체성 시그널) */}
          <span className="text-xs text-foreground/75">
            오늘, 당신을 위한 최소한의 뉴스
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {/* Menu — sans, 70% 농도, 트래킹 0.08em */}
          <Link
            to="/archive"
            className="hidden px-3 py-2 text-xs font-medium tracking-[0.08em] text-foreground/70 underline-offset-4 transition-colors hover:text-foreground hover:underline sm:inline-block"
          >
            지난 호
          </Link>
          <span className="hidden h-4 w-px bg-border sm:inline-block" />
          <FontSwitcher />
          <ThemeSwitcher />
        </div>
      </div>
    </div>
  );
}
