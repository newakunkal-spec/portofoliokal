"use client";

import { useEffect, useRef } from "react";

/** Bintang yang muncul, memudar, lalu pindah ke tempat baru. */
type Star = { x: number; y: number; r: number; p: number; s: number };
type Meteor = { x: number; y: number; vx: number; vy: number; len: number; w: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Latar langit malam: bintang yang berkelip dan berpindah tempat + meteor jatuh.
 * Jika "reduce motion" aktif di perangkat, hanya bintang diam yang digambar.
 */
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let nextMeteor = rand(0.8, 2);

    const spawnStar = (s?: Star): Star => {
      const st = s ?? { x: 0, y: 0, r: 0, p: 0, s: 0 };
      st.x = Math.random() * w;
      st.y = Math.random() * h;
      st.r = rand(0.35, 1.5);
      st.s = rand(0.12, 0.4); // kecepatan siklus (1 = sekali per detik)
      return st;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 8000);
      stars = Array.from({ length: count }, () => {
        const st = spawnStar();
        st.p = Math.random(); // fase acak agar tidak serempak
        return st;
      });
    };

    const spawnMeteor = () => {
      const speed = rand(520, 860); // px per detik
      const angle = toRad(rand(28, 42));
      meteors.push({
        x: rand(w * 0.25, w * 1.1),
        y: -30,
        vx: -Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: rand(90, 190),
        w: rand(1.2, 2.2),
      });
    };

    const draw = (t: number) => {
      // HP: gambar sekitar 30 fps saja agar hemat baterai dan tidak lag
      if (!reduce && mobile && t - last < 30) {
        raf = requestAnimationFrame(draw);
        return;
      }
      // Layar loading masih tampil: tidak perlu menggambar di belakangnya
      if (document.documentElement.dataset.loading) {
        last = t;
        raf = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min((t - last) / 1000 || 0, 0.05);
      last = t;
      g.clearRect(0, 0, w, h);

      // Bintang
      g.fillStyle = "#cfe0ff";
      for (const st of stars) {
        if (!reduce) {
          st.p += st.s * dt;
          if (st.p >= 1) {
            spawnStar(st);
            st.p = 0;
          }
        }
        const a = reduce ? 0.55 : Math.sin(Math.PI * st.p);
        g.globalAlpha = Math.max(a, 0) * 0.9;
        g.beginPath();
        g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;

      if (!reduce) {
        // Meteor
        nextMeteor -= dt;
        if (nextMeteor <= 0 && meteors.length < (mobile ? 2 : 3)) {
          spawnMeteor();
          nextMeteor = rand(1.5, 4.5);
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          const sp = Math.hypot(m.vx, m.vy);
          const tx = m.x - (m.vx / sp) * m.len;
          const ty = m.y - (m.vy / sp) * m.len;
          const grad = g.createLinearGradient(m.x, m.y, tx, ty);
          grad.addColorStop(0, "rgba(255,255,255,0.95)");
          grad.addColorStop(0.35, "rgba(147,197,253,0.45)");
          grad.addColorStop(1, "rgba(147,197,253,0)");
          g.strokeStyle = grad;
          g.lineWidth = m.w;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(m.x, m.y);
          g.lineTo(tx, ty);
          g.stroke();
          g.fillStyle = "rgba(255,255,255,0.95)";
          g.beginPath();
          g.arc(m.x, m.y, m.w * 0.9, 0, Math.PI * 2);
          g.fill();

          if (m.x < -m.len - 40 || m.y > h + m.len + 40) meteors.splice(i, 1);
        }
        raf = requestAnimationFrame(draw);
      }
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    />
  );
}

function toRad(d: number) {
  return (d * Math.PI) / 180;
}
