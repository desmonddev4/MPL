"use client";
import { ReactNode, MouseEvent } from "react";
import Link from "next/link";

type Props = { children: ReactNode; className?: string; href?: string; reveal?: boolean };

export default function GlassCard({ children, className = "", href, reveal = false }: Props) {
  const move = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  if (href)
    return (
      <Link href={href} onMouseMove={move} className={`card group block ${className}`} data-scroll-reveal={reveal ? "" : undefined}>
        {children}
      </Link>
    );
  return (
    <div onMouseMove={move} className={`card group ${className}`} data-scroll-reveal={reveal ? "" : undefined}>
      {children}
    </div>
  );
}
