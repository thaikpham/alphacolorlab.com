"use client";

import { useEffect, useRef, useState } from "react";

/** Khung điện thoại 390×844 của /console. Từ md: cao vừa phần màn hình còn lại dưới mép trên khung (tối đa 844, rộng theo aspect-ratio); dưới md để CSS quyết (h-stage-phone dưới sm). */
export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const fit = () => {
      if (!ref.current || !matchMedia("(min-width: 48rem)").matches) {
        setHeight(undefined);
        return;
      }
      const top = ref.current.getBoundingClientRect().top + scrollY;
      setHeight(Math.min(844, Math.max(320, innerHeight - top - 16)));
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  return (
    <div ref={ref} style={{ height }} className="mx-auto flex aspect-[390/844] w-96 max-w-full flex-col rounded-card bg-label p-3 shadow-card max-sm:h-stage-phone max-sm:aspect-auto max-sm:w-full max-sm:rounded-none max-sm:bg-bg max-sm:p-0 max-sm:shadow-none md:h-stage md:w-auto">
      {children}
    </div>
  );
}
