"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Server } from "lucide-react";

const N = 64;
type V = { x: number; y: number; z: number };

function buildGlobe() {
  const pts: V[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    pts.push({ x: Math.cos(g * i) * r, y, z: Math.sin(g * i) * r });
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < N; i++)
    for (let j = i + 1; j < N; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y, pts[i].z - pts[j].z);
      if (d < 0.6) edges.push([i, j]);
    }
  return { pts, edges };
}

function glowSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(170,190,255,.85)");
  g.addColorStop(0.6, "rgba(63,79,232,.25)");
  g.addColorStop(1, "rgba(63,79,232,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return c;
}

export default function GlobeHero() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cv.current!;
    const box = wrap.current!;
    const ctx = canvas.getContext("2d")!;
    const { pts, edges } = buildGlobe();
    const sprite = glowSprite();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = reduce ? 0 : 0.003;
    let w = 0, h = 0, raf = 0;
    const s = { yaw: 0.5, pitch: -0.3, vy: base, tp: -0.3, drag: false, lx: 0, px: -999, py: -999 };
    const packets = Array.from({ length: 9 }, () => ({ e: Math.floor(Math.random() * edges.length), t: Math.random() }));

    const resize = () => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      s.px = e.clientX - r.left;
      s.py = e.clientY - r.top;
      s.tp = -0.3 + (s.py / h - 0.5) * 0.5;
      if (s.drag) {
        const dx = e.clientX - s.lx;
        s.yaw += dx * 0.008;
        s.vy = dx * 0.008;
        s.lx = e.clientX;
      }
    };
    const onDown = (e: PointerEvent) => {
      s.drag = true;
      s.lx = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const onUp = () => { s.drag = false; };
    const onLeave = () => { s.px = s.py = -999; s.tp = -0.3; };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      if (!s.drag) { s.yaw += s.vy; s.vy += (base - s.vy) * 0.02; }
      s.pitch += (s.tp - s.pitch) * 0.06;

      const R = Math.min(w * 0.46, h * 0.44);
      const cx = w * 0.56, cy = h * 0.46;
      const cyw = Math.cos(s.yaw), syw = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);

      // Sphere body
      const bg = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      bg.addColorStop(0, "#2B3FD9");
      bg.addColorStop(0.55, "#0A149B");
      bg.addColorStop(1, "#050A5E");
      ctx.save();
      ctx.shadowColor = "rgba(63,79,232,.45)";
      ctx.shadowBlur = 60;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Project nodes
      const P = pts.map((p) => {
        const x1 = p.x * cyw + p.z * syw;
        const z1 = -p.x * syw + p.z * cyw;
        const y2 = p.y * cp - z1 * sp;
        const z2 = p.y * sp + z1 * cp;
        const k = 1 + z2 * 0.08;
        return { x: cx + x1 * R * k, y: cy + y2 * R * k, d: (z2 + 1) / 2, z: z2 };
      });

      // Hovered node
      let hov = -1, best = 22;
      P.forEach((p, i) => {
        if (p.z > 0) {
          const d = Math.hypot(p.x - s.px, p.y - s.py);
          if (d < best) { best = d; hov = i; }
        }
      });
      canvas.style.cursor = s.drag ? "grabbing" : hov >= 0 ? "pointer" : "grab";

      // Edges
      ctx.lineWidth = 1;
      for (const [a, b] of edges) {
        const A = P[a], B = P[b];
        const d = (A.d + B.d) / 2;
        const hot = a === hov || b === hov;
        ctx.strokeStyle = hot ? "rgba(255,255,255,.95)" : `rgba(150,172,255,${0.08 + 0.5 * d * d})`;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(B.x, B.y);
        ctx.stroke();
      }

      // Data packets travelling along edges
      if (!reduce) {
        for (const k of packets) {
          k.t += 0.014;
          if (k.t > 1) { k.t = 0; k.e = Math.floor(Math.random() * edges.length); }
          const [a, b] = edges[k.e];
          const A = P[a], B = P[b];
          const d = (A.d + B.d) / 2;
          if (d < 0.35) continue;
          const x = A.x + (B.x - A.x) * k.t;
          const y = A.y + (B.y - A.y) * k.t;
          const sz = 16 + 8 * d;
          ctx.drawImage(sprite, x - sz / 2, y - sz / 2, sz, sz);
        }
      }

      // Nodes, back to front
      const order = P.map((_, i) => i).sort((a, b) => P[a].z - P[b].z);
      for (const i of order) {
        const p = P[i];
        const on = i === hov;
        const sz = (14 + 16 * p.d) * (on ? 1.7 : 1);
        ctx.globalAlpha = 0.25 + 0.75 * p.d;
        ctx.drawImage(sprite, p.x - sz / 2, p.y - sz / 2, sz, sz);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, (1.2 + 1.8 * p.d) * (on ? 1.6 : 1), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={wrap} className="absolute inset-0">
        <canvas ref={cv} role="img" aria-label="Interactive network globe" className="h-full w-full touch-pan-y" />
      </div>

      {/* Glass card in front of the globe */}
      <div className="hero-in absolute bottom-1 left-0 w-[min(17rem,72%)] sm:bottom-4" style={{ animationDelay: ".5s" }}>
        <div className="glass-tint float rounded-3xl p-5 text-white">
          <span className="glass-dark inline-block rounded-full px-3 py-1 text-xs font-medium text-white/90">Security engineering</span>
          <h3 className="mt-3 font-display text-2xl font-semibold leading-tight">Network security</h3>
          <div className="my-3 h-px bg-gradient-to-r from-white/50 to-transparent" />
          <p className="text-sm leading-relaxed text-white/80">CCTV, access control and secure networks that protect your people, property and data.</p>
          <Link href="/services" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white transition-all hover:gap-3">
            Explore services <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* Small floating chip */}
      <div className="hero-in absolute right-0 top-2 hidden sm:block" style={{ animationDelay: ".7s" }}>
        <div className="glass-tint float-slow flex items-center gap-3 rounded-2xl px-4 py-3 text-white">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20"><Server size={17} /></span>
          <div>
            <p className="text-sm font-semibold">Cisco LAN</p>
            <p className="text-xs text-white/70">Supplied and installed</p>
          </div>
        </div>
      </div>
    </div>
  );
}