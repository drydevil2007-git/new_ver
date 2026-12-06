'use client';
import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Send,
  Volume2,
  ClipboardList,
  TrendingUp,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Lang } from '../types/app';
import { LatexBlock } from './MathRenderer';
import { unlockPigeonAudio } from './CantinaPigeon3D';

interface PdfChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citedSection?: string;
  formulas?: string[];
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topicTag: string;
}

interface LearningStats {
  totalAnswered: number;
  totalCorrect: number;
  weakTopics: Record<string, { wrong: number; total: number }>;
}

interface PdfChatAndQuizPanelProps {
  lang: Lang;
  fileName: string;
  notesText: string;
  onSpeakText: (text: string) => void;
}

const STATS_KEY = 'dy_learning_stats_v1';

function loadLearningStats(): LearningStats {
  if (typeof window === 'undefined') {
    return { totalAnswered: 0, totalCorrect: 0, weakTopics: {} };
  }
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { totalAnswered: 0, totalCorrect: 0, weakTopics: {} };
}

export const PdfChatAndQuizPanel: React.FC<PdfChatAndQuizPanelProps> = ({
  lang,
  fileName,
  notesText,
  onSpeakText,
}) => {
  const [subTab, setSubTab] = useState<'chat' | 'quiz' | 'analytics'>('chat');

  // PDF Chat state
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<PdfChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // Smart Quiz state
  const [quizTopic, setQuizTopic] = useState(fileName || (lang === 'fa' ? 'مقاومت مصالح' : 'Mechanics of Materials'));
  const [quizCount, setQuizCount] = useState<5 | 10 | 20>(10);
  const [quizDifficulty, setQuizDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizTitle, setQuizTitle] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // Learning Analytics state
  const [stats, setStats] = useState<LearningStats>({ totalAnswered: 0, totalCorrect: 0, weakTopics: {} });

  useEffect(() => {
    setStats(loadLearningStats());
  }, []);

  useEffect(() => {
    if (fileName) setQuizTopic(fileName);
  }, [fileName]);

  const askPdf = async (customQ?: string) => {
    const q = (customQ ?? question).trim();
    if (!q || chatLoading) return;
    setQuestion('');
    const userMsg: PdfChatMessage = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/pdf-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: fileName || 'جزوه درسی',
          textContent: notesText,
          question: q,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
          lang,
        }),
      });
      const data = await res.json();
      const botMsg: PdfChatMessage = {
        id: `b-${Date.now()}`,
        role: 'assistant',
        text: data.answer || (lang === 'fa' ? 'پاسخی دریافت نشد.' : 'No response received.'),
        citedSection: data.citedSection,
        formulas: Array.isArray(data.formulas) ? data.formulas : [],
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'assistant',
          text: lang === 'fa' ? 'خطا در ارتباط با سرور چت جزوه.' : 'Failed to reach PDF chat service.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const generateQuiz = async (overrideTopic?: string, overrideCount?: 5 | 10 | 20) => {
    const targetTopic = (overrideTopic ?? quizTopic).trim() || fileName || 'مهندسی';
    const targetCount = overrideCount ?? quizCount;
    setQuizLoading(true);
    setSelectedAnswers({});
    setSubTab('quiz');

    try {
      const res = await fetch('/api/ai/pdf-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: fileName || targetTopic,
          textContent: notesText,
          topic: targetTopic,
          count: targetCount,
          difficulty: quizDifficulty,
          lang,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data?.questions)) {
        setQuizTitle(data.quizTitle || targetTopic);
        setQuestions(data.questions);
      }
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSelectOption = (q: QuizQuestion, optIdx: number) => {
    if (selectedAnswers[q.id] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));

    const isCorrect = optIdx === q.correctIndex;
    const tag = q.topicTag || (lang === 'fa' ? 'مباحث عمومی' : 'General');
    setStats((prev) => {
      const prevTag = prev.weakTopics[tag] || { wrong: 0, total: 0 };
      const next: LearningStats = {
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        weakTopics: {
          ...prev.weakTopics,
          [tag]: {
            wrong: prevTag.wrong + (isCorrect ? 0 : 1),
            total: prevTag.total + 1,
          },
        },
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const topWeaknesses = Object.entries(stats.weakTopics)
    .filter(([, v]) => v.wrong > 0)
    .sort((a, b) => b[1].wrong - a[1].wrong)
    .slice(0, 3);

  const accuracyPct =
    stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;

  const quickChips =
    lang === 'fa'
      ? ['فصل ۳ را خلاصه کن', 'تنش برشی را طبق این جزوه توضیح بده', 'نکات کلیدی امتحانی این جزوه چیست؟']
      : ['Summarize Chapter 3', 'Explain shear stress from these notes', 'What are the key exam traps?'];

  return (
    <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-4 border border-sky-500/20">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setSubTab('chat')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              subTab === 'chat'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{lang === 'fa' ? 'چت با جزوه' : 'Chat with PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              subTab === 'quiz'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>{lang === 'fa' ? 'آزمون‌ساز هوشمند' : 'Smart Quiz'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('analytics')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              subTab === 'analytics'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{lang === 'fa' ? 'تحلیل یادگیری (معلم خصوصی)' : 'Learning Analytics'}</span>
          </button>
        </div>

        {notesText.trim().length > 0 && (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            {lang === 'fa' ? `متن جزوه آماده است (${notesText.length} کاراکتر)` : `Notes ready (${notesText.length} chars)`}
          </span>
        )}
      </div>

      {/* 1. CHAT WITH PDF */}
      {subTab === 'chat' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => void askPdf(chip)}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 cursor-pointer transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="max-h-[320px] overflow-y-auto space-y-3 pr-1">
            {messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'جزوه یا PDF را در کادر بالا بارگذاری یا پیست کنید، سپس هر سوالی دارید اینجا بپرسید (مثلاً: «فصل ۳ را خلاصه کن» یا «تنش برشی را طبق این جزوه توضیح بده»).'
                  : 'Upload/paste your PDF notes above and ask any question here.'}
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl p-3.5 text-xs sm:text-sm space-y-2 ${
                    m.role === 'user'
                      ? 'bg-sky-600 text-white mr-8'
                      : 'bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 ml-4'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold opacity-75">
                      {m.role === 'user' ? (lang === 'fa' ? 'شما' : 'You') : lang === 'fa' ? 'استاد جزوه دانشیار' : 'DaneshYar PDF Tutor'}
                    </span>
                    {m.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => {
                          unlockPigeonAudio();
                          onSpeakText(m.text);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{lang === 'fa' ? 'استاد صوتی' : 'Listen'}</span>
                      </button>
                    )}
                  </div>
                  <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                  {m.formulas && m.formulas.length > 0 && (
                    <div className="space-y-1.5 pt-1" dir="ltr">
                      {m.formulas.map((f, idx) => (
                        <div key={idx} className="rounded-xl bg-slate-950 text-white p-2.5 text-xs overflow-x-auto">
                          <LatexBlock latex={f} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askPdf();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={lang === 'fa' ? 'سوال خود را درباره این جزوه بپرسید...' : 'Ask anything about these notes...'}
              className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={chatLoading}
              className="px-4 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{lang === 'fa' ? 'بپرس' : 'Ask'}</span>
            </button>
          </form>
        </div>
      )}

      {/* 2. SMART QUIZ GENERATOR */}
      {subTab === 'quiz' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <label className="sm:col-span-5 space-y-1 text-xs">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? 'موضوع یا فصل آزمون:' : 'Chapter / Topic:'}
              </span>
              <input
                type="text"
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                placeholder={lang === 'fa' ? 'مثلاً فصل ۲ مقاومت مصالح' : 'e.g. Chapter 2 Mechanics of Materials'}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? 'تعداد تست:' : 'Count:'}
              </span>
              <select
                value={quizCount}
                onChange={(e) => setQuizCount(Number(e.target.value) as 5 | 10 | 20)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs"
              >
                <option value={5}>{lang === 'fa' ? '۵ تست' : '5 Qs'}</option>
                <option value={10}>{lang === 'fa' ? '۱۰ تست' : '10 Qs'}</option>
                <option value={20}>{lang === 'fa' ? '۲۰ تست' : '20 Qs'}</option>
              </select>
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? 'سطح:' : 'Level:'}
              </span>
              <select
                value={quizDifficulty}
                onChange={(e) => setQuizDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs"
              >
                <option value="easy">{lang === 'fa' ? 'آسان' : 'Easy'}</option>
                <option value="medium">{lang === 'fa' ? 'متوسط' : 'Medium'}</option>
                <option value="hard">{lang === 'fa' ? 'سخت' : 'Hard'}</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => void generateQuiz()}
              disabled={quizLoading}
              className="sm:col-span-3 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {quizLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'fa' ? 'ساخت آزمون' : 'Generate Quiz'}</span>
            </button>
          </div>

          {questions.length > 0 && (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {quizTitle && (
                <div className="text-xs font-black text-indigo-600 dark:text-indigo-400">{quizTitle}</div>
              )}
              {questions.map((q, idx) => {
                const chosen = selectedAnswers[q.id];
                const answered = chosen !== undefined;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {idx + 1}. {q.question}
                      </p>
                      <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {q.topicTag}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isRight = oIdx === q.correctIndex;
                        const isChosen = chosen === oIdx;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 hover:border-indigo-400';
                        if (answered) {
                          if (isRight) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                          else if (isChosen) cls = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={answered}
                            onClick={() => handleSelectOption(q, oIdx)}
                            className={`text-right px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                          >
                            <span>{opt}</span>
                            {answered && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                            {answered && isChosen && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {answered && q.explanation && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/70 rounded-xl p-2.5">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. LEARNING ANALYTICS (PRIVATE TUTOR) */}
      {subTab === 'analytics' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-sky-500/10 border border-sky-500/25 p-3.5">
              <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                {lang === 'fa' ? 'تست‌های پاسخ‌داده‌شده' : 'Questions Answered'}
              </div>
              <div className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">
                {stats.totalAnswered}
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5">
              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                {lang === 'fa' ? 'درصد تسلط کل' : 'Overall Mastery'}
              </div>
              <div className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">
                {accuracyPct}%
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3.5">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                {lang === 'fa' ? 'تعداد مباحث نیازمند مرور' : 'Topics to Review'}
              </div>
              <div className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">
                {topWeaknesses.length}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="text-xs font-black text-rose-600 dark:text-rose-400">
              {lang === 'fa' ? 'ضعف اصلی تشخیص‌داده‌شده:' : 'Detected Weak Areas:'}
            </div>
            {topWeaknesses.length > 0 ? (
              <ul className="space-y-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 list-disc list-inside">
                {topWeaknesses.map(([topic, info]) => (
                  <li key={topic}>
                    {topic} ({lang === 'fa' ? `${info.wrong} اشتباه از ${info.total} سوال` : `${info.wrong}/${info.total} missed`})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'هنوز خطایی ثبت نشده! در تب «آزمون‌ساز هوشمند» چند تست بزنید تا معلم خصوصی دانشیار نقاط ضعف شما را شناسایی کند.'
                  : 'No mistakes recorded yet! Take a quiz in Smart Quiz to let DaneshYar detect your weak areas.'}
              </p>
            )}

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                {lang === 'fa'
                  ? `پیشنهاد معلم خصوصی: مطالعه ${topWeaknesses[0]?.[0] || 'فصل ۴'} + ۲۰ تست تمرینی`
                  : `Tutor Recommendation: Review ${topWeaknesses[0]?.[0] || 'Chapter 4'} + 20 practice questions`}
              </div>
              <button
                type="button"
                onClick={() => void generateQuiz(topWeaknesses[0]?.[0] || quizTopic, 20)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
              >
                {lang === 'fa' ? 'شروع ۲۰ تست تقویتی' : 'Start 20 Practice Qs'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
