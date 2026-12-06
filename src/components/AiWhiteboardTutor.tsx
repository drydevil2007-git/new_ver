'use client';
import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  PenTool,
  Eraser,
  Trash2,
  Download,
  Sparkles,
  Loader2,
  MousePointer,
} from 'lucide-react';
import { Lang } from '../types/app';
import { LatexBlock } from './MathRenderer';
import { unlockPigeonAudio } from './CantinaPigeon3D';

export interface WhiteboardDrawing {
  type: 'axis' | 'line' | 'arrow' | 'rect' | 'circle' | 'curve' | 'text';
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  cx?: number;
  cy?: number;
  r?: number;
  w?: number;
  h?: number;
  label?: string;
  color?: string;
  dashed?: boolean;
}

export interface WhiteboardStep {
  title: string;
  spokenText: string;
  latex?: string;
  boardNotes?: string[];
  annotation?: string;
  drawings: WhiteboardDrawing[];
}

export interface WhiteboardLesson {
  topicTitle: string;
  summary: string;
  steps: WhiteboardStep[];
}

interface AiWhiteboardTutorProps {
  lang: Lang;
}

const PEN_COLORS = [
  { id: 'ink', hex: '#0f172a', label: 'مشکی' },
  { id: 'blue', hex: '#2563eb', label: 'آبی' },
  { id: 'red', hex: '#dc2626', label: 'قرمز' },
  { id: 'green', hex: '#059669', label: 'سبز' },
];

export const AiWhiteboardTutor: React.FC<AiWhiteboardTutorProps> = ({ lang }) => {
  const [problem, setProblem] = useState(
    lang === 'fa' ? 'تحلیل مدار RLC سری و پایداری قطب‌ها' : 'Series RLC Circuit & Pole Stability'
  );
  const [lesson, setLesson] = useState<WhiteboardLesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [drawNonce, setDrawNonce] = useState(0);

  // Freehand annotation canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<'pointer' | 'pen' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState('#2563eb');
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  // Voice input state
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Audio playback refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);

  const activeStep = lesson?.steps?.[stepIdx] || null;

  const stopVoice = () => {
    if (audioSrcRef.current) {
      try {
        audioSrcRef.current.onended = null;
        audioSrcRef.current.stop();
        audioSrcRef.current.disconnect();
      } catch {}
      audioSrcRef.current = null;
    }
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Load initial demo lesson on first mount
  useEffect(() => {
    void generateLesson(problem, false);
    return () => stopVoice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generateLesson = async (customPrompt?: string, autoPlay = true) => {
    if (autoPlay) unlockPigeonAudio();
    const target = (customPrompt ?? problem).trim();
    if (!target) return;
    if (customPrompt) setProblem(customPrompt);
    setError(null);
    stopVoice();
    setIsPlaying(false);

    // Check sessionStorage cache first for instant load on repeated topics
    const cacheKey = `dy_wb_cache_${lang}:${target}`;
    try {
      const cachedRaw = sessionStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as WhiteboardLesson;
        if (cached && Array.isArray(cached.steps) && cached.steps.length > 0) {
          setLesson(cached);
          setStepIdx(0);
          setDrawNonce((n) => n + 1);
          clearCanvas();
          if (autoPlay) setIsPlaying(true);
          return;
        }
      }
    } catch {
      // ignore cache errors
    }

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);

    try {
      const res = await fetch('/api/ai/whiteboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: target, lang }),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`خطای سرور (${res.status}) در تولید تخته سفید`);
      }
      const data = await res.json();
      if (!Array.isArray(data?.steps) || data.steps.length === 0) {
        throw new Error(data?.error || 'خطا در تولید تخته سفید هوشمند');
      }
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(data));
      } catch {
        // ignore quota errors
      }
      setLesson(data);
      setStepIdx(0);
      setDrawNonce((n) => n + 1);
      clearCanvas();
      if (autoPlay) setIsPlaying(true);
    } catch (e: any) {
      if (e?.name === 'AbortError') {
        setError(lang === 'fa' ? 'زمان پاسخگویی هوش مصنوعی تمام شد؛ لطفاً دوباره تلاش کنید.' : 'AI request timed out; please retry.');
      } else {
        setError(e?.message || 'خطای ارتباط با سرور');
      }
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  // Step Narration & Auto-Advance Effect
  useEffect(() => {
    if (!isPlaying || !activeStep) {
      stopVoice();
      return;
    }

    setDrawNonce((n) => n + 1);
    let cancelled = false;
    let timerId: number | undefined;

    const goNext = () => {
      if (cancelled) return;
      if (lesson && stepIdx < lesson.steps.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        setIsPlaying(false);
      }
    };

    const estimatedMs = Math.max(4500, activeStep.spokenText.split(/\s+/).length * 360);

    const runAudio = async () => {
      if (isMuted) {
        setVoiceStatus(lang === 'fa' ? 'بی‌صدا' : 'Muted');
        timerId = window.setTimeout(goNext, estimatedMs);
        return;
      }

      setVoiceStatus(lang === 'fa' ? 'در حال آماده‌سازی صدا...' : 'Loading voice...');
      try {
        const ttsRes = await fetch('/api/ai/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: activeStep.spokenText,
            voiceName: 'Puck',
            style:
              lang === 'fa'
                ? 'با لحن معلم مهربان، واضح و آموزشی پای تخته سفید بخوان'
                : 'Read clearly like an enthusiastic tutor drawing on a whiteboard',
          }),
        });
        if (!cancelled && ttsRes.ok) {
          const ttsData = await ttsRes.json();
          if (ttsData?.audioBase64) {
            const binary = atob(ttsData.audioBase64);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            const mime = String(ttsData.mimeType || 'audio/mpeg');

            const AudioCtx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (AudioCtx) {
              try {
                if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
                  audioCtxRef.current = new AudioCtx();
                }
                const ctx = audioCtxRef.current;
                if (ctx.state === 'suspended') {
                  await Promise.race([
                    ctx.resume().catch(() => {}),
                    new Promise((r) => window.setTimeout(r, 250)),
                  ]);
                }
                const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
                if (cancelled) return;
                const src = ctx.createBufferSource();
                src.buffer = decoded;
                src.connect(ctx.destination);
                audioSrcRef.current = src;
                setVoiceStatus(lang === 'fa' ? 'تدریس صوتی (AI)' : 'AI Tutor Voice');
                src.onended = () => {
                  if (!cancelled) goNext();
                };
                src.start(0);
                timerId = window.setTimeout(goNext, decoded.duration * 1000 + 1200);
                return;
              } catch {
                // fallback to HTMLAudio
              }
            }

            const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
            const audio = new Audio(blobUrl);
            htmlAudioRef.current = audio;
            setVoiceStatus(lang === 'fa' ? 'تدریس صوتی (AI)' : 'AI Tutor Voice');
            audio.onended = () => {
              URL.revokeObjectURL(blobUrl);
              goNext();
            };
            await audio.play().catch(() => {});
            timerId = window.setTimeout(goNext, estimatedMs + 1500);
            return;
          }
        }
      } catch {
        // fallback timer
      }

      if (!cancelled) {
        setVoiceStatus(lang === 'fa' ? 'حالت تصویری' : 'Visual Mode');
        timerId = window.setTimeout(goNext, estimatedMs);
      }
    };

    runAudio();

    return () => {
      cancelled = true;
      if (timerId) window.clearTimeout(timerId);
      stopVoice();
    };
  }, [isPlaying, stepIdx, isMuted, lesson, lang]);

  // Freehand Canvas Handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'pointer') return;
    isDrawingRef.current = true;
    lastPtRef.current = getCanvasPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === 'pointer') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !lastPtRef.current) return;

    const pt = getCanvasPoint(e);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 22;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = penColor;
      ctx.lineWidth = 3.2;
    }
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const downloadNotes = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `danshyar-whiteboard-step-${stepIdx + 1}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Microphone Speech-to-Text
  const toggleMic = () => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(
        lang === 'fa'
          ? 'مرورگر فعلی از تبدیل گفتار به متن پشتیبانی نمی‌کند.'
          : 'Speech recognition is not supported in this browser.'
      );
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = lang === 'fa' ? 'fa-IR' : 'en-US';
    rec.interimResults = false;
    rec.onresult = (ev: any) => {
      const transcript = ev?.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setProblem(transcript);
        void generateLesson(transcript, true);
      }
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const presets =
    lang === 'fa'
      ? [
          'تحلیل مدار RLC سری و پایداری قطب‌ها',
          'مشتق، خط مماس و مینیمم تابع x^2 + 2x + 1',
          'تجزیه بردارها و قضیه فیثاغورس',
        ]
      : [
          'Series RLC Circuit & Pole Stability',
          'Derivative & Minimum of x^2 + 2x + 1',
          'Vector Decomposition & Pythagoras',
        ];

  return (
    <div className="space-y-5">
      <style>{`
        @keyframes wbDraw {
          from { stroke-dashoffset: 900; opacity: 0.25; }
          to { stroke-dashoffset: 0; opacity: 1; }
        }
        .wb-stroke {
          stroke-dasharray: 900;
          stroke-dashoffset: 900;
          animation: wbDraw 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Top Prompt Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void generateLesson(problem, true);
        }}
        className="glass-surface rounded-3xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <PenTool className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                {lang === 'fa' ? 'تخته سفید هوشمند دانشیار (AI Whiteboard)' : 'DaneshYar AI Whiteboard Tutor'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'رسم گام‌به‌گام نمودار و مدار روی تخته سفید + تدریس صوتی + امکان یادداشت‌برداری با قلم'
                  : 'Step-by-step animated whiteboard drawing + AI voice tutoring + freehand pen annotation'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => void generateLesson(p, true)}
                className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder={
                lang === 'fa'
                  ? 'مسئله یا مبحث را بنویسید (یا با میکروفون بگویید)...'
                  : 'Ask any math, physics, or engineering topic...'
              }
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-950/70 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <button
            type="button"
            onClick={toggleMic}
            title={lang === 'fa' ? 'ورودی صوتی (میکروفون)' : 'Voice Input'}
            className={`px-3.5 py-3 rounded-2xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              listening
                ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span className="sm:hidden">{lang === 'fa' ? 'میکروفون' : 'Mic'}</span>
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{lang === 'fa' ? 'بکش و توضیح بده!' : 'Draw & Explain'}</span>
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs font-bold text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}
      </form>

      {/* Main Whiteboard Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Main: Interactive Whiteboard Canvas */}
        <div className="lg:col-span-8 rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-700/80 bg-[#fcfcf9] shadow-2xl">
          {/* Pen & Playback Toolbar */}
          <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTool('pointer')}
                title={lang === 'fa' ? 'حالت نمایش' : 'Pointer'}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  tool === 'pointer' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <MousePointer className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setTool('pen')}
                title={lang === 'fa' ? 'قلم' : 'Pen'}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  tool === 'pen' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
              </button>
              {PEN_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setTool('pen');
                    setPenColor(c.hex);
                  }}
                  title={c.label}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                    tool === 'pen' && penColor === c.hex ? 'border-white scale-115' : 'border-slate-600'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <button
                type="button"
                onClick={() => setTool('eraser')}
                title={lang === 'fa' ? 'پاک‌کن' : 'Eraser'}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  tool === 'eraser' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={clearCanvas}
                title={lang === 'fa' ? 'پاک کردن خط‌های من' : 'Clear Ink'}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={downloadNotes}
                title={lang === 'fa' ? 'دانلود یادداشت تخته' : 'Save Ink PNG'}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-emerald-400 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {voiceStatus && isPlaying && (
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  {voiceStatus}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  unlockPigeonAudio();
                  setIsMuted((m) => !m);
                }}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:text-white cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Whiteboard Grid + Animated Vector Layer + Formula On-Board + Freehand Canvas Layer */}
          <div
            className="relative w-full min-h-[410px] sm:min-h-[470px] select-none overflow-hidden"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.16) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          >
            {/* On-Board Accumulated Formulas & Active Step Card (Directly Inside the Whiteboard!) */}
            {lesson && activeStep && (
              <div className="relative z-10 p-3 sm:p-4 pointer-events-none flex flex-col sm:flex-row items-start justify-between gap-2.5">
                <div className="rounded-2xl bg-white/94 backdrop-blur-sm border-2 border-sky-500/40 px-3.5 py-2.5 shadow-md w-full sm:max-w-[64%] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-sky-600 text-white text-[10px] font-black">
                        {lang === 'fa' ? `گام ${stepIdx + 1}` : `Step ${stepIdx + 1}`}
                      </span>
                      <span className="text-xs font-black text-slate-900">{activeStep.title}</span>
                    </div>
                    <span className="text-[10px] font-bold text-sky-700">
                      {lang === 'fa' ? 'فرمول‌های تخته' : 'Board Formulas'}
                    </span>
                  </div>

                  {/* Stack all formulas from Step 1 up to current stepIdx like a real whiteboard */}
                  <div className="space-y-1.5 max-h-[175px] overflow-y-auto pr-0.5">
                    {lesson.steps.slice(0, stepIdx + 1).map((st, fIdx) => {
                      if (!st.latex) return null;
                      const isCurrent = fIdx === stepIdx;
                      return (
                        <div
                          key={fIdx}
                          dir="ltr"
                          className={`rounded-xl px-3 py-1.5 text-xs sm:text-sm overflow-x-auto border transition-all ${
                            isCurrent
                              ? 'bg-slate-950 text-white border-sky-400 shadow-sm ring-1 ring-sky-400/50'
                              : 'bg-slate-900/80 text-slate-200 border-slate-700/70 opacity-85'
                          }`}
                        >
                          <LatexBlock latex={st.latex} />
                        </div>
                      );
                    })}
                  </div>

                  {Array.isArray(activeStep.boardNotes) && activeStep.boardNotes.length > 0 && (
                    <ul className="pt-1 space-y-0.5 text-[11px] font-bold text-slate-700 list-disc list-inside">
                      {activeStep.boardNotes.map((note, nIdx) => (
                        <li key={nIdx}>{note}</li>
                      ))}
                    </ul>
                  )}
                </div>

                {activeStep.annotation && (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-100/95 border border-amber-300 text-amber-900 text-[11px] font-extrabold shadow-sm shrink-0">
                    ✎ {activeStep.annotation}
                  </div>
                )}
              </div>
            )}

            {/* Animated AI Drawing SVG */}
            <svg
              key={`${stepIdx}-${drawNonce}`}
              viewBox="0 0 600 360"
              className="w-full h-[250px] sm:h-[300px] pointer-events-none"
            >
              <defs>
                <marker id="wb-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#dc2626" />
                </marker>
              </defs>

              {activeStep?.drawings?.map((d, idx) => {
                const color = d.color || '#0f172a';
                const delay = `${idx * 0.18}s`;
                const dash = d.dashed ? '6 5' : undefined;

                if (d.type === 'axis') {
                  const ox = d.x1 ?? 300;
                  const oy = d.y1 ?? 180;
                  return (
                    <g key={idx}>
                      <line
                        x1={40}
                        y1={oy}
                        x2={560}
                        y2={oy}
                        stroke="#64748b"
                        strokeWidth={1.8}
                        className="wb-stroke"
                        style={{ animationDelay: delay }}
                      />
                      <line
                        x1={ox}
                        y1={25}
                        x2={ox}
                        y2={335}
                        stroke="#64748b"
                        strokeWidth={1.8}
                        className="wb-stroke"
                        style={{ animationDelay: delay }}
                      />
                    </g>
                  );
                }

                if (d.type === 'line' || d.type === 'arrow') {
                  const x1 = d.x1 ?? 80;
                  const y1 = d.y1 ?? 180;
                  const x2 = d.x2 ?? 280;
                  const y2 = d.y2 ?? 180;
                  return (
                    <g key={idx}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={color}
                        strokeWidth={2.8}
                        strokeDasharray={dash}
                        markerEnd={d.type === 'arrow' ? 'url(#wb-arrow)' : undefined}
                        className={dash ? '' : 'wb-stroke'}
                        style={{ animationDelay: delay }}
                      />
                      {d.label && (
                        <text
                          x={(x1 + x2) / 2}
                          y={(y1 + y2) / 2 - 8}
                          fill={color}
                          fontSize="13"
                          fontWeight="700"
                          textAnchor="middle"
                        >
                          {d.label}
                        </text>
                      )}
                    </g>
                  );
                }

                if (d.type === 'curve') {
                  const x1 = d.x1 ?? 120;
                  const y1 = d.y1 ?? 220;
                  const cx = d.cx ?? 280;
                  const cy = d.cy ?? 60;
                  const x2 = d.x2 ?? 460;
                  const y2 = d.y2 ?? 220;
                  return (
                    <g key={idx}>
                      <path
                        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                        fill="none"
                        stroke={color}
                        strokeWidth={3}
                        className="wb-stroke"
                        style={{ animationDelay: delay }}
                      />
                      {d.label && (
                        <text x={cx} y={Math.max(22, cy - 8)} fill={color} fontSize="13" fontWeight="700" textAnchor="middle">
                          {d.label}
                        </text>
                      )}
                    </g>
                  );
                }

                if (d.type === 'rect') {
                  const x = d.x1 ?? 140;
                  const y = d.y1 ?? 90;
                  const w = d.w ?? 120;
                  const h = d.h ?? 70;
                  return (
                    <g key={idx}>
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        rx={8}
                        fill="none"
                        stroke={color}
                        strokeWidth={2.5}
                        strokeDasharray={dash}
                        className={dash ? '' : 'wb-stroke'}
                        style={{ animationDelay: delay }}
                      />
                      {d.label && (
                        <text x={x + w / 2} y={y + h / 2 + 5} fill={color} fontSize="13" fontWeight="700" textAnchor="middle">
                          {d.label}
                        </text>
                      )}
                    </g>
                  );
                }

                if (d.type === 'circle') {
                  const cx = d.x1 ?? 300;
                  const cy = d.y1 ?? 180;
                  const r = d.r ?? 18;
                  return (
                    <g key={idx}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke={color}
                        strokeWidth={2.6}
                        className="wb-stroke"
                        style={{ animationDelay: delay }}
                      />
                      {d.label && (
                        <text x={cx} y={cy - r - 6} fill={color} fontSize="13" fontWeight="700" textAnchor="middle">
                          {d.label}
                        </text>
                      )}
                    </g>
                  );
                }

                if (d.type === 'text' && d.label) {
                  return (
                    <text
                      key={idx}
                      x={d.x1 ?? 300}
                      y={d.y1 ?? 60}
                      fill={color}
                      fontSize="15"
                      fontWeight="800"
                      textAnchor="middle"
                    >
                      {d.label}
                    </text>
                  );
                }

                return null;
              })}
            </svg>

            {/* Freehand Pen Canvas */}
            <canvas
              ref={canvasRef}
              width={1200}
              height={720}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`absolute inset-0 w-full h-full touch-none ${
                tool === 'pointer' ? 'pointer-events-none' : 'cursor-crosshair'
              }`}
            />

            {/* On-Board Full Spoken Explanation Strip */}
            {activeStep?.spokenText && (
              <div className="relative z-10 px-3 pb-3 pointer-events-none">
                <div className="rounded-2xl bg-slate-900/90 backdrop-blur-md text-white px-4 py-2.5 text-xs sm:text-sm font-medium leading-relaxed shadow-lg border border-slate-700/70">
                  {activeStep.spokenText}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Step Transport Bar */}
          {lesson && (
            <div className="px-4 py-3 bg-slate-950 text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    unlockPigeonAudio();
                    if (!isPlaying && lesson && stepIdx >= lesson.steps.length - 1) {
                      setStepIdx(0);
                    }
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-black cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isPlaying ? (lang === 'fa' ? 'توقف' : 'Pause') : lang === 'fa' ? 'پخش تدریس' : 'Play Lesson'}</span>
                </button>
                <button
                  type="button"
                  disabled={!lesson || stepIdx >= lesson.steps.length - 1}
                  onClick={() => setStepIdx((i) => Math.min(lesson.steps.length - 1, i + 1))}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <span className="text-xs font-mono text-slate-400">
                {stepIdx + 1} / {lesson.steps.length}
              </span>
            </div>
          )}
        </div>

        {/* Right: Step Script & Formula Panel */}
        <div className="lg:col-span-4 space-y-3">
          {lesson && (
            <div className="glass-surface rounded-3xl p-4 sm:p-5 space-y-3">
              <div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white">{lesson.topicTitle}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{lesson.summary}</p>
              </div>

              {activeStep?.latex && (
                <div className="rounded-2xl bg-slate-950 text-white p-3 overflow-x-auto border border-slate-800">
                  <LatexBlock latex={activeStep.latex} />
                </div>
              )}

              <div className="space-y-2">
                {lesson.steps.map((st, idx) => {
                  const isCurrent = idx === stepIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        unlockPigeonAudio();
                        setStepIdx(idx);
                      }}
                      className={`w-full text-right rounded-2xl p-3 border transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-sky-500/12 border-sky-500/50 shadow-sm'
                          : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800 hover:border-sky-400/40'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white">{st.title}</div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {st.spokenText}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
