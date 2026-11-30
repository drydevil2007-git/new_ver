'use client';
import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Sparkles,
  FileUp,
  ImagePlus,
  Loader2,
  CheckCircle2,
  Layers,
  AlertCircle,
  Trash2,
  Eye,
  Terminal,
  Activity,
  Cpu,
  Play,
  Copy,
  ExternalLink,
  ShieldCheck,
  Check,
  Network,
  Sliders,
  Settings,
  X,
  Globe,
  Search,
  Code2,
  Box,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Lang, LeitnerCard } from '../types/app';
import { LatexBlock, LatexInline } from './MathRenderer';
import { ReportIssueButton, AiGeneratedBadge } from './ReportIssueButton';
import { ACADEMIC_PLATFORMS, LiveAcademicSearchResult, searchLiveAcademicSources } from '../lib/academicSources';
import { ClaudableHub } from './ClaudableHub';
import { CantinaPigeon3D, PigeonVideoScene, unlockPigeonAudio } from './CantinaPigeon3D';

export type LabTab = 'solver' | 'simulation' | 'schematics' | 'feynman' | 'pdf' | 'research' | 'templates' | 'pigeon';

interface AiEngineeringLabProps {
  lang: Lang;
  activeTab: LabTab;
  onChangeTab: (tab: LabTab) => void;
  initialFeynmanTopic?: string;
  onImportFlashcards: (cards: Omit<LeitnerCard, 'id' | 'box' | 'lastReviewedAt' | 'reviewCount'>[]) => void;
}

interface SolverStep {
  stepNumber: number;
  title: string;
  explanation: string;
  latex: string;
}

interface SolverResult {
  problemTitle: string;
  detectedDomain: string;
  givenLatex: string;
  steps: SolverStep[];
  finalAnswerLatex: string;
  physicalIntuition: string;
}

interface FeynmanResult {
  title: string;
  analogy: string;
  simpleExplanation: string;
  realWorldExample: string;
  commonMisconception: string;
  keyFormulaLatex: string;
  selfCheckQuestion: string;
}

interface PdfExtractResult {
  documentTitle: string;
  summary: string;
  keyConcepts: string[];
  keyFormulas: Array<{ name: string; latex: string }>;
  flashcards: Array<{ front: string; back: string; formulaLatex: string }>;
  examQuestions: Array<{ question: string; modelAnswer: string; difficulty: string }>;
}

interface SimMetric {
  label: string;
  value: string;
  unit: string;
  status: 'optimal' | 'nominal' | 'warning' | 'critical';
  note: string;
}

interface SimResult {
  systemTitle: string;
  discipline: string;
  mathModelLatex: string;
  transferFunctionOrEquation: string;
  metrics: SimMetric[];
  pythonCode: string;
  executionOutput: string;
  plotPoints: Array<{ x: number; y: number }>;
  plotXLabel: string;
  plotYLabel: string;
  stabilityAnalysis: {
    isStable: boolean;
    polesLatex: string;
    zerosLatex?: string;
    gainMarginDb?: string;
    phaseMarginDeg?: string;
    verdictFa: string;
  };
  engineeringInsights: string;
  practicalRecommendation: string;
}

interface SchematicEq {
  name: string;
  latex: string;
  physicalLaw: string;
  description: string;
}

interface SchematicResult {
  schematicTitle: string;
  category: string;
  detectedNodesAndLoops: string[];
  governingEquations: SchematicEq[];
  stateSpaceOrTransferFunction: string;
  stepByStepDerivation: Array<{
    stepNumber: number;
    title: string;
    latex: string;
    explanation: string;
  }>;
  designRuleChecks: Array<{
    component: string;
    status: 'pass' | 'warning' | 'fail';
    message: string;
  }>;
  finalEngineeringVerdict: string;
  optimizationAdvice: string;
}

export const AiEngineeringLab: React.FC<AiEngineeringLabProps> = ({
  lang,
  activeTab,
  onChangeTab,
  initialFeynmanTopic,
  onImportFlashcards,
}) => {
  // Google AI Studio Global Status
  const [showStudioSettings, setShowStudioSettings] = useState(false);
  const [customStudioKey, setCustomStudioKey] = useState(
    () => localStorage.getItem('dy_gemini_key') || ''
  );
  const [selectedStudioModel, setSelectedStudioModel] = useState(() => localStorage.getItem('dy_gemini_model') || 'gemini-2.5-flash');
  const [copiedCode, setCopiedCode] = useState(false);

  // 1. Formula Solver State
  const [solverProblem, setSolverProblem] = useState(
    'ÛŒÚ© Ù…Ø¯Ø§Ø± Ø³Ø±ÛŒ RLC Ø¨Ø§ R = 4 Î©ØŒ L = 1 H Ùˆ C = 0.04 F Ø¨Ù‡ ÛŒÚ© Ù…Ù†Ø¨Ø¹ Ù¾Ù„Ù‡ 10 ÙˆÙ„Øª Ù…ØªØµÙ„ Ø§Ø³Øª. Ù…Ø¹Ø§Ø¯Ù„Ù‡ Ø¯ÛŒÙØ±Ø§Ù†Ø³ÛŒÙ„ Ø¬Ø±ÛŒØ§Ù† i(t) Ùˆ Ù¾Ø§Ø³Ø® Ø·Ø¨ÛŒØ¹ÛŒ/Ú©Ø§Ù…Ù„ Ø±Ø§ Ø¯Ø± Ø´Ø±Ø§ÛŒØ· Ø§ÙˆÙ„ÛŒÙ‡ ØµÙØ± Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ú©Ù†.'
  );
  const [solverDomain, setSolverDomain] = useState('auto');
  const [solverImage, setSolverImage] = useState<{ base64: string; mimeType: string; name: string } | null>(null);
  const [solverLoading, setSolverLoading] = useState(false);
  const [solverError, setSolverError] = useState<string | null>(null);
  const [solverResult, setSolverResult] = useState<SolverResult | null>(null);

  // 2. Google AI Studio Simulation & Python Code Execution State
  const [simDiscipline, setSimDiscipline] = useState<'control' | 'mechanics' | 'fluids' | 'algorithms'>('control');
  const [simControlParams, setSimControlParams] = useState({ omega_n: 5.0, zeta: 0.4, K: 2.5 });
  const [simMechParams, setSimMechParams] = useState({ L: 6.0, P: 12.0, E: 200.0, I: 8.0 });
  const [simFluidParams, setSimFluidParams] = useState({ D: 0.1, Q: 0.05, rho: 1000.0, mu: 0.001 });
  const [simAlgoParams, setSimAlgoParams] = useState({ a: 2, b: 2, k: 1, p: 0 });
  const [simUserObjective, setSimUserObjective] = useState('');
  const [simLoading, setSimLoading] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [simResult, setSimResult] = useState<SimResult | null>(null);
  const [simViewMode, setSimViewMode] = useState<'response' | 'code' | 'logs'>('response');

  // 3. Google AI Studio Multimodal Schematic Analyzer State
  const [schematicCategory, setSchematicCategory] = useState<'analog_circuit' | 'free_body' | 'control_block' | 'truss_structure'>('analog_circuit');
  const [schematicPresetKey, setSchematicPresetKey] = useState('mosfet_cs');
  const [schematicImage, setSchematicImage] = useState<{ base64: string; mimeType: string; name: string } | null>(null);
  const [schematicPrompt, setSchematicPrompt] = useState('ØªØ­Ù„ÛŒÙ„ Ú©Ø§Ù…Ù„ Ø³ÛŒÚ¯Ù†Ø§Ù„ Ú©ÙˆÚ†Ú©ØŒ Ø¨Ù‡Ø±Ù‡ ÙˆÙ„ØªØ§Ú˜ØŒ ÙØ±Ú©Ø§Ù†Ø³ Ù‚Ø·Ø¹ Ù…ÛŒÙ„Ø± Ùˆ Ø­Ø§Ø´ÛŒÙ‡ Ø§Ø´Ø¨Ø§Ø¹ ØªØ±Ø§Ù†Ø²ÛŒØ³ØªÙˆØ±.');
  const [schematicLoading, setSchematicLoading] = useState(false);
  const [schematicError, setSchematicError] = useState<string | null>(null);
  const [schematicResult, setSchematicResult] = useState<SchematicResult | null>(null);

  // 4. Feynman State
  const [feynmanTopic, setFeynmanTopic] = useState(
    initialFeynmanTopic || 'ØªØ¨Ø¯ÛŒÙ„ Ù„Ø§Ù¾Ù„Ø§Ø³ Ùˆ Ù‚Ø·Ø¨â€ŒÙ‡Ø§ÛŒ Ù¾Ø§ÛŒØ¯Ø§Ø±ÛŒ Ø³ÛŒØ³ØªÙ…'
  );
  const [feynmanLevel, setFeynmanLevel] = useState<'child5' | 'highschool' | 'undergrad' | 'researcher'>('undergrad');
  const [feynmanLoading, setFeynmanLoading] = useState(false);
  const [feynmanError, setFeynmanError] = useState<string | null>(null);
  const [feynmanResult, setFeynmanResult] = useState<FeynmanResult | null>(null);

  // 5. PDF Slide / Note Extractor State
  const [pdfDragOver, setPdfDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    mimeType: string;
    base64Data?: string;
    textContent?: string;
    sizeLabel: string;
  } | null>(null);
  const [pastedNotes, setPastedNotes] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfResult, setPdfResult] = useState<PdfExtractResult | null>(null);
  const [pdfViewTab, setPdfViewTab] = useState<'summary' | 'flashcards' | 'exam'>('summary');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [importedFlashcardsBanner, setImportedFlashcardsBanner] = useState(false);

  // 6. Live Academic Research & AI Synthesizer State
  const [researchQuery, setResearchQuery] = useState('Physics-Informed Neural Networks');
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchData, setResearchData] = useState<LiveAcademicSearchResult | null>(null);
  const [researchSynthesis, setResearchSynthesis] = useState<{
    headline: string;
    executiveSummary: string;
    keyFindings: string[];
    keyFormulaLatex: string;
    studyRoadmap: string[];
  } | null>(null);

  // 8. Cantina Pigeon 3D AI Explainer State
  const [pigeonProblem, setPigeonProblem] = useState(
    'Ù…Ø³Ø¦Ù„Ù‡: ÛŒÚ© Ù…Ø¯Ø§Ø± RC Ø³Ø±ÛŒ Ø¨Ø§ Ù…Ù‚Ø§ÙˆÙ…Øª R = 10 kÎ© Ùˆ Ø®Ø§Ø²Ù† C = 100 Î¼F Ø¨Ù‡ Ù…Ù†Ø¨Ø¹ Ù¾Ù„Ù‡ Ûµ ÙˆÙ„Øª Ù…ØªØµÙ„ Ø§Ø³Øª. ÙˆÙ„ØªØ§Ú˜ Ø®Ø§Ø²Ù† Ø¯Ø± Ø²Ù…Ø§Ù† t Ùˆ Ø«Ø§Ø¨Øª Ø²Ù…Ø§Ù†ÛŒ Ù…Ø¯Ø§Ø± Ø±Ø§ Ø­Ø³Ø§Ø¨ Ú©Ù†.'
  );
  const [pigeonLoading, setPigeonLoading] = useState(false);
  const [pigeonError, setPigeonError] = useState<string | null>(null);
  const [pigeonAutoPlayNonce, setPigeonAutoPlayNonce] = useState(0);
  const [pigeonResult, setPigeonResult] = useState<{
    openingQuip: string;
    tldr: string;
    stepByStepExplanation: Array<{ stepTitle: string; pigeonExplanation: string; latex: string }>;
    keyFormulaLatex: string;
    examTrap: string;
    closingQuip: string;
  } | null>(null);

  const handleRunLiveResearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = researchQuery.trim();
    if (!q) return;
    setResearchLoading(true);
    setResearchSynthesis(null);
    try {
      const live = await searchLiveAcademicSources(q, lang);
      setResearchData(live);
      const sourcesSummary = [
        live.wikiSummary ? `Wikipedia (${live.wikiSummary.title}): ${live.wikiSummary.extract}` : '',
        ...live.papers.slice(0, 5).map((p, i) => `${i + 1}. ${p.title} (${p.year || 'N/A'}, ${p.citedByCount} citations, ${p.source})`),
      ]
        .filter(Boolean)
        .join('\n');

      const synthRes = await fetch('/api/ai/research-synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: q, sourcesSummary, lang }),
      });
      if (synthRes.ok) {
        const synthJson = await synthRes.json();
        setResearchSynthesis(synthJson);
      }
    } finally {
      setResearchLoading(false);
    }
  };

  useEffect(() => {
    if (initialFeynmanTopic) {
      setFeynmanTopic(initialFeynmanTopic);
    }
  }, [initialFeynmanTopic]);

  // Initial trigger for simulation if empty
  useEffect(() => {
    if (!simResult && activeTab === 'simulation') {
      runSimulation();
    }
  }, [activeTab]);

  // Initial trigger for schematic if empty
  useEffect(() => {
    if (!schematicResult && activeTab === 'schematics') {
      runSchematicAnalysis();
    }
  }, [activeTab]);

  const saveStudioKey = () => {
    if (customStudioKey.trim()) {
      localStorage.setItem('dy_gemini_key', customStudioKey.trim());
    } else {
      localStorage.removeItem('dy_gemini_key');
    }
    localStorage.setItem('dy_gemini_model', selectedStudioModel);
    setShowStudioSettings(false);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const solverPresets =
    lang === 'fa'
      ? [
          {
            label: 'Ù…Ø¯Ø§Ø± Ú¯Ø°Ø±Ø§ RLC',
            text: 'Ø¯Ø± ÛŒÚ© Ù…Ø¯Ø§Ø± Ø³Ø±ÛŒ RLC Ø¨Ø§ R = 4 Î©ØŒ L = 1 H Ùˆ C = 0.04 F Ùˆ ÙˆØ±ÙˆØ¯ÛŒ Ù¾Ù„Ù‡ V_s = 10u(t)ØŒ Ù¾Ø§Ø³Ø® Ú©Ø§Ù…Ù„ Ø¬Ø±ÛŒØ§Ù† i(t) Ø±Ø§ Ø¨Ø§ ÙØ±Ø¶ Ø´Ø±Ø§ÛŒØ· Ø§ÙˆÙ„ÛŒÙ‡ ØµÙØ± Ù…Ø­Ø§Ø³Ø¨Ù‡ Ú©Ù†.',
          },
          {
            label: 'Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø³Ù‡â€ŒÚ¯Ø§Ù†Ù‡ Ú©Ø±ÙˆÛŒ',
            text: 'Ø­Ø¬Ù… Ùˆ Ú¯Ø´ØªØ§ÙˆØ± Ù„Ø®ØªÛŒ ÛŒÚ© Ú©Ø±Ù‡ ØªÙˆÙ¾Ø± Ù‡Ù…Ú¯Ù† Ø¨Ù‡ Ø´Ø¹Ø§Ø¹ R Ùˆ Ú†Ú¯Ø§Ù„ÛŒ Ø«Ø§Ø¨Øª Ï Ø±Ø§ Ø¨Ø§ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ Ø³Ù‡â€ŒÚ¯Ø§Ù†Ù‡ Ø¯Ø± Ù…Ø®ØªØµØ§Øª Ú©Ø±ÙˆÛŒ Ø¨Ù‡ Ø¯Ø³Øª Ø¢ÙˆØ±.',
          },
          {
            label: 'Ù…ÛŒØ¯Ø§Ù† Ù…ØºÙ†Ø§Ø·ÛŒØ³ÛŒ Ú¯Ø§ÙˆØ³/Ø¢Ù…Ù¾Ø±',
            text: 'Ø¨Ø§ Ø§Ø³ØªÙØ§Ø¯Ù‡ Ø§Ø² Ù‚Ø§Ù†ÙˆÙ† Ø¢Ù…Ù¾Ø±ØŒ Ù…ÛŒØ¯Ø§Ù† Ù…ØºÙ†Ø§Ø·ÛŒØ³ÛŒ B(r) Ø±Ø§ Ø¯Ø± Ø¯Ø§Ø®Ù„ Ùˆ Ø®Ø§Ø±Ø¬ ÛŒÚ© Ø³ÛŒÙ… Ø§Ø³ØªÙˆØ§Ù†Ù‡â€ŒØ§ÛŒ Ø¶Ø®ÛŒÙ… Ø¨Ù‡ Ø´Ø¹Ø§Ø¹ R Ø¨Ø§ Ú†Ú¯Ø§Ù„ÛŒ Ø¬Ø±ÛŒØ§Ù† ÛŒÚ©Ù†ÙˆØ§Ø®Øª J Ù…Ø­Ø§Ø³Ø¨Ù‡ Ú©Ù†.',
          },
        ]
      : [
          {
            label: 'RLC Step Response',
            text: 'A series RLC circuit has R = 4 Î©, L = 1 H, and C = 0.04 F driven by Vs = 10u(t). Derive the differential equation and find i(t) for zero initial conditions.',
          },
          {
            label: 'Spherical Integral',
            text: 'Derive the moment of inertia of a uniform solid sphere of radius R and mass M about its diameter using triple integrals in spherical coordinates.',
          },
          {
            label: 'Ampere Law Cylinder',
            text: 'Using Ampere Law, derive the magnetic field B(r) inside and outside a long cylindrical conductor of radius R carrying uniform current density J.',
          },
        ];

  const handleSolveFormula = async (e: React.FormEvent) => {
    e.preventDefault();
    setSolverLoading(true);
    setSolverError(null);
    try {
      const resp = await fetch('/api/ai/formula-solver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: solverProblem,
          domain: solverDomain,
          lang,
          imageBase64: solverImage?.base64,
          imageMimeType: solverImage?.mimeType,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Ø®Ø·Ø§ Ø¯Ø± Ø­Ù„ ÙØ±Ù…ÙˆÙ„');
      setSolverResult(data);
    } catch (err) {
      setSolverError(err instanceof Error ? err.message : 'Ø®Ø·Ø§ÛŒ Ø§Ø±ØªØ¨Ø§Ø· Ø¨Ø§ Ø³Ø±ÙˆØ±');
    } finally {
      setSolverLoading(false);
    }
  };

  const handleAskPigeon = async (customProblem?: string, solutionContext?: string) => {
    unlockPigeonAudio();
    const targetProblem = (customProblem ?? pigeonProblem).trim();
    if (!targetProblem && !solutionContext) return;
    if (customProblem) setPigeonProblem(customProblem);
    setPigeonLoading(true);
    setPigeonError(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    try {
      const resp = await fetch('/api/ai/cantina-pigeon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: targetProblem,
          solutionSummary: solutionContext,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Ø®Ø·Ø§ Ø¯Ø± Ø¯Ø±ÛŒØ§ÙØª ØªÙˆØ¶ÛŒØ­ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§');
      setPigeonResult(data);
      setPigeonAutoPlayNonce((n) => n + 1);
    } catch (err) {
      setPigeonError(err instanceof Error ? err.message : 'Ø®Ø·Ø§ÛŒ Ø§Ø±ØªØ¨Ø§Ø· Ø¨Ø§ Ø³Ø±ÙˆØ±');
    } finally {
      setPigeonLoading(false);
    }
  };

  const pigeonScenes: PigeonVideoScene[] = pigeonResult
    ? [
        {
          id: 'intro',
          badge: lang === 'fa' ? 'Ø´Ø±ÙˆØ¹ ÙˆÛŒØ¯ÛŒÙˆ' : 'Intro',
          title: lang === 'fa' ? 'Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ ÙˆØ§Ø±Ø¯ Ù…ÛŒâ€ŒØ´ÙˆØ¯' : 'Cantina Pigeon Intro',
          speechText: `${pigeonResult.openingQuip} ${pigeonResult.tldr}`,
          latex: pigeonResult.keyFormulaLatex,
        },
        ...pigeonResult.stepByStepExplanation.map((st, idx) => ({
          id: `step-${idx}`,
          badge: st.stepTitle,
          title: st.stepTitle,
          speechText: st.pigeonExplanation,
          latex: st.latex,
        })),
        {
          id: 'trap',
          badge: lang === 'fa' ? 'ØªÙ„Ù‡ Ø§Ù…ØªØ­Ø§Ù†ÛŒ Ùˆ Ø¬Ù…Ø¹â€ŒØ¨Ù†Ø¯ÛŒ' : 'Exam Trap & Outro',
          title: lang === 'fa' ? 'Ø¬Ù…Ø¹â€ŒØ¨Ù†Ø¯ÛŒ Ù†Ù‡Ø§ÛŒÛŒ Ú©Ø¨ÙˆØªØ±ÛŒ' : 'Final Pigeon Takeaways',
          speechText: `${pigeonResult.examTrap} ${pigeonResult.closingQuip}`,
          latex: pigeonResult.keyFormulaLatex,
        },
      ]
    : [];

  const handleSolverImagePick = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.split(',')[1] || '';
      setSolverImage({ base64, mimeType: file.type || 'image/png', name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const runSimulation = async () => {
    setSimLoading(true);
    setSimError(null);
    try {
      const activeParams =
        simDiscipline === 'control'
          ? simControlParams
          : simDiscipline === 'mechanics'
          ? simMechParams
          : simDiscipline === 'fluids'
          ? simFluidParams
          : simAlgoParams;

      const systemName =
        simDiscipline === 'control'
          ? 'Ø³ÛŒØ³ØªÙ… Ú©Ù†ØªØ±Ù„ Ø­Ù„Ù‚Ù‡ Ø¨Ø³ØªÙ‡ Ø¯Ø±Ø¬Ù‡ Û²'
          : simDiscipline === 'mechanics'
          ? 'Ø®Ù…Ø´ Ùˆ ØªÙ†Ø´ ØªÛŒØ± Ø¯Ùˆ Ø³Ø± Ø³Ø§Ø¯Ù‡'
          : simDiscipline === 'fluids'
          ? 'Ø¯ÛŒÙ†Ø§Ù…ÛŒÚ© Ø³ÛŒØ§Ù„Ø§Øª Ùˆ Ø§ÙØª ÙØ´Ø§Ø± Ø¯Ø§Ø±Ø³ÛŒ Ø¯Ø± Ù„ÙˆÙ„Ù‡'
          : 'Ù‚Ø¶ÛŒÙ‡ Ù…Ø³ØªØ± Ùˆ Ù¾ÛŒÚ†ÛŒØ¯Ú¯ÛŒ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ…â€ŒÙ‡Ø§ÛŒ Ø¨Ø§Ø²Ú¯Ø´ØªÛŒ';

      const resp = await fetch('/api/ai/studio-simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          discipline: simDiscipline,
          systemName,
          parameters: activeParams,
          userPrompt: simUserObjective,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Ø®Ø·Ø§ Ø¯Ø± Ø§Ø¬Ø±Ø§ÛŒ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø²ÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ');
      setSimResult(data);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : 'Ø®Ø·Ø§ÛŒ Ø§Ø±ØªØ¨Ø§Ø· Ø¨Ø§ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø² Ø§Ø³ØªÙˆØ¯ÛŒÙˆ');
    } finally {
      setSimLoading(false);
    }
  };

  const runSchematicAnalysis = async () => {
    setSchematicLoading(true);
    setSchematicError(null);
    try {
      const resp = await fetch('/api/ai/schematic-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schematicCategory,
          schematicPresetKey,
          image: schematicImage ? { base64: schematicImage.base64, mimeType: schematicImage.mimeType } : null,
          userPrompt: schematicPrompt,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Ø®Ø·Ø§ Ø¯Ø± ØªØ­Ù„ÛŒÙ„ Ø¯ÛŒØ§Ú¯Ø±Ø§Ù…');
      setSchematicResult(data);
    } catch (err) {
      setSchematicError(err instanceof Error ? err.message : 'Ø®Ø·Ø§ÛŒ ØªØ­Ù„ÛŒÙ„ Ú†Ù†Ø¯ÙˆØ¬Ù‡ÛŒ');
    } finally {
      setSchematicLoading(false);
    }
  };

  const handleSchematicImagePick = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const base64 = res.split(',')[1] || '';
      setSchematicImage({ base64, mimeType: file.type || 'image/png', name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const handleAskFeynman = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeynmanLoading(true);
    setFeynmanError(null);
    try {
      const resp = await fetch('/api/ai/feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: feynmanTopic, level: feynmanLevel, lang }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Ø®Ø·Ø§ Ø¯Ø± Ø¯Ø±ÛŒØ§ÙØª ØªÙˆØ¶ÛŒØ­ ÙØ§ÛŒÙ†Ù…Ù†');
      setFeynmanResult(data);
    } catch (err) {
      setFeynmanError(err instanceof Error ? err.message : 'Ø®Ø·Ø§ÛŒ Ø§Ø±ØªØ¨Ø§Ø· Ø¨Ø§ Ø³Ø±ÙˆØ±');
    } finally {
      setFeynmanLoading(false);
    }
  };

  const handleProcessPdfFile = (file: File | undefined) => {
    if (!file) return;
    const sizeLabel = `${(file.size / 1024).toFixed(0)} KB`;
    if (file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedFile({
          name: file.name,
          mimeType: 'text/plain',
          textContent: String(reader.result || ''),
          sizeLabel,
        });
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        const base64Data = res.split(',')[1] || '';
        setUploadedFile({
          name: file.name,
          mimeType: file.type || 'application/pdf',
          base64Data,
          sizeLabel,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExtractPdf = async () => {
    if (!uploadedFile && !pastedNotes.trim()) {
      setPdfError(lang === 'fa' ? 'Ù„Ø·ÙØ§Ù‹ ÙØ§ÛŒÙ„ Ø§Ø³Ù„Ø§ÛŒØ¯ Ø±Ø§ Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ Ú©Ù†ÛŒØ¯ ÛŒØ§ Ù…ØªÙ† Ø¬Ø²ÙˆÙ‡ Ø±Ø§ ÙˆØ§Ø±Ø¯ Ù†Ù…Ø§ÛŒÛŒØ¯.' : 'Please upload a slide file or paste lecture notes.');
      return;
    }
    setPdfLoading(true);
    setPdfError(null);
    setImportedFlashcardsBanner(false);
    try {
      const resp = await fetch('/api/ai/extract-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: uploadedFile?.name || 'Lecture Notes',
          mimeType: uploadedFile?.mimeType,
          base64Data: uploadedFile?.base64Data,
          textContent: uploadedFile?.textContent || pastedNotes,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Ø®Ø·Ø§ Ø¯Ø± Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ù…Ø­ØªÙˆØ§');
      setPdfResult(data);
      setPdfViewTab('summary');
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Ø®Ø·Ø§ÛŒ Ø§Ø±ØªØ¨Ø§Ø· Ø¨Ø§ Ø³Ø±ÙˆØ±');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleExportFlashcards = () => {
    if (!pdfResult?.flashcards) return;
    onImportFlashcards(
      pdfResult.flashcards.map((fc) => ({
        front: fc.front,
        back: fc.back,
        formulaLatex: fc.formulaLatex,
        deck: pdfResult.documentTitle || 'PDF Extract',
      }))
    );
    setImportedFlashcardsBanner(true);
  };

  // Helper for rendering SVG Plot Curves
  const renderSvgPlot = (points: Array<{ x: number; y: number }>) => {
    if (!points || points.length === 0) return null;
    const padL = 40;
    const padR = 20;
    const padT = 20;
    const padB = 35;
    const width = 500;
    const height = 240;

    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs) || 1;
    const minY = Math.min(0, Math.min(...ys));
    const maxY = Math.max(...ys) * 1.15 || 1;

    const scaleX = (val: number) => padL + ((val - minX) / (maxX - minX)) * (width - padL - padR);
    const scaleY = (val: number) => height - padB - ((val - minY) / (maxY - minY)) * (height - padT - padB);

    const pathData = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${scaleX(p.x).toFixed(1)} ${scaleY(p.y).toFixed(1)}`)
      .join(' ');

    const areaData = `${pathData} L ${scaleX(points[points.length - 1].x).toFixed(1)} ${scaleY(minY).toFixed(1)} L ${scaleX(points[0].x).toFixed(1)} ${scaleY(minY).toFixed(1)} Z`;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 select-none">
        <defs>
          <linearGradient id="plotGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid horizontal lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
          const val = minY + pct * (maxY - minY);
          const y = scaleY(val);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="currentColor" strokeDasharray="3 3" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
              <text x={padL - 6} y={y + 4} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                {val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padL} y1={scaleY(minY)} x2={width - padR} y2={scaleY(minY)} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
        <line x1={padL} y1={padT} x2={padL} y2={scaleY(minY)} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />

        {/* Filled Curve */}
        <path d={areaData} fill="url(#plotGradient)" />
        <path d={pathData} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Key Points */}
        {points.map((p, idx) => (
          <circle key={idx} cx={scaleX(p.x)} cy={scaleY(p.y)} r="3" className="fill-white dark:fill-slate-900 stroke-sky-500 stroke-2" />
        ))}
      </svg>
    );
  };

  return (
    <div className="space-y-6">
      {/* ===================================================================== */}
      {/* GOOGLE AI STUDIO BRANDING & ENGINE STATUS BAR                          */}
      {/* ===================================================================== */}
      <div className="rounded-2xl border border-sky-500/20 bg-gradient-to-r from-sky-500/10 via-indigo-500/10 to-teal-500/10 p-4 shadow-sm backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white text-base">
                  {lang === 'fa' ? 'Ø§Ø³ØªÙˆØ¯ÛŒÙˆÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ø¯Ø§Ù†Ø´ÛŒØ§Ø±' : 'DaneshYar AI Engineering Studio'}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/30">
                  Google AI Studio Powered
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {lang === 'fa'
                  ? 'Ù…Ø¬Ù‡Ø² Ø¨Ù‡ Ø§Ø¬Ø±Ø§ÛŒ Ø²Ù†Ø¯Ù‡ Ú©Ø¯Ù‡Ø§ÛŒ Ù¾Ø§ÛŒØªÙˆÙ† (Code Execution)ØŒ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø²ÛŒ Ù…Ø§ØªØ±ÛŒØ³ÛŒ Ùˆ ØªØ­Ù„ÛŒÙ„ Ú†Ù†Ø¯ÙˆØ¬Ù‡ÛŒ Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ'
                  : 'Equipped with live Python code execution, matrix state-space simulations, and multimodal circuit vision.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{lang === 'fa' ? 'Ù…ÙˆØªÙˆØ± Ø¬Ù…ÛŒÙ†Ø§ÛŒ Û³.Û¸ / Û³.Ûµ Ø¢Ù†Ù„Ø§ÛŒÙ†' : 'Gemini 3.8 / 3.5 Engine Online'}</span>
            </span>

            <a
              href="https://aistudio.google.com/u/1/apps/029930de-fdd0-42dc-8a8d-d9966e41815b"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-sky-500 shadow-xs transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-sky-500" />
              <span>{lang === 'fa' ? 'Ø§Ù¾Ù„ÛŒÚ©ÛŒØ´Ù† Ø¯Ø± Google AI Studio' : 'Open in Google AI Studio'}</span>
            </a>

            <button
              type="button"
              onClick={() => setShowStudioSettings(!showStudioSettings)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{lang === 'fa' ? 'ØªÙ†Ø¸ÛŒÙ…Ø§Øª API' : 'API Config'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible API Settings */}
        {showStudioSettings && (
          <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="password"
              value={customStudioKey}
              onChange={(e) => setCustomStudioKey(e.target.value)}
              placeholder={lang === 'fa' ? 'Ú©Ù„ÛŒØ¯ API Ø§Ø®ØªØµØ§ØµÛŒ Google AI Studio (Ø§Ø®ØªÛŒØ§Ø±ÛŒ)...' : 'Personal Google AI Studio API Key...'}
              className="flex-1 px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={saveStudioKey}
              className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ Ú©Ù„ÛŒØ¯' : 'Save Key'}
            </button>
            <button
              type="button"
              onClick={() => setShowStudioSettings(false)}
              className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* 5-WAY SEGMENTED LAB SWITCHER                                          */}
      {/* ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {lang === 'fa' ? 'Ø¢Ø²Ù…Ø§ÛŒØ´Ú¯Ø§Ù‡ Ùˆ Ø§Ø³ØªÙˆØ¯ÛŒÙˆÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ' : 'AI Engineering & Study Studio'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {lang === 'fa'
              ? 'Ø­Ù„ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ÛŒ LaTeXØŒ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø² Ù¾Ø§ÛŒØªÙˆÙ†ØŒ ØªØ­Ù„ÛŒÙ„ Ù†Ù‚Ø´Ù‡â€ŒÙ‡Ø§ Ùˆ Ù…Ø¯Ø§Ø±Ù‡Ø§ØŒ Ø¯Ø³ØªÛŒØ§Ø± ÙØ§ÛŒÙ†Ù…Ù† Ùˆ Ø§Ø³ØªØ®Ø±Ø§Ø¬ PDF'
              : 'LaTeX equation solver, Python simulations, circuit schematics, Feynman AI, and PDF slide extraction'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 w-full">
          <button
            type="button"
            onClick={() => onChangeTab('solver')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'solver'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ø­Ù„ ÙØ±Ù…ÙˆÙ„ LaTeX' : 'Formula Solver'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('simulation')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'simulation'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø² Ùˆ Ù¾Ø§ÛŒØªÙˆÙ† Ø§Ø³ØªÙˆØ¯ÛŒÙˆ' : 'Studio Simulation'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('schematics')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'schematics'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Network className="w-4 h-4" />
            <span>{lang === 'fa' ? 'ØªØ­Ù„ÛŒÙ„ Ù…Ø¯Ø§Ø± Ùˆ Ø¯ÛŒØ§Ú¯Ø±Ø§Ù…' : 'Schematic Vision'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('feynman')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'feynman'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ø¯Ø³ØªÛŒØ§Ø± ÙØ§ÛŒÙ†Ù…Ù†' : 'Feynman AI'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('pdf')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'pdf'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileUp className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø§Ø³Ù„Ø§ÛŒØ¯ PDF' : 'PDF Extractor'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('research')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'research'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ù¾Ú˜ÙˆÙ‡Ø´ Ø²Ù†Ø¯Ù‡ Ùˆ Ù…Ù†Ø§Ø¨Ø¹ Ø¹Ù„Ù…ÛŒ' : 'Live AI Research'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('templates')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'templates'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Code2 className="w-4 h-4 text-emerald-500" />
            <span>{lang === 'fa' ? 'Ù‚Ø§Ù„Ø¨â€ŒÙ‡Ø§ Ùˆ ØªÙ…Ù¾Ù„Øªâ€ŒÙ‡Ø§' : 'Templates & Presets'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('pigeon')}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'pigeon'
                ? 'bg-gradient-to-r from-sky-600 to-fuchsia-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ (Û³Ø¨Ø¹Ø¯ÛŒ)' : 'Cantina Pigeon 3D'}</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: FORMULA SOLVER (ORIGINAL & REFINED)                           */}
      {/* ===================================================================== */}
      {activeTab === 'solver' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSolveFormula} className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'ÙˆØ±ÙˆØ¯ÛŒ Ù…Ø³Ø¦Ù„Ù‡ Ù…Ù‡Ù†Ø¯Ø³ÛŒ ÛŒØ§ Ø±ÛŒØ§Ø¶ÛŒ' : 'Problem & Equation Input'}
              </h3>
              <select
                value={solverDomain}
                onChange={(e) => setSolverDomain(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
              >
                <option value="auto">{lang === 'fa' ? 'ØªØ´Ø®ÛŒØµ Ø®ÙˆØ¯Ú©Ø§Ø± Ø­ÙˆØ²Ù‡' : 'Auto-detect Domain'}</option>
                <option value="calculus">{lang === 'fa' ? 'Ø­Ø³Ø§Ø¨ Ø¯ÛŒÙØ±Ø§Ù†Ø³ÛŒÙ„ Ùˆ Ø§Ù†ØªÚ¯Ø±Ø§Ù„' : 'Calculus & ODE'}</option>
                <option value="circuits">{lang === 'fa' ? 'ØªØ­Ù„ÛŒÙ„ Ù…Ø¯Ø§Ø±Ù‡Ø§ÛŒ Ø§Ù„Ú©ØªØ±ÛŒÚ©ÛŒ' : 'Circuit Analysis'}</option>
                <option value="physics">{lang === 'fa' ? 'ÙÛŒØ²ÛŒÚ© Ùˆ Ù…Ú©Ø§Ù†ÛŒÚ© ØªØ­Ù„ÛŒÙ„ÛŒ' : 'Physics & Mechanics'}</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              {solverPresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSolverProblem(preset.text)}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <textarea
              rows={5}
              value={solverProblem}
              onChange={(e) => setSolverProblem(e.target.value)}
              placeholder={
                lang === 'fa'
                  ? 'Ù…Ø¹Ø§Ø¯Ù„Ù‡ Ø§Ù†ØªÚ¯Ø±Ø§Ù„ØŒ Ù…Ø¯Ø§Ø± RLC ÛŒØ§ Ù…Ø³Ø¦Ù„Ù‡ ÙÛŒØ²ÛŒÚ© Ø±Ø§ Ø¨Ù†ÙˆÛŒØ³ÛŒØ¯...'
                  : 'Enter your calculus equation, circuit problem, or physics derivation...'
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 p-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />

            <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                <ImagePlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>
                  {solverImage
                    ? solverImage.name
                    : lang === 'fa'
                    ? 'Ø§ÙØ²ÙˆØ¯Ù† ØªØµÙˆÛŒØ± ÙØ±Ù…ÙˆÙ„ ÛŒØ§ Ù…Ø¯Ø§Ø± (Ø§Ø®ØªÛŒØ§Ø±ÛŒ)'
                    : 'Attach equation/circuit photo (optional)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSolverImagePick(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
              {solverImage && (
                <button
                  type="button"
                  onClick={() => setSolverImage(null)}
                  className="text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={solverLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {solverLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
              <span>
                {solverLoading
                  ? lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø§Ø³ØªÙ†ØªØ§Ø¬ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù…...' : 'Deriving Step-by-Step...'
                  : lang === 'fa' ? 'Ø­Ù„ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… Ø¨Ø§ LaTeX' : 'Solve with Step-by-Step LaTeX'}
              </span>
            </button>

            {solverError && (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{solverError}</span>
              </div>
            )}
          </form>

          <div className="lg:col-span-7 glass-surface rounded-3xl p-6 min-h-[420px]">
            {!solverResult && !solverLoading && (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center text-center space-y-3 text-slate-500 dark:text-slate-400">
                <Calculator className="w-10 h-10 text-sky-500/70" />
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {lang === 'fa' ? 'Ø¢Ù…Ø§Ø¯Ù‡ Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø§Ø«Ø¨Ø§Øª Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù…' : 'Ready for Rigorous Derivation'}
                </h4>
                <p className="text-sm max-w-md">
                  {lang === 'fa'
                    ? 'Ù…Ø³Ø¦Ù„Ù‡ Ø±Ø§ ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯ ÛŒØ§ ÛŒÚ©ÛŒ Ø§Ø² Ù†Ù…ÙˆÙ†Ù‡â€ŒÙ‡Ø§ÛŒ Ø¢Ù…Ø§Ø¯Ù‡ Ø±Ø§ Ø¨Ø±Ú¯Ø²ÛŒÙ†ÛŒØ¯ ØªØ§ ØªÙ…Ø§Ù… Ù…Ø±Ø§Ø­Ù„ Ø­Ù„ Ø¨Ø§ Ø±Ù†Ø¯Ø± Ø¯Ù‚ÛŒÙ‚ KaTeX Ù†Ù…Ø§ÛŒØ´ Ø¯Ø§Ø¯Ù‡ Ø´ÙˆØ¯.'
                    : 'Enter a problem or pick a preset to inspect every mathematical step rendered with crisp KaTeX typesetting.'}
                </p>
              </div>
            )}

            {solverLoading && (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center space-y-3 text-slate-600 dark:text-slate-300">
                <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
                <p className="text-sm font-medium">
                  {lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø¨Ø±Ø±Ø³ÛŒ Ø´Ø±Ø§ÛŒØ· Ø§ÙˆÙ„ÛŒÙ‡ØŒ ÙˆØ§Ø­Ø¯Ù‡Ø§ Ùˆ Ø§Ø«Ø¨Ø§Øª Ø¬Ø¨Ø±ÛŒ...' : 'Verifying boundary conditions & algebraic steps...'}
                </p>
              </div>
            )}

            {solverResult && !solverLoading && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                    {solverResult.detectedDomain}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                    {solverResult.problemTitle}
                  </h3>
                </div>

                {solverResult.givenLatex && (
                  <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                      {lang === 'fa' ? 'Ù…Ø¯Ù„ Ø±ÛŒØ§Ø¶ÛŒ Ù…Ø³Ø¦Ù„Ù‡:' : 'Problem Mathematical Formulation:'}
                    </span>
                    <LatexBlock latex={solverResult.givenLatex} />
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {lang === 'fa' ? 'Ù…Ø±Ø§Ø­Ù„ Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… Ø§Ø³ØªÙ†ØªØ§Ø¬ Ùˆ Ø­Ù„:' : 'Step-by-Step Derivation Steps:'}
                    </h4>
                    <AiGeneratedBadge lang={lang} />
                  </div>
                  {solverResult.steps.map((st) => (
                    <div
                      key={st.stepNumber}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{lang === 'fa' ? `Ú¯Ø§Ù… ${st.stepNumber}: ${st.title}` : `Step ${st.stepNumber}: ${st.title}`}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">{st.explanation}</p>
                      {st.latex && (
                        <div className="overflow-x-auto py-1">
                          <LatexBlock latex={st.latex} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    {lang === 'fa' ? 'Ù¾Ø§Ø³Ø® Ù†Ù‡Ø§ÛŒÛŒ ØªØ­Ù„ÛŒÙ„ÛŒ:' : 'Final Closed-Form Solution:'}
                  </span>
                  <div className="overflow-x-auto py-1">
                    <LatexBlock latex={solverResult.finalAnswerLatex} />
                  </div>
                </div>

                {solverResult.physicalIntuition && (
                  <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                    <span className="font-bold block mb-1">
                      {lang === 'fa' ? 'ðŸ’¡ Ø¨ÛŒÙ†Ø´ ÙÛŒØ²ÛŒÚ©ÛŒ Ùˆ ØªÙ„Ù‡ Ø§Ù…ØªØ­Ø§Ù†ÛŒ:' : 'ðŸ’¡ Physical Intuition & Exam Pitfalls:'}
                    </span>
                    <p>{solverResult.physicalIntuition}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const summary = `${solverResult.problemTitle}\n${solverResult.steps
                        .map((s) => `${s.stepNumber}. ${s.title}: ${s.explanation}`)
                        .join('\n')}\nFinal: ${solverResult.finalAnswerLatex}`;
                      onChangeTab('pigeon');
                      handleAskPigeon(solverProblem || solverResult.problemTitle, summary);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-fuchsia-600 hover:from-sky-500 hover:to-fuchsia-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                  >
                    <Box className="w-4 h-4" />
                    <span>
                      {lang === 'fa'
                        ? 'ØªÙˆØ¶ÛŒØ­ Ù‡Ù…ÙˆÙ† Ù…Ø³Ø¦Ù„Ù‡ Ø¨Ø§ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ (Û³Ø¨Ø¹Ø¯ÛŒ)'
                        : 'Explain This Problem with 3D Cantina Pigeon'}
                    </span>
                  </button>

                  <ReportIssueButton
                    lang={lang}
                    kind="formula-solver"
                    target={`solver-${solverResult.finalAnswerLatex?.length ?? 0}`}
                    context={JSON.stringify({ final: solverResult.finalAnswerLatex, steps: solverResult.steps?.length })}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: GOOGLE AI STUDIO SIMULATION & PYTHON CODE EXECUTION           */}
      {/* ===================================================================== */}
      {activeTab === 'simulation' && (
        <div className="space-y-6">
          {/* Discipline Selector Pills */}
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl glass-surface">
            {[
              { id: 'control', labelFa: 'Ø³ÛŒØ³ØªÙ…â€ŒÙ‡Ø§ÛŒ Ú©Ù†ØªØ±Ù„ Ùˆ Ø¨Ø±Ù‚ (Control & Servos)', labelEn: 'Control & Electrical' },
              { id: 'mechanics', labelFa: 'Ù…Ù‚Ø§ÙˆÙ…Øª Ù…ØµØ§Ù„Ø­ Ùˆ Ø®Ù…Ø´ ØªÛŒØ±Ù‡Ø§ (Beam Mechanics)', labelEn: 'Beam Mechanics' },
              { id: 'fluids', labelFa: 'Ù…Ú©Ø§Ù†ÛŒÚ© Ø³ÛŒØ§Ù„Ø§Øª Ùˆ Ø§ØµØ·Ú©Ø§Ú© Ù„ÙˆÙ„Ù‡â€ŒÙ‡Ø§ (Fluid Dynamics)', labelEn: 'Fluid Dynamics' },
              { id: 'algorithms', labelFa: 'Ù‚Ø¶ÛŒÙ‡ Ù…Ø³ØªØ± Ùˆ ØªØ­Ù„ÛŒÙ„ Ø§Ù„Ú¯ÙˆØ±ÛŒØªÙ… (Algorithms)', labelEn: 'Algorithm Complexity' },
            ].map((disc) => (
              <button
                key={disc.id}
                type="button"
                onClick={() => {
                  setSimDiscipline(disc.id as any);
                  setSimResult(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  simDiscipline === disc.id
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {lang === 'fa' ? disc.labelFa : disc.labelEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Control Panel & Parameters */}
            <div className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-sky-500" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? 'ØªÙ†Ø¸ÛŒÙ… Ù¾Ø§Ø±Ø§Ù…ØªØ±Ù‡Ø§ÛŒ ÙÛŒØ²ÛŒÚ©ÛŒ Ø³ÛŒØ³ØªÙ…' : 'System Physical Parameters'}
                  </h3>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  NumPy / SciPy
                </span>
              </div>

              {/* Dynamic Parameter Sliders by Discipline */}
              {simDiscipline === 'control' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'ÙØ±Ú©Ø§Ù†Ø³ Ø·Ø¨ÛŒØ¹ÛŒ (Ï‰_n)' : 'Natural Frequency (omega_n)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simControlParams.omega_n} rad/s</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="15"
                      step="0.5"
                      value={simControlParams.omega_n}
                      onChange={(e) => setSimControlParams({ ...simControlParams, omega_n: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ø¶Ø±ÛŒØ¨ Ù…ÛŒØ±Ø§ÛŒÛŒ (Î¶)' : 'Damping Ratio (zeta)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">
                        {simControlParams.zeta} {simControlParams.zeta < 1 ? '(Ø²ÛŒØ±Ù…ÛŒØ±Ø§)' : '(Ø¨ÛŒØ´â€ŒÙ…ÛŒØ±Ø§)'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.5"
                      step="0.05"
                      value={simControlParams.zeta}
                      onChange={(e) => setSimControlParams({ ...simControlParams, zeta: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ø¨Ù‡Ø±Ù‡ Ø­Ù„Ù‚Ù‡ Ù¾ÛŒØ´Ø±Ùˆ (K)' : 'DC Loop Gain (K)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simControlParams.K}</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="10"
                      step="0.5"
                      value={simControlParams.K}
                      onChange={(e) => setSimControlParams({ ...simControlParams, K: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {simDiscipline === 'mechanics' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ø·ÙˆÙ„ Ø¯Ù‡Ø§Ù†Ù‡ ØªÛŒØ± (L)' : 'Beam Span (L)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simMechParams.L} m</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="12"
                      step="0.5"
                      value={simMechParams.L}
                      onChange={(e) => setSimMechParams({ ...simMechParams, L: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ø¨Ø§Ø± Ù…ØªÙ…Ø±Ú©Ø² ÙˆØ§Ø±Ø¯ Ø¨Ø± ØªÛŒØ± (P)' : 'Point Load (P)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simMechParams.P} kN</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="40"
                      step="2"
                      value={simMechParams.P}
                      onChange={(e) => setSimMechParams({ ...simMechParams, P: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ù…Ø¯ÙˆÙ„ ÛŒØ§Ù†Ú¯ Ù…ØµØ§Ù„Ø­ (E)' : 'Young Modulus (E)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simMechParams.E} GPa (ÙÙˆÙ„Ø§Ø¯)</span>
                    </div>
                    <input
                      type="range"
                      min="70"
                      max="210"
                      step="10"
                      value={simMechParams.E}
                      onChange={(e) => setSimMechParams({ ...simMechParams, E: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {simDiscipline === 'fluids' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ù‚Ø·Ø± Ù„ÙˆÙ„Ù‡ Ø§Ù†ØªÙ‚Ø§Ù„ (D)' : 'Pipe Diameter (D)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simFluidParams.D} m (100 mm)</span>
                    </div>
                    <input
                      type="range"
                      min="0.05"
                      max="0.4"
                      step="0.01"
                      value={simFluidParams.D}
                      onChange={(e) => setSimFluidParams({ ...simFluidParams, D: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ø¯Ø¨ÛŒ Ø­Ø¬Ù…ÛŒ Ø¬Ø±ÛŒØ§Ù† (Q)' : 'Volumetric Flow (Q)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{(simFluidParams.Q * 1000).toFixed(0)} L/s</span>
                    </div>
                    <input
                      type="range"
                      min="0.01"
                      max="0.2"
                      step="0.005"
                      value={simFluidParams.Q}
                      onChange={(e) => setSimFluidParams({ ...simFluidParams, Q: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {simDiscipline === 'algorithms' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'ØªØ¹Ø¯Ø§Ø¯ Ø²ÛŒØ±Ù…Ø³Ø¦Ù„Ù‡â€ŒÙ‡Ø§ (a)' : 'Subproblem Count (a)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simAlgoParams.a}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="8"
                      step="1"
                      value={simAlgoParams.a}
                      onChange={(e) => setSimAlgoParams({ ...simAlgoParams, a: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{lang === 'fa' ? 'Ø¶Ø±ÛŒØ¨ Ú©Ø§Ù‡Ø´ Ø§Ù†Ø¯Ø§Ø²Ù‡ (b)' : 'Divisor Factor (b)'}</span>
                      <span className="font-mono text-sky-600 dark:text-sky-400">{simAlgoParams.b}</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="6"
                      step="1"
                      value={simAlgoParams.b}
                      onChange={(e) => setSimAlgoParams({ ...simAlgoParams, b: Number(e.target.value) })}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? 'Ù‡Ø¯Ù Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø³ÙØ§Ø±Ø´ÛŒ (Ø§Ø®ØªÛŒØ§Ø±ÛŒ):' : 'Custom Engineering Objective (Optional):'}
                </label>
                <input
                  type="text"
                  value={simUserObjective}
                  onChange={(e) => setSimUserObjective(e.target.value)}
                  placeholder={
                    lang === 'fa'
                      ? 'Ù…Ø«Ù„Ø§Ù‹: Ø¨Ø±Ø±Ø³ÛŒ ÙØ±Ø§Ø¬Ù‡Ø´ Ú©Ù…ØªØ± Ø§Ø² Û±Û°Ùª Ø¨Ø§ Ø¬Ø¨Ø±Ø§Ù†â€ŒØ³Ø§Ø² Ù¾ÛŒØ´â€ŒÙØ§Ø²...'
                      : 'e.g., Target overshoot under 10% with lead compensation...'
                  }
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <button
                type="button"
                onClick={runSimulation}
                disabled={simLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-sky-600/25 transition-all cursor-pointer"
              >
                {simLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>
                  {simLoading
                    ? lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø§Ø¬Ø±Ø§ÛŒ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø²ÛŒ Ø¯Ø± Ú¯ÙˆÚ¯Ù„ Ø§Ø³ØªÙˆØ¯ÛŒÙˆ...' : 'Running Studio Simulation...'
                    : lang === 'fa' ? 'Ø§Ø¬Ø±Ø§ÛŒ Ø²Ù†Ø¯Ù‡ Ú©Ø¯Ù‡Ø§ÛŒ Ù¾Ø§ÛŒØªÙˆÙ† Ùˆ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø²ÛŒ' : 'Run Python Simulation & Plot'}
                </span>
              </button>

              {simError && (
                <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{simError}</span>
                </div>
              )}
            </div>

            {/* Simulation Results Display */}
            <div className="lg:col-span-7 glass-surface rounded-3xl p-6 min-h-[460px] space-y-6">
              {simLoading && (
                <div className="min-h-[380px] flex flex-col items-center justify-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'fa' ? 'Ø§Ø¬Ø±Ø§ÛŒ Ù…Ø­Ø§Ø³Ø¨Ø§Øª Ù…Ø§ØªØ±ÛŒØ³ÛŒ Ø¨Ø§ SciPy Ùˆ ØªØ±Ø³ÛŒÙ… Ù¾Ø§Ø³Ø® Ø¯ÛŒÙ†Ø§Ù…ÛŒÚ©ÛŒ...' : 'Computing state matrices & plotting dynamic curves...'}
                  </p>
                </div>
              )}

              {simResult && !simLoading && (
                <>
                  {/* Top Bar with Title & View Switch */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-800">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                        {simResult.systemTitle}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        Engine: Python 3.12 Â· NumPy Â· SciPy Signal
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 self-start">
                      {[
                        { id: 'response', labelFa: 'Ù†Ù…ÙˆØ¯Ø§Ø± Ù¾Ø§Ø³Ø®', labelEn: 'Response Curve' },
                        { id: 'code', labelFa: 'Ú©Ø¯ Ù¾Ø§ÛŒØªÙˆÙ†', labelEn: 'Python Code' },
                        { id: 'logs', labelFa: 'Ù„Ø§Ú¯ Ø®Ø±ÙˆØ¬ÛŒ', labelEn: 'Execution Log' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setSimViewMode(tab.id as any)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            simViewMode === tab.id
                              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {lang === 'fa' ? tab.labelFa : tab.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4 Performance Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {simResult.metrics.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-3 space-y-1"
                      >
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block line-clamp-1">{m.label}</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">{m.value}</span>
                          <span className="text-xs text-slate-500">{m.unit}</span>
                        </div>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 line-clamp-1">{m.note}</span>
                      </div>
                    ))}
                  </div>

                  {/* View 1: Response Plot & Equations */}
                  {simViewMode === 'response' && (
                    <div className="space-y-4">
                      {/* Mathematical Model Card */}
                      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {lang === 'fa' ? 'Ù…Ø¯Ù„ Ø±ÛŒØ§Ø¶ÛŒ Ùˆ ØªØ§Ø¨Ø¹ ØªØ¨Ø¯ÛŒÙ„ Ø³ÛŒØ³ØªÙ…:' : 'Mathematical Model & Transfer Function:'}
                        </span>
                        <div className="overflow-x-auto">
                          <LatexBlock latex={simResult.transferFunctionOrEquation} />
                        </div>
                      </div>

                      {/* Interactive SVG Plot */}
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-4 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                          <span>{simResult.plotYLabel}</span>
                          <span>{simResult.plotXLabel}</span>
                        </div>
                        {renderSvgPlot(simResult.plotPoints)}
                      </div>

                      {/* Stability & Poles */}
                      {simResult.stabilityAnalysis && (
                        <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 space-y-1.5">
                          <div className="flex items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-300">
                            <ShieldCheck className="w-4 h-4" />
                            <span>{lang === 'fa' ? 'Ø§Ø±Ø²ÛŒØ§Ø¨ÛŒ Ù¾Ø§ÛŒØ¯Ø§Ø±ÛŒ Ùˆ Ù‚Ø·Ø¨â€ŒÙ‡Ø§ÛŒ Ø³ÛŒØ³ØªÙ…:' : 'Stability & Poles Analysis:'}</span>
                          </div>
                          <LatexBlock latex={simResult.stabilityAnalysis.polesLatex} />
                          <p className="text-xs text-sky-900 dark:text-sky-200 font-medium mt-1">
                            {simResult.stabilityAnalysis.verdictFa}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* View 2: Python Code Editor */}
                  {simViewMode === 'code' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Python 3.12 Script</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(simResult.pythonCode)}
                          className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold cursor-pointer"
                        >
                          {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedCode ? (lang === 'fa' ? 'Ú©Ù¾ÛŒ Ø´Ø¯!' : 'Copied!') : (lang === 'fa' ? 'Ú©Ù¾ÛŒ Ú©Ø¯ Ù¾Ø§ÛŒØªÙˆÙ†' : 'Copy Code')}</span>
                        </button>
                      </div>
                      <pre className="p-4 rounded-2xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto border border-slate-800 leading-relaxed max-h-96">
                        {simResult.pythonCode}
                      </pre>
                    </div>
                  )}

                  {/* View 3: Execution Output Log */}
                  {simViewMode === 'logs' && (
                    <div className="space-y-2">
                      <span className="text-xs text-slate-500">Terminal Standard Output (stdout):</span>
                      <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-400 text-xs font-mono overflow-x-auto border border-slate-800 leading-relaxed max-h-96 whitespace-pre-wrap">
                        {simResult.executionOutput}
                      </pre>
                    </div>
                  )}

                  {/* Engineering Insights */}
                  {simResult.engineeringInsights && (
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200 space-y-1">
                      <span className="font-bold block">
                        {lang === 'fa' ? 'ðŸ’¡ Ø¨ÛŒÙ†Ø´ ÙÛŒØ²ÛŒÚ©ÛŒ Ùˆ ØªÙˆØµÛŒÙ‡ Ø¨Ù‡ÛŒÙ†Ù‡â€ŒØ³Ø§Ø²ÛŒ ØµÙ†Ø¹ØªÛŒ:' : 'ðŸ’¡ Engineering Insights & Optimization:'}
                      </span>
                      <p>{simResult.engineeringInsights}</p>
                      {simResult.practicalRecommendation && (
                        <p className="mt-1 font-semibold text-amber-800 dark:text-amber-300">
                          {simResult.practicalRecommendation}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: GOOGLE AI STUDIO MULTIMODAL SCHEMATIC ANALYZER                 */}
      {/* ===================================================================== */}
      {activeTab === 'schematics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Input Panel & Preset Schematics */}
            <div className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-sky-500" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? 'Ø§Ù†ØªØ®Ø§Ø¨ ÛŒØ§ Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ Ø¯ÛŒØ§Ú¯Ø±Ø§Ù… Ù…Ù‡Ù†Ø¯Ø³ÛŒ' : 'Select or Upload Schematic'}
                  </h3>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                  Multimodal Vision
                </span>
              </div>

              {/* 4 Authentic Engineering Preset Schematics */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? 'Ø´Ù…Ø§ØªÛŒÚ©â€ŒÙ‡Ø§ÛŒ Ø§Ø³ØªØ§Ù†Ø¯Ø§Ø±Ø¯ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ:' : 'Standard University Schematics:'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'mosfet_cs', cat: 'analog_circuit', labelFa: 'ØªÙ‚ÙˆÛŒØªâ€ŒÚ©Ù†Ù†Ø¯Ù‡ Ù…Ø§Ø³ÙØª (CS)', labelEn: 'MOSFET CS Amp' },
                    { key: 'free_body', cat: 'free_body', labelFa: 'Ø¯ÛŒØ§Ú¯Ø±Ø§Ù… Ø¬Ø³Ù… Ø¢Ø²Ø§Ø¯ ØªÛŒØ± (FBD)', labelEn: 'Beam FBD' },
                    { key: 'control_block', cat: 'control_block', labelFa: 'Ø³ÛŒØ³ØªÙ… ÙÛŒØ¯Ø¨Ú© Ùˆ Ù„ÛŒØ¯ (Control)', labelEn: 'Lead Feedback' },
                    { key: 'truss', cat: 'truss_structure', labelFa: 'Ø®Ø±Ù¾Ø§ÛŒ Ø¯ÙˆØ¨Ø¹Ø¯ÛŒ ÙˆØ§Ø±Ù† (Truss)', labelEn: 'Warren Truss' },
                  ].map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => {
                        setSchematicCategory(preset.cat as any);
                        setSchematicPresetKey(preset.key);
                        setSchematicImage(null);
                      }}
                      className={`p-2.5 rounded-xl text-xs font-semibold text-right transition-all cursor-pointer border ${
                        schematicPresetKey === preset.key && !schematicImage
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {lang === 'fa' ? preset.labelFa : preset.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Image Upload for User's Schematics */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? 'ÛŒØ§ Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ ØªØµÙˆÛŒØ± Ù…Ø¯Ø§Ø± / Ø¯ÛŒØ§Ú¯Ø±Ø§Ù… Ø®ÙˆØ¯ØªØ§Ù†:' : 'Or upload your circuit/diagram image:'}
                </label>
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-3 flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                    <ImagePlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>
                      {schematicImage
                        ? schematicImage.name
                        : lang === 'fa'
                        ? 'Ø§Ù†ØªØ®Ø§Ø¨ ØªØµÙˆÛŒØ± Ù…Ø¯Ø§Ø±ØŒ Ù†Ù‚Ø´Ù‡ ÛŒØ§ Ø¯ÛŒØ§Ú¯Ø±Ø§Ù… (PNG/JPG)'
                        : 'Choose schematic file (PNG/JPG)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSchematicImagePick(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                  {schematicImage && (
                    <button
                      type="button"
                      onClick={() => setSchematicImage(null)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Inquiry Prompt */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'fa' ? 'Ù¾Ø±Ø³Ø´ ÛŒØ§ Ù‡Ø¯Ù ØªØ­Ù„ÛŒÙ„ÛŒ Ø§Ø² Ø§ÛŒÙ† Ø¯ÛŒØ§Ú¯Ø±Ø§Ù…:' : 'Analysis Target / Inquiry:'}
                </label>
                <textarea
                  rows={3}
                  value={schematicPrompt}
                  onChange={(e) => setSchematicPrompt(e.target.value)}
                  placeholder={
                    lang === 'fa'
                      ? 'Ù…Ø«Ù„Ø§Ù‹: Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ù…Ø¹Ø§Ø¯Ù„Ø§Øª KCLØŒ Ù…Ø­Ø§Ø³Ø¨Ù‡ Ø¨Ù‡Ø±Ù‡ ÙˆÙ„ØªØ§Ú˜ Ø³ÛŒÚ¯Ù†Ø§Ù„ Ú©ÙˆÚ†Ú© Ùˆ Ø¨Ø±Ø±Ø³ÛŒ Ø§Ø«Ø± Ù…ÛŒÙ„Ø±...'
                      : 'e.g. Extract KCL equations, compute gain, and check Miller capacitor effect...'
                  }
                  className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <button
                type="button"
                onClick={runSchematicAnalysis}
                disabled={schematicLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-700 hover:to-sky-700 disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
              >
                {schematicLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Network className="w-4 h-4" />}
                <span>
                  {schematicLoading
                    ? lang === 'fa' ? 'ØªØ­Ù„ÛŒÙ„ Ú†Ù†Ø¯ÙˆØ¬Ù‡ÛŒ Ø¨Ø§ Ø¨ÛŒÙ†Ø§ÛŒÛŒ Ù…Ø§Ø´ÛŒÙ† Ú¯ÙˆÚ¯Ù„ Ø§Ø³ØªÙˆØ¯ÛŒÙˆ...' : 'Analyzing Schematic with Gemini Vision...'
                    : lang === 'fa' ? 'ØªØ­Ù„ÛŒÙ„ Ú†Ù†Ø¯ÙˆØ¬Ù‡ÛŒ Ù…Ø¯Ø§Ø± Ùˆ Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ù…Ø¹Ø§Ø¯Ù„Ø§Øª' : 'Analyze Schematic & Extract Equations'}
                </span>
              </button>

              {schematicError && (
                <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{schematicError}</span>
                </div>
              )}
            </div>

            {/* Results Display */}
            <div className="lg:col-span-7 glass-surface rounded-3xl p-6 min-h-[460px] space-y-6">
              {schematicLoading && (
                <div className="min-h-[380px] flex flex-col items-center justify-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'fa' ? 'ØªØ´Ø®ÛŒØµ Ú¯Ø±Ù‡â€ŒÙ‡Ø§ØŒ Ø§Ù„Ù…Ø§Ù†â€ŒÙ‡Ø§ Ùˆ Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ø­Ø§Ù„Øª Ø¨Ø§ Gemini Vision...' : 'Detecting circuit nodes, elements & state equations...'}
                  </p>
                </div>
              )}

              {schematicResult && !schematicLoading && (
                <>
                  <div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      {schematicResult.category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                      {schematicResult.schematicTitle}
                    </h3>
                  </div>

                  {/* Detected Nodes / Loops Chips */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      {lang === 'fa' ? 'Ú¯Ø±Ù‡â€ŒÙ‡Ø§ Ùˆ Ø§Ù„Ù…Ø§Ù†â€ŒÙ‡Ø§ÛŒ Ø´Ù†Ø§Ø³Ø§ÛŒÛŒ Ø´Ø¯Ù‡ Ø¯Ø± Ù†Ù‚Ø´Ù‡:' : 'Identified Schematic Nodes & Components:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {schematicResult.detectedNodesAndLoops.map((node, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        >
                          {node}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Governing Physical Equations */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {lang === 'fa' ? 'Ù…Ø¹Ø§Ø¯Ù„Ø§Øª Ø­Ø§Ú©Ù… Ø¨Ø± Ù…Ø¯Ø§Ø± (Ù‚ÙˆØ§Ù†ÛŒÙ† ÙÛŒØ²ÛŒÚ©ÛŒ KCL / KVL):' : 'Governing Physical Equations:'}
                    </h4>
                    {schematicResult.governingEquations.map((eq, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          <span>{eq.name}</span>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {eq.physicalLaw}
                          </span>
                        </div>
                        <LatexBlock latex={eq.latex} />
                        <p className="text-xs text-slate-600 dark:text-slate-400">{eq.description}</p>
                      </div>
                    ))}
                  </div>

                  {/* Transfer Function / State Space Box */}
                  {schematicResult.stateSpaceOrTransferFunction && (
                    <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-950 dark:text-indigo-100 space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        {lang === 'fa' ? 'Ø±Ø§Ø¨Ø·Ù‡ ØªØ­Ù„ÛŒÙ„ÛŒ Ù†Ù‡Ø§ÛŒÛŒ / ØªØ§Ø¨Ø¹ ØªØ¨Ø¯ÛŒÙ„ Ø³ÛŒØ³ØªÙ…:' : 'Final Analytical Transfer Function:'}
                      </span>
                      <LatexBlock latex={schematicResult.stateSpaceOrTransferFunction} />
                    </div>
                  )}

                  {/* Step by Step Derivation */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {lang === 'fa' ? 'Ù…Ø±Ø§Ø­Ù„ Ø§Ø«Ø¨Ø§Øª Ùˆ Ø­Ù„ Ù…Ø±Ø­Ù„Ù‡â€ŒØ¨Ù‡â€ŒÙ…Ø±Ø­Ù„Ù‡:' : 'Derivation Steps:'}
                    </h4>
                    {schematicResult.stepByStepDerivation.map((st) => (
                      <div
                        key={st.stepNumber}
                        className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 space-y-1.5"
                      >
                        <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                          {lang === 'fa' ? `Ú¯Ø§Ù… ${st.stepNumber}: ${st.title}` : `Step ${st.stepNumber}: ${st.title}`}
                        </span>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{st.explanation}</p>
                        <LatexBlock latex={st.latex} />
                      </div>
                    ))}
                  </div>

                  {/* Design Rule Checks */}
                  {schematicResult.designRuleChecks && (
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                        {lang === 'fa' ? 'Ø¨Ø±Ø±Ø³ÛŒ Ù‚ÙˆØ§Ø¹Ø¯ Ø·Ø±Ø§Ø­ÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ (Design Rule Check):' : 'Design Rule Checks (DRC):'}
                      </span>
                      <div className="space-y-1.5">
                        {schematicResult.designRuleChecks.map((drc, i) => (
                          <div
                            key={i}
                            className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                              drc.status === 'pass'
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                                : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                            }`}
                          >
                            <span className="font-semibold">{drc.component}</span>
                            <span>{drc.message}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verdict & Optimization */}
                  <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs sm:text-sm">
                    <span className="font-bold text-slate-900 dark:text-white block">
                      {lang === 'fa' ? 'Ø¬Ù…Ø¹â€ŒØ¨Ù†Ø¯ÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ùˆ Ù¾ÛŒØ´Ù†Ù‡Ø§Ø¯ Ø¨Ù‡ÛŒÙ†Ù‡â€ŒØ³Ø§Ø²ÛŒ:' : 'Engineering Verdict & Advice:'}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300">{schematicResult.finalEngineeringVerdict}</p>
                    {schematicResult.optimizationAdvice && (
                      <p className="text-sky-700 dark:text-sky-300 font-semibold mt-1">
                        {schematicResult.optimizationAdvice}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: FEYNMAN AI (ORIGINAL)                                          */}
      {/* ===================================================================== */}
      {activeTab === 'feynman' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAskFeynman} className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'fa' ? 'Ù…ÙÙ‡ÙˆÙ… Ø¹Ù„Ù…ÛŒ Ù…ÙˆØ±Ø¯ Ù†Ø¸Ø± Ø¨Ø±Ø§ÛŒ Ø¯Ø±Ú© Ø´Ù‡ÙˆØ¯ÛŒ' : 'Feynman Conceptual Topic'}
            </h3>

            <input
              type="text"
              value={feynmanTopic}
              onChange={(e) => setFeynmanTopic(e.target.value)}
              placeholder={
                lang === 'fa'
                  ? 'Ù…ÙÙ‡ÙˆÙ… Ù¾ÛŒÚ†ÛŒØ¯Ù‡ (Ù…Ø«Ù„Ø§Ù‹ ØªØ§Ù†Ø³ÙˆØ± ØªÙ†Ø´ØŒ ØªØ¨Ø¯ÛŒÙ„ ÙÙˆØ±ÛŒÙ‡ØŒ Ø¢Ù†ØªØ±ÙˆÙ¾ÛŒ...)'
                  : 'Enter complex topic (e.g., Stress tensor, Fourier transform...)'
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 p-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-2">
                {lang === 'fa' ? 'Ø³Ø·Ø­ Ø³Ø§Ø¯Ù‡â€ŒØ³Ø§Ø²ÛŒ Ùˆ ØªÙ…Ø«ÛŒÙ„:' : 'Target Audience Level:'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'child5', labelFa: 'Ú©ÙˆØ¯Ú© Ûµ Ø³Ø§Ù„Ù‡', labelEn: '5-Year Old' },
                  { id: 'highschool', labelFa: 'Ø¯Ø¨ÛŒØ±Ø³ØªØ§Ù†', labelEn: 'High School' },
                  { id: 'undergrad', labelFa: 'Ø¯Ø§Ù†Ø´Ø¬Ùˆ Ú©Ø§Ø±Ø´Ù†Ø§Ø³ÛŒ', labelEn: 'Undergraduate' },
                  { id: 'researcher', labelFa: 'Ù¾Ú˜ÙˆÙ‡Ø´Ú¯Ø± Ø§Ø±Ø´Ø¯', labelEn: 'Researcher' },
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setFeynmanLevel(lvl.id as any)}
                    className={`p-2 rounded-xl text-xs font-semibold text-center border transition-all cursor-pointer ${
                      feynmanLevel === lvl.id
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {lang === 'fa' ? lvl.labelFa : lvl.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={feynmanLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {feynmanLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>
                {feynmanLoading
                  ? lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø³Ø§Ø®Øª ØªÙ…Ø«ÛŒÙ„ Ø´Ù‡ÙˆØ¯ÛŒ...' : 'Formulating Intuition...'
                  : lang === 'fa' ? 'ØªÙˆØ¶ÛŒØ­ Ø¨Ù‡ Ø³Ø¨Ú© ÙØ§ÛŒÙ†Ù…Ù†' : 'Explain with Feynman Method'}
              </span>
            </button>

            {feynmanError && (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{feynmanError}</span>
              </div>
            )}
          </form>

          <div className="lg:col-span-7 glass-surface rounded-3xl p-6 min-h-[420px]">
            {!feynmanResult && !feynmanLoading && (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center text-center space-y-3 text-slate-500 dark:text-slate-400">
                <Sparkles className="w-10 h-10 text-sky-500/70" />
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {lang === 'fa' ? 'ØªÚ©Ù†ÛŒÚ© ÙØ§ÛŒÙ†Ù…Ù†: Ø§Ú¯Ø± Ù†ØªÙˆØ§Ù†ÛŒ Ø³Ø§Ø¯Ù‡ ØªÙˆØ¶ÛŒØ­ Ø¯Ù‡ÛŒØŒ Ø¢Ù† Ø±Ø§ Ù†ÙÙ‡Ù…ÛŒØ¯Ù‡â€ŒØ§ÛŒ' : 'Feynman Technique: Real Understanding is Simple'}
                </h4>
                <p className="text-sm max-w-md">
                  {lang === 'fa'
                    ? 'Ù‡Ø± Ù…ÙÙ‡ÙˆÙ… Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø±Ø§ ÙˆØ§Ø±Ø¯ Ú©Ù†ÛŒØ¯ ØªØ§ Ø¨Ø§ ØªÙ…Ø«ÛŒÙ„â€ŒÙ‡Ø§ÛŒ Ù…Ù„Ù…ÙˆØ³ Ø²Ù†Ø¯Ú¯ÛŒ ÙˆØ§Ù‚Ø¹ÛŒ Ùˆ Ø¨Ø¯ÙˆÙ† Ø§ØµØ·Ù„Ø§Ø­Ø§Øª Ú¯ÛŒØ¬â€ŒÚ©Ù†Ù†Ø¯Ù‡ ØªØ¨ÛŒÛŒÙ† Ø´ÙˆØ¯.'
                    : 'Enter any engineering subject to receive vivid analogies and intuitive explanations stripped of jargon.'}
                </p>
              </div>
            )}

            {feynmanLoading && (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center space-y-3 text-slate-600 dark:text-slate-300">
                <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
                <p className="text-sm font-medium">
                  {lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ ÛŒØ§ÙØªÙ† Ø¨Ù‡ØªØ±ÛŒÙ† ØªÙ…Ø«ÛŒÙ„ ÙÛŒØ²ÛŒÚ©ÛŒ Ùˆ Ø­Ø°Ù Ù¾ÛŒÚ†ÛŒØ¯Ú¯ÛŒâ€ŒÙ‡Ø§ÛŒ ØºÛŒØ±Ø¶Ø±ÙˆØ±ÛŒ...' : 'Finding physical analogies and distilling core principles...'}
                </p>
              </div>
            )}

            {feynmanResult && !feynmanLoading && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {feynmanResult.title}
                  </h3>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 text-sky-950 dark:text-sky-100 space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                    {lang === 'fa' ? 'ØªÙ…Ø«ÛŒÙ„ Ú©Ù„ÛŒØ¯ÛŒ (Analogy):' : 'Key Real-World Analogy:'}
                  </span>
                  <p className="text-sm sm:text-base font-medium">{feynmanResult.analogy}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {lang === 'fa' ? 'ØªÙˆØ¶ÛŒØ­ Ù…ÙÙ‡ÙˆÙ…ÛŒ Ø¨Ø¯ÙˆÙ† Ø§ØµØ·Ù„Ø§Ø­Ø§Øª Ù¾ÛŒÚ†ÛŒØ¯Ù‡:' : 'Conceptual Explanation:'}
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {feynmanResult.simpleExplanation}
                  </p>
                </div>

                {feynmanResult.keyFormulaLatex && (
                  <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                      {lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„ Ø§ØµÙ„ÛŒ Ù…Ø±ØªØ¨Ø·:' : 'Core Associated Formula:'}
                    </span>
                    <LatexBlock latex={feynmanResult.keyFormulaLatex} />
                  </div>
                )}

                {feynmanResult.commonMisconception && (
                  <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs sm:text-sm text-rose-900 dark:text-rose-200">
                    <span className="font-bold block mb-1">
                      {lang === 'fa' ? 'âš ï¸ Ø¨Ø§ÙˆØ± ØºÙ„Ø· Ù…ØªØ¯Ø§ÙˆÙ„ Ø¨ÛŒÙ† Ø¯Ø§Ù†Ø´Ø¬ÙˆÛŒØ§Ù†:' : 'âš ï¸ Common Student Misconception:'}
                    </span>
                    <p>{feynmanResult.commonMisconception}</p>
                  </div>
                )}

                {feynmanResult.selfCheckQuestion && (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                    <span className="font-bold block mb-1">
                      {lang === 'fa' ? 'ðŸŽ¯ Ù¾Ø±Ø³Ø´ Ø®ÙˆØ¯Ø¢Ø²Ù…Ø§ÛŒÛŒ Ø¨Ø±Ø§ÛŒ Ø³Ù†Ø¬Ø´ Ø¯Ø±Ú© Ø¹Ù…ÛŒÙ‚:' : 'ðŸŽ¯ Self-Check Comprehension Question:'}
                    </span>
                    <p>{feynmanResult.selfCheckQuestion}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: PDF SLIDE & NOTE EXTRACTOR (ORIGINAL)                         */}
      {/* ===================================================================== */}
      {activeTab === 'pdf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 glass-surface rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'fa' ? 'Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ Ø§Ø³Ù„Ø§ÛŒØ¯ ÛŒØ§ Ù…ØªÙ† Ø¬Ø²ÙˆÙ‡' : 'Upload Slides or Paste Notes'}
            </h3>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setPdfDragOver(true);
              }}
              onDragLeave={() => setPdfDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setPdfDragOver(false);
                handleProcessPdfFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                pdfDragOver
                  ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/30'
                  : 'border-slate-300 dark:border-slate-700 hover:border-sky-400'
              }`}
            >
              <label className="flex flex-col items-center justify-center space-y-2 cursor-pointer">
                <FileUp className="w-8 h-8 text-sky-600 dark:text-sky-400" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {uploadedFile
                    ? `${uploadedFile.name} (${uploadedFile.sizeLabel})`
                    : lang === 'fa'
                    ? 'ÙØ§ÛŒÙ„ PDFØŒ Ø§Ø³Ù„Ø§ÛŒØ¯ ÛŒØ§ TXT Ø±Ø§ Ø§ÛŒÙ†Ø¬Ø§ Ø¨Ú©Ø´ÛŒØ¯'
                    : 'Drag & drop PDF, slides, or TXT file here'}
                </span>
                <span className="text-xs text-slate-500">
                  {lang === 'fa' ? 'ÛŒØ§ Ø¨Ø±Ø§ÛŒ Ø§Ù†ØªØ®Ø§Ø¨ ÙØ§ÛŒÙ„ Ú©Ù„ÛŒÚ© Ú©Ù†ÛŒØ¯' : 'or click to browse'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.pptx"
                  onChange={(e) => handleProcessPdfFile(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {lang === 'fa' ? 'ÛŒØ§ Ù…ØªÙ† Ø¬Ø²ÙˆÙ‡ Ø±Ø§ Ù…Ø³ØªÙ‚ÛŒÙ… Ù¾ÛŒØ³Øª Ú©Ù†ÛŒØ¯:' : 'Or paste lecture text directly:'}
              </label>
              <textarea
                rows={4}
                value={pastedNotes}
                onChange={(e) => setPastedNotes(e.target.value)}
                placeholder={
                  lang === 'fa'
                    ? 'Ù…ØªÙ† Ø§Ø³Ù„Ø§ÛŒØ¯Ù‡Ø§ ÛŒØ§ Ø¬Ø²ÙˆÙ‡ Ø¯Ø±Ø³ÛŒ Ø±Ø§ Ø§ÛŒÙ†Ø¬Ø§ Ù‚Ø±Ø§Ø± Ø¯Ù‡ÛŒØ¯...'
                    : 'Paste slide transcripts or notes here...'
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <button
              type="button"
              onClick={handleExtractPdf}
              disabled={pdfLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
              <span>
                {pdfLoading
                  ? lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø§Ø³Ù„Ø§ÛŒØ¯ Ùˆ Ø³Ø§Ø®Øª ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øª...' : 'Extracting Slides & Generating Cards...'
                  : lang === 'fa' ? 'Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø®Ù„Ø§ØµÙ‡ØŒ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ùˆ Ø³ÙˆØ§Ù„Ø§Øª' : 'Extract Summary, Formulas & Exam QA'}
              </span>
            </button>

            {pdfError && (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pdfError}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 glass-surface rounded-3xl p-6 min-h-[420px]">
            {!pdfResult && !pdfLoading && (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center text-center space-y-3 text-slate-500 dark:text-slate-400">
                <FileUp className="w-10 h-10 text-sky-500/70" />
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {lang === 'fa' ? 'Ø¢Ù…Ø§Ø¯Ù‡ Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ø®ÙˆØ¯Ú©Ø§Ø± Ø§Ø³Ù„Ø§ÛŒØ¯Ù‡Ø§ÛŒ Ø¯Ø±Ø³ÛŒ' : 'Ready to Extract Lecture Slides'}
                </h4>
                <p className="text-sm max-w-md">
                  {lang === 'fa'
                    ? 'ÙØ§ÛŒÙ„ Ø§Ø³Ù„Ø§ÛŒØ¯ Ø¯Ø±Ø³ Ø±Ø§ Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ Ú©Ù†ÛŒØ¯ ØªØ§ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Ø®Ù„Ø§ØµÙ‡ Ù…ÙÙ‡ÙˆÙ…ÛŒØŒ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ÛŒ Ú©Ù„ÛŒØ¯ÛŒØŒ ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øªâ€ŒÙ‡Ø§ Ùˆ Ù†Ù…ÙˆÙ†Ù‡ Ø³ÙˆØ§Ù„Ø§Øª Ø§Ù…ØªØ­Ø§Ù†ÛŒ Ø±Ø§ Ø§Ø³ØªØ®Ø±Ø§Ø¬ Ú©Ù†Ø¯.'
                    : 'Upload your lecture slide deck to automatically extract key concepts, formulas, active-recall flashcards, and exam questions.'}
                </p>
              </div>
            )}

            {pdfLoading && (
              <div className="h-full min-h-[360px] flex flex-col items-center justify-center space-y-3 text-slate-600 dark:text-slate-300">
                <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
                <p className="text-sm font-medium">
                  {lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ ØªØ­Ù„ÛŒÙ„ Ù…ØªÙ† Ø§Ø³Ù„Ø§ÛŒØ¯Ù‡Ø§ Ùˆ Ø§Ø³ØªØ®Ø±Ø§Ø¬ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ùˆ Ø³ÙˆØ§Ù„Ø§Øª...' : 'Parsing slides, isolating mathematical expressions and synthesizing flashcards...'}
                </p>
              </div>
            )}

            {pdfResult && !pdfLoading && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {pdfResult.documentTitle}
                    </h3>
                  </div>

                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 self-start">
                    {[
                      { id: 'summary', labelFa: 'Ø®Ù„Ø§ØµÙ‡ Ùˆ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§', labelEn: 'Summary & Formulas' },
                      { id: 'flashcards', labelFa: `ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øªâ€ŒÙ‡Ø§ (${pdfResult.flashcards.length})`, labelEn: `Cards (${pdfResult.flashcards.length})` },
                      { id: 'exam', labelFa: `Ù†Ù…ÙˆÙ†Ù‡ Ø³ÙˆØ§Ù„ (${pdfResult.examQuestions.length})`, labelEn: `Exam (${pdfResult.examQuestions.length})` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPdfViewTab(tab.id as any)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                          pdfViewTab === tab.id
                            ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {lang === 'fa' ? tab.labelFa : tab.labelEn}
                      </button>
                    ))}
                  </div>
                </div>

                {pdfViewTab === 'summary' && (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {pdfResult.summary}
                    </p>

                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        {lang === 'fa' ? 'Ù…ÙØ§Ù‡ÛŒÙ… Ú©Ù„ÛŒØ¯ÛŒ Ø§Ø³ØªØ®Ø±Ø§Ø¬â€ŒØ´Ø¯Ù‡:' : 'Extracted Key Concepts:'}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {pdfResult.keyConcepts.map((kc, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 text-xs font-medium rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800"
                          >
                            {kc}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        {lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ÛŒ Ù…Ù‡Ù… Ø§ÛŒÙ† Ø¬Ù„Ø³Ù‡:' : 'Essential Formulas:'}
                      </span>
                      <div className="grid grid-cols-1 gap-2.5">
                        {pdfResult.keyFormulas.map((kf, i) => (
                          <div
                            key={i}
                            className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-1"
                          >
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{kf.name}</span>
                            <LatexBlock latex={kf.latex} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {pdfViewTab === 'flashcards' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {lang === 'fa' ? 'ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øªâ€ŒÙ‡Ø§ÛŒ Ø§Ø³ØªØ§Ù†Ø¯Ø§Ø±Ø¯ Ø¢Ø²Ù…ÙˆÙ† ÙØ¹Ø§Ù„' : 'Active Recall Study Flashcards'}
                      </span>
                      <button
                        type="button"
                        onClick={handleExportFlashcards}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{lang === 'fa' ? 'Ø§Ù†ØªÙ‚Ø§Ù„ Ø¨Ù‡ Ø¬Ø¹Ø¨Ù‡ Ù„Ø§ÛŒØªÙ†Ø±' : 'Export to Leitner Box'}</span>
                      </button>
                    </div>

                    {importedFlashcardsBanner && (
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 font-medium">
                        {lang === 'fa'
                          ? 'âœ“ ÙÙ„Ø´â€ŒÚ©Ø§Ø±Øªâ€ŒÙ‡Ø§ Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø¨Ù‡ Ø¬Ø¹Ø¨Ù‡ Ù„Ø§ÛŒØªÙ†Ø± Ø´Ù…Ø§ Ø§ÙØ²ÙˆØ¯Ù‡ Ø´Ø¯Ù†Ø¯!'
                          : 'âœ“ Flashcards successfully imported into your Leitner Box!'}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {pdfResult.flashcards.map((fc, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 space-y-2 flex flex-col justify-between"
                        >
                          <div>
                            <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 block mb-1">
                              {lang === 'fa' ? `Ú©Ø§Ø±Øª ${i + 1}` : `Card ${i + 1}`}
                            </span>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">{fc.front}</p>
                          </div>
                          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                            <p>{fc.back}</p>
                            {fc.formulaLatex && (
                              <div className="mt-1">
                                <LatexBlock latex={fc.formulaLatex} />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {pdfViewTab === 'exam' && (
                  <div className="space-y-3">
                    {pdfResult.examQuestions.map((eq, idx) => {
                      const shown = !!revealedAnswers[idx];
                      return (
                        <div key={idx} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>
                              {lang === 'fa' ? `Ø³ÙˆØ§Ù„ ${idx + 1}` : `Question ${idx + 1}`} Â· {eq.difficulty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{shown ? (lang === 'fa' ? 'Ù¾Ù†Ù‡Ø§Ù† Ú©Ø±Ø¯Ù† Ù¾Ø§Ø³Ø®' : 'Hide Answer') : (lang === 'fa' ? 'Ù†Ù…Ø§ÛŒØ´ Ù¾Ø§Ø³Ø® ØªØ´Ø±ÛŒØ­ÛŒ' : 'Reveal Answer')}</span>
                            </button>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{eq.question}</p>
                          {shown && (
                            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-sm text-emerald-800 dark:text-emerald-200">
                              {eq.modelAnswer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: LIVE ACADEMIC RESEARCH & AI SYNTHESIZER                        */}
      {/* ===================================================================== */}
      {activeTab === 'research' && (
        <div className="space-y-6">
          <form onSubmit={handleRunLiveResearch} className="glass-surface rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                  <span>
                    {lang === 'fa'
                      ? 'Ø¬Ø³ØªØ¬ÙˆÛŒ Ø²Ù†Ø¯Ù‡ Ø¯Ø± Ù…Ù†Ø§Ø¨Ø¹ Ø¹Ù„Ù…ÛŒ Ø¬Ù‡Ø§Ù†ÛŒ + Ø¬Ù…Ø¹â€ŒØ¨Ù†Ø¯ÛŒ Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ'
                      : 'Live Global Academic Search + AI Synthesis'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {lang === 'fa'
                    ? 'Ù…ØªØµÙ„ Ø¨Ù‡ API Ø²Ù†Ø¯Ù‡ OpenAlex (Û²ÛµÛ°+ Ù…ÛŒÙ„ÛŒÙˆÙ† Ø§Ø«Ø±)ØŒ CrossrefØŒ ÙˆÛŒÚ©ÛŒâ€ŒÙ¾Ø¯ÛŒØ§ Ùˆ Û±Û² Ù¾Ø§ÛŒÚ¯Ø§Ù‡ Ù…Ø¹ØªØ¨Ø± Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ (arXiv, MIT OCW, Semantic Scholar, DOAJ, CORE, PubMed).'
                    : 'Connected live to OpenAlex (250M+ works), Crossref, Wikipedia, and 12 global academic repositories.'}
                </p>
              </div>
              <AiGeneratedBadge lang={lang} />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                <input
                  type="text"
                  value={researchQuery}
                  onChange={(e) => setResearchQuery(e.target.value)}
                  placeholder={lang === 'fa' ? 'Ù…ÙˆØ¶ÙˆØ¹ Ø¹Ù„Ù…ÛŒØŒ Ù†Ø§Ù… Ø¯Ø±Ø³ ÛŒØ§ Ú©Ù„ÛŒØ¯ÙˆØ§Ú˜Ù‡ Ø§Ù†Ú¯Ù„ÛŒØ³ÛŒ/ÙØ§Ø±Ø³ÛŒ...' : 'Enter engineering topic, theorem, or paper keyword...'}
                  className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <button
                type="submit"
                disabled={researchLoading}
                className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm shrink-0"
              >
                {researchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{researchLoading ? (lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø¬Ø³ØªØ¬Ùˆ Ùˆ ØªØ­Ù„ÛŒÙ„...' : 'Searching & Synthesizing...') : (lang === 'fa' ? 'Ø¬Ø³ØªØ¬Ùˆ Ùˆ Ø®Ù„Ø§ØµÙ‡â€ŒØ³Ø§Ø²ÛŒ AI' : 'Search & Synthesize')}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['Laplace Transform Control', 'Physics-Informed Neural Networks', 'Pressurized Water Reactor', 'CRISPR Gene Editing', 'Finite Element Analysis'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setResearchQuery(preset)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-sky-100 dark:hover:bg-sky-950/60 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer transition-colors"
                >
                  {preset}
                </button>
              ))}
            </div>
          </form>

          {researchSynthesis && (
            <div className="glass-surface rounded-3xl p-6 space-y-4 border-sky-200 dark:border-sky-800/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base sm:text-lg font-extrabold text-sky-800 dark:text-sky-300">
                  {researchSynthesis.headline}
                </h4>
                {researchData && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {researchData.sourcesQueried.join(' Â· ')}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {researchSynthesis.executiveSummary}
              </p>
              {researchSynthesis.keyFormulaLatex && (
                <div className="rounded-xl bg-slate-100/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 px-4 py-2.5">
                  <LatexBlock math={researchSynthesis.keyFormulaLatex} displayMode={true} className="text-sm my-0" />
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? 'ÛŒØ§ÙØªÙ‡â€ŒÙ‡Ø§ÛŒ Ú©Ù„ÛŒØ¯ÛŒ Ù¾Ú˜ÙˆÙ‡Ø´ÛŒ' : 'Key Research Findings'}
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4">
                    {researchSynthesis.keyFindings.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? 'Ù†Ù‚Ø´Ù‡ Ø±Ø§Ù‡ Ù¾ÛŒØ´Ù†Ù‡Ø§Ø¯ÛŒ Ù…Ø·Ø§Ù„Ø¹Ù‡' : 'Recommended Study Roadmap'}
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4">
                    {researchSynthesis.studyRoadmap.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {researchData && (
            <div className="space-y-4">
              {researchData.wikiSummary && (
                <div className="glass-surface rounded-2xl p-5 space-y-2 border-indigo-200/80 dark:border-indigo-800/60">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-indigo-800 dark:text-indigo-300">
                      ðŸ“š Wikipedia: {researchData.wikiSummary.title}
                    </span>
                    <a
                      href={researchData.wikiSummary.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{lang === 'fa' ? 'Ù…Ø´Ø§Ù‡Ø¯Ù‡ Ø¯Ø± ÙˆÛŒÚ©ÛŒâ€ŒÙ¾Ø¯ÛŒØ§' : 'Open Wikipedia'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {researchData.wikiSummary.extract}
                  </p>
                </div>
              )}

              {researchData.papers.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {researchData.papers.map((paper) => (
                    <div key={paper.id} className="glass-surface rounded-2xl p-4 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold">
                            {paper.source}
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {paper.year || 'â€”'} Â· {paper.citedByCount} {lang === 'fa' ? 'Ø§Ø³ØªÙ†Ø§Ø¯' : 'citations'}
                          </span>
                        </div>
                        <h5 className="text-sm font-bold text-slate-900 dark:text-white leading-snug" dir="ltr">
                          {paper.title}
                        </h5>
                        {paper.authors.length > 0 && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                            {paper.authors.join(', ')}
                          </p>
                        )}
                        {paper.abstractSnippet && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2" dir="ltr">
                            {paper.abstractSnippet}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <a
                          href={paper.openAccessPdfUrl || paper.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 text-center px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                        >
                          {paper.openAccessPdfUrl
                            ? lang === 'fa' ? 'Ø¯Ø§Ù†Ù„ÙˆØ¯ PDF Ø¢Ø²Ø§Ø¯' : 'Open Access PDF'
                            : lang === 'fa' ? 'Ø¨Ø§Ø² Ú©Ø±Ø¯Ù† Ù…Ù†Ø¨Ø¹' : 'Open Source'}
                        </a>
                        {paper.doi && (
                          <a
                            href={`https://doi.org/${paper.doi}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            DOI
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Direct 12-Platform Academic Connectors */}
          <div className="glass-surface rounded-3xl p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'fa' ? 'Ø§ØªØµØ§Ù„ Ù…Ø³ØªÙ‚ÛŒÙ… Ø¨Ù‡ Û±Û² Ù¾Ø§ÛŒÚ¯Ø§Ù‡ Ø¹Ù„Ù…ÛŒ Ùˆ Ø¯Ø§Ù†Ø´Ú¯Ø§Ù‡ÛŒ Ø¬Ù‡Ø§Ù†ÛŒ' : 'Direct Connectors to 12 Global Academic Repositories'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {ACADEMIC_PLATFORMS.map((plat) => (
                <a
                  key={plat.id}
                  href={plat.buildUrl(researchQuery || 'engineering', lang)}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/60 p-3 hover:border-sky-500 transition-all flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400">
                      {plat.name}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {lang === 'fa' ? plat.descFa : plat.descEn}
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 shrink-0 mt-0.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 7: TEMPLATES & PRESETS (CLAUDABLE STARTER PRESETS)                */}
      {/* ===================================================================== */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <ClaudableHub lang={lang} />
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 8: CANTINA PIGEON 3D AI PROBLEM EXPLAINER                         */}
      {/* ===================================================================== */}
      {activeTab === 'pigeon' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive 3D Cantina Pigeon & Problem Input */}
          <div className="lg:col-span-5 space-y-4">
            <CantinaPigeon3D
              lang={lang}
              mood={pigeonLoading ? 'thinking' : pigeonResult ? 'explaining' : 'idle'}
              scenes={pigeonScenes}
              autoPlayNonce={pigeonAutoPlayNonce}
              caption={
                pigeonResult?.openingQuip ||
                (lang === 'fa'
                  ? 'Ù…Ø³Ø¦Ù„Ù‡ Ø±Ùˆ Ø¨Ù†ÙˆÛŒØ³ ØªØ§ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ Ø¨Ù‡ ØµÙˆØ±Øª ÙˆÛŒØ¯ÛŒÙˆÛŒ Û³Ø¨Ø¹Ø¯ÛŒ Ø¨Ø±Ø§Øª ØªÙˆØ¶ÛŒØ­Ø´ Ø¨Ø¯Ù‡!'
                  : 'Enter any problem and 3D Cantina Pigeon will explain it in video mode!')
              }
            />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskPigeon();
              }}
              className="glass-surface rounded-3xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {lang === 'fa' ? 'Ù…Ø³Ø¦Ù„Ù‡â€ŒØ§ÛŒ Ú©Ù‡ Ù…ÛŒâ€ŒØ®ÙˆØ§ÛŒ Ú©Ø¨ÙˆØªØ± ØªÙˆØ¶ÛŒØ­ Ø¨Ø¯Ù‡:' : 'Problem for Cantina Pigeon to Explain:'}
                </label>
                {solverProblem.trim() && (
                  <button
                    type="button"
                    onClick={() => setPigeonProblem(solverProblem)}
                    className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    {lang === 'fa' ? 'Ø§Ø³ØªÙØ§Ø¯Ù‡ Ø§Ø² Ù‡Ù…ÙˆÙ† Ù…Ø³Ø¦Ù„Ù‡ Ø­Ù„â€ŒÚ©Ù†' : 'Use Solver Problem'}
                  </button>
                )}
              </div>

              <textarea
                rows={4}
                value={pigeonProblem}
                onChange={(e) => setPigeonProblem(e.target.value)}
                placeholder={
                  lang === 'fa'
                    ? 'ØµÙˆØ±Øª Ù…Ø³Ø¦Ù„Ù‡ØŒ ÙØ±Ù…ÙˆÙ„ ÛŒØ§ Ø³ÙˆØ§Ù„ Ø§Ù…ØªØ­Ø§Ù†ÛŒ Ø±Ùˆ Ø§ÛŒÙ†Ø¬Ø§ Ø¨Ù†ÙˆÛŒØ³...'
                    : 'Paste your engineering or math problem here...'
                }
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />

              <button
                type="submit"
                disabled={pigeonLoading || !pigeonProblem.trim()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-sky-600 to-fuchsia-600 hover:from-sky-500 hover:to-fuchsia-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                {pigeonLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>
                  {pigeonLoading
                    ? lang === 'fa'
                      ? 'Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ Ø¯Ø§Ø±Ù‡ ÙÚ©Ø± Ù…ÛŒâ€ŒÚ©Ù†Ù‡...'
                      : 'Cantina Pigeon is thinking...'
                    : lang === 'fa'
                    ? 'ØªÙˆØ¶ÛŒØ­ Ø¨Ø¯Ù‡ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§!'
                    : 'Explain it, Cantina Pigeon!'}
                </span>
              </button>

              {pigeonError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{pigeonError}</span>
                </div>
              )}
            </form>
          </div>

          {/* Right: Pigeon Explanation Output */}
          <div className="lg:col-span-7 glass-surface rounded-3xl p-6 space-y-5 min-h-[420px]">
            {!pigeonResult && !pigeonLoading && (
              <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center space-y-3 text-slate-500 dark:text-slate-400">
                <Box className="w-12 h-12 text-sky-500/60" />
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {lang === 'fa'
                    ? 'Ù‡ÙˆØ´ Ù…ØµÙ†ÙˆØ¹ÛŒ Û³Ø¨Ø¹Ø¯ÛŒ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ (Cantina Pigeon Meme AI)'
                    : 'Cantina Pigeon 3D Meme AI Tutor'}
                </h3>
                <p className="text-xs sm:text-sm max-w-md leading-relaxed">
                  {lang === 'fa'
                    ? 'Ù…Ø³Ø¦Ù„Ù‡â€ŒØª Ø±Ùˆ Ø³Ù…Øª Ø±Ø§Ø³Øª Ø¨Ù†ÙˆÛŒØ³ (ÛŒØ§ Ø§Ø² ØªØ¨ Ø­Ù„ ÙØ±Ù…ÙˆÙ„ Ø¯Ú©Ù…Ù‡ Â«ØªÙˆØ¶ÛŒØ­ Ù‡Ù…ÙˆÙ† Ù…Ø³Ø¦Ù„Ù‡ Ø¨Ø§ Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§Â» Ø±Ùˆ Ø¨Ø²Ù†) ØªØ§ Ø¨Ø§ Ù„Ø­Ù† Ù…ÛŒÙ… Ú©Ø¨ÙˆØªØ± Ú©Ø§Ù†ØªÛŒÙ†Ø§ Ùˆ Ø´Ú©Ù„ Û³Ø¨Ø¹Ø¯ÛŒ Ù…ØªØ­Ø±Ú© Ø¨Ø±Ø§Øª Ú¯Ø§Ù…â€ŒØ¨Ù‡â€ŒÚ¯Ø§Ù… Ø¨Ø§Ø²Ø´ Ú©Ù†Ù‡.'
                    : 'Enter any problem or click "Explain This Problem" from Formula Solver to get a step-by-step Cantina Pigeon 3D explanation.'}
                </p>
              </div>
            )}

            {pigeonLoading && (
              <div className="h-full min-h-[340px] flex flex-col items-center justify-center gap-3 text-sky-600 dark:text-sky-400">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-sm font-bold">
                  {lang === 'fa' ? 'Ø¨ÙˆÙ‚ Ø¨ÙˆÙ‚! Ú©Ø¨ÙˆØªØ± Ø¯Ø§Ø±Ù‡ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ Ø±Ùˆ Ù…ÛŒâ€ŒÚ†ÛŒÙ†Ù‡...' : 'Coo-coo! Crunching the equations...'}
                </span>
              </div>
            )}

            {pigeonResult && !pigeonLoading && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 text-xs font-extrabold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Cantina Pigeon 3D Video AI</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPigeonAutoPlayNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-fuchsia-600 text-white text-xs font-bold cursor-pointer shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'fa' ? 'Ù¾Ø®Ø´ Ù…Ø¬Ø¯Ø¯ ÙˆÛŒØ¯ÛŒÙˆ' : 'Replay Video'}
                    </span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-xs sm:text-sm font-bold text-sky-900 dark:text-sky-200">
                  {pigeonResult.openingQuip}
                </div>

                <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {lang === 'fa' ? 'Ø®Ù„Ø§ØµÙ‡ Ø³Ø±ÛŒØ¹ Ú©Ø¨ÙˆØªØ±ÛŒ:' : 'Pigeon TL;DR:'}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {pigeonResult.tldr}
                  </p>
                </div>

                <div className="space-y-3">
                  {pigeonResult.stepByStepExplanation.map((st, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-sky-600 dark:text-sky-400">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{st.stepTitle}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {st.pigeonExplanation}
                      </p>
                      {st.latex && (
                        <div className="overflow-x-auto py-1">
                          <LatexBlock latex={st.latex} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {pigeonResult.keyFormulaLatex && (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {lang === 'fa' ? 'ÙØ±Ù…ÙˆÙ„ Ø·Ù„Ø§ÛŒÛŒ Ù…Ø³Ø¦Ù„Ù‡:' : 'Key Formula:'}
                    </span>
                    <div className="overflow-x-auto">
                      <LatexBlock latex={pigeonResult.keyFormulaLatex} />
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                  {pigeonResult.examTrap}
                </div>

                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 italic">
                  {pigeonResult.closingQuip}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

