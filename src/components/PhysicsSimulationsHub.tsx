'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Atom, Play, Pause, RotateCcw, Volume2 } from 'lucide-react';
import { Lang } from '../types/app';
import { LatexBlock } from './MathRenderer';
import { unlockPigeonAudio } from './CantinaPigeon3D';

type SimKind = 'projectile' | 'pendulum' | 'spring' | 'orbit';

interface PhysicsSimulationsHubProps {
  lang: Lang;
  onSpeakText?: (text: string) => void;
}

export const PhysicsSimulationsHub: React.FC<PhysicsSimulationsHubProps> = ({ lang, onSpeakText }) => {
  const [sim, setSim] = useState<SimKind>('projectile');
  const [running, setRunning] = useState(true);
  const [resetNonce, setResetNonce] = useState(0);

  // Projectile params
  const [projV0, setProjV0] = useState(32); // m/s
  const [projAngle, setProjAngle] = useState(48); // deg
  const [projGravity, setProjGravity] = useState(9.81); // m/s^2
  const [projDrag, setProjDrag] = useState(0.02);

  // Pendulum params
  const [pendLen, setPendLen] = useState(1.8); // m
  const [pendTheta0, setPendTheta0] = useState(45); // deg
  const [pendDamp, setPendDamp] = useState(0.05);

  // Spring-Mass params
  const [springM, setSpringM] = useState(2.0); // kg
  const [springK, setSpringK] = useState(40); // N/m
  const [springC, setSpringC] = useState(0.6); // N.s/m

  // Orbit params
  const [orbitVt, setOrbitVt] = useState(1.15);
  const [orbitGM, setOrbitGM] = useState(160);

  // Live telemetry readout
  const [telemetry, setTelemetry] = useState<{ a: string; b: string; c: string }>({
    a: '0',
    b: '0',
    c: '0',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<any>({});

  // Reset simulation physics state whenever sim type, resetNonce, or initial params change
  useEffect(() => {
    if (sim === 'projectile') {
      const rad = (projAngle * Math.PI) / 180;
      stateRef.current = {
        t: 0,
        x: 0,
        y: 0,
        vx: projV0 * Math.cos(rad),
        vy: projV0 * Math.sin(rad),
        maxH: 0,
        trail: [{ x: 0, y: 0 }] as Array<{ x: number; y: number }>,
        landed: false,
      };
    } else if (sim === 'pendulum') {
      stateRef.current = {
        t: 0,
        theta: (pendTheta0 * Math.PI) / 180,
        omega: 0,
        trail: [] as Array<{ th: number; om: number }>,
      };
    } else if (sim === 'spring') {
      stateRef.current = {
        t: 0,
        x: 1.0, // initial displacement (m)
        v: 0,
        wave: [] as number[],
      };
    } else {
      stateRef.current = {
        t: 0,
        x: 110,
        y: 0,
        vx: 0,
        vy: -orbitVt * 1.2,
        trail: [] as Array<{ x: number; y: number }>,
      };
    }
  }, [sim, resetNonce, projV0, projAngle, pendTheta0, orbitVt]);

  // 60fps Physics Integration + Canvas Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let frameCount = 0;

    const step = (now: number) => {
      rafId = requestAnimationFrame(step);
      const rawDt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;
      const dt = running ? rawDt : 0;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Background subtle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const st = stateRef.current;

      if (sim === 'projectile') {
        if (dt > 0 && !st.landed) {
          const speed = Math.hypot(st.vx, st.vy);
          const ax = -projDrag * speed * st.vx * 0.15;
          const ay = -projGravity - projDrag * speed * st.vy * 0.15;
          st.vx += ax * dt;
          st.vy += ay * dt;
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          st.t += dt;
          if (st.y > st.maxH) st.maxH = st.y;
          if (st.y <= 0 && st.t > 0.05) {
            st.y = 0;
            st.landed = true;
          }
          st.trail.push({ x: st.x, y: st.y });
          if (st.trail.length > 400) st.trail.shift();
        }

        const groundY = H - 45;
        const originX = 55;
        const scale = 4.2;

        // Ground
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, groundY);
        ctx.lineTo(W - 20, groundY);
        ctx.stroke();

        // Trail
        if (st.trail?.length > 1) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          st.trail.forEach((pt: any, i: number) => {
            const px = originX + pt.x * scale;
            const py = groundY - pt.y * scale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }

        const bx = originX + (st.x || 0) * scale;
        const by = groundY - (st.y || 0) * scale;

        // Velocity vector
        if (!st.landed) {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + st.vx * 1.4, by - st.vy * 1.4);
          ctx.stroke();
        }

        // Projectile ball
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(bx, by, 9, 0, Math.PI * 2);
        ctx.fill();

        if (frameCount % 6 === 0) {
          setTelemetry({
            a: `${(st.x || 0).toFixed(1)} m`,
            b: `${(st.maxH || 0).toFixed(1)} m`,
            c: `${(st.t || 0).toFixed(2)} s`,
          });
        }
      } else if (sim === 'pendulum') {
        if (dt > 0) {
          const alpha = -(projGravity / pendLen) * Math.sin(st.theta) - pendDamp * st.omega;
          st.omega += alpha * dt;
          st.theta += st.omega * dt;
          st.t += dt;
          st.trail.push({ th: st.theta, om: st.omega });
          if (st.trail.length > 180) st.trail.shift();
        }

        const pivotX = W * 0.36;
        const pivotY = 55;
        const pxLen = Math.min(220, pendLen * 95);
        const bobX = pivotX + pxLen * Math.sin(st.theta || 0);
        const bobY = pivotY + pxLen * Math.cos(st.theta || 0);

        // Pivot
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(pivotX - 24, pivotY - 6, 48, 8);

        // Rod
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        // Bob
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(bobX, bobY, 15, 0, Math.PI * 2);
        ctx.fill();

        // Mini Phase Space (theta vs omega) on right
        const phX = W * 0.76;
        const phY = H * 0.52;
        ctx.strokeStyle = 'rgba(148,163,184,0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(phX - 95, phY - 85, 190, 170);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px monospace';
        ctx.fillText('Phase Space (θ, ω)', phX - 60, phY - 94);

        if (st.trail?.length > 1) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          st.trail.forEach((p: any, i: number) => {
            const x = phX + p.th * 55;
            const y = phY - p.om * 18;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }

        if (frameCount % 6 === 0) {
          const deg = (((st.theta || 0) * 180) / Math.PI).toFixed(1);
          const T = (2 * Math.PI * Math.sqrt(pendLen / projGravity)).toFixed(2);
          setTelemetry({
            a: `${deg}°`,
            b: `${(st.omega || 0).toFixed(2)} rad/s`,
            c: `${T} s`,
          });
        }
      } else if (sim === 'spring') {
        if (dt > 0) {
          const a = (-springK * st.x - springC * st.v) / springM;
          st.v += a * dt;
          st.x += st.v * dt;
          st.t += dt;
          st.wave.push(st.x);
          if (st.wave.length > 260) st.wave.shift();
        }

        const wallX = 50;
        const eqX = 240;
        const blockX = eqX + (st.x || 0) * 85;
        const midY = 115;

        // Wall
        ctx.fillStyle = '#64748b';
        ctx.fillRect(wallX - 10, midY - 45, 10, 90);

        // Zigzag spring coils
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(wallX, midY);
        const coils = 12;
        const span = Math.max(30, blockX - 25 - wallX);
        for (let i = 1; i <= coils; i++) {
          const cx = wallX + (span * i) / (coils + 1);
          const cy = midY + (i % 2 === 0 ? 16 : -16);
          ctx.lineTo(cx, cy);
        }
        ctx.lineTo(blockX - 25, midY);
        ctx.stroke();

        // Mass block
        ctx.fillStyle = '#10b981';
        ctx.fillRect(blockX - 25, midY - 26, 50, 52);
        ctx.fillStyle = '#020617';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`${springM}kg`, blockX - 16, midY + 4);

        // Live x(t) waveform below
        const wy0 = 250;
        ctx.strokeStyle = 'rgba(148,163,184,0.3)';
        ctx.beginPath();
        ctx.moveTo(40, wy0);
        ctx.lineTo(W - 40, wy0);
        ctx.stroke();

        if (st.wave?.length > 1) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          st.wave.forEach((val: number, idx: number) => {
            const wx = 40 + idx * ((W - 80) / 260);
            const wy = wy0 - val * 55;
            if (idx === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          });
          ctx.stroke();
        }

        if (frameCount % 6 === 0) {
          const wn = Math.sqrt(springK / springM);
          const zeta = springC / (2 * Math.sqrt(springK * springM));
          setTelemetry({
            a: `${(st.x || 0).toFixed(2)} m`,
            b: `${wn.toFixed(2)} rad/s`,
            c: `ζ = ${zeta.toFixed(3)}`,
          });
        }
      } else {
        // Kepler Orbit
        if (dt > 0) {
          for (let sub = 0; sub < 3; sub++) {
            const sdt = dt / 3;
            const r2 = st.x * st.x + st.y * st.y;
            const r = Math.max(18, Math.sqrt(r2));
            const acc = -orbitGM / (r * r * r);
            st.vx += acc * st.x * sdt * 85;
            st.vy += acc * st.y * sdt * 85;
            st.x += st.vx * sdt * 85;
            st.y += st.vy * sdt * 85;
          }
          st.t += dt;
          st.trail.push({ x: st.x, y: st.y });
          if (st.trail.length > 350) st.trail.shift();
        }

        const cx = W / 2;
        const cy = H / 2;

        // Orbit trail
        if (st.trail?.length > 1) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          st.trail.forEach((p: any, idx: number) => {
            if (idx === 0) ctx.moveTo(cx + p.x, cy + p.y);
            else ctx.lineTo(cx + p.x, cy + p.y);
          });
          ctx.stroke();
        }

        // Central Star
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();

        // Planet
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(cx + (st.x || 0), cy + (st.y || 0), 8, 0, Math.PI * 2);
        ctx.fill();

        if (frameCount % 6 === 0) {
          const r = Math.hypot(st.x || 0, st.y || 0);
          const v = Math.hypot(st.vx || 0, st.vy || 0);
          setTelemetry({
            a: `${r.toFixed(1)} u`,
            b: `${v.toFixed(2)} u/s`,
            c: `${(st.t || 0).toFixed(1)} s`,
          });
        }
      }

      frameCount++;
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [sim, running, projGravity, projDrag, pendLen, pendDamp, springM, springK, springC, orbitGM]);

  const simLatex =
    sim === 'projectile'
      ? `x(t) = v_0\\cos(\\theta)t, \\quad y(t) = v_0\\sin(\\theta)t - \\frac{1}{2}gt^2`
      : sim === 'pendulum'
      ? `\\ddot{\\theta} + \\gamma\\dot{\\theta} + \\frac{g}{L}\\sin(\\theta) = 0, \\quad T = 2\\pi\\sqrt{\\frac{L}{g}}`
      : sim === 'spring'
      ? `m\\ddot{x} + c\\dot{x} + kx = 0, \\quad \\omega_n = \\sqrt{\\frac{k}{m}}`
      : `\\vec{a} = -\\frac{GM}{r^3}\\vec{r}`;

  const handleSpeakPhysics = () => {
    unlockPigeonAudio();
    if (!onSpeakText) return;
    const msg =
      sim === 'projectile'
        ? `شبیه‌سازی حرکت پرتابی با سرعت اولیه ${projV0} متر بر ثانیه و زاویه ${projAngle} درجه. برد افقی فعلی ${telemetry.a} و بیشینه ارتفاع ${telemetry.b} است.`
        : sim === 'pendulum'
        ? `شبیه‌سازی آونگ به طول ${pendLen} متر و زاویه اولیه ${pendTheta0} درجه. دوره تناوب نوسان ${telemetry.c} است.`
        : sim === 'spring'
        ? `شبیه‌سازی سیستم جرم و فنر با جرم ${springM} کیلوگرم و سختی ${springK} نیوتن بر متر. فرکانس طبیعی ${telemetry.b} است.`
        : `شبیه‌سازی مدار گرانشی کپلر؛ فاصله فعلی از ستاره ${telemetry.a} و سرعت مداری ${telemetry.b} است.`;
    onSpeakText(msg);
  };

  return (
    <div className="space-y-5">
      {/* Header & Sim Selector */}
      <div className="glass-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
            <Atom className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {lang === 'fa' ? 'آزمایشگاه شبیه‌سازی تعاملی فیزیک (PhysicsHub)' : 'Interactive Physics Simulations Lab'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fa'
                ? 'شبیه‌سازی زنده ۶۰ فریم بر ثانیه با تغییر پارامترها، نمودار فاز و انرژی'
                : 'Real-time 60fps physics simulations with live parameter sliders & phase/waveform plots'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'projectile', fa: 'حرکت پرتابی', en: 'Projectile' },
              { id: 'pendulum', fa: 'آونگ و فضای فاز', en: 'Pendulum' },
              { id: 'spring', fa: 'جرم و فنر', en: 'Spring-Mass' },
              { id: 'orbit', fa: 'مدار کپلر', en: 'Orbital Gravity' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSim(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                sim === item.id
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {lang === 'fa' ? item.fa : item.en}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Controls */}
        <div className="lg:col-span-4 glass-surface rounded-3xl p-5 space-y-4 text-xs">
          {sim === 'projectile' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'سرعت اولیه v₀' : 'Initial Speed v₀'}</span>
                  <span className="font-mono">{projV0} m/s</span>
                </div>
                <input type="range" min={10} max={60} value={projV0} onChange={(e) => setProjV0(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'زاویه پرتاب θ' : 'Angle θ'}</span>
                  <span className="font-mono">{projAngle}°</span>
                </div>
                <input type="range" min={10} max={85} value={projAngle} onChange={(e) => setProjAngle(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'شتاب گرانش g' : 'Gravity g'}</span>
                  <span className="font-mono">{projGravity} m/s²</span>
                </div>
                <input type="range" min={1.6} max={20} step={0.1} value={projGravity} onChange={(e) => setProjGravity(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'مقاومت هوا' : 'Air Drag'}</span>
                  <span className="font-mono">{projDrag}</span>
                </div>
                <input type="range" min={0} max={0.1} step={0.01} value={projDrag} onChange={(e) => setProjDrag(Number(e.target.value))} className="w-full" />
              </label>
            </>
          )}

          {sim === 'pendulum' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'طول آونگ L' : 'Length L'}</span>
                  <span className="font-mono">{pendLen} m</span>
                </div>
                <input type="range" min={0.5} max={3.0} step={0.1} value={pendLen} onChange={(e) => setPendLen(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'زاویه اولیه θ₀' : 'Initial Angle θ₀'}</span>
                  <span className="font-mono">{pendTheta0}°</span>
                </div>
                <input type="range" min={5} max={85} value={pendTheta0} onChange={(e) => setPendTheta0(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'میرایی γ' : 'Damping γ'}</span>
                  <span className="font-mono">{pendDamp}</span>
                </div>
                <input type="range" min={0} max={0.5} step={0.02} value={pendDamp} onChange={(e) => setPendDamp(Number(e.target.value))} className="w-full" />
              </label>
            </>
          )}

          {sim === 'spring' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'جرم m' : 'Mass m'}</span>
                  <span className="font-mono">{springM} kg</span>
                </div>
                <input type="range" min={0.5} max={10} step={0.5} value={springM} onChange={(e) => setSpringM(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'ثابت فنر k' : 'Spring k'}</span>
                  <span className="font-mono">{springK} N/m</span>
                </div>
                <input type="range" min={5} max={120} step={5} value={springK} onChange={(e) => setSpringK(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'میراگر c' : 'Damper c'}</span>
                  <span className="font-mono">{springC}</span>
                </div>
                <input type="range" min={0} max={8} step={0.2} value={springC} onChange={(e) => setSpringC(Number(e.target.value))} className="w-full" />
              </label>
            </>
          )}

          {sim === 'orbit' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'سرعت مماسی اولیه' : 'Initial Tangential Speed'}</span>
                  <span className="font-mono">{orbitVt}</span>
                </div>
                <input type="range" min={0.5} max={2.0} step={0.05} value={orbitVt} onChange={(e) => setOrbitVt(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{lang === 'fa' ? 'جرم ستاره (GM)' : 'Star Mass (GM)'}</span>
                  <span className="font-mono">{orbitGM}</span>
                </div>
                <input type="range" min={60} max={320} step={10} value={orbitGM} onChange={(e) => setOrbitGM(Number(e.target.value))} className="w-full" />
              </label>
            </>
          )}

          <div className="rounded-2xl bg-slate-950 text-white p-3 overflow-x-auto" dir="ltr">
            <LatexBlock latex={simLatex} />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{running ? (lang === 'fa' ? 'توقف' : 'Pause') : (lang === 'fa' ? 'ادامه' : 'Play')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setResetNonce((n) => n + 1);
                setRunning(true);
              }}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title={lang === 'fa' ? 'شروع مجدد' : 'Reset'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onSpeakText && (
              <button
                type="button"
                onClick={handleSpeakPhysics}
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                title={lang === 'fa' ? 'استاد صوتی' : 'Audio Tutor'}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Canvas & Telemetry */}
        <div className="lg:col-span-8 glass-surface rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-sky-500/10 border border-sky-500/20 p-2.5">
              <div className="text-[10px] font-bold text-sky-700 dark:text-sky-300">
                {sim === 'projectile' ? (lang === 'fa' ? 'برد افقی' : 'Range') : sim === 'pendulum' ? (lang === 'fa' ? 'زاویه θ' : 'Angle θ') : sim === 'spring' ? (lang === 'fa' ? 'جابجایی x' : 'Pos x') : (lang === 'fa' ? 'فاصله r' : 'Radius r')}
              </div>
              <div className="text-sm font-black font-mono text-slate-900 dark:text-white">{telemetry.a}</div>
            </div>
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-2.5">
              <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                {sim === 'projectile' ? (lang === 'fa' ? 'اوج ارتفاع' : 'Max Height') : sim === 'pendulum' ? (lang === 'fa' ? 'سرعت زاویه‌ای' : 'Omega') : sim === 'spring' ? (lang === 'fa' ? 'فرکانس ωn' : 'Freq ωn') : (lang === 'fa' ? 'سرعت مداری' : 'Speed v')}
              </div>
              <div className="text-sm font-black font-mono text-slate-900 dark:text-white">{telemetry.b}</div>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-2.5">
              <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                {sim === 'projectile' ? (lang === 'fa' ? 'زمان پرواز' : 'Flight Time') : sim === 'pendulum' ? (lang === 'fa' ? 'دوره تناوب T' : 'Period T') : sim === 'spring' ? (lang === 'fa' ? 'نسبت میرایی' : 'Damping ζ') : (lang === 'fa' ? 'زمان' : 'Time')}
              </div>
              <div className="text-sm font-black font-mono text-slate-900 dark:text-white">{telemetry.c}</div>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={680}
            height={340}
            className="w-full rounded-2xl bg-slate-950 border border-slate-800"
          />
        </div>
      </div>
    </div>
  );
};
