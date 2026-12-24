"use client";

import { useEffect, useRef, useState } from "react";

/** Kata di judul hero yang berganti sendiri, masuk dari bawah. Lebarnya ikut menyesuaikan kata, dengan transisi halus. */
export function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [w, setW] = useState<number[]>([]);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const measure = () => setW(refs.current.map((r) => r?.offsetWidth ?? 0));
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => window.removeEventListener("resize", measure);
    const t = setInterval(() => setI((x) => (x + 1) % words.length), 2400);
    return () => {
      clearInterval(t);
      window.removeEventListener("resize", measure);
    };
  }, [words.length]);

  return (
    <span
      className="relative inline-block overflow-hidden whitespace-nowrap pb-[0.12em] align-bottom transition-[width] duration-500 [margin-bottom:-0.12em] [transition-timing-function:cubic-bezier(.2,.8,.2,1)]"
      style={w[i] ? { width: w[i] } : undefined}
    >
      <span className="invisible">{words[0]}</span>
      {words.map((word, k) => (
        <span
          key={word}
          ref={(el) => {
            refs.current[k] = el;
          }}
          aria-hidden={k !== i}
          className="absolute left-0 top-0 text-coral transition-all duration-500 [transition-timing-function:cubic-bezier(.2,.8,.2,1)]"
          style={{ transform: k === i ? "translateY(0)" : k === (i - 1 + words.length) % words.length ? "translateY(-105%)" : "translateY(105%)", opacity: k === i ? 1 : 0 }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
