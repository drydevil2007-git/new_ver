'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  RotateCcw,
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Video,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { Lang } from '../types/app';
import { LatexBlock } from './MathRenderer';

export type PigeonMood = 'idle' | 'thinking' | 'explaining';

export interface PigeonVideoScene {
  id: string;
  badge: string;
  title: string;
  speechText: string;
  latex?: string;
}

interface CantinaPigeon3DProps {
  lang: Lang;
  mood: PigeonMood;
  scenes?: PigeonVideoScene[];
  autoPlayNonce?: number;
  caption?: string;
}

function createWoodTableTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4a2c18';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      const v = Math.floor(Math.sin(y * 0.25) * 12);
      ctx.fillStyle = `rgb(${74 + v}, ${44 + Math.floor(v * 0.6)}, ${24 + Math.floor(v * 0.4)})`;
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Shared singleton AudioContext so user-gesture unlock persists across async fetch() calls
let sharedAudioCtx: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function unlockPigeonAudio(): void {
  try {
    const ctx = getSharedAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx) {
      // Play a silent 1-sample buffer to fully unlock iOS/Safari/Chrome audio
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  } catch {
    // ignore
  }
}

// Wrap raw Gemini 24kHz 16-bit PCM into a playable WAV Blob URL, or decode MP3/WAV directly
function buildPlayableAudioUrl(base64: string, mimeType = ''): string {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  if (mimeType.includes('mpeg') || mimeType.includes('mp3')) {
    return URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
  }
  // Already has RIFF header
  if (len >= 4 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
  }
  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const wavBuffer = new ArrayBuffer(44 + len);
  const view = new DataView(wavBuffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + len, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 1, true);  // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, len, true);
  new Uint8Array(wavBuffer, 44).set(bytes);
  return URL.createObjectURL(new Blob([wavBuffer], { type: 'audio/wav' }));
}

// Convert base64 audio (MP3, WAV, or raw 24kHz PCM) into an ArrayBuffer for Web Audio decodeAudioData
function base64ToPlayableBuffer(base64: string, mimeType = ''): ArrayBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const hasRiffHeader = len >= 4 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  if (mimeType.includes('mpeg') || mimeType.includes('mp3') || hasRiffHeader) {
    return bytes.buffer.slice(0);
  }
  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const wavBuffer = new ArrayBuffer(44 + len);
  const view = new DataView(wavBuffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + len, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, len, true);
  new Uint8Array(wavBuffer, 44).set(bytes);
  return wavBuffer;
}

// Expressive, clearly audible Cantina Pigeon formant-chatter via unlocked shared AudioContext
function playPigeonSyllable(pitchSeed = 0) {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const baseFreq = 310 + ((pitchSeed * 67) % 210);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.42, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.86, now + 0.14);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + ((pitchSeed * 130) % 700), now);
    filter.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  } catch {
    // ignore
  }
}

export const CantinaPigeon3D: React.FC<CantinaPigeon3DProps> = ({
  lang,
  mood,
  scenes = [],
  autoPlayNonce = 0,
  caption,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const analyserDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const ttsCacheRef = useRef<Map<string, Promise<{ audioBase64: string; mimeType?: string } | null>>>(new Map());
  const sceneDurationMsRef = useRef<number>(4500);
  const moodRef = useRef<PigeonMood>(mood);
  const speakingRef = useRef<boolean>(false);
  const playingRef = useRef<boolean>(true);
  const burstRef = useRef<number>(0);
  const sceneIndexRef = useRef<number>(0);

  const [videoPlaying, setVideoPlaying] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [wideMode, setWideMode] = useState(false);
  const [audioSourceLabel, setAudioSourceLabel] = useState<string>('');
  const [noPersianVoiceHint, setNoPersianVoiceHint] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [resetTick, setResetTick] = useState(0);

  const activeScene = scenes[sceneIdx] || null;
  const words = useMemo(
    () => (activeScene?.speechText ? activeScene.speechText.trim().split(/\s+/) : []),
    [activeScene?.speechText]
  );

  // Show a rolling 6-word window around activeWordIdx (TikTok/Reels style)
  const visibleWords = useMemo(() => {
    if (words.length === 0) return [];
    const windowSize = 6;
    const chunkIdx = Math.floor(activeWordIdx / windowSize);
    const start = chunkIdx * windowSize;
    return words.slice(start, start + windowSize).map((w, i) => ({
      word: w,
      globalIdx: start + i,
    }));
  }, [words, activeWordIdx]);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    speakingRef.current = isSpeaking || videoPlaying;
  }, [isSpeaking, videoPlaying]);

  useEffect(() => {
    sceneIndexRef.current = sceneIdx;
  }, [sceneIdx]);

  // Auto-start video when new explanation arrives
  useEffect(() => {
    if (autoPlayNonce > 0 && scenes.length > 0) {
      setSceneIdx(0);
      setActiveWordIdx(0);
      setSceneProgress(0);
      setVideoPlaying(true);
    }
  }, [autoPlayNonce, scenes.length]);

  // Stop all audio helper
  const stopAllAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.onended = null;
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      } catch {
        // ignore if already stopped
      }
      audioSourceRef.current = null;
    }
    analyserRef.current = null;
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Cached TTS fetcher so adjacent scenes preload with zero silence gap
  const fetchSceneTtsCached = (speechText: string) => {
    const cleanText = speechText.trim().slice(0, 700);
    const cacheKey = `${lang}:${cleanText}`;
    const existing = ttsCacheRef.current.get(cacheKey);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const ttsResp = await fetch('/api/ai/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            voiceName: 'Puck',
            style:
              lang === 'fa'
                ? 'با لحن پرانرژی، بامزه، سریع و کاراکتر میم کبوتر کانتینا بخوان'
                : 'Read in an energetic, quirky, slightly comedic animated Cantina Pigeon meme character voice',
          }),
        });
        if (!ttsResp.ok) return null;
        const ttsData = await ttsResp.json();
        if (ttsData?.audioBase64) {
          return { audioBase64: ttsData.audioBase64 as string, mimeType: ttsData.mimeType as string | undefined };
        }
      } catch {
        // ignore
      }
      return null;
    })();

    ttsCacheRef.current.set(cacheKey, promise);
    promise.then((res) => {
      if (!res) ttsCacheRef.current.delete(cacheKey);
    });
    return promise;
  };

  // Video Timeline + Multi-Layer Audio Driver (1. /api/ai/tts -> 2. Native OS Voice -> 3. Pigeon Chirp Cadence)
  useEffect(() => {
    if (!videoPlaying || scenes.length === 0) {
      stopAllAudio();
      return;
    }

    const current = scenes[sceneIdx];
    if (!current) {
      setVideoPlaying(false);
      return;
    }

    let cancelled = false;
    burstRef.current = 0.9;
    setActiveWordIdx(0);
    setAudioBlocked(false);

    const sceneWords = current.speechText.trim().split(/\s+/);
    const wordCount = Math.max(1, sceneWords.length);
    const msPerWord = 310;
    const estimatedMs = Math.max(4200, wordCount * msPerWord);
    sceneDurationMsRef.current = estimatedMs;

    // Prefetch next scene TTS in the background while current scene plays
    if (!isMuted && sceneIdx + 1 < scenes.length && scenes[sceneIdx + 1]?.speechText) {
      void fetchSceneTtsCached(scenes[sceneIdx + 1].speechText);
    }

    let advanced = false;
    const goNext = () => {
      if (cancelled || advanced) return;
      advanced = true;
      if (sceneIdx < scenes.length - 1) {
        setSceneIdx((prev) => prev + 1);
        setActiveWordIdx(0);
        setSceneProgress(0);
      } else {
        setVideoPlaying(false);
        setSceneProgress(100);
        setIsSpeaking(false);
      }
    };

    let timelineStart = Date.now();
    let lastChirpWord = -1;
    let useChirpFallback = false;

    const progressTimer = window.setInterval(() => {
      if (cancelled) return;
      const totalMs = Math.max(1500, sceneDurationMsRef.current);
      const elapsed = Date.now() - timelineStart;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      setSceneProgress(pct);
      const wIdx = Math.min(wordCount - 1, Math.floor((elapsed / totalMs) * wordCount));
      setActiveWordIdx(wIdx);
      if (useChirpFallback && !isMuted && wIdx !== lastChirpWord) {
        lastChirpWord = wIdx;
        playPigeonSyllable(wIdx + sceneIdx * 7);
      }
    }, 80);

    let fallbackTimeout: number | undefined;

    const startAudio = async () => {
      if (isMuted) {
        setAudioSourceLabel(lang === 'fa' ? 'Ø¨ÛŒâ€ŒØµØ¯Ø§' : 'Muted');
        setIsSpeaking(true);
        fallbackTimeout = window.setTimeout(goNext, estimatedMs);
        return;
      }

      setAudioSourceLabel(lang === 'fa' ? 'در حال آماده‌سازی صدا...' : 'Loading Voice...');

      // Layer 1: Try backend /api/ai/tts (Cloudflare Worker / Gemini TTS) via unlocked shared AudioContext
      try {
        const ttsData = await fetchSceneTtsCached(current.speechText);
        if (!cancelled && ttsData?.audioBase64) {
          const ctx = getSharedAudioContext();
          if (ctx) {
            try {
              if (ctx.state === 'suspended') {
                await ctx.resume();
              }
              const arrBuf = base64ToPlayableBuffer(ttsData.audioBase64, ttsData.mimeType);
              const decoded = await ctx.decodeAudioData(arrBuf);
              if (cancelled) return;

              if (ctx.state === 'suspended') {
                setAudioBlocked(true);
              }

              const source = ctx.createBufferSource();
              const analyser = ctx.createAnalyser();
              analyser.fftSize = 256;
              const gain = ctx.createGain();
              gain.gain.value = 1.15;

              const rate = 1.04;
              source.buffer = decoded;
              source.playbackRate.value = rate;
              source.connect(analyser);
              analyser.connect(gain);
              gain.connect(ctx.destination);

              audioSourceRef.current = source;
              analyserRef.current = analyser;
              analyserDataRef.current = new Uint8Array(analyser.frequencyBinCount);

              const actualMs = Math.max(1800, (decoded.duration / rate) * 1000);
              sceneDurationMsRef.current = actualMs;
              timelineStart = Date.now();

              setAudioSourceLabel(lang === 'fa' ? 'صدای کبوتر کانتینا (AI)' : 'Cantina Pigeon AI Voice');
              setIsSpeaking(true);

              source.onended = () => {
                if (!cancelled) goNext();
              };
              source.start(0);
              fallbackTimeout = window.setTimeout(goNext, actualMs + 1200);
              return;
            } catch {
              // Fall through to HTMLAudioElement below
            }
          }

          // Layer 1b: HTMLAudioElement fallback
          if (!cancelled) {
            const wavUrl = buildPlayableAudioUrl(ttsData.audioBase64, ttsData.mimeType);
            const audio = new Audio(wavUrl);
            audio.playbackRate = 1.04;
            audioElRef.current = audio;
            setAudioSourceLabel(lang === 'fa' ? 'صدای کبوتر کانتینا (AI)' : 'Cantina Pigeon AI Voice');
            setIsSpeaking(true);
            audio.onloadedmetadata = () => {
              if (Number.isFinite(audio.duration) && audio.duration > 0) {
                sceneDurationMsRef.current = (audio.duration / 1.04) * 1000;
                timelineStart = Date.now();
              }
            };
            audio.onended = () => {
              URL.revokeObjectURL(wavUrl);
              goNext();
            };
            audio.onerror = () => {
              URL.revokeObjectURL(wavUrl);
              useChirpFallback = true;
              fallbackTimeout = window.setTimeout(goNext, estimatedMs);
            };
            try {
              await audio.play();
              return;
            } catch {
              setAudioBlocked(true);
              URL.revokeObjectURL(wavUrl);
            }
          }
        }
      } catch {
        // Fall through to browser speechSynthesis
      }

      if (cancelled) return;

      // Layer 2: Check if browser actually has a matching OS voice
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        let voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) {
          await new Promise((r) => window.setTimeout(r, 150));
          voices = window.speechSynthesis.getVoices();
        }
        const targetPrefix = lang === 'fa' ? 'fa' : 'en';
        const matchingVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetPrefix)
        );

        if (matchingVoice && !cancelled) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(current.speechText);
          utter.voice = matchingVoice;
          utter.lang = matchingVoice.lang;
          utter.rate = 1.06;
          utter.pitch = 1.22;
          setAudioSourceLabel(lang === 'fa' ? 'ØµØ¯Ø§ÛŒ Ú¯ÙˆÛŒÙ†Ø¯Ù‡' : 'System Voice');
          setIsSpeaking(true);

          let started = false;
          utter.onstart = () => {
            started = true;
          };
          utter.onend = () => window.setTimeout(goNext, 350);
          utter.onerror = () => {
            useChirpFallback = true;
          };
          window.speechSynthesis.speak(utter);

          // If browser didn't actually start speaking within 450ms, turn on Pigeon Chirp audio immediately
          window.setTimeout(() => {
            if (!cancelled && !started && !window.speechSynthesis.speaking) {
              useChirpFallback = true;
              setAudioSourceLabel(lang === 'fa' ? 'ØµØ¯Ø§ÛŒ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§' : 'Pigeon Voice');
            }
          }, 450);

          fallbackTimeout = window.setTimeout(goNext, estimatedMs + 2500);
          return;
        }
      }

      // Layer 3: Guaranteed Cantina Pigeon Chirp-Talk synced to every word!
      if (lang === 'fa') {
        setNoPersianVoiceHint(true);
      }
      useChirpFallback = true;
      setAudioSourceLabel(lang === 'fa' ? 'ØµØ¯Ø§ÛŒ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§' : 'Pigeon Chirp Audio');
      setIsSpeaking(true);
      playPigeonSyllable(sceneIdx);
      fallbackTimeout = window.setTimeout(goNext, estimatedMs);
    };

    startAudio();

    return () => {
      cancelled = true;
      window.clearInterval(progressTimer);
      if (fallbackTimeout) window.clearTimeout(fallbackTimeout);
      stopAllAudio();
    };
  }, [videoPlaying, sceneIdx, isMuted, lang, scenes, replayNonce]);

  // Three.js Warm Cantina Cafe 3D Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1c120c');
    scene.fog = new THREE.FogExp2('#1c120c', 0.085);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    // Close-up TikTok/Reels portrait framing looking at the pigeon
    camera.position.set(0.35, 1.48, 2.35);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 1.05, 0.08);
    controls.minDistance = 1.4;
    controls.maxDistance = 4.8;
    controls.maxPolarAngle = Math.PI * 0.58;

    // Warm Cantina Cafe Lighting
    scene.add(new THREE.AmbientLight(0xffedd5, 0.55));

    const warmKey = new THREE.DirectionalLight(0xfef3c7, 1.85);
    warmKey.position.set(2.2, 3.8, 3.0);
    scene.add(warmKey);

    const amberLamp = new THREE.PointLight(0xf59e0b, 5.2, 9);
    amberLamp.position.set(-1.6, 2.1, -1.2);
    scene.add(amberLamp);

    const cyanAccent = new THREE.PointLight(0x38bdf8, 2.4, 8);
    cyanAccent.position.set(2.0, 1.6, -1.5);
    scene.add(cyanAccent);

    // Wooden Cantina Table / Counter
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 1.85, 0.14, 48),
      new THREE.MeshStandardMaterial({
        map: createWoodTableTexture(),
        roughness: 0.55,
        metalness: 0.08,
      })
    );
    table.position.y = -0.07;
    scene.add(table);

    // Cozy Cafe Warm Bokeh Lights in the Background
    const bokehGroup = new THREE.Group();
    const bokehColors = [0xf59e0b, 0xfbbf24, 0xfb7185, 0x38bdf8];
    for (let i = 0; i < 14; i++) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.06 + (i % 3) * 0.025, 12, 12),
        new THREE.MeshBasicMaterial({
          color: bokehColors[i % bokehColors.length],
          transparent: true,
          opacity: 0.65,
        })
      );
      const angle = -Math.PI * 0.85 + (i / 13) * Math.PI * 0.7;
      const dist = 2.6 + (i % 3) * 0.5;
      bulb.position.set(Math.sin(angle) * dist, 1.1 + (i % 4) * 0.42, -Math.cos(angle) * dist - 0.6);
      bokehGroup.add(bulb);
    }
    scene.add(bokehGroup);

    // Coffee Cup prop on the Cantina table
    const cupGroup = new THREE.Group();
    cupGroup.position.set(-0.78, 0, 0.35);
    const cupBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.09, 0.19, 20),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
    );
    cupBody.position.y = 0.095;
    cupGroup.add(cupBody);
    const coffeeTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.01, 18),
      new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.15 })
    );
    coffeeTop.position.y = 0.186;
    cupGroup.add(coffeeTop);
    scene.add(cupGroup);

    // 3D Cantina Pigeon Character
    const pigeonRoot = new THREE.Group();
    scene.add(pigeonRoot);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.52, metalness: 0.12 });
    const darkWingMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.16 });
    const wingStripeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.2 });
    const neckSheenMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x064e3b,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.72,
    });
    const violetSheenMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.3,
      roughness: 0.24,
      metalness: 0.7,
    });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.1 });
    const footMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.45, metalness: 0.05 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.05 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.1, metalness: 0.2 });

    const buildLeg = (xOffset: number) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(xOffset, 0, 0);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.42, 12), footMat);
      shin.position.y = 0.22;
      shin.rotation.x = -0.08;
      legGroup.add(shin);

      [-0.07, 0, 0.07].forEach((tx, idx) => {
        const toe = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.14, 6, 8), footMat);
        toe.rotation.x = Math.PI / 2;
        toe.rotation.z = (idx - 1) * -0.28;
        toe.position.set(tx, 0.024, 0.09);
        legGroup.add(toe);
      });
      return legGroup;
    };

    pigeonRoot.add(buildLeg(-0.18), buildLeg(0.18));

    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.44, 0);
    pigeonRoot.add(torsoGroup);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 32, 24), bodyMat);
    torso.scale.set(0.92, 1.02, 1.24);
    torso.position.set(0, 0.28, -0.04);
    torso.rotation.x = 0.22;
    torsoGroup.add(torso);

    const breast = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6, metalness: 0.08 })
    );
    breast.scale.set(0.86, 0.98, 0.92);
    breast.position.set(0, 0.29, 0.19);
    torsoGroup.add(breast);

    const buildWing = (side: -1 | 1) => {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.41, 0.38, 0.02);
      const wingMain = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), darkWingMat);
      wingMain.scale.set(0.28, 0.78, 1.35);
      wingMain.position.set(side * 0.04, -0.08, -0.1);
      wingMain.rotation.x = 0.18;
      wingPivot.add(wingMain);
      const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.48), wingStripeMat);
      stripe1.position.set(side * 0.09, -0.05, -0.14);
      stripe1.rotation.x = 0.2;
      wingPivot.add(stripe1);
      return wingPivot;
    };

    const leftWing = buildWing(-1);
    const rightWing = buildWing(1);
    torsoGroup.add(leftWing, rightWing);

    const neckBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.26, 24), neckSheenMat);
    neckBase.position.set(0, 0.68, 0.12);
    neckBase.rotation.x = 0.12;
    torsoGroup.add(neckBase);

    const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 12, 28), violetSheenMat);
    neckRing.rotation.x = Math.PI / 2 + 0.1;
    neckRing.position.set(0, 0.74, 0.13);
    torsoGroup.add(neckRing);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.85, 0.16);
    torsoGroup.add(headGroup);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 22), bodyMat);
    headSphere.scale.set(0.95, 1.02, 1.05);
    headSphere.position.set(0, 0.11, 0);
    headGroup.add(headSphere);

    const buildEye = (side: -1 | 1, scale: number) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.15, 0.14, 0.16);
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.074 * scale, 18, 16), whiteMat);
      sclera.scale.set(0.95, 1.05, 0.65);
      eyeGroup.add(sclera);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.037 * scale, 14, 14), pupilMat);
      pupil.position.set(side * 0.01, -0.005, 0.042 * scale);
      eyeGroup.add(pupil);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012 * scale, 10, 10), whiteMat);
      glint.position.set(side * 0.02, 0.015, 0.068 * scale);
      eyeGroup.add(glint);
      return { eyeGroup, pupil };
    };

    const leftEye = buildEye(-1, 1.15);
    const rightEye = buildEye(1, 0.94);
    headGroup.add(leftEye.eyeGroup, rightEye.eyeGroup);

    const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 16), beakMat);
    upperBeak.rotation.x = Math.PI / 2 + 0.08;
    upperBeak.position.set(0, 0.085, 0.29);
    headGroup.add(upperBeak);

    const lowerBeakPivot = new THREE.Group();
    lowerBeakPivot.position.set(0, 0.065, 0.2);
    const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.18, 14), beakMat);
    lowerBeak.rotation.x = Math.PI / 2 + 0.05;
    lowerBeak.position.set(0, -0.01, 0.08);
    lowerBeakPivot.add(lowerBeak);
    headGroup.add(lowerBeakPivot);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const t = clock.elapsedTime;

      if (playingRef.current) {
        const activeMood = moodRef.current;
        const speaking = speakingRef.current;
        const burst = Math.max(0, burstRef.current);
        if (burstRef.current > 0) {
          burstRef.current = Math.max(0, burstRef.current - dt * 1.8);
        }

        // Expressive Cantina Pigeon camera-facing sway & head bob
        const targetYaw = speaking ? Math.sin(t * 1.6 + sceneIndexRef.current) * 0.22 : Math.sin(t * 0.5) * 0.08;
        pigeonRoot.rotation.y = THREE.MathUtils.lerp(pigeonRoot.rotation.y, targetYaw, 0.08);

        const grooveSpeed = speaking ? 11.0 : activeMood === 'thinking' ? 3.2 : 5.2;
        const bounce = Math.abs(Math.sin(t * grooveSpeed)) * (speaking ? 0.055 : 0.028) + burst * 0.05;
        torsoGroup.position.y = 0.44 + bounce;
        torsoGroup.rotation.z = Math.sin(t * (grooveSpeed * 0.5)) * (speaking ? 0.085 : 0.04);

        if (activeMood === 'thinking') {
          headGroup.rotation.z = 0.3 + Math.sin(t * 2.5) * 0.06;
          headGroup.rotation.x = -0.16 + Math.sin(t * 2) * 0.05;
          headGroup.rotation.y = Math.sin(t * 1.6) * 0.22;
        } else {
          headGroup.position.z = 0.16 + Math.sin(t * grooveSpeed) * 0.045;
          headGroup.rotation.x = Math.sin(t * grooveSpeed) * 0.14;
          headGroup.rotation.z = Math.sin(t * 2.7) * 0.16 + (speaking ? 0.1 : 0.04);
          headGroup.rotation.y = Math.sin(t * 2.1) * 0.2;
        }

        if (speaking) {
          let audioAmp = 0;
          if (analyserRef.current && analyserDataRef.current) {
            analyserRef.current.getByteTimeDomainData(analyserDataRef.current);
            let sum = 0;
            const buf = analyserDataRef.current;
            for (let i = 0; i < buf.length; i++) {
              const v = (buf[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / buf.length);
            audioAmp = Math.min(1, rms * 5.2);
          }
          const synthChatter = (Math.sin(t * 26) * 0.5 + 0.5) * 0.42 + (Math.sin(t * 16) * 0.5 + 0.5) * 0.16;
          const targetBeak = analyserRef.current ? Math.max(0.04, audioAmp * 0.72) : synthChatter;
          lowerBeakPivot.rotation.x = THREE.MathUtils.lerp(lowerBeakPivot.rotation.x, targetBeak, 0.35);
        } else {
          lowerBeakPivot.rotation.x = THREE.MathUtils.lerp(lowerBeakPivot.rotation.x, 0.02, 0.2);
        }

        const wingFlap = speaking
          ? Math.sin(t * 12) * 0.44 + 0.32
          : burst > 0
          ? Math.sin(t * 18) * 0.55 + 0.38
          : Math.sin(t * 4.2) * 0.05 + 0.04;
        leftWing.rotation.z = -wingFlap;
        rightWing.rotation.z = wingFlap;

        leftEye.pupil.position.x = -0.01 + Math.sin(t * 3.5) * 0.016;
        rightEye.pupil.position.x = 0.01 + Math.cos(t * 2.9) * 0.016;
        bokehGroup.rotation.y = Math.sin(t * 0.2) * 0.06;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [resetTick, wideMode]);

  return (
    <div
      className={`relative mx-auto rounded-3xl overflow-hidden border border-amber-500/30 bg-[#1c120c] shadow-2xl transition-all ${
        wideMode ? 'w-full' : 'w-full max-w-[390px]'
      }`}
    >
      {/* Top Video Overlay */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-amber-400/40 text-xs font-bold text-white shadow-lg">
          <span
            className={`w-2 h-2 rounded-full ${
              videoPlaying
                ? 'bg-rose-500 animate-ping'
                : mood === 'thinking'
                ? 'bg-amber-400 animate-pulse'
                : 'bg-emerald-400'
            }`}
          />
          <Video className="w-3.5 h-3.5 text-amber-400" />
          <span>Cantina Pigeon</span>
          {audioSourceLabel && videoPlaying && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-200">
              {audioSourceLabel}
            </span>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              unlockPigeonAudio();
              setIsMuted((m) => !m);
            }}
            title={isMuted ? (lang === 'fa' ? 'ÙˆØµÙ„ ØµØ¯Ø§' : 'Unmute') : lang === 'fa' ? 'Ù‚Ø·Ø¹ ØµØ¯Ø§' : 'Mute'}
            className="p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>
          <button
            type="button"
            onClick={() => setWideMode((w) => !w)}
            title={wideMode ? (lang === 'fa' ? 'Ù†Ù…Ø§ÛŒ Ø¹Ù…ÙˆØ¯ÛŒ ÙˆÛŒØ¯ÛŒÙˆ' : 'Portrait Reel View') : lang === 'fa' ? 'Ù†Ù…Ø§ÛŒ Ø¹Ø±ÛŒØ¶' : 'Wide View'}
            className="p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white cursor-pointer"
          >
            {wideMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setResetTick((t) => t + 1)}
            title={lang === 'fa' ? 'Ø¨Ø§Ø²Ù†Ø´Ø§Ù†ÛŒ Ø¯ÙˆØ±Ø¨ÛŒÙ†' : 'Reset Camera'}
            className="p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Formula Board inside Video */}
      {activeScene?.latex && (
        <div className="absolute top-14 left-3 right-3 z-10 pointer-events-none flex justify-center">
          <div className="rounded-2xl bg-black/75 backdrop-blur-md border border-amber-400/35 px-3.5 py-2 shadow-xl text-white max-w-full">
            <div className="text-[10px] font-bold text-amber-300 text-center mb-0.5">{activeScene.badge}</div>
            <div className="overflow-x-auto text-xs">
              <LatexBlock latex={activeScene.latex} />
            </div>
          </div>
        </div>
      )}

      {/* 3D Video Stage (9:16 Reels Portrait by default!) */}
      <div className="relative">
        <div
          ref={containerRef}
          onClick={() => {
            unlockPigeonAudio();
            burstRef.current = 1;
            if (!isMuted) playPigeonSyllable(Math.floor(Math.random() * 10));
          }}
          className={`w-full cursor-grab active:cursor-grabbing ${
            wideMode ? 'h-[390px] sm:h-[440px]' : 'h-[470px] sm:h-[520px]'
          }`}
        />

        {/* Center Play Overlay when paused & scenes exist */}
        {!videoPlaying && scenes.length > 0 && (
          <button
            type="button"
            onClick={() => {
              unlockPigeonAudio();
              setAudioBlocked(false);
              if (sceneIdx === scenes.length - 1 && sceneProgress >= 99) {
                setSceneIdx(0);
                setSceneProgress(0);
              }
              setVideoPlaying(true);
            }}
            className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-amber-500/90 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-2xl backdrop-blur-sm transition-transform hover:scale-110 cursor-pointer z-20"
            title={lang === 'fa' ? 'پخش ویدیو' : 'Play Video'}
          >
            <Play className="w-7 h-7 fill-current ml-0.5" />
          </button>
        )}

        {/* Explicit Tap-to-Unblock Audio Overlay if browser autoplay blocked async playback */}
        {videoPlaying && audioBlocked && !isMuted && (
          <button
            type="button"
            onClick={() => {
              unlockPigeonAudio();
              setAudioBlocked(false);
              setReplayNonce((n) => n + 1);
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-2xl animate-bounce cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{lang === 'fa' ? 'برای شنیدن صدای کبوتر کلیک کنید' : 'Tap to Enable Pigeon Voice'}</span>
          </button>
        )}

        {/* Viral TikTok/Reels Word-by-Word Popping Captions */}
        <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none flex flex-col items-center">
          {activeScene ? (
            <div className="px-3.5 py-2 rounded-2xl bg-black/70 backdrop-blur-md border border-white/10 text-center shadow-2xl max-w-[94%]">
              <p className="text-sm sm:text-base font-black leading-snug tracking-tight">
                {visibleWords.map((item) => {
                  const isActive = item.globalIdx === activeWordIdx && videoPlaying;
                  return (
                    <span
                      key={item.globalIdx}
                      className={`inline-block mx-1 transition-all duration-100 ${
                        isActive
                          ? 'text-yellow-300 scale-110 drop-shadow-[0_2px_6px_rgba(253,224,71,0.75)]'
                          : 'text-white'
                      }`}
                    >
                      {item.word}
                    </span>
                  );
                })}
              </p>
            </div>
          ) : (
            <div className="px-3.5 py-2 rounded-2xl bg-black/65 backdrop-blur-md text-xs font-bold text-amber-100 text-center">
              {caption ||
                (lang === 'fa'
                  ? 'Ù…Ø³Ø¦Ù„Ù‡ Ø±Ùˆ Ø¨ÙØ±Ø³Øª ØªØ§ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ ÙˆÛŒØ¯ÛŒÙˆØ´ Ø±Ùˆ Ø¨Ø³Ø§Ø²Ù‡!'
                  : 'Send a problem to generate your 3D Cantina Pigeon video!')}
            </div>
          )}
        </div>
      </div>

      {/* Video Player Timeline & Transport Bar */}
      {scenes.length > 0 && (
        <div className="px-4 py-3 bg-slate-950 border-t border-white/10 space-y-2">
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden flex gap-0.5">
            {scenes.map((sc, idx) => {
              const fill = idx < sceneIdx ? 100 : idx === sceneIdx ? sceneProgress : 0;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setSceneIdx(idx);
                    setActiveWordIdx(0);
                    setSceneProgress(0);
                  }}
                  className="flex-1 h-full bg-slate-700/70 rounded-full overflow-hidden cursor-pointer"
                  title={sc.title}
                >
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-100"
                    style={{ width: `${fill}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSceneIdx((i) => Math.max(0, i - 1));
                  setActiveWordIdx(0);
                  setSceneProgress(0);
                }}
                disabled={sceneIdx === 0}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockPigeonAudio();
                  if (!videoPlaying && sceneIdx === scenes.length - 1 && sceneProgress >= 99) {
                    setSceneIdx(0);
                    setActiveWordIdx(0);
                    setSceneProgress(0);
                  }
                  setVideoPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer shadow"
              >
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>
                  {videoPlaying
                    ? lang === 'fa'
                      ? 'ØªÙˆÙ‚Ù'
                      : 'Pause'
                    : lang === 'fa'
                    ? 'Ù¾Ø®Ø´ ÙˆÛŒØ¯ÛŒÙˆ'
                    : 'Play'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSceneIdx((i) => Math.min(scenes.length - 1, i + 1));
                  setActiveWordIdx(0);
                  setSceneProgress(0);
                }}
                disabled={sceneIdx >= scenes.length - 1}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-[11px] font-mono text-slate-400">
              {sceneIdx + 1} / {scenes.length}
            </span>
          </div>
          {noPersianVoiceHint && lang === 'fa' && (
            <p className="text-[10px] text-amber-300/90 leading-snug pt-0.5">
              Ù…Ø±ÙˆØ±Ú¯Ø± ÙØ¹Ù„ÛŒ ØµØ¯Ø§ÛŒ ÙØ§Ø±Ø³ÛŒ Ù†Ø¯Ø§Ø±Ø¯Ø› Ø¨Ø±Ø§ÛŒ Ø´Ù†ÛŒØ¯Ù† Ú¯ÙˆÛŒÙ†Ø¯Ù‡ Ø·Ø¨ÛŒØ¹ÛŒ ÙØ§Ø±Ø³ÛŒØŒ Ø³Ø§ÛŒØª Ø±Ø§ Ø¯Ø± Microsoft Edge Ø¨Ø§Ø² Ú©Ù†ÛŒØ¯ ÛŒØ§ Ú©Ù„ÛŒØ¯ Gemini Ø±Ø§ Ø¯Ø± ØªÙ†Ø¸ÛŒÙ…Ø§Øª ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

