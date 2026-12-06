'use client';
import React, { useMemo, useState } from 'react';
import { Calculator, Ruler, Activity, Volume2, ShieldCheck, AlertTriangle, Terminal, Play, Loader2 } from 'lucide-react';
import { Lang } from '../types/app';
import { LatexBlock } from './MathRenderer';
import { unlockPigeonAudio } from './CantinaPigeon3D';

interface EngineeringSolverEngineProps {
  lang: Lang;
  onSpeakText?: (text: string) => void;
}

type SectionShape = 'ibeam' | 'rect' | 'hollow';
type EngineMode = 'section' | 'beam' | 'code';
type CodeLang = 'python' | 'cpp' | 'javascript' | 'java';

const PISTON_TEMPLATES: Record<CodeLang, { version: string; filename: string; code: string }> = {
  python: {
    version: '3.10.0',
    filename: 'main.py',
    code: `# محاسبه ممان اینرسی و تنش خمشی مقطع I-Beam
H, B, tf, tw = 300, 150, 12, 8  # mm
M_kNm = 65
Ix = (B * H**3 - (B - tw) * (H - 2 * tf)**3) / 12
sigma_max = (M_kNm * 1e6 * (H / 2)) / Ix
print(f"Ix = {Ix / 1e4:.2f} cm^4")
print(f"Max Bending Stress = {sigma_max:.2f} MPa")`,
  },
  cpp: {
    version: '10.2.0',
    filename: 'main.cpp',
    code: `#include <iostream>
#include <cmath>
using namespace std;

int main() {
    double w = 20.0, L = 6.0; // kN/m, m
    double Mmax = (w * L * L) / 8.0;
    double Vmax = (w * L) / 2.0;
    cout << "Vmax = " << Vmax << " kN\\n";
    cout << "Mmax = " << Mmax << " kN.m\\n";
    return 0;
}`,
  },
  javascript: {
    version: '18.15.0',
    filename: 'main.js',
    code: `// Natural frequency of SDOF system: omega_n = sqrt(k / m)
const k = 4500; // N/m
const m = 12;   // kg
const omega_n = Math.sqrt(k / m);
const freq_Hz = omega_n / (2 * Math.PI);
console.log("omega_n =", omega_n.toFixed(2), "rad/s");
console.log("f_n =", freq_Hz.toFixed(2), "Hz");`,
  },
  java: {
    version: '15.0.2',
    filename: 'Main.java',
    code: `public class Main {
    public static void main(String[] args) {
        double P = 50.0, L = 4.0;
        System.out.println("Mmax = " + (P * L / 4.0) + " kN.m");
    }
}`,
  },
};

export const EngineeringSolverEngine: React.FC<EngineeringSolverEngineProps> = ({ lang, onSpeakText }) => {
  const [mode, setMode] = useState<EngineMode>('section');

  // Cross-Section State (default: I-Beam 300x150mm as requested)
  const [shape, setShape] = useState<SectionShape>('ibeam');
  const [H, setH] = useState(300); // mm
  const [B, setB] = useState(150); // mm
  const [tf, setTf] = useState(12); // mm
  const [tw, setTw] = useState(8); // mm
  const [Dout, setDout] = useState(120); // mm
  const [Din, setDin] = useState(80); // mm
  const [momentKNm, setMomentKNm] = useState(65); // kN.m
  const [shearKN, setShearKN] = useState(90); // kN
  const [yieldMPa, setYieldMPa] = useState(240); // MPa (ST37)

  // Beam Bending State
  const [beamLen, setBeamLen] = useState(6); // m
  const [loadType, setLoadType] = useState<'point' | 'udl'>('udl');
  const [loadVal, setLoadVal] = useState(20); // kN or kN/m

  // Piston Live Code Runner State
  const [codeLang, setCodeLang] = useState<CodeLang>('python');
  const [codeSource, setCodeSource] = useState(PISTON_TEMPLATES.python.code);
  const [codeOutput, setCodeOutput] = useState('');
  const [codeRunning, setCodeRunning] = useState(false);

  const handleRunPistonCode = async () => {
    if (!codeSource.trim() || codeRunning) return;
    setCodeRunning(true);
    setCodeOutput('');
    const meta = PISTON_TEMPLATES[codeLang];
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch('https://emkc.org/api/v2/piston/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: codeLang,
          version: meta.version,
          files: [{ name: meta.filename, content: codeSource }],
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Piston API status ${res.status}`);
      const data = await res.json();
      const out = `${data?.run?.stdout || ''}${data?.run?.stderr ? `\n[STDERR]\n${data.run.stderr}` : ''}`.trim();
      setCodeOutput(out || (lang === 'fa' ? '(خروجی خالی)' : '(Empty output)'));
    } catch (e: any) {
      setCodeOutput(
        e?.name === 'AbortError'
          ? lang === 'fa' ? 'زمان اجرای کد تمام شد.' : 'Execution timed out.'
          : `${lang === 'fa' ? 'خطا در اجرای کد:' : 'Execution error:'} ${e?.message || String(e)}`
      );
    } finally {
      window.clearTimeout(timeoutId);
      setCodeRunning(false);
    }
  };

  const sec = useMemo(() => {
    let areaMm2 = 1;
    let ixMm4 = 1;
    let iyMm4 = 1;
    let cMm = H / 2;
    let tauMaxMPa = 0;

    if (shape === 'ibeam') {
      const safeTf = Math.min(tf, H / 2 - 2);
      const safeTw = Math.min(tw, B - 2);
      const hw = Math.max(2, H - 2 * safeTf);
      areaMm2 = 2 * B * safeTf + hw * safeTw;
      ixMm4 = (B * Math.pow(H, 3) - (B - safeTw) * Math.pow(hw, 3)) / 12;
      iyMm4 = (2 * safeTf * Math.pow(B, 3) + hw * Math.pow(safeTw, 3)) / 12;
      cMm = H / 2;
      tauMaxMPa = (shearKN * 1000) / Math.max(1, hw * safeTw);
    } else if (shape === 'rect') {
      areaMm2 = B * H;
      ixMm4 = (B * Math.pow(H, 3)) / 12;
      iyMm4 = (H * Math.pow(B, 3)) / 12;
      cMm = H / 2;
      tauMaxMPa = (1.5 * shearKN * 1000) / Math.max(1, areaMm2);
    } else {
      const safeDin = Math.min(Din, Dout - 4);
      areaMm2 = (Math.PI / 4) * (Math.pow(Dout, 2) - Math.pow(safeDin, 2));
      ixMm4 = (Math.PI / 64) * (Math.pow(Dout, 4) - Math.pow(safeDin, 4));
      iyMm4 = ixMm4;
      cMm = Dout / 2;
      tauMaxMPa = (2 * shearKN * 1000) / Math.max(1, areaMm2);
    }

    const sxMm3 = ixMm4 / Math.max(1, cMm);
    const rxMm = Math.sqrt(ixMm4 / Math.max(1, areaMm2));
    // M in kN.m = M * 1e6 N.mm => sigma in MPa = (M * 1e6 * c) / Ix
    const sigmaMaxMPa = (momentKNm * 1e6 * cMm) / Math.max(1, ixMm4);
    const safetyFactor = sigmaMaxMPa > 0 ? yieldMPa / sigmaMaxMPa : 99;

    return {
      areaCm2: areaMm2 / 100,
      ixCm4: ixMm4 / 10000,
      iyCm4: iyMm4 / 10000,
      sxCm3: sxMm3 / 1000,
      rxMm,
      sigmaMaxMPa,
      tauMaxMPa,
      safetyFactor,
      isSafe: safetyFactor >= 1.5,
    };
  }, [shape, H, B, tf, tw, Dout, Din, momentKNm, shearKN, yieldMPa]);

  const beam = useMemo(() => {
    const L = Math.max(0.5, beamLen);
    if (loadType === 'point') {
      const P = loadVal;
      const reaction = P / 2;
      const vmax = P / 2;
      const mmax = (P * L) / 4;
      return { reaction, vmax, mmax, L };
    }
    const w = loadVal;
    const reaction = (w * L) / 2;
    const vmax = (w * L) / 2;
    const mmax = (w * L * L) / 8;
    return { reaction, vmax, mmax, L };
  }, [beamLen, loadType, loadVal]);

  const handleSpeakSummary = () => {
    unlockPigeonAudio();
    if (!onSpeakText) return;
    if (mode === 'section') {
      const msg =
        lang === 'fa'
          ? `نتایج موتور حل مهندسی برای مقطع ${shape === 'ibeam' ? 'آی شکل' : shape === 'rect' ? 'مستطیلی' : 'توخالی'}: ممان اینرسی حول محور ایکس برابر ${sec.ixCm4.toFixed(1)} سانتی‌متر به توان چهار، حداکثر تنش خمشی ${sec.sigmaMaxMPa.toFixed(1)} مگاپاسکال، تنش برشی ${sec.tauMaxMPa.toFixed(1)} مگاپاسکال و ضریب اطمینان ${sec.safetyFactor.toFixed(2)} است.`
          : `Engineering solver results: Moment of inertia Ix is ${sec.ixCm4.toFixed(1)} cm^4, max bending stress is ${sec.sigmaMaxMPa.toFixed(1)} MPa, shear stress is ${sec.tauMaxMPa.toFixed(1)} MPa, and safety factor is ${sec.safetyFactor.toFixed(2)}.`;
      onSpeakText(msg);
    } else {
      const msg =
        lang === 'fa'
          ? `تحلیل تیر دوسر ساده به طول ${beam.L} متر: عکس‌العمل تکیه‌گاه ${beam.reaction.toFixed(1)} کیلونیوتن، حداکثر نیروی برشی ${beam.vmax.toFixed(1)} کیلونیوتن و حداکثر لنگر خمشی ${beam.mmax.toFixed(1)} کیلونیوتن متر است.`
          : `Simply supported beam of ${beam.L}m: support reaction is ${beam.reaction.toFixed(1)} kN, max shear ${beam.vmax.toFixed(1)} kN, and max moment ${beam.mmax.toFixed(1)} kN.m.`;
      onSpeakText(msg);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Mode Switch */}
      <div className="glass-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {lang === 'fa' ? 'موتور محاسباتی واقعی مهندسی (مقاومت مصالح و سازه)' : 'Deterministic Engineering Solver Engine'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fa'
                ? 'محاسبه دقیق ممان اینرسی، تنش خمشی/برشی، ضریب اطمینان و رسم نمودارهای واقعی مهندسی'
                : 'Exact moment of inertia, bending/shear stress, safety factor, and live engineering diagrams'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('section')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              mode === 'section'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Ruler className="w-3.5 h-3.5 inline mx-1" />
            {lang === 'fa' ? 'تحلیل مقطع (I-Beam)' : 'Cross-Section (I-Beam)'}
          </button>
          <button
            type="button"
            onClick={() => setMode('beam')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              mode === 'beam'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 inline mx-1" />
            {lang === 'fa' ? 'نمودار برش و لنگر تیر' : 'Beam SFD & BMD'}
          </button>
          <button
            type="button"
            onClick={() => setMode('code')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              mode === 'code'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 inline mx-1" />
            {lang === 'fa' ? 'اجرای کد (Python/C++)' : 'Run Code (Piston)'}
          </button>
          {onSpeakText && (
            <button
              type="button"
              onClick={handleSpeakSummary}
              title={lang === 'fa' ? 'خواندن نتایج توسط استاد صوتی' : 'Listen to Audio Summary'}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{lang === 'fa' ? 'استاد صوتی' : 'Audio'}</span>
            </button>
          )}
        </div>
      </div>

      {mode === 'section' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Inputs */}
          <div className="lg:col-span-5 glass-surface rounded-3xl p-5 space-y-4">
            <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {(
                [
                  { id: 'ibeam', fa: 'مقطع I شکل', en: 'I-Beam' },
                  { id: 'rect', fa: 'مستطیل', en: 'Rectangle' },
                  { id: 'hollow', fa: 'لوله توخالی', en: 'Hollow Tube' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setShape(s.id)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    shape === s.id
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang === 'fa' ? s.fa : s.en}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {shape !== 'hollow' ? (
                <>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      {lang === 'fa' ? 'ارتفاع H (mm)' : 'Height H (mm)'}
                    </span>
                    <input
                      type="number"
                      min={20}
                      max={1200}
                      value={H}
                      onChange={(e) => setH(Number(e.target.value) || 100)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      {lang === 'fa' ? 'عرض B (mm)' : 'Width B (mm)'}
                    </span>
                    <input
                      type="number"
                      min={20}
                      max={800}
                      value={B}
                      onChange={(e) => setB(Number(e.target.value) || 50)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      {lang === 'fa' ? 'قطر خارجی D (mm)' : 'Outer D (mm)'}
                    </span>
                    <input
                      type="number"
                      min={20}
                      max={800}
                      value={Dout}
                      onChange={(e) => setDout(Number(e.target.value) || 60)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      {lang === 'fa' ? 'قطر داخلی d (mm)' : 'Inner d (mm)'}
                    </span>
                    <input
                      type="number"
                      min={4}
                      max={780}
                      value={Din}
                      onChange={(e) => setDin(Number(e.target.value) || 30)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                    />
                  </label>
                </>
              )}

              {shape === 'ibeam' && (
                <>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      {lang === 'fa' ? 'ضخامت بال tf (mm)' : 'Flange tf (mm)'}
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={100}
                      value={tf}
                      onChange={(e) => setTf(Number(e.target.value) || 10)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      {lang === 'fa' ? 'ضخامت جان tw (mm)' : 'Web tw (mm)'}
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={100}
                      value={tw}
                      onChange={(e) => setTw(Number(e.target.value) || 6)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                    />
                  </label>
                </>
              )}

              <label className="space-y-1">
                <span className="font-bold text-slate-600 dark:text-slate-300">
                  {lang === 'fa' ? 'لنگر خمشی M (kN·m)' : 'Moment M (kN·m)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={momentKNm}
                  onChange={(e) => setMomentKNm(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-600 dark:text-slate-300">
                  {lang === 'fa' ? 'نیروی برشی V (kN)' : 'Shear V (kN)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={shearKN}
                  onChange={(e) => setShearKN(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                />
              </label>
              <label className="col-span-2 space-y-1">
                <span className="font-bold text-slate-600 dark:text-slate-300">
                  {lang === 'fa' ? 'تنش تسلیم فولاد σy (MPa)' : 'Yield Strength σy (MPa)'}
                </span>
                <input
                  type="number"
                  min={50}
                  value={yieldMPa}
                  onChange={(e) => setYieldMPa(Number(e.target.value) || 240)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-slate-950 text-white p-3 overflow-x-auto text-xs" dir="ltr">
              <LatexBlock
                latex={
                  shape === 'ibeam'
                    ? `I_x = \\frac{B H^3 - (B-t_w)(H-2t_f)^3}{12}, \\quad \\sigma_{\\max} = \\frac{M \\cdot (H/2)}{I_x}`
                    : shape === 'rect'
                    ? `I_x = \\frac{B H^3}{12}, \\quad \\sigma_{\\max} = \\frac{6M}{B H^2}`
                    : `I_x = \\frac{\\pi}{64}(D^4 - d^4), \\quad \\sigma_{\\max} = \\frac{M(D/2)}{I_x}`
                }
              />
            </div>
          </div>

          {/* Results + Live Cross-Section & Stress Diagram */}
          <div className="lg:col-span-7 glass-surface rounded-3xl p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-sky-500/10 border border-sky-500/25 p-3">
                <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                  {lang === 'fa' ? 'ممان اینرسی Ix' : 'Inertia Ix'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {sec.ixCm4.toFixed(1)} <span className="text-xs font-normal">cm⁴</span>
                </div>
              </div>
              <div className="rounded-2xl bg-indigo-500/10 border border-indigo-500/25 p-3">
                <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  {lang === 'fa' ? 'مدول مقطع Sx' : 'Section Modulus Sx'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {sec.sxCm3.toFixed(1)} <span className="text-xs font-normal">cm³</span>
                </div>
              </div>
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3">
                <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  {lang === 'fa' ? 'مساحت A' : 'Area A'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {sec.areaCm2.toFixed(1)} <span className="text-xs font-normal">cm²</span>
                </div>
              </div>
              <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-3">
                <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  {lang === 'fa' ? 'تنش خمشی σmax' : 'Max Bending σmax'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {sec.sigmaMaxMPa.toFixed(1)} <span className="text-xs font-normal">MPa</span>
                </div>
              </div>
              <div className="rounded-2xl bg-purple-500/10 border border-purple-500/25 p-3">
                <div className="text-[11px] font-bold text-purple-700 dark:text-purple-300">
                  {lang === 'fa' ? 'تنش برشی τ' : 'Shear Stress τ'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {sec.tauMaxMPa.toFixed(1)} <span className="text-xs font-normal">MPa</span>
                </div>
              </div>
              <div
                className={`rounded-2xl border p-3 ${
                  sec.isSafe
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
                }`}
              >
                <div className="text-[11px] font-bold flex items-center gap-1">
                  {sec.isSafe ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  <span>{lang === 'fa' ? 'ضریب اطمینان SF' : 'Safety Factor'}</span>
                </div>
                <div className="text-lg font-black font-mono mt-0.5">{sec.safetyFactor.toFixed(2)}</div>
              </div>
            </div>

            {/* SVG Cross-Section + Bending Stress Distribution */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4">
              <div className="text-[11px] font-bold text-slate-400 mb-2">
                {lang === 'fa'
                  ? 'نمودار هندسی سطح مقطع و توزیع خطی تنش خمشی σ(y)'
                  : 'Scaled Cross-Section & Linear Bending Stress Distribution σ(y)'}
              </div>
              <svg viewBox="0 0 560 220" className="w-full h-48 sm:h-56">
                {/* Neutral Axis */}
                <line x1="30" y1="110" x2="530" y2="110" stroke="#475569" strokeDasharray="5 4" strokeWidth="1.5" />
                <text x="275" y="103" fill="#94a3b8" fontSize="10" textAnchor="middle">
                  Neutral Axis (N.A.)
                </text>

                {/* Cross Section Drawing (Left) */}
                {shape === 'ibeam' && (
                  <g fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="2">
                    <rect x="85" y="30" width="110" height="16" rx="2" />
                    <rect x="132" y="46" width="16" height="128" />
                    <rect x="85" y="174" width="110" height="16" rx="2" />
                  </g>
                )}
                {shape === 'rect' && (
                  <rect
                    x="95"
                    y="30"
                    width="90"
                    height="160"
                    rx="3"
                    fill="#38bdf8"
                    fillOpacity="0.25"
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />
                )}
                {shape === 'hollow' && (
                  <g>
                    <circle cx="140" cy="110" r="76" fill="#38bdf8" fillOpacity="0.22" stroke="#38bdf8" strokeWidth="2.5" />
                    <circle cx="140" cy="110" r="46" fill="#020617" stroke="#38bdf8" strokeWidth="2" />
                  </g>
                )}
                <text x="140" y="210" fill="#cbd5e1" fontSize="11" textAnchor="middle">
                  {shape === 'hollow' ? `D=${Dout}mm, d=${Din}mm` : `H=${H}mm × B=${B}mm`}
                </text>

                {/* Bending Stress Distribution Diagram (Right) */}
                <line x1="410" y1="25" x2="410" y2="195" stroke="#cbd5e1" strokeWidth="2" />
                <polygon points="410,30 495,30 410,110" fill="#ef4444" fillOpacity="0.35" stroke="#ef4444" strokeWidth="2" />
                <polygon points="410,110 325,190 410,190" fill="#22c55e" fillOpacity="0.35" stroke="#22c55e" strokeWidth="2" />
                <text x="498" y="34" fill="#fca5a5" fontSize="11" fontWeight="700">
                  -{sec.sigmaMaxMPa.toFixed(1)} MPa (Comp)
                </text>
                <text x="320" y="205" fill="#86efac" fontSize="11" fontWeight="700" textAnchor="end">
                  +{sec.sigmaMaxMPa.toFixed(1)} MPa (Tens)
                </text>
              </svg>
            </div>
          </div>
        </div>
      ) : mode === 'beam' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Beam Inputs */}
          <div className="lg:col-span-4 glass-surface rounded-3xl p-5 space-y-4 text-xs">
            <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setLoadType('udl')}
                className={`flex-1 py-2 rounded-lg font-bold cursor-pointer ${
                  loadType === 'udl'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'fa' ? 'بار گسترده (w)' : 'Distributed (w)'}
              </button>
              <button
                type="button"
                onClick={() => setLoadType('point')}
                className={`flex-1 py-2 rounded-lg font-bold cursor-pointer ${
                  loadType === 'point'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'fa' ? 'بار متمرکز (P)' : 'Point Load (P)'}
              </button>
            </div>

            <label className="block space-y-1">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? 'طول دهانه تیر L (m)' : 'Beam Span L (m)'}
              </span>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={beamLen}
                onChange={(e) => setBeamLen(Number(e.target.value) || 4)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                {loadType === 'udl'
                  ? lang === 'fa' ? 'شدت بار گسترده w (kN/m)' : 'Load w (kN/m)'
                  : lang === 'fa' ? 'بار متمرکز میانی P (kN)' : 'Midspan Load P (kN)'}
              </span>
              <input
                type="number"
                min={1}
                value={loadVal}
                onChange={(e) => setLoadVal(Number(e.target.value) || 10)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono"
              />
            </label>

            <div className="rounded-2xl bg-slate-950 text-white p-3 overflow-x-auto" dir="ltr">
              <LatexBlock
                latex={
                  loadType === 'udl'
                    ? `V_{\\max} = \\frac{wL}{2}, \\quad M_{\\max} = \\frac{wL^2}{8}`
                    : `V_{\\max} = \\frac{P}{2}, \\quad M_{\\max} = \\frac{PL}{4}`
                }
              />
            </div>
          </div>

          {/* Beam SFD & BMD Diagrams */}
          <div className="lg:col-span-8 glass-surface rounded-3xl p-5 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-sky-500/10 border border-sky-500/25 p-3">
                <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                  {lang === 'fa' ? 'عکس‌العمل تکیه‌گاه' : 'Support Reaction'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {beam.reaction.toFixed(1)} kN
                </div>
              </div>
              <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-3">
                <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  {lang === 'fa' ? 'بیشینه برش Vmax' : 'Max Shear Vmax'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {beam.vmax.toFixed(1)} kN
                </div>
              </div>
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {lang === 'fa' ? 'بیشینه لنگر Mmax' : 'Max Moment Mmax'}
                </div>
                <div className="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {beam.mmax.toFixed(1)} kN·m
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4">
              <svg viewBox="0 0 560 220" className="w-full h-52">
                {/* SFD */}
                <text x="20" y="22" fill="#f87171" fontSize="11" fontWeight="700">
                  Shear Force Diagram V(x)
                </text>
                <line x1="60" y1="65" x2="500" y2="65" stroke="#475569" strokeWidth="1.5" />
                {loadType === 'udl' ? (
                  <polygon points="60,65 60,30 500,100 500,65" fill="#ef4444" fillOpacity="0.28" stroke="#ef4444" strokeWidth="2" />
                ) : (
                  <polygon points="60,65 60,35 280,35 280,95 500,95 500,65" fill="#ef4444" fillOpacity="0.28" stroke="#ef4444" strokeWidth="2" />
                )}

                {/* BMD */}
                <text x="20" y="132" fill="#34d399" fontSize="11" fontWeight="700">
                  Bending Moment Diagram M(x) — Mmax = {beam.mmax.toFixed(1)} kN·m
                </text>
                <line x1="60" y1="150" x2="500" y2="150" stroke="#475569" strokeWidth="1.5" />
                {loadType === 'udl' ? (
                  <path d="M 60 150 Q 280 235 500 150 Z" fill="#10b981" fillOpacity="0.28" stroke="#10b981" strokeWidth="2.5" />
                ) : (
                  <polygon points="60,150 280,205 500,150" fill="#10b981" fillOpacity="0.28" stroke="#10b981" strokeWidth="2.5" />
                )}
              </svg>
            </div>
          </div>
        </div>
      ) : null}

      {mode === 'code' && (
        <div className="glass-surface rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {(['python', 'cpp', 'javascript', 'java'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    setCodeLang(l);
                    setCodeSource(PISTON_TEMPLATES[l].code);
                    setCodeOutput('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase cursor-pointer ${
                    codeLang === l
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {l === 'cpp' ? 'C++' : l}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void handleRunPistonCode()}
              disabled={codeRunning}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
            >
              {codeRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{codeRunning ? (lang === 'fa' ? 'در حال اجرا...' : 'Running...') : (lang === 'fa' ? 'اجرای زنده کد (Piston API)' : 'Run Code (Piston)')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <textarea
              rows={11}
              dir="ltr"
              value={codeSource}
              onChange={(e) => setCodeSource(e.target.value)}
              className="lg:col-span-7 w-full rounded-2xl border border-slate-800 bg-slate-950 text-sky-100 font-mono text-xs p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div dir="ltr" className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950 p-4 flex flex-col">
              <div className="text-[11px] font-mono font-bold text-slate-400 mb-2">
                STDOUT / Output
              </div>
              <pre className="flex-1 text-xs font-mono text-emerald-300 whitespace-pre-wrap overflow-auto">
                {codeOutput || (lang === 'fa' ? '// برای دیدن خروجی دکمه «اجرای زنده کد» را بزنید' : '// Click Run Code to see output')}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
