"use client";

import { useEffect, useRef } from "react";
import { useCan, TIERS } from "./MotionProvider";

/**
 * A loose neural mesh behind the instrument cluster.
 *
 * Nodes sit on a jittered grid and are wired to their near neighbours. The
 * pointer pushes nodes aside and lights the edges it passes; they spring back
 * when it leaves. Signals fire along random edges on their own so the mesh is
 * never completely still.
 *
 * Canvas-2D on purpose — the WebGL budget on this page is already spent on the
 * hero and the wheel, and a few hundred lines do not need a GPU pipeline.
 */

const SPACING = 108; // target px between nodes
const LINK_DIST = 168; // wire nodes closer than this
const POINTER_R = 190; // pointer influence radius
const MAX_NODES = 150;

export default function NeuralField({ className = "" }) {
  const ref = useRef(null);
  const full = useCan(TIERS.FULL);

  useEffect(() => {
    if (!full) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let nodes = [];
    let edges = [];
    let signals = [];
    let raf = 0;
    let running = true;
    let lastSpawn = 0;
    let t = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      if (!w || !h) return;

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.max(3, Math.round(w / SPACING));
      const rows = Math.max(3, Math.round(h / SPACING));
      const dx = w / cols;
      const dy = h / rows;

      nodes = [];
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          if (nodes.length >= MAX_NODES) break;
          // Deterministic jitter, so the mesh does not reshuffle on resize.
          const seed = Math.sin(r * 374.4 + c * 91.7) * 43758.5453;
          const jx = ((seed % 1) + 1) % 1;
          const seed2 = Math.sin(r * 157.3 + c * 311.9) * 24634.6345;
          const jy = ((seed2 % 1) + 1) % 1;

          const x = c * dx + (jx - 0.5) * dx * 0.62;
          const y = r * dy + (jy - 0.5) * dy * 0.62;
          nodes.push({
            hx: x, // home
            hy: y,
            x,
            y,
            vx: 0,
            vy: 0,
            // Slow idle orbit so the mesh breathes.
            ph: jx * Math.PI * 2,
            sp: 0.25 + jy * 0.35,
            amp: 3 + jx * 5,
          });
        }
      }

      edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].hx - nodes[j].hx, nodes[i].hy - nodes[j].hy);
          if (d < LINK_DIST) edges.push({ a: i, b: j, d });
        }
      }
      signals = [];
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x > -POINTER_R &&
        pointer.x < w + POINTER_R &&
        pointer.y > -POINTER_R &&
        pointer.y < h + POINTER_R;
    };
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const draw = (now) => {
      if (!running) return;
      t += 1 / 60;
      ctx.clearRect(0, 0, w, h);

      // --- physics ---
      for (const n of nodes) {
        // Idle drift around home.
        const ox = Math.cos(t * n.sp + n.ph) * n.amp;
        const oy = Math.sin(t * n.sp * 0.8 + n.ph) * n.amp;
        const tx = n.hx + ox;
        const ty = n.hy + oy;

        // Pointer push.
        let px = 0;
        let py = 0;
        if (pointer.active) {
          const ddx = n.x - pointer.x;
          const ddy = n.y - pointer.y;
          const dist = Math.hypot(ddx, ddy);
          if (dist < POINTER_R && dist > 0.01) {
            const force = (1 - dist / POINTER_R) ** 2 * 46;
            px = (ddx / dist) * force;
            py = (ddy / dist) * force;
          }
        }

        // Spring toward home + push, with damping.
        n.vx += (tx + px - n.x) * 0.045;
        n.vy += (ty + py - n.y) * 0.045;
        n.vx *= 0.86;
        n.vy *= 0.86;
        n.x += n.vx;
        n.y += n.vy;
      }

      // --- edges ---
      ctx.lineWidth = 1;
      for (const e of edges) {
        const a = nodes[e.a];
        const b = nodes[e.b];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;

        let heat = 0;
        if (pointer.active) {
          const d = Math.hypot(mx - pointer.x, my - pointer.y);
          if (d < POINTER_R) heat = (1 - d / POINTER_R) ** 2;
        }

        const len = Math.hypot(a.x - b.x, a.y - b.y);
        const base = Math.max(0, 1 - len / (LINK_DIST * 1.35)) * 0.16;
        const alpha = base + heat * 0.5;
        if (alpha < 0.012) continue;

        ctx.strokeStyle = heat > 0.08
          ? `rgba(255,${Math.round(150 + 60 * (1 - heat))},60,${alpha.toFixed(3)})`
          : `rgba(150,150,170,${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // --- nodes ---
      for (const n of nodes) {
        let heat = 0;
        if (pointer.active) {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (d < POINTER_R) heat = (1 - d / POINTER_R) ** 2;
        }
        const r = 1.3 + heat * 2.6;
        ctx.fillStyle = heat > 0.05
          ? `rgba(255,196,0,${(0.3 + heat * 0.65).toFixed(3)})`
          : "rgba(160,160,185,0.3)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- signals travelling the wires ---
      if (edges.length && now - lastSpawn > 320 && signals.length < 14) {
        lastSpawn = now;
        signals.push({ e: (Math.random() * edges.length) | 0, p: 0 });
      }
      for (let i = signals.length - 1; i >= 0; i--) {
        const s = signals[i];
        s.p += 0.016;
        if (s.p >= 1) {
          signals.splice(i, 1);
          continue;
        }
        const e = edges[s.e];
        const a = nodes[e.a];
        const b = nodes[e.b];
        const x = a.x + (b.x - a.x) * s.p;
        const y = a.y + (b.y - a.y) * s.p;
        const fade = Math.sin(s.p * Math.PI);
        ctx.fillStyle = `rgba(255,120,40,${(fade * 0.8).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    build();
    raf = requestAnimationFrame(draw);

    const ro = new ResizeObserver(build);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([e]) => {
        const next = e.isIntersecting;
        if (next === running) return;
        running = next;
        if (running) raf = requestAnimationFrame(draw);
        else cancelAnimationFrame(raf);
      },
      { rootMargin: "100px" }
    );
    io.observe(canvas);

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(draw);
      }
    };

    // Listen on the window so the mesh reacts even over the dials on top of it.
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [full]);

  if (!full) return null;

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
