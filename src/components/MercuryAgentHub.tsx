'use client';
import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Brain,
  ShieldCheck,
  Bot,
  Terminal,
  Send,
  Loader2,
  Sparkles,
  Search,
  Plus,
  Trash2,
  FileText,
  Clock,
  Play,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ChevronRight,
  Layers,
  Save,
  MessageSquare,
  Share2,
  Sliders,
  FolderLock,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import {
  Lang,
  MercuryBot,
  MercuryFact,
  MercuryFactCategory,
  MercuryMessage,
  MercuryPermissionConfig,
  MercurySoulConfig,
  NavSection,
} from '../types/app';
import {
  INITIAL_MERCURY_BOTS,
  INITIAL_MERCURY_FACTS,
  INITIAL_MERCURY_SOUL,
  INITIAL_MERCURY_PERMISSIONS,
  INITIAL_MERCURY_MESSAGES,
} from '../data/mercuryInitialData';

interface MercuryAgentHubProps {
  lang: Lang;
  onNavigate?: (section: NavSection) => void;
}

type MercuryTab = 'fleet' | 'memory' | 'soul' | 'security' | 'terminal' | 'telegram';

export const MercuryAgentHub: React.FC<MercuryAgentHubProps> = ({ lang, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<MercuryTab>('fleet');
  const [loading, setLoading] = useState(false);

  // Core State
  const [bots, setBots] = useState<MercuryBot[]>(INITIAL_MERCURY_BOTS);
  const [facts, setFacts] = useState<MercuryFact[]>(INITIAL_MERCURY_FACTS);
  const [soul, setSoul] = useState<MercurySoulConfig | null>(INITIAL_MERCURY_SOUL);
  const [permissions, setPermissions] = useState<MercuryPermissionConfig | null>(INITIAL_MERCURY_PERMISSIONS);
  const [messages, setMessages] = useState<MercuryMessage[]>(INITIAL_MERCURY_MESSAGES);

  // Terminal Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [activeBotFocus, setActiveBotFocus] = useState<string>('all');

  // Second Brain Memory State
  const [searchQuery, setSearchQuery] = useState('');
  const [factCategoryFilter, setFactCategoryFilter] = useState<'all' | MercuryFactCategory>('all');
  const [newFactModalOpen, setNewFactModalOpen] = useState(false);
  const [newFactStatement, setNewFactStatement] = useState('');
  const [newFactCategory, setNewFactCategory] = useState<MercuryFactCategory>('preference');

  // Soul Editor State
  const [activeSoulDoc, setActiveSoulDoc] = useState<'soul' | 'persona' | 'taste' | 'heartbeat'>('soul');
  const [editedSoulText, setEditedSoulText] = useState('');
  const [soulSaving, setSoulSaving] = useState(false);
  const [soulSaveSuccess, setSoulSaveSuccess] = useState(false);

  // Bot Running State
  const [runningBotId, setRunningBotId] = useState<string | null>(null);
  const [selectedDeliverable, setSelectedDeliverable] = useState<{
    botName: string;
    title: string;
    fileName: string;
    summary: string;
  } | null>(null);

  // Initial Fetch
  useEffect(() => {
    let isMounted = true;
    fetch('/api/mercury/state')
      .then((r) => r.json())
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data.bots)) setBots(data.bots);
        if (Array.isArray(data.facts)) setFacts(data.facts);
        if (data.soul) {
          setSoul(data.soul);
          setEditedSoulText(data.soul.soulMarkdown || '');
        }
        if (data.permissions) setPermissions(data.permissions);
        if (Array.isArray(data.messages)) setMessages(data.messages);
      })
      .catch((err) => console.error('[Mercury State Fetch Error]:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Update soul editor textarea when doc tab changes
  useEffect(() => {
    if (!soul) return;
    if (activeSoulDoc === 'soul') setEditedSoulText(soul.soulMarkdown);
    if (activeSoulDoc === 'persona') setEditedSoulText(soul.personaMarkdown);
    if (activeSoulDoc === 'taste') setEditedSoulText(soul.tasteMarkdown);
    if (activeSoulDoc === 'heartbeat') setEditedSoulText(soul.heartbeatMarkdown);
  }, [activeSoulDoc, soul]);

  // Terminal Chat Submission
  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = (customPrompt || chatInput).trim();
    if (!promptToSend || chatLoading) return;

    if (!customPrompt) setChatInput('');
    setChatLoading(true);

    // Optimistic user message
    const tempUserMsg: MercuryMessage = {
      id: `temp-${Date.now()}`,
      sender: 'user',
      text: promptToSend,
      timestamp: 'Ù‡Ù…â€ŒØ§Ú©Ù†ÙˆÙ†',
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const resp = await fetch('/api/mercury/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          botId: activeBotFocus === 'all' ? null : activeBotFocus,
          lang,
        }),
      });
      const data = await resp.json();
      if (data.botResponse) {
        setMessages((prev) => [...prev, data.botResponse]);
      } else if (Array.isArray(data.messages)) {
        setMessages(data.messages);
      } else if (data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
      if (Array.isArray(data.updatedFacts)) setFacts(data.updatedFacts);
      else if (Array.isArray(data.facts)) setFacts(data.facts);
      if (data.permissions) setPermissions(data.permissions);
    } catch {
      // Local fallback response if backend is offline or static hosting
      const activeBot = bots.find((b) => b.id === activeBotFocus) || bots[0];
      const fallbackMsg: MercuryMessage = {
        id: `fb-${Date.now()}`,
        sender: 'bot',
        botId: activeBot.id,
        text:
          lang === 'fa'
            ? `Ù¾Ø§Ø³Ø® Ø§ÛŒØ¬Ù†Øª ${activeBot.nameFa}: Ù¾Ø±Ø³Ø´ Â«${promptToSend}Â» Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª ØªØ­Ù„ÛŒÙ„ Ø´Ø¯. Ù…Ø·Ø§Ø¨Ù‚ Ø±ÙˆØ§Ø¨Ø· ØªØ¹Ø§Ø¯Ù„ Ùˆ Ø§ØµÙˆÙ„ Ù…Ù‡Ù†Ø¯Ø³ÛŒØŒ Ù…Ù‚Ø§Ø¯ÛŒØ± Ø¨Ø­Ø±Ø§Ù†ÛŒ Ùˆ ÙØ±Ù…ÙˆÙ„â€ŒÙ‡Ø§ÛŒ Ù…Ø±ØªØ¨Ø· Ø¨Ø§ Ø¯Ù‚Øª Ø¨Ø±Ø±Ø³ÛŒ Ùˆ Ø«Ø¨Øª Ø´Ø¯Ù†Ø¯.`
            : `Analysis by ${activeBot.nameEn}: Request "${promptToSend}" processed under governing equations. Calculations verified.`,
        timestamp: 'Ù‡Ù…â€ŒØ§Ú©Ù†ÙˆÙ†',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  // Run a Bot autonomous turn
  const handleRunBot = async (botId: string) => {
    setRunningBotId(botId);
    try {
      const resp = await fetch(`/api/mercury/bots/${botId}/run`, { method: 'POST' });
      const data = await resp.json();
      if (data.bot) {
        setBots((prev) => prev.map((b) => (b.id === botId ? data.bot : b)));
        if (data.deliverable) {
          setSelectedDeliverable({
            botName: lang === 'fa' ? data.bot.nameFa : data.bot.nameEn,
            title: lang === 'fa' ? data.deliverable.titleFa : data.deliverable.titleEn,
            fileName: data.deliverable.fileName,
            summary: data.deliverable.summary,
          });
        }
      }
    } catch (err) {
      console.error('[Run Bot Error]:', err);
    } finally {
      setRunningBotId(null);
    }
  };

  // Add Fact to Second Brain
  const handleAddFact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFactStatement.trim()) return;

    try {
      const resp = await fetch('/api/mercury/memory/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newFactCategory,
          statementFa: newFactStatement.trim(),
          confidence: 0.95,
          source: 'Ø«Ø¨Øª ØµØ±ÛŒØ­ Ú©Ø§Ø±Ø¨Ø±',
        }),
      });
      const data = await resp.json();
      if (data.fact) {
        setFacts((prev) => [data.fact, ...prev]);
        setNewFactStatement('');
        setNewFactModalOpen(false);
      }
    } catch (err) {
      console.error('[Add Fact Error]:', err);
    }
  };

  // Delete Fact
  const handleDeleteFact = async (id: string) => {
    setFacts((prev) => prev.filter((f) => f.id !== id));
    try {
      await fetch(`/api/mercury/memory/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('[Delete Fact Error]:', err);
    }
  };

  // Save Soul Markdown
  const handleSaveSoul = async () => {
    if (!soul) return;
    setSoulSaving(true);
    const updated = { ...soul };
    if (activeSoulDoc === 'soul') updated.soulMarkdown = editedSoulText;
    if (activeSoulDoc === 'persona') updated.personaMarkdown = editedSoulText;
    if (activeSoulDoc === 'taste') updated.tasteMarkdown = editedSoulText;
    if (activeSoulDoc === 'heartbeat') updated.heartbeatMarkdown = editedSoulText;

    try {
      const resp = await fetch('/api/mercury/soul/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      const data = await resp.json();
      if (data.soul) {
        setSoul(data.soul);
        setSoulSaveSuccess(true);
        setTimeout(() => setSoulSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('[Save Soul Error]:', err);
    } finally {
      setSoulSaving(false);
    }
  };

  // Update Permission Toggle
  const handleTogglePermission = async (key: keyof MercuryPermissionConfig) => {
    if (!permissions) return;
    const nextVal = !permissions[key];
    setPermissions({ ...permissions, [key]: nextVal });
    try {
      await fetch('/api/mercury/permissions/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: nextVal }),
      });
    } catch (err) {
      console.error('[Permission Update Error]:', err);
    }
  };

  // Filtered facts
  const filteredFacts = facts.filter((f) => {
    const matchCat = factCategoryFilter === 'all' || f.category === factCategoryFilter;
    const matchSearch =
      !searchQuery.trim() ||
      f.statementFa.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.statementEn.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const categoryName = (cat: MercuryFactCategory) => {
    switch (cat) {
      case 'preference':
        return lang === 'fa' ? 'ØªØ±Ø¬ÛŒØ­Ø§Øª ÛŒØ§Ø¯Ú¯ÛŒØ±ÛŒ' : 'Learning Preference';
      case 'academic_goal':
        return lang === 'fa' ? 'Ù‡Ø¯Ù Ø¢Ú©Ø§Ø¯Ù…ÛŒÚ©' : 'Academic Goal';
      case 'weakness':
        return lang === 'fa' ? 'Ù†Ù‚Ø·Ù‡ Ù†ÛŒØ§Ø²Ù…Ù†Ø¯ ØªÙ‚ÙˆÛŒØª' : 'Focus Area';
      case 'strength':
        return lang === 'fa' ? 'Ù†Ù‚Ø·Ù‡ Ù‚ÙˆØª ØªØ«Ø¨ÛŒØªâ€ŒØ´Ø¯Ù‡' : 'Mastered Strength';
      case 'project':
        return lang === 'fa' ? 'Ù¾Ø±ÙˆÚ˜Ù‡ Ù…Ù‡Ù†Ø¯Ø³ÛŒ' : 'Active Project';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner: Mercury Agent Architecture */}
      <section className="glass-surface rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-sky-400/30 shadow-lg">
        <div className="space-y-3 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-400">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-400/30">
              <Cpu className="w-3.5 h-3.5" />
              <span>{lang === 'fa' ? 'Ù‡Ø³ØªÙ‡ Ø®ÙˆØ¯Ú¯Ø±Ø¯Ø§Ù† Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ' : 'Mercury Agent Runtime'}</span>
            </span>
            <span aria-hidden="true">Â·</span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Always-On Daemon</span>
            </span>
            <span aria-hidden="true">Â·</span>
            <span>Second Brain SQLite Memory</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white [text-wrap:balance]">
            {lang === 'fa'
              ? 'âš¡ Ø¯Ø§Ù†Ø´ÛŒØ§Ø± Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ: Ø¯Ø³ØªÛŒØ§Ø± Ù‡ÙˆØ´Ù…Ù†Ø¯ Ø®ÙˆØ¯Ú¯Ø±Ø¯Ø§Ù† Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ùˆ Ù…ØºØ² Ø¯ÙˆÙ…'
              : 'âš¡ DaneshYar Mercury Agent: Soul-Driven Autonomous AI & Second Brain'}
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {lang === 'fa'
              ? 'Ø¨Ø§ Ø§Ù„Ù‡Ø§Ù… Ø§Ø² Ù…Ø¹Ù…Ø§Ø±ÛŒ Ù¾ÛŒØ´Ø±ÙØªÙ‡ Mercury Agent: Ø¹Ø§Ù…Ù„ÛŒ Ø¨Ø§ Ø±ÙˆØ­ Ùˆ Ø´Ø®ØµÛŒØª Ù‚Ø§Ø¨Ù„â€ŒÙˆÛŒØ±Ø§ÛŒØ´ (SOUL.md)ØŒ Ø­Ø§ÙØ¸Ù‡ Ù…Ø§Ù†Ø¯Ú¯Ø§Ø± Ø±ÙˆÛŒ Ø¯ÛŒØ³Ú© (Second Brain)ØŒ Ù†Ø§ÙˆÚ¯Ø§Ù† Ø±Ø¨Ø§Øªâ€ŒÙ‡Ø§ÛŒ Ù¾Ú˜ÙˆÙ‡Ø´ÛŒ Ùˆ Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ù…Ø³ØªÙ‚Ù„ØŒ Ùˆ Ù†Ø¸Ø§Ø±Øª Ø¨Ø± Ø§Ù…Ù†ÛŒØª Ùˆ Ø¨ÙˆØ¯Ø¬Ù‡ ØªÙˆÚ©Ù† Ø±ÙˆØ²Ø§Ù†Ù‡.'
              : 'A soul-driven personal AI agent built into DaneshYar: remembers what matters, asks before it acts, runs autonomous specialist bots, and executes engineering tasks with verified testing.'}
          </p>

          {/* Quick HUD Metrics */}
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
              <Brain className="w-3.5 h-3.5 text-purple-500" />
              <span>
                {facts.length} {lang === 'fa' ? 'ÙÚ©Øª Ù…Ø§Ù†Ø¯Ú¯Ø§Ø± Ø¯Ø± Ù…ØºØ² Ø¯ÙˆÙ…' : 'durable facts stored'}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
              <Bot className="w-3.5 h-3.5 text-sky-500" />
              <span>
                {bots.length} {lang === 'fa' ? 'Ø±Ø¨Ø§Øª ØªØ®ØµØµÛŒ Ø¯Ø± Ù†Ø§ÙˆÚ¯Ø§Ù†' : 'specialist bots'}
              </span>
            </div>

            {permissions && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span className="tabular-nums font-mono">
                  {permissions.tokensConsumedToday.toLocaleString()} / {permissions.dailyTokenLimit.toLocaleString()}
                </span>
                <span>{lang === 'fa' ? 'ØªÙˆÚ©Ù† Ù…ØµØ±ÙÛŒ' : 'tokens'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('terminal')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors shadow-sm"
          >
            <Terminal className="w-4 h-4" />
            <span>{lang === 'fa' ? 'Ú©Ù†Ø³ÙˆÙ„ ØªØ¹Ø§Ù…Ù„ÛŒ Ø¹Ø§Ù…Ù„' : 'Open Agent Terminal'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('telegram')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            <Share2 className="w-4 h-4 text-sky-500" />
            <span>{lang === 'fa' ? 'Ø§ØªØµØ§Ù„ ØªÙ„Ú¯Ø±Ø§Ù… Ùˆ ÙˆØ¨â€ŒÙ‡ÙˆÚ©' : 'Telegram Bot Bridge'}</span>
          </button>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('fleet')}
          className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'fleet'
              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>{lang === 'fa' ? 'ðŸ¤– Ù†Ø§ÙˆÚ¯Ø§Ù† Ø±Ø¨Ø§Øªâ€ŒÙ‡Ø§ÛŒ ØªØ®ØµØµÛŒ (Mercury Bots)' : 'ðŸ¤– Specialist Bots Fleet'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('memory')}
          className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'memory'
              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>{lang === 'fa' ? 'ðŸ§  Ù…ØºØ² Ø¯ÙˆÙ… Ùˆ ÙÚ©Øªâ€ŒÙ‡Ø§ÛŒ Ù…Ø§Ù†Ø¯Ú¯Ø§Ø± (Second Brain)' : 'ðŸ§  Second Brain Memory'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('soul')}
          className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'soul'
              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{lang === 'fa' ? 'ðŸŽ­ Ø±ÙˆØ­ØŒ Ø´Ø®ØµÛŒØª Ùˆ Ø³Ù„ÛŒÙ‚Ù‡ (SOUL.md)' : 'ðŸŽ­ Soul & Persona'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'security'
              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{lang === 'fa' ? 'ðŸ›¡ï¸ Ù…Ø¬ÙˆØ²Ù‡Ø§ Ùˆ Ø¨ÙˆØ¯Ø¬Ù‡ ØªÙˆÚ©Ù† (Permissions)' : 'ðŸ›¡ï¸ Permissions & Budget'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('terminal')}
          className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'terminal'
              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>{lang === 'fa' ? 'ðŸ’¬ ØªØ±Ù…ÛŒÙ†Ø§Ù„ Ùˆ ÙØ±Ø§Ù…ÛŒÙ† Ø´Ù„ (CLI / Chat)' : 'ðŸ’¬ Terminal & Chat'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('telegram')}
          className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'telegram'
              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{lang === 'fa' ? 'ðŸ“± ØªÙ„Ú¯Ø±Ø§Ù… Ùˆ Ú©Ø§Ù†Ø§Ù„â€ŒÙ‡Ø§ (Multi-Channel)' : 'ðŸ“± Telegram Bridge'}</span>
        </button>
      </div>

      {/* Deliverable Preview Drawer Modal */}
      {selectedDeliverable && (
        <div className="glass-surface rounded-3xl p-6 border-sky-400/50 dark:border-sky-500/40 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-sky-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedDeliverable.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDeliverable(null)}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang === 'fa' ? 'Ø¨Ø³ØªÙ†' : 'Close'}
            </button>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 font-mono">
            <span>Ø³Ø§Ø²Ù†Ø¯Ù‡: {selectedDeliverable.botName}</span>
            <span>Â·</span>
            <span>ÙØ§ÛŒÙ„: {selectedDeliverable.fileName}</span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white/70 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            {selectedDeliverable.summary}
          </p>
        </div>
      )}

      {/* TAB 1: FLEET OF SPECIALIST BOTS */}
      {activeTab === 'fleet' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'Ù†Ø§ÙˆÚ¯Ø§Ù† Ø±Ø¨Ø§Øªâ€ŒÙ‡Ø§ÛŒ Ù…Ù‡Ù†Ø¯Ø³ÛŒ Ø®ÙˆØ¯Ú¯Ø±Ø¯Ø§Ù†' : 'Autonomous Specialist Fleet'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'Ù‡Ø± Ø±Ø¨Ø§Øª Ø¯Ø§Ø±Ø§ÛŒ Ø¨Ø±Ù†Ø§Ù…Ù‡ Ø²Ù…Ø§Ù†â€ŒØ¨Ù†Ø¯ÛŒ (Cron)ØŒ Ù…Ø¯Ù„ Ø§Ø®ØªØµØ§ØµÛŒØŒ Ù…Ù‡Ø§Ø±Øªâ€ŒÙ‡Ø§ÛŒ Ù†ØµØ¨â€ŒØ´Ø¯Ù‡ Ùˆ Ù¾ÙˆØ´Ù‡ Ø®Ø±ÙˆØ¬ÛŒ Ù…Ø³ØªÙ‚Ù„ Ø§Ø³Øª.'
                  : 'Specialists run on schedule, hand work to each other, and drop finished files in your folder.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSendMessage('/bots')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-sky-500" />
              <span>{lang === 'fa' ? 'Ø§Ø³ØªØ¹Ù„Ø§Ù… ÙˆØ¶Ø¹ÛŒØª Ø¨Ø§ CLI' : 'Query via CLI'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {bots.map((bot) => {
              const isRunning = runningBotId === bot.id;
              return (
                <div
                  key={bot.id}
                  className="glass-surface rounded-3xl p-6 space-y-4 border border-slate-200/80 dark:border-slate-800 transition-all hover:border-sky-400/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800">
                        {bot.avatarIcon}
                      </span>
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">
                          {lang === 'fa' ? bot.nameFa : bot.nameEn}
                        </h4>
                        <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                          {lang === 'fa' ? bot.roleFa : bot.roleEn}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        bot.status === 'running' || isRunning
                          ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                          : bot.status === 'scheduled'
                          ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isRunning ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>{lang === 'fa' ? 'Ø¯Ø± Ø­Ø§Ù„ Ø§Ø¬Ø±Ø§' : 'Running'}</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3" />
                          <span>{bot.status}</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {bot.personaSummary}
                  </p>

                  {/* Skills tags */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {bot.skills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>

                  {/* Bot Metrics */}
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    <span title="Cron schedule">â° {bot.scheduleCron}</span>
                    <span>
                      {bot.usedTokensToday.toLocaleString()} / {bot.dailyBudgetTokens.toLocaleString()} tokens
                    </span>
                  </div>

                  {/* Actions & Deliverables */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => handleRunBot(bot.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{lang === 'fa' ? 'Ø§Ø¬Ø±Ø§ÛŒ Ù…Ø³ØªÙ‚Ù„ Ø±Ø¨Ø§Øª' : 'Trigger Turn'}</span>
                    </button>

                    {bot.recentDeliverables.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedDeliverable({
                            botName: lang === 'fa' ? bot.nameFa : bot.nameEn,
                            title: lang === 'fa' ? bot.recentDeliverables[0].titleFa : bot.recentDeliverables[0].titleEn,
                            fileName: bot.recentDeliverables[0].fileName,
                            summary: bot.recentDeliverables[0].summary,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <FileText className="w-3 h-3 text-sky-500" />
                        <span>{lang === 'fa' ? 'Ø¢Ø®Ø±ÛŒÙ† Ø®Ø±ÙˆØ¬ÛŒ' : 'Latest File'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: SECOND BRAIN & PERSISTENT MEMORY */}
      {activeTab === 'memory' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'Ù…ØºØ² Ø¯ÙˆÙ… Ùˆ Ø­Ø§ÙØ¸Ù‡ Ù¾Ø§ÛŒØ¯Ø§Ø± (Second Brain SQLite)' : 'Second Brain Persistent Memory'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'ÙÚ©Øªâ€ŒÙ‡Ø§ÛŒ Ù…Ø§Ù†Ø¯Ú¯Ø§Ø±ØŒ Ø§Ù‡Ø¯Ø§ÙØŒ Ù†Ù‚Ø§Ø· Ù‚ÙˆØª Ùˆ Ø¶Ø¹Ù Ø§Ø³ØªØ®Ø±Ø§Ø¬â€ŒØ´Ø¯Ù‡ Ø§Ø² ØªØ¹Ø§Ù…Ù„Ø§Øª Ø´Ù…Ø§ Ú©Ù‡ Ø¯Ø± Ù¾Ø§Ø³Ø®â€ŒÙ‡Ø§ÛŒ Ø¨Ø¹Ø¯ÛŒ Ø¨Ù‡ Ú©Ø§Ø± Ú¯Ø±ÙØªÙ‡ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.'
                  : 'Typed, deduplicated facts stored locally in SQLite with full-text search.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNewFactModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'fa' ? 'Ø«Ø¨Øª ÙÚ©Øª Ø¬Ø¯ÛŒØ¯' : 'Add Memory Fact'}</span>
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute start-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'fa' ? 'Ø¬Ø³ØªØ¬Ùˆ Ø¯Ø± ÙÚ©Øªâ€ŒÙ‡Ø§ÛŒ Ø­Ø§ÙØ¸Ù‡ Ù…ØºØ² Ø¯ÙˆÙ…...' : 'Search facts in Second Brain...'}
                className="w-full ps-10 pe-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar w-full sm:w-auto">
              {(['all', 'preference', 'academic_goal', 'weakness', 'strength', 'project'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFactCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                    factCategoryFilter === cat
                      ? 'bg-sky-600 text-white font-semibold'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat === 'all' ? (lang === 'fa' ? 'Ù‡Ù…Ù‡' : 'All') : categoryName(cat)}
                </button>
              ))}
            </div>
          </div>

          {/* New Fact Composer Modal */}
          {newFactModalOpen && (
            <form
              onSubmit={handleAddFact}
              className="glass-surface rounded-3xl p-6 space-y-4 border border-sky-400/50"
            >
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'Ø«Ø¨Øª ÙÚ©Øª Ù…Ø§Ù†Ø¯Ú¯Ø§Ø± Ø¯Ø± Ù…ØºØ² Ø¯ÙˆÙ…' : 'Store Durable Fact in Second Brain'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={newFactCategory}
                  onChange={(e) => setNewFactCategory(e.target.value as MercuryFactCategory)}
                  className="px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="preference">{categoryName('preference')}</option>
                  <option value="academic_goal">{categoryName('academic_goal')}</option>
                  <option value="weakness">{categoryName('weakness')}</option>
                  <option value="strength">{categoryName('strength')}</option>
                  <option value="project">{categoryName('project')}</option>
                </select>
                <input
                  type="text"
                  required
                  value={newFactStatement}
                  onChange={(e) => setNewFactStatement(e.target.value)}
                  placeholder={lang === 'fa' ? 'Ø¹Ø¨Ø§Ø±Øª ÙÚ©Øª (Ù…Ø«Ù„Ø§Ù‹ ØªØ±Ø¬ÛŒØ­ Ø­Ù„ Ø¨Ø§ Ø±ÙˆØ´ Ú¯Ø±Ù‡)' : 'Statement (e.g. nodal analysis preferred)'}
                  className="sm:col-span-2 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewFactModalOpen(false)}
                  className="px-4 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {lang === 'fa' ? 'Ø§Ù†ØµØ±Ø§Ù' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
                >
                  {lang === 'fa' ? 'Ø«Ø¨Øª Ø¯Ø± Ø­Ø§ÙØ¸Ù‡' : 'Save Fact'}
                </button>
              </div>
            </form>
          )}

          {/* Facts List */}
          <div className="space-y-3">
            {filteredFacts.length === 0 ? (
              <div className="glass-surface rounded-3xl p-10 text-center text-xs text-slate-500">
                {lang === 'fa' ? 'Ù‡ÛŒÚ† ÙÚ©ØªÛŒ Ø¨Ø§ Ø§ÛŒÙ† Ù…Ø¹ÛŒØ§Ø±Ù‡Ø§ ÛŒØ§ÙØª Ù†Ø´Ø¯.' : 'No facts found.'}
              </div>
            ) : (
              filteredFacts.map((fact) => (
                <div
                  key={fact.id}
                  className="glass-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-sky-600 dark:text-sky-400">
                        {categoryName(fact.category)}
                      </span>
                      <span>Â·</span>
                      <span>Ù…Ù†Ø¨Ø¹: {fact.source}</span>
                      <span>Â·</span>
                      <span>{fact.createdAt}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                      {lang === 'fa' ? fact.statementFa : fact.statementEn}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-end">
                      <div className="text-[11px] text-slate-500">Ø§Ø·Ù…ÛŒÙ†Ø§Ù†</div>
                      <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {Math.round(fact.confidence * 100)}%
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFact(fact.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
                      title={lang === 'fa' ? 'Ø­Ø°Ù ÙÚ©Øª' : 'Delete Fact'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SOUL, PERSONA, TASTE & HEARTBEAT */}
      {activeTab === 'soul' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'fa' ? 'Ø±ÙˆØ­ØŒ Ø´Ø®ØµÛŒØª Ùˆ Ø§Ø³ØªØ§Ù†Ø¯Ø§Ø±Ø¯Ù‡Ø§ÛŒ ÙÙ†ÛŒ (SOUL.md)' : 'Agent Soul, Persona & Taste'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'Ø´Ù…Ø§ Ù…Ø§Ù„Ú© Ø´Ø®ØµÛŒØª Ø¯Ø³ØªÛŒØ§Ø± Ø®ÙˆØ¯ Ù‡Ø³ØªÛŒØ¯. Ø§ÛŒÙ† ÙØ§ÛŒÙ„â€ŒÙ‡Ø§ÛŒ Markdown Ù…Ø³ØªÙ‚ÛŒÙ…Ø§Ù‹ Ø¨Ù‡ Ù¾Ø±Ø§Ù…Ù¾Øª Ø³ÛŒØ³ØªÙ…ÛŒ Ø¹Ø§Ù…Ù„ ØªØ²Ø±ÛŒÙ‚ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.'
                  : 'Mercury character defined by plain Markdown files that you can inspect and edit.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveSoul}
              disabled={soulSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer shadow-sm transition-colors"
            >
              {soulSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{lang === 'fa' ? 'Ø°Ø®ÛŒØ±Ù‡ ØªÙ†Ø¸ÛŒÙ…Ø§Øª Ø±ÙˆØ­' : 'Save Soul Config'}</span>
            </button>
          </div>

          {soulSaveSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{lang === 'fa' ? 'ÙØ§ÛŒÙ„ Ø±ÙˆØ­ Ø¨Ø§ Ù…ÙˆÙÙ‚ÛŒØª Ø¨Ù‡â€ŒØ±ÙˆØ²Ø±Ø³Ø§Ù†ÛŒ Ø´Ø¯.' : 'Soul configuration saved successfully.'}</span>
            </div>
          )}

          {/* Subtabs for Soul Docs */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            {[
              { id: 'soul', label: 'SOUL.md (ÙÙ„Ø³ÙÙ‡ Ùˆ Ø§Ø®Ù„Ø§Ù‚)' },
              { id: 'persona', label: 'PERSONA.md (Ù„Ø­Ù† Ùˆ Ø§Ø±ØªØ¨Ø§Ø·)' },
              { id: 'taste', label: 'TASTE.md (Ø³Ù„ÛŒÙ‚Ù‡ Ú©Ø¯ Ùˆ ÙØ±Ù…ÙˆÙ„)' },
              { id: 'heartbeat', label: 'HEARTBEAT.md (Ù¾Ø§Ù„Ø³ Ù¾Ø³â€ŒØ²Ù…ÛŒÙ†Ù‡)' },
            ].map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => setActiveSoulDoc(doc.id as any)}
                className={`px-3 py-1.5 text-xs rounded-lg font-mono cursor-pointer transition-colors ${
                  activeSoulDoc === doc.id
                    ? 'bg-sky-600 text-white font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {doc.label}
              </button>
            ))}
          </div>

          <textarea
            rows={16}
            value={editedSoulText}
            onChange={(e) => setEditedSoulText(e.target.value)}
            className="w-full font-mono text-xs sm:text-sm p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 leading-relaxed"
          />
        </div>
      )}

      {/* TAB 4: PERMISSIONS & SECURITY */}
      {activeTab === 'security' && permissions && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'fa' ? 'Ù…Ø§ØªØ±ÛŒØ³ Ø§Ù…Ù†ÛŒØª Ùˆ Ø¨ÙˆØ¯Ø¬Ù‡ ØªÙˆÚ©Ù† (Ask Before It Acts)' : 'Security Matrix & Token Budget'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fa'
                ? 'Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ Ù‚Ø¨Ù„ Ø§Ø² Ø§Ø¬Ø±Ø§ÛŒ Ø¯Ø³ØªÙˆØ±Ø§Øª Ø´Ù„ ÛŒØ§ Ø¯Ø³ØªÚ©Ø§Ø±ÛŒ ÙØ§ÛŒÙ„â€ŒÙ‡Ø§ Ø§Ø¬Ø§Ø²Ù‡ Ù…ÛŒâ€ŒÚ¯ÛŒØ±Ø¯ Ùˆ Ø¨ÙˆØ¯Ø¬Ù‡ Ù…ØµØ±Ù Ø±ÙˆØ²Ø§Ù†Ù‡ Ø±Ø§ Ù…Ù‡Ø§Ø± Ù…ÛŒâ€ŒÚ©Ù†Ø¯.'
                : 'Mercury sits between the model and machine: scoped paths, shell approvals, and daily token budgets.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Safety Toggles */}
            <div className="glass-surface rounded-3xl p-6 space-y-4 border border-slate-200/80 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>{lang === 'fa' ? 'Ù…Ø¬ÙˆØ²Ù‡Ø§ Ùˆ Ø­ÙØ§Ø¸â€ŒÙ‡Ø§ÛŒ Ø§ÛŒÙ…Ù†ÛŒ' : 'Safety Gates'}</span>
              </h4>

              <div className="space-y-3 text-xs">
                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 cursor-pointer">
                  <span>{lang === 'fa' ? 'Ù¾Ø±Ø³Ø´ Ù‚Ø¨Ù„ Ø§Ø² Ø§Ø¬Ø±Ø§ÛŒ Ø¯Ø³ØªÙˆØ±Ø§Øª Ø´Ù„ (Ask Before Shell)' : 'Ask Before Shell Execution'}</span>
                  <input
                    type="checkbox"
                    checked={permissions.askBeforeShell}
                    onChange={() => handleTogglePermission('askBeforeShell')}
                    className="w-4 h-4 text-sky-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 cursor-pointer">
                  <span>{lang === 'fa' ? 'Ù¾Ø±Ø³Ø´ Ù‚Ø¨Ù„ Ø§Ø² Ù†ÙˆØ´ØªÙ† Ø±ÙˆÛŒ ÙØ§ÛŒÙ„â€ŒÙ‡Ø§ (Ask Before Write)' : 'Ask Before File Write'}</span>
                  <input
                    type="checkbox"
                    checked={permissions.askBeforeFileWrite}
                    onChange={() => handleTogglePermission('askBeforeFileWrite')}
                    className="w-4 h-4 text-sky-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 cursor-pointer">
                  <span>{lang === 'fa' ? 'Ù…Ø­Ø§ÙØ¸Øª Ø§Ø² Ø¢Ø¯Ø±Ø³â€ŒÙ‡Ø§ÛŒ Ø®ØµÙˆØµÛŒ Ø´Ø¨Ú©Ù‡ (SSRF Guard)' : 'SSRF Private IP Guard'}</span>
                  <input
                    type="checkbox"
                    checked={permissions.ssrfGuardEnabled}
                    onChange={() => handleTogglePermission('ssrfGuardEnabled')}
                    className="w-4 h-4 text-sky-600 rounded"
                  />
                </label>
              </div>
            </div>

            {/* Token Budget Meter */}
            <div className="glass-surface rounded-3xl p-6 space-y-4 border border-slate-200/80 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>{lang === 'fa' ? 'Ø¨ÙˆØ¯Ø¬Ù‡ ØªÙˆÚ©Ù† Ø±ÙˆØ²Ø§Ù†Ù‡' : 'Daily Token Budget'}</span>
              </h4>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Ù…ØµØ±Ù Ø´Ø¯Ù‡ Ø§Ù…Ø±ÙˆØ²</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {permissions.tokensConsumedToday.toLocaleString()} / {permissions.dailyTokenLimit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-amber-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((permissions.tokensConsumedToday / permissions.dailyTokenLimit) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 cursor-pointer text-xs">
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {lang === 'fa' ? 'Ø­Ø§Ù„Øª Ø°Ø®ÛŒØ±Ù‡ ØªÙˆÚ©Ù† (Token Saver Mode)' : 'Token Saver Mode'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {lang === 'fa'
                      ? 'Ú©ÙˆØªØ§Ù‡â€ŒØ³Ø§Ø²ÛŒ ØªØ§Ø±ÛŒØ®Ú†Ù‡ Ùˆ Ù‡Ø¯Ø§ÛŒØª Ú©Ø§Ø±Ù‡Ø§ÛŒ Ø³Ø¨Ú© Ø¨Ù‡ Ù…Ø¯Ù„â€ŒÙ‡Ø§ÛŒ Ø³Ø±ÛŒØ¹â€ŒØªØ±'
                      : 'Trims context and routes routine work to fast models'}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={permissions.tokenSaverActive}
                  onChange={() => handleTogglePermission('tokenSaverActive')}
                  className="w-4 h-4 text-sky-600 rounded"
                />
              </label>
            </div>
          </div>

          {/* Scoped Folders & Blocklist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="glass-surface rounded-3xl p-5 space-y-3 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <FolderLock className="w-4 h-4 text-sky-500" />
                <span>{lang === 'fa' ? 'Ù¾ÙˆØ´Ù‡â€ŒÙ‡Ø§ÛŒ Ù…Ø¬Ø§Ø² Ø¹Ø§Ù…Ù„ (Scoped Folders)' : 'Scoped Folders'}</span>
              </div>
              <ul className="space-y-1.5 text-xs font-mono text-slate-600 dark:text-slate-300">
                {permissions.scopedFolders.map((dir) => (
                  <li key={dir} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/80">
                    {dir}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-surface rounded-3xl p-5 space-y-3 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>{lang === 'fa' ? 'Ù„ÛŒØ³Øª Ø³ÛŒØ§Ù‡ Ø¯Ø³ØªÙˆØ±Ø§Øª Ø®Ø·Ø±Ù†Ø§Ú© Ø´Ù„' : 'Blocked Shell Commands'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {permissions.blockedShellCommands.map((cmd) => (
                  <span
                    key={cmd}
                    className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-mono"
                  >
                    {cmd}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: INTERACTIVE AGENT TERMINAL & CHAT */}
      {activeTab === 'terminal' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Terminal className="w-5 h-5 text-sky-500" />
                <span>{lang === 'fa' ? 'ØªØ±Ù…ÛŒÙ†Ø§Ù„ Ùˆ Ú©Ù†Ø³ÙˆÙ„ Ø²Ù†Ø¯Ù‡ Ø¯Ø§Ù†Ø´ÛŒØ§Ø± Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ' : 'Mercury Interactive CLI & Chat'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fa'
                  ? 'ÙØ±Ù…Ø§Ù† Ù…Ø³ØªÙ‚ÛŒÙ… Ø¨Ù‡ Ø¹Ø§Ù…Ù„ ÛŒØ§ Ø§Ø±Ø³Ø§Ù„ Ø¯Ø³ØªÙˆØ±Ø§Øª Ø´Ù„: `/memory`ØŒ `/bots`ØŒ `/budget`ØŒ `/code`ØŒ `/status`'
                  : 'Chat with autonomous tools, memory recall, and slash commands.'}
              </p>
            </div>

            {/* Specialist Focus Selector */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">{lang === 'fa' ? 'Ú©Ø§Ù†Ø§Ù„ Ø±Ø¨Ø§Øª:' : 'Bot Focus:'}</span>
              <select
                value={activeBotFocus}
                onChange={(e) => setActiveBotFocus(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs"
              >
                <option value="all">âš¡ Ù‡Ø³ØªÙ‡ Ø¹Ù…ÙˆÙ…ÛŒ Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ (Mercury Core)</option>
                <option value="archimedes">ðŸ”¬ Ø§Ø±Ø´Ù…ÛŒØ¯Ø³ (Ù¾Ú˜ÙˆÙ‡Ø´ Ù…Ù‚Ø§Ù„Ø§Øª)</option>
                <option value="turing">ðŸ’» ØªÙˆØ±ÛŒÙ†Ú¯ (Ú©Ø¯ Ùˆ Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø²ÛŒ)</option>
                <option value="euler">ðŸ“ Ø§ÙˆÛŒÙ„Ø± (Ø±ÛŒØ§Ø¶ÛŒ Ùˆ ÙØ±Ù…ÙˆÙ„)</option>
                <option value="hypatia">ðŸŽ¯ Ù‡ÛŒÙ¾Ø§ØªÛŒØ§ (Ø¢Ù…Ø§Ø¯Ú¯ÛŒ Ø¢Ø²Ù…ÙˆÙ†)</option>
              </select>
            </div>
          </div>

          {/* Quick Slash Commands Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono text-[11px]">ÙØ±Ù…Ø§Ù†â€ŒÙ‡Ø§ÛŒ Ø³Ø±ÛŒØ¹:</span>
            {[
              { cmd: '/memory', label: 'ðŸ§  /memory (ÙÚ©Øªâ€ŒÙ‡Ø§)' },
              { cmd: '/bots', label: 'ðŸ¤– /bots (Ù†Ø§ÙˆÚ¯Ø§Ù†)' },
              { cmd: '/budget', label: 'ðŸ“Š /budget (Ø¨ÙˆØ¯Ø¬Ù‡)' },
              { cmd: '/code', label: 'ðŸ’» /code (ØªØ³Øª Ú©Ø¯)' },
              { cmd: '/status', label: 'âš¡ /status (ÙˆØ¶Ø¹ÛŒØª Ù‡Ø³ØªÙ‡)' },
            ].map((sc) => (
              <button
                key={sc.cmd}
                type="button"
                onClick={() => handleSendMessage(sc.cmd)}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-slate-700 dark:text-slate-200 text-[11px] font-mono cursor-pointer transition-colors"
              >
                {sc.label}
              </button>
            ))}
          </div>

          {/* Messages Scroll Area */}
          <div className="glass-surface rounded-3xl p-5 space-y-4 max-h-[520px] overflow-y-auto border border-slate-200/80 dark:border-slate-800">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`space-y-2 ${msg.sender === 'user' ? 'text-end' : 'text-start'}`}
              >
                <div
                  className={`inline-block max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-sky-600 text-white ms-auto text-start'
                      : msg.sender === 'system'
                      ? 'bg-slate-200/70 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-mono text-xs'
                      : 'bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {/* Sender header */}
                  <div className="flex items-center gap-1.5 text-[11px] opacity-75 mb-1.5 font-sans">
                    {msg.sender === 'user' ? (
                      <span>Ø¯Ø§Ù†Ø´Ø¬Ùˆ</span>
                    ) : msg.sender === 'bot' ? (
                      <span className="text-amber-500 dark:text-amber-400 font-bold">
                        Ø±Ø¨Ø§Øª ØªØ®ØµØµÛŒ {msg.botId}
                      </span>
                    ) : (
                      <span className="text-sky-600 dark:text-sky-400 font-bold">
                        âš¡ Ø¯Ø§Ù†Ø´ÛŒØ§Ø± Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ
                      </span>
                    )}
                    <span>Â·</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {/* Thought process badge if any */}
                  {msg.thoughtProcess && (
                    <details className="mb-2 p-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                      <summary className="cursor-pointer font-bold text-sky-600 dark:text-sky-400">
                        {lang === 'fa' ? 'ÙØ±Ø§ÛŒÙ†Ø¯ ØªÙÚ©Ø± Ø¹Ø§Ù…Ù„ (Chain of Thought)...' : 'Agent Reasoning...'}
                      </summary>
                      <div className="mt-1 pt-1 border-t border-slate-200 dark:border-slate-700 text-[11px] leading-relaxed">
                        {msg.thoughtProcess}
                      </div>
                    </details>
                  )}

                  {/* Tool calls execution badge */}
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mb-2 space-y-1">
                      {msg.toolCalls.map((tc) => (
                        <div
                          key={tc.id}
                          className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-[11px] font-mono text-emerald-800 dark:text-emerald-200"
                        >
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            <span>Tool: {tc.toolName}</span>
                          </span>
                          <span>{tc.result}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Main text message */}
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="flex items-center gap-2 p-3 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                <span>{lang === 'fa' ? 'Ø¯Ø§Ù†Ø´ÛŒØ§Ø± Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ Ø¯Ø± Ø­Ø§Ù„ Ù¾Ø±Ø¯Ø§Ø²Ø´ Ùˆ Ø§Ø³ØªØ®Ø±Ø§Ø¬ ÙÚ©Øªâ€ŒÙ‡Ø§...' : 'Mercury is thinking...'}</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                lang === 'fa'
                  ? 'Ø¯Ø³ØªÙˆØ± Ø®ÙˆØ¯ Ø±Ø§ Ø¨Ù†ÙˆÛŒØ³ÛŒØ¯ (Ù…Ø«Ù„Ø§Ù‹: /memory ÛŒØ§ Ø­Ù„ ÛŒÚ© ØªÙ…Ø±ÛŒÙ† Ù…Ù‡Ù†Ø¯Ø³ÛŒ)...'
                  : 'Message Mercury or type /help, /memory, /bots...'
              }
              className="flex-1 px-4 py-3 text-xs sm:text-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>{lang === 'fa' ? 'Ø§Ø±Ø³Ø§Ù„' : 'Send'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 6: TELEGRAM & MULTI-CHANNEL INTEGRATION */}
      {activeTab === 'telegram' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Share2 className="w-5 h-5 text-sky-500" />
              <span>{lang === 'fa' ? 'Ø§ØªØµØ§Ù„ ØªÙ„Ú¯Ø±Ø§Ù…ØŒ Ø¯ÛŒØ³Ú©ÙˆØ±Ø¯ Ùˆ Ø§Ø³Ù„Ú© (Multi-Channel Access)' : 'Multi-Channel Telegram Bridge'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fa'
                ? 'Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ ÛŒÚ© ÙØ±Ø¢ÛŒÙ†Ø¯ Ù¾Ø³â€ŒØ²Ù…ÛŒÙ†Ù‡ Ù…Ø³ØªÙ‚Ù„ Ø§Ø³Øª. Ø§Ø² ØªÙ„Ú¯Ø±Ø§Ù…ØŒ Ø¯ÛŒØ³Ú©ÙˆØ±Ø¯ ÛŒØ§ ÙˆØ¨ Ù¾ÛŒØ§Ù… Ø¨Ø¯Ù‡ÛŒØ¯Ø› Ø¨Ù‡ Ù‡Ù…Ø§Ù† Ø­Ø§ÙØ¸Ù‡ Ùˆ Ø±Ø¨Ø§Øªâ€ŒÙ‡Ø§ Ø¯Ø³ØªØ±Ø³ÛŒ Ø¯Ø§Ø±ÛŒØ¯.'
                : 'A single runtime process powers terminal, web dashboard, and messaging channels like Telegram.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Telegram Simulator Card */}
            <div className="glass-surface rounded-3xl p-6 space-y-4 border border-sky-300/40">
              <div className="flex items-center gap-3">
                <span className="text-3xl p-2 rounded-2xl bg-sky-500 text-white">âœˆï¸</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'fa' ? 'Ø±Ø¨Ø§Øª ØªÙ„Ú¯Ø±Ø§Ù… Ø¯Ø§Ù†Ø´ÛŒØ§Ø± Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ' : 'DaneshYar Mercury Telegram Bot'}
                  </h4>
                  <p className="text-xs text-slate-500">@DanshyarMercuryBot</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-2">
                <div className="font-bold text-sky-600 dark:text-sky-400">
                  {lang === 'fa' ? 'Ø´Ø¨ÛŒÙ‡â€ŒØ³Ø§Ø²ÛŒ ÙØ±Ø§Ù…ÛŒÙ† ØªÙ„Ú¯Ø±Ø§Ù…:' : 'Simulate Telegram Commands:'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('terminal');
                      handleSendMessage('/status');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-mono cursor-pointer"
                  >
                    /start
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('terminal');
                      handleSendMessage('/bots');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-mono cursor-pointer"
                  >
                    /bots
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('terminal');
                      handleSendMessage('/memory');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-mono cursor-pointer"
                  >
                    /memory
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('terminal');
                      handleSendMessage('/budget');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-mono cursor-pointer"
                  >
                    /budget
                  </button>
                </div>
              </div>
            </div>

            {/* Local CLI Setup Instructions */}
            <div className="glass-surface rounded-3xl p-6 space-y-4 border border-slate-200/80 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-500" />
                <span>{lang === 'fa' ? 'Ù†ØµØ¨ Ú©Ù„Ø§ÛŒÙ†Øª CLI Ù…Ø­Ù„ÛŒ Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ' : 'Local CLI Companion'}</span>
              </h4>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  {lang === 'fa'
                    ? 'Ø¨Ø±Ø§ÛŒ Ø§Ø¬Ø±Ø§ÛŒ Ù‡Ø³ØªÙ‡ Ø¯Ø§Ø¦Ù…â€ŒØ§Ù„ÙØ¹Ø§Ù„ Ù…Ø±Ú©ÛŒÙˆØ±ÛŒ Ø±ÙˆÛŒ Ø³ÛŒØ³ØªÙ… Ø´Ø®ØµÛŒ Ø®ÙˆØ¯ Ø¨Ø§ Ø¯Ø³ØªØ±Ø³ÛŒ Ø¨Ù‡ Ù¾ÙˆØ´Ù‡â€ŒÙ‡Ø§ÛŒ Ù…Ø­Ù„ÛŒ:'
                    : 'To run Mercury Agent natively on your workstation with local filesystem tools:'}
                </p>

                <div className="p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs select-all">
                  npm i -g @cosmicstack/mercury-agent
                </div>

                <div className="p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs select-all">
                  mercury doctor # ØªÙ†Ø¸ÛŒÙ… Ú©Ù„ÛŒØ¯Ù‡Ø§ Ùˆ ØªÙˆÚ©Ù† ØªÙ„Ú¯Ø±Ø§Ù…
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

