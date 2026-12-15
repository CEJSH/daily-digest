import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FontSwitcher } from "@/components/news/FontSwitcher";
import { FONT_STORAGE_KEY, readReadingFont } from "@/lib/reading-font";

describe("FontSwitcher", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-font");
  });

  it("기본은 바탕", () => {
    render(<FontSwitcher />);
    expect(screen.getByRole("button", { name: "바탕" })).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.hasAttribute("data-font")).toBe(false);
  });

  it("돋움을 누르면 html에 적용하고 저장한다", () => {
    render(<FontSwitcher />);
    fireEvent.click(screen.getByRole("button", { name: "돋움" }));
    expect(document.documentElement.getAttribute("data-font")).toBe("dotum");
    expect(localStorage.getItem(FONT_STORAGE_KEY)).toBe("dotum");
    fireEvent.click(screen.getByRole("button", { name: "바탕" }));
    expect(document.documentElement.hasAttribute("data-font")).toBe(false);
  });

  it("저장된 선택을 읽고, 저장소 오류엔 바탕으로", () => {
    localStorage.setItem(FONT_STORAGE_KEY, "dotum");
    expect(readReadingFont(localStorage)).toBe("dotum");
    const broken = { getItem: () => { throw new Error("x"); } } as unknown as Storage;
    expect(readReadingFont(broken)).toBe("batang");
  });
});
