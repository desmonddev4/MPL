"use client";
import { useEffect, useRef } from "react";

const N = 64;
type V = { x: number; y: number; z: number };
type ServiceSymbol = "communication" | "support" | "access" | "accessories" | "networking" | "pabx" | "dstv" | "cctv";

const serviceMarkers: { name: string; symbol: ServiceSymbol }[] = [
  { name: "Unified Communication", symbol: "communication" },
  { name: "IT Support Services", symbol: "support" },
  { name: "Access Control", symbol: "access" },
  { name: "Accessories", symbol: "accessories" },
  { name: "Networking", symbol: "networking" },
  { name: "PABX", symbol: "pabx" },
  { name: "DSTV", symbol: "dstv" },
  { name: "CCTV", symbol: "cctv" },
];

const serviceNodeIds = [8, 54, 22, 50, 15, 39, 40, 25];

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

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
  ctx.restore();
}

function drawServiceGlyph(ctx: CanvasRenderingContext2D, symbol: ServiceSymbol, x: number, y: number, size: number) {
  const scale = size / 16;
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "rgba(187,247,255,.98)";
  ctx.fillStyle = "rgba(187,247,255,.98)";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (symbol === "communication") {
    ctx.beginPath();
    ctx.moveTo(3, 3);
    ctx.arcTo(13, 3, 13, 13, 2);
    ctx.arcTo(13, 13, 3, 13, 2);
    ctx.lineTo(6, 13);
    ctx.lineTo(3, 15);
    ctx.closePath();
    ctx.stroke();
    for (const dot of [6, 9.5, 13]) {
      ctx.beginPath();
      ctx.arc(dot, 8, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (symbol === "support") {
    ctx.beginPath();
    ctx.arc(8, 8, 5.5, Math.PI, 0);
    ctx.stroke();
    drawRoundedRect(ctx, 1.5, 7, 3, 5, 1);
    ctx.stroke();
    drawRoundedRect(ctx, 11.5, 7, 3, 5, 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13, 11);
    ctx.lineTo(11, 13);
    ctx.lineTo(9, 13);
    ctx.stroke();
  } else if (symbol === "access") {
    drawRoundedRect(ctx, 3, 7, 10, 7, 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8, 7, 3.2, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8, 10, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, 10.5);
    ctx.lineTo(8, 12);
    ctx.stroke();
  } else if (symbol === "accessories") {
    ctx.beginPath();
    ctx.moveTo(2, 5);
    ctx.lineTo(8, 2);
    ctx.lineTo(14, 5);
    ctx.lineTo(8, 8);
    ctx.closePath();
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 12);
    ctx.lineTo(8, 15);
    ctx.lineTo(14, 12);
    ctx.lineTo(14, 5);
    ctx.moveTo(8, 8);
    ctx.lineTo(8, 15);
    ctx.stroke();
  } else if (symbol === "networking") {
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(3, 3);
    ctx.moveTo(8, 8);
    ctx.lineTo(13, 3);
    ctx.moveTo(8, 8);
    ctx.lineTo(8, 14);
    ctx.stroke();
    for (const [px, py] of [[8, 8], [3, 3], [13, 3], [8, 14]]) {
      ctx.beginPath();
      ctx.arc(px, py, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (symbol === "pabx") {
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.quadraticCurveTo(2, 5, 5, 9);
    ctx.quadraticCurveTo(8, 13, 11, 11);
    ctx.moveTo(4, 3);
    ctx.lineTo(6, 5);
    ctx.moveTo(11, 11);
    ctx.lineTo(13, 13);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, 3, 1.7, 0, Math.PI * 2);
    ctx.arc(13, 13, 1.7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (symbol === "dstv") {
    ctx.beginPath();
    ctx.moveTo(3, 6);
    ctx.quadraticCurveTo(8, 13, 13, 6);
    ctx.moveTo(3, 6);
    ctx.lineTo(13, 6);
    ctx.moveTo(8, 10);
    ctx.lineTo(8, 14);
    ctx.moveTo(5, 14);
    ctx.lineTo(11, 14);
    ctx.arc(8, 6, 8, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  } else {
    drawRoundedRect(ctx, 2, 5, 9, 7, 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, 7);
    ctx.lineTo(15, 5);
    ctx.lineTo(15, 12);
    ctx.lineTo(11, 10);
    ctx.moveTo(6, 12);
    ctx.lineTo(5, 15);
    ctx.lineTo(9, 15);
    ctx.stroke();
  }

  ctx.restore();
}

function drawServiceIcon(ctx: CanvasRenderingContext2D, symbol: ServiceSymbol, x: number, y: number, size: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(5,15,80,.98)";
  ctx.strokeStyle = "rgba(141,236,255,.95)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawServiceGlyph(ctx, symbol, x, y, size * 0.62);
  ctx.restore();
}

function rectanglesOverlap(a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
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
    const desktopViewport = window.matchMedia("(min-width: 1024px)");
    const base = reduce ? 0 : 0.003;
    let w = 0, h = 0, raf = 0;
    const s = { yaw: 0.5, pitch: -0.3, vy: base, tp: -0.3, drag: false, lx: 0, px: -999, py: -999 };
    const packets = Array.from({ length: 9 }, () => ({ e: Math.floor(Math.random() * edges.length), t: Math.random() }));
    const assignedServiceNodes = serviceNodeIds.slice();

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

      const desktop = desktopViewport.matches;
      const R = Math.min(w * 0.46, h * 0.46);
      const cx = w * (desktop ? 0.52 : 0.58), cy = h * (desktop ? 0.5 : 0.5);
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

      const visibleDepth = 0.14;
      const occupiedNodes = new Set<number>();
      const servicePoints: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < assignedServiceNodes.length; i++) {
        const node = assignedServiceNodes[i];
        const point = P[node];
        if (point.z > visibleDepth) {
          occupiedNodes.add(node);
          servicePoints.push(point);
        }
      }

      for (let i = 0; i < assignedServiceNodes.length; i++) {
        if (P[assignedServiceNodes[i]].z > visibleDepth) continue;
        let bestNode = -1;
        let bestScore = -Infinity;
        for (let node = 0; node < P.length; node++) {
          const point = P[node];
          if (occupiedNodes.has(node) || point.z < 0.28) continue;
          const nearest = servicePoints.length
            ? Math.min(...servicePoints.map((placed) => Math.hypot(point.x - placed.x, point.y - placed.y)))
            : R;
          const score = nearest + point.z * 24;
          if (score > bestScore) {
            bestScore = score;
            bestNode = node;
          }
        }
        if (bestNode >= 0) {
          assignedServiceNodes[i] = bestNode;
          occupiedNodes.add(bestNode);
          servicePoints.push(P[bestNode]);
        }
      }

      const labelScale = Math.max(0.78, Math.min(1, R / 300));
      const fontSize = 22 * labelScale;
      const labelHeight = 40 * labelScale;
      const iconSize = 32 * labelScale;
      const labelPadding = 10 * labelScale;
      const labelGap = 9 * labelScale;
      const visibleServices = serviceMarkers
        .map((service, index) => ({ service, point: P[assignedServiceNodes[index]] }))
        .filter(({ point }) => point.z > visibleDepth)
        .sort((a, b) => a.point.y - b.point.y);
      const placedLabels: Array<{
        service: (typeof serviceMarkers)[number];
        point: (typeof P)[number];
        x: number;
        y: number;
        width: number;
        height: number;
        alpha: number;
      }> = [];
      const occupied: Array<{ x: number; y: number; width: number; height: number }> = [];
      const serviceIconBounds = visibleServices.map(({ point }) => ({
        x: point.x - iconSize / 2 - 3,
        y: point.y - iconSize / 2 - 3,
        width: iconSize + 6,
        height: iconSize + 6,
      }));

      ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
      for (const { service, point } of visibleServices) {
        const width = ctx.measureText(service.name).width + labelPadding * 2;
        const height = labelHeight;
        const radius = iconSize / 2;
        const preferredDirection = point.x < cx ? 1 : -1;
        const currentIconBounds = { x: point.x - radius - 3, y: point.y - radius - 3, width: iconSize + 6, height: iconSize + 6 };
        const step = height + 5;
        const yOffsets = [0, -step, step, -step * 2, step * 2, -step * 3, step * 3, -step * 4, step * 4];
        let label: { x: number; y: number; width: number; height: number } | undefined;

        for (const direction of [preferredDirection, -preferredDirection]) {
          const rawX = direction > 0
            ? point.x + radius + labelGap
            : point.x - radius - labelGap - width;
          const x = Math.max(4, Math.min(w - width - 4, rawX));
          for (const offset of yOffsets) {
            const y = Math.max(4, Math.min(h - height - 4, point.y - height / 2 + offset));
            const candidate = { x, y, width, height };
            if (
              !rectanglesOverlap(candidate, currentIconBounds) &&
              !serviceIconBounds.some((bounds) => rectanglesOverlap(candidate, bounds)) &&
              !occupied.some((box) => rectanglesOverlap(candidate, box))
            ) {
              label = candidate;
              break;
            }
          }
          if (label) break;
        }

        label ??= {
          x: Math.max(4, Math.min(w - width - 4, point.x + radius + labelGap)),
          y: Math.max(4, Math.min(h - height - 4, point.y - height / 2)),
          width,
          height,
        };
        occupied.push(label);
        placedLabels.push({ service, point, ...label, alpha: Math.min(1, 0.58 + point.z * 0.42) });
      }

      for (const { service, point, x, y, width, height, alpha } of placedLabels) {
        const radius = iconSize / 2;
        const labelOnRight = x >= point.x;
        const labelEdgeX = labelOnRight ? x : x + width;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "rgba(116,224,255,.72)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(point.x + (labelOnRight ? radius : -radius), point.y);
        ctx.lineTo(labelEdgeX, y + height / 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(5,15,80,.94)";
        ctx.strokeStyle = "rgba(160,239,255,.58)";
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, x, y, width, height, height / 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(service.name, x + labelPadding, y + height / 2);
        ctx.restore();
      }

      for (const { service, point, alpha } of placedLabels) {
        drawServiceIcon(ctx, service.symbol, point.x, point.y, iconSize, alpha);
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
    <div className="relative w-full">
      <div ref={wrap} className="relative h-[min(56svh,480px)] min-h-[320px] w-full lg:h-[min(82svh,740px)] lg:w-[calc(100%+2rem)]">
        <canvas
          ref={cv}
          role="img"
          aria-label="Interactive globe showing the company's services"
          className="h-full w-full touch-pan-y"
        />
        <ul className="sr-only" aria-label="Services shown on the globe">
          {serviceMarkers.map(({ name }) => <li key={name}>{name}</li>)}
        </ul>
      </div>
    </div>
  );
}