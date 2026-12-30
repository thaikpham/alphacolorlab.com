"use client";

import { useEffect, useRef, useState } from "react";
import { landing } from "@/app/content";
import type { CGraph } from "@/lib/constellation";
import { resetPersonalOff } from "@/lib/usePersonal";
import { SettingsButton } from "./SettingsButton";
import { LandingGraph } from "./LandingGraph";
import { LandingNeeds } from "./LandingNeeds";

const DownArrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 3v10M4.5 9.5L8 13l3.5-3.5" />
  </svg>
);

/** Trang chủ "/" (không có thanh điều hướng) là một trang cuộn gồm ba màn hình:
 * 1 giới thiệu, nút "Bắt đầu" cuộn xuống; 2 ba lối theo nhu cầu (LandingNeeds); 3 đồ thị tổng hợp toàn màn hình.
 * Đồ thị là một lớp cố định dưới cùng: màn 1 và 2 phủ lên và chặn chuột, màn 3 trong suốt và không nhận chuột để đồ thị bên dưới nhận.
 * Lăn chuột thường cuộn trang, kể cả trên đồ thị; Ctrl/⌘ + lăn mới zoom đồ thị. Avatar cố định góc trên phải, đặt đúng một nút. */
export function Landing({ graph }: { graph: CGraph }) {
  const [onGraph, setOnGraph] = useState(false);
  const needsScreen = useRef<HTMLElement>(null);
  const graphScreen = useRef<HTMLDivElement>(null);
  const entered = useRef(false);

  useEffect(() => {
    const el = graphScreen.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const on = entry.intersectionRatio >= 0.5;
        setOnGraph(on);
        // Lần đầu vào màn đồ thị thì mở ở "Của tôi" (bỏ lựa chọn "Tất cả" đã lưu, nếu có); cuộn qua lại không đặt lại
        if (on && !entered.current) {
          entered.current = true;
          resetPersonalOff();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = (el: HTMLElement | null) => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div data-graph={onGraph ? "on" : "off"} className="landing-page">
      <div className="fixed inset-x-0 top-0 z-0 h-dvh">
        <LandingGraph graph={graph} on={onGraph} />
      </div>
      {/* Nút cài đặt và menu: đúng một nút ở mọi vị trí cuộn */}
      <div className="fixed top-2 right-2 z-20 rounded-full glass-clear shadow-thumb md:top-4 md:right-4">
        <SettingsButton previewPersonal />
      </div>

      <section aria-labelledby="gioi-thieu-title" className="relative z-10 flex h-dvh flex-col bg-card/85 items-center justify-center overflow-x-clip px-4 py-24 text-center sm:px-6">
        <div className="intro-glow">
          <h2 id="gioi-thieu-title" className="over-graph text-display font-light">
            {landing.intro.title[0]}
            <span className="hue-text font-normal">{landing.intro.title[1]}</span>
            {landing.intro.title[2]}
          </h2>
          <div className="over-graph mt-8 space-y-4 text-body text-label text-pretty">
            {landing.intro.lines.map(([a, b]) => (
              <p key={a}>
                <span className="md:block md:whitespace-nowrap">{a}</span> <span className="md:block md:whitespace-nowrap">{b}</span>
              </p>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => goTo(needsScreen.current)} className="mt-10 press inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-callout font-semibold text-on-accent transition-colors duration-micro ease-ios hover:bg-accent/90">
          {landing.start}
          <DownArrow />
        </button>
      </section>

      <section ref={needsScreen} aria-labelledby="nhu-cau-title" className="intro-overlay relative z-10 flex min-h-dvh flex-col items-center justify-center px-4 py-20 sm:px-6">
        <h2 id="nhu-cau-title" className="over-graph mb-8 text-title font-semibold text-label">{landing.needs.title}</h2>
        <LandingNeeds />
        <button type="button" onClick={() => goTo(graphScreen.current)} className="mt-8 press inline-flex h-11 items-center gap-2 rounded-full bg-card px-5 text-subhead font-semibold text-label shadow-thumb hover:bg-bg">
          {landing.needs.graph}
          <DownArrow />
        </button>
      </section>

      {/* Màn đồ thị: phần trống để lớp đồ thị cố định bên dưới hiện ra và nhận chuột khi cuộn tới */}
      <div ref={graphScreen} className="pointer-events-none h-dvh" />
    </div>
  );
}
