import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  ImagePlus,
  Upload,
  Globe,
  Sliders,
  Maximize2,
  Code2,
  Check,
  Copy,
  Layers,
  Zap,
  Volume2,
  ShieldCheck,
  ExternalLink,
  FileText,
  Share2,
  Link as LinkIcon,
  X,
  Printer,
  Expand,
  ListTree,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Bookmark,
  Search,
  Grid,
  Terminal,
  Laptop,
  Keyboard
} from 'lucide-react';
import { PdfFlipbook } from './react/PdfFlipbook';
import { SceneStudio } from './SceneStudio';

const GithubIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

export function App() {
  // Navigation View: 'studio' | 'docs'
  const [activeView, setActiveView] = useState<'studio' | 'world'>('studio');

  // Source State: URL or File
  const [pdfSource, setPdfSource] = useState<string | File>('/demo-document.pdf');
  const [fileName, setFileName] = useState<string>('demo-document.pdf');

  // Configurator Drawer Overlay (Hidden by default)
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);

  // Hero Tab: 'upload' | 'url'
  const [inputMode, setInputMode] = useState<'upload' | 'url'>('upload');
  const [remoteUrlInput, setRemoteUrlInput] = useState<string>('');
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  // Configurable Props State (Defaulting to clean Light Aura Theme)
  
  // AI Provider & Model Configuration State (Synchronized with localStorage)
  const [aiProvider, setAiProvider] = useState<'local' | 'gemini' | 'openai'>(() => {
    return (localStorage.getItem('flipbook_ai_provider') as any) || 'local';
  });
  const [aiGeminiKey, setAiGeminiKey] = useState<string>(() => {
    return localStorage.getItem('flipbook_ai_gemini_key') || '';
  });
  const [aiGeminiModel, setAiGeminiModel] = useState<string>(() => {
    return localStorage.getItem('flipbook_ai_gemini_model') || 'gemini-2.5-flash';
  });
  const [aiOpenAiKey, setAiOpenAiKey] = useState<string>(() => {
    return localStorage.getItem('flipbook_ai_openai_key') || '';
  });
  const [aiOpenAiModel, setAiOpenAiModel] = useState<string>(() => {
    return localStorage.getItem('flipbook_ai_openai_model') || 'gpt-4o-mini';
  });
  const [aiSavedNotice, setAiSavedNotice] = useState(false);

  const saveAiSettings = (key: string, val: string) => {
    localStorage.setItem(key, val);
    setAiSavedNotice(true);
    setTimeout(() => setAiSavedNotice(false), 2000);
  };

  const [config, setConfig] = useState({
    theme: 'light' as 'dark' | 'light' | 'wood',
    mode: 'auto' as 'auto' | 'single' | 'double',
    flippingTime: 800,
    toolbarPosition: 'top' as 'top' | 'bottom',
    stageHeight: 'medium' as 'compact' | 'medium' | 'large' | 'viewport',
    accentColor: '#0f172a',
    showLogo: true,
    showToolbar: true,
    showSidebar: true,
    showNavigation: true,
    showSearch: true,
    showOutline: true,
    showBookmarks: true,
    showThumbnails: true,
    showAiSummary: true,
    showZoom: true,
    showPrint: true,
    showSound: true,
    showFullscreen: true,
    showThemeToggle: true,
    showViewToggle: true,
    showFileUpload: true,
    showUrlInput: true,
    doubleClickZoom: true
  });

  // Global hidden file input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to validate PDF files reliably across OS / browsers
  const isPdfFile = (file: File) => {
    if (!file) return false;
    return (
      file.type === 'application/pdf' ||
      file.type.includes('pdf') ||
      file.name.toLowerCase().endsWith('.pdf') ||
      !file.type
    );
  };

  // Auto-detect ?pdf= or ?url= or ?src= or ?view= from query params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlParam = params.get('pdf') || params.get('url') || params.get('src');
      if (urlParam) {
        setPdfSource(urlParam);
        const name = urlParam.split('/').pop()?.split('?')[0] || 'remote-document.pdf';
        setFileName(decodeURIComponent(name));
        setTimeout(() => {
          document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
        }, 400);
      }
    }
  }, []);

  const handleFileUpload = (file: File) => {
    if (isPdfFile(file)) {
      setPdfSource(file);
      setFileName(file.name);
      setActiveView('studio');
      setTimeout(() => {
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleRemoteUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = remoteUrlInput.trim();
    if (clean) {
      setPdfSource(clean);
      const name = clean.split('/').pop()?.split('?')[0] || 'remote-document.pdf';
      setFileName(decodeURIComponent(name));
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.set('pdf', clean);
      window.history.pushState({}, '', newUrl.toString());
      setActiveView('studio');
      setTimeout(() => {
        document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleCopyShareLink = async () => {
    const shareUrl = new URL(window.location.href);
    if (typeof pdfSource === 'string') {
      shareUrl.searchParams.set('pdf', pdfSource);
    } else {
      shareUrl.searchParams.delete('pdf');
    }
    try {
      await navigator.clipboard.writeText(shareUrl.toString());
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 2000);
    } catch {
      setCopiedShareLink(false);
    }
  };

  const stageHeightClasses = {
    compact: 'h-[480px] sm:h-[540px] md:h-[580px]',
    medium: 'h-[520px] sm:h-[620px] md:h-[720px]',
    large: 'h-[600px] sm:h-[720px] md:h-[860px]',
    viewport: 'h-[calc(100vh-140px)] md:h-[calc(100vh-100px)]'
  };

  const accentPresets = [
    { name: 'Slate (Default)', hex: '#0f172a' },
    { name: 'Indigo', hex: '#4f46e5' },
    { name: 'Blue', hex: '#2563eb' },
    { name: 'Emerald', hex: '#059669' },
    { name: 'Amber', hex: '#d97706' },
    { name: 'Rose', hex: '#e11d48' },
  ];

  // Unique key for clean React remounting upon document source change
  const flipbookKey = typeof pdfSource === 'string'
    ? pdfSource
    : `${pdfSource.name}-${pdfSource.lastModified}-${pdfSource.size}`;

  if (activeView === 'world') {
    return <SceneStudio onExit={() => setActiveView('studio')} />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-slate-900 selection:text-white relative">
      {/* Global Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) handleFileUpload(f);
          e.target.value = '';
        }}
      />

      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 px-3 shadow-sm backdrop-blur sm:px-6">
        <nav dir="rtl" className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3">
          <button onClick={() => setActiveView('studio')} className="flex items-center gap-2.5 text-right"><span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-950 text-white"><BookOpen className="h-5 w-5" /></span><span className="text-base font-extrabold tracking-tight text-slate-950">BOOKS<span className="text-cyan-600">·</span>AI</span></button>
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button onClick={() => setActiveView('studio')} className={activeView === 'studio' ? 'rounded-lg bg-white px-3 py-2 text-slate-950 shadow-sm' : 'rounded-lg px-3 py-2 text-slate-500 hover:text-slate-900'}>قارئ الكتب</button>
            <button onClick={() => setActiveView('world')} className={activeView === 'world' ? 'rounded-lg bg-white px-3 py-2 text-slate-950 shadow-sm' : 'rounded-lg px-3 py-2 text-slate-500 hover:text-slate-900'}>استوديو 3D</button>
          </div>
          <div className="flex items-center gap-2"><button onClick={() => setShowConfigDrawer(true)} aria-label="إعدادات القارئ" title="إعدادات القارئ" className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"><Sliders className="h-4 w-4" /></button><button onClick={() => fileInputRef.current?.click()} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-950 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 sm:px-4 sm:text-sm"><Upload className="h-4 w-4" /><span className="hidden sm:inline">رفع PDF</span></button></div>
        </nav>
      </header>
      {activeView === 'studio' && (
        <main dir="rtl" className="relative z-10 mx-auto w-full max-w-[1500px] px-3 pb-8 pt-5 sm:px-6 sm:pt-7">
          <section className="mb-5 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div><h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">مكتبتك، في مساحة واحدة</h1><p className="mt-1 text-sm text-slate-500">ارفع ملف PDF وابدأ القراءة مباشرة.</p></div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => fileInputRef.current?.click()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800"><Upload className="h-4 w-4" /> رفع كتاب PDF</button>
              <button onClick={() => window.dispatchEvent(new CustomEvent('flipbook:toggle-immersive'))} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"><Maximize2 className="h-4 w-4" /> قراءة بملء الشاشة</button>
            </div>
          </section>
          <section id="studio" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex min-h-14 items-center justify-between gap-3 border-b border-slate-200 px-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-800"><FileText className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{fileName}</span></div>
              <div className="flex shrink-0 items-center gap-2">
                <button onClick={handleCopyShareLink} title="نسخ رابط الكتاب" aria-label="نسخ رابط الكتاب" className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">{copiedShareLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}</button>
                <button onClick={() => setShowConfigDrawer(true)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"><Sliders className="h-4 w-4" /><span className="hidden sm:inline">إعدادات القارئ</span></button>
              </div>
            </div>
            <div className={'w-full ' + stageHeightClasses[config.stageHeight] + ' bg-slate-100'}>
              <PdfFlipbook key={flipbookKey} src={pdfSource} theme={config.theme} mode={config.mode} toolbarPosition={config.toolbarPosition} toolbarStyle="glass-overlay" flippingTime={config.flippingTime} accentColor={config.accentColor} showLogo={config.showLogo} showToolbar={config.showToolbar} doubleClickZoom={config.doubleClickZoom} showSidebar={config.showSidebar} showNavigation={config.showNavigation} showSearch={config.showSearch} showOutline={config.showOutline} showBookmarks={config.showBookmarks} showThumbnails={config.showThumbnails} showAiSummary={config.showAiSummary} showZoom={config.showZoom} showPrint={config.showPrint} showSound={config.showSound} showFullscreen={config.showFullscreen} showThemeToggle={config.showThemeToggle} showViewToggle={config.showViewToggle} showFileUpload={config.showFileUpload} showUrlInput={config.showUrlInput} onFileSelect={(file) => { setPdfSource(file); setFileName(file.name); }} className="h-full w-full" />
            </div>
          </section>
        </main>
      )}

      {/* Props Configurator Overlay Drawer */}
      {showConfigDrawer && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setShowConfigDrawer(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 transition-opacity animate-in fade-in duration-200"
            aria-hidden="true"
          />

          {/* Drawer Sidebar */}
          <aside
            id="configurator"
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white border-l border-slate-200 shadow-2xl p-6 flex flex-col text-xs overflow-y-auto animate-in slide-in-from-right duration-250 text-slate-800"
            role="dialog"
            aria-label="إعدادات قارئ الكتب" dir="rtl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4" style={{ color: config.accentColor }} />
                <h2 className="font-semibold text-slate-900 text-sm">إعدادات قارئ الكتب</h2>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
                  style={{ color: config.accentColor, borderColor: `${config.accentColor}40`, backgroundColor: `${config.accentColor}10` }}
                >
                  Live Sync
                </span>
                <button
                  onClick={() => setShowConfigDrawer(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  aria-label="Close configurator"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

                        {/* AI Assistant Model & Provider Configuration */}
            <div className="mb-5 border-b border-slate-200 pb-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-slate-800 text-[11px] font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                  <span>AI Model & Provider</span>
                </label>
                <span className="text-[10px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {aiSavedNotice ? 'Saved!' : 'Ready'}
                </span>
              </div>

              {/* Provider Selection (Tabs) */}
              <div className="grid grid-cols-3 gap-1 mb-3">
                {[
                  { id: 'local', name: 'Offline', desc: 'Free & Private' },
                  { id: 'gemini', name: 'Gemini', desc: 'Google AI' },
                  { id: 'openai', name: 'OpenAI', desc: 'ChatGPT' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setAiProvider(p.id as any);
                      saveAiSettings('flipbook_ai_provider', p.id);
                    }}
                    className={`py-1.5 px-2 rounded-lg font-semibold cursor-pointer text-center text-[11px] border transition-all ${
                      aiProvider === p.id
                        ? 'bg-cyan-500 text-white border-rose-600 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <div>{p.name}</div>
                    <div className={`text-[9px] ${aiProvider === p.id ? 'text-rose-100' : 'text-slate-400'}`}>{p.desc}</div>
                  </button>
                ))}
              </div>

              {/* Gemini Provider Config */}
              {aiProvider === 'gemini' && (
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700">Model:</span>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-cyan-700 font-medium hover:underline"
                    >
                      Get Free Gemini Key ↗
                    </a>
                  </div>
                  <select
                    value={aiGeminiModel}
                    onChange={e => {
                      setAiGeminiModel(e.target.value);
                      saveAiSettings('flipbook_ai_gemini_model', e.target.value);
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-rose-500"
                  >
                    <option value="gemini-2.5-flash">gemini-2.5-flash (Fast & Powerful)</option>
                    <option value="gemini-2.0-flash">gemini-2.0-flash (Sub-second)</option>
                    <option value="gemini-1.5-pro">gemini-1.5-pro (Deep reasoning)</option>
                  </select>
                  <div>
                    <label className="text-[10px] text-slate-500 block mb-1">Google AI API Key</label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={aiGeminiKey}
                      onChange={e => {
                        setAiGeminiKey(e.target.value);
                        saveAiSettings('flipbook_ai_gemini_key', e.target.value);
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              )}

              {/* OpenAI Provider Config */}
              {aiProvider === 'openai' && (
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700">Model:</span>
                    <a
                      href="https://platform.openai.com/api-keys"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-rose-600 font-medium hover:underline"
                    >
                      Get OpenAI Key ↗
                    </a>
                  </div>
                  <select
                    value={aiOpenAiModel}
                    onChange={e => {
                      setAiOpenAiModel(e.target.value);
                      saveAiSettings('flipbook_ai_openai_model', e.target.value);
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-rose-500"
                  >
                    <option value="gpt-4o-mini">gpt-4o-mini (Cost-efficient)</option>
                    <option value="gpt-4o">gpt-4o (High intelligence)</option>
                  </select>
                  <div>
                    <label className="text-[10px] text-slate-500 block mb-1">OpenAI API Key</label>
                    <input
                      type="password"
                      placeholder="sk-..."
                      value={aiOpenAiKey}
                      onChange={e => {
                        setAiOpenAiKey(e.target.value);
                        saveAiSettings('flipbook_ai_openai_key', e.target.value);
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              )}

              {/* Local Provider Note */}
              {aiProvider === 'local' && (
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-800">100% Free & Offline:</span> Uses browser-native extractive NLP summarization with zero network calls and zero API key needed.
                </div>
              )}
            </div>

              {/* Double Click / Tap to Zoom Toggle */}
              <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Double Click / Tap to Zoom</span>
                  <span className="text-[10px] text-slate-400">Quickly toggle zoom (160% / 100%) on paper</span>
                </div>
                <button
                  onClick={() => setConfig(c => ({ ...c, doubleClickZoom: !c.doubleClickZoom }))}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    config.doubleClickZoom ? 'bg-rose-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                      config.doubleClickZoom ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

{/* Toolbar Position Selector */}
            <div className="mb-5 border-b border-slate-200 pb-5">
              <label className="block text-slate-600 text-[11px] font-semibold mb-1.5">Toolbar Floating Placement</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { key: 'top', label: 'Floating Top Overlay' },
                  { key: 'bottom', label: 'Floating Bottom Dock' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setConfig(c => ({ ...c, toolbarPosition: key as any }))}
                    className={`py-1.5 px-2 rounded-lg font-medium cursor-pointer transition-colors text-center border ${
                      config.toolbarPosition === key ? 'text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                    style={{ backgroundColor: config.toolbarPosition === key ? config.accentColor : undefined }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Area Height */}
            <div className="mb-5 border-b border-slate-200 pb-5">
              <label className="block text-slate-600 text-[11px] font-semibold mb-1.5">Display Area Height</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { key: 'compact', label: 'Compact (580px)' },                  { key: 'medium', label: 'Medium (720px)' },
                  { key: 'large', label: 'Large (860px)' },
                  { key: 'viewport', label: 'Full Viewport' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setConfig(c => ({ ...c, stageHeight: key as any }))}
                    className={`py-1.5 px-2 rounded-lg font-medium cursor-pointer transition-colors text-center border ${
                      config.stageHeight === key ? 'text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                    style={{ backgroundColor: config.stageHeight === key ? config.accentColor : undefined }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Coloring & Accent Swatches */}
            <div className="mb-5 border-b border-slate-200 pb-5">
              <label className="block text-slate-600 text-[11px] font-semibold mb-2">Accent Color Palette</label>
              <div className="flex items-center gap-2.5 flex-wrap">
                {accentPresets.map(({ name, hex }) => (
                  <button
                    key={hex}
                    onClick={() => setConfig(c => ({ ...c, accentColor: hex }))}
                    title={name}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer hover:scale-110 flex items-center justify-center ${
                      config.accentColor === hex ? 'border-slate-900 scale-110 shadow-xs' : 'border-slate-200'
                    }`}
                    style={{ backgroundColor: hex }}
                  >
                    {config.accentColor === hex && (
                      <Check className="w-3.5 h-3.5 text-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme & Mode Selectors */}
            <div className="space-y-4 mb-5 border-b border-slate-200 pb-5">
              <div>
                <label className="block text-slate-600 text-[11px] font-semibold mb-1.5">Theme Preset</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['light', 'dark', 'wood'] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => setConfig(c => ({ ...c, theme: t }))}
                      className={`py-1.5 rounded-lg capitalize font-medium cursor-pointer transition-colors border ${
                        config.theme === t ? 'text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                      style={{ backgroundColor: config.theme === t ? config.accentColor : undefined }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-600 text-[11px] font-semibold mb-1.5">Page Mode</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['auto', 'single', 'double'] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setConfig(c => ({ ...c, mode: m }))}
                      className={`py-1.5 rounded-lg capitalize font-medium cursor-pointer transition-colors border ${
                        config.mode === m ? 'text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                      style={{ backgroundColor: config.mode === m ? config.accentColor : undefined }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Flip Animation & Smoothness */}
            <div className="mb-5 border-b border-slate-200 pb-5">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-slate-600 text-[11px] font-semibold">Animation Smoothness</label>
                <span className="font-mono text-[10px] text-slate-800 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
                  {config.flippingTime}ms
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                {[
                  { time: 1000, label: 'Cinematic (1000ms)' },
                  { time: 800, label: 'Smooth (800ms)' },
                  { time: 600, label: 'Balanced (600ms)' },
                  { time: 400, label: 'Snappy (400ms)' },
                ].map(({ time, label }) => (
                  <button
                    key={time}
                    onClick={() => setConfig(c => ({ ...c, flippingTime: time }))}
                    className={`py-1.5 px-2 rounded-lg font-medium cursor-pointer transition-colors text-center border ${
                      config.flippingTime === time ? 'text-white border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                    style={{ backgroundColor: config.flippingTime === time ? config.accentColor : undefined }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min="300"
                max="1500"
                step="50"
                value={config.flippingTime}
                onChange={e => setConfig(c => ({ ...c, flippingTime: Number(e.target.value) }))}
                className="w-full cursor-pointer"
                style={{ accentColor: config.accentColor }}
              />
            </div>

            {/* Feature & Toolbar Toggles (100% Functional) */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-5">
              <span className="block text-[11px] font-semibold text-slate-600 mb-1">Toolbar & Feature Toggles</span>
              {[
                { key: 'showToolbar', label: 'Top Control Toolbar' },
                { key: 'showLogo', label: 'Brand Logo in Toolbar' },
                { key: 'showSidebar', label: 'Collapsible Sidebar' },
                { key: 'showNavigation', label: 'Page Turn Controls' },
                { key: 'showSearch', label: 'Full-Text Search' },
                { key: 'showOutline', label: 'Table of Contents' },
                { key: 'showBookmarks', label: 'Bookmark Manager' },
                { key: 'showThumbnails', label: 'Visual Miniature Thumbnails' },
                { key: 'showAiSummary', label: 'AI Document Assistant' },
                { key: 'showSound', label: 'Paper Audio Synthesis' },
                { key: 'showZoom', label: 'Zoom & Reset Controls' },
                { key: 'showViewToggle', label: '1-Page / 2-Page Mode' },
                { key: 'showPrint', label: 'Vector Document Print' },
                { key: 'showThemeToggle', label: 'Theme Switcher' },
                { key: 'showFullscreen', label: 'Dynamic Fullscreen' },
                { key: 'showFileUpload', label: 'Local File Upload' },
                { key: 'showUrlInput', label: 'Remote URL Input' },
              ].map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors border border-slate-200/60"
                >
                  <span className="text-slate-700 font-medium">{label}</span>
                  <input
                    type="checkbox"
                    checked={(config as any)[key]}
                    onChange={e => setConfig(c => ({ ...c, [key]: e.target.checked }))}
                    className="rounded border-slate-300 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                    style={{ accentColor: config.accentColor }}
                  />
                </label>
              ))}
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <button
                onClick={() => {
                  setPdfSource('/demo-document.pdf');
                  setFileName('demo-document.pdf');
                  window.history.pushState({}, '', window.location.pathname);
                }}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors font-semibold text-center cursor-pointer border border-slate-200"
              >
                Reset to Sample Document
              </button>
              <button
                onClick={() => setShowConfigDrawer(false)}
                className="w-full py-2 text-white rounded-lg transition-colors font-semibold text-center cursor-pointer shadow-xs hover:opacity-95"
                style={{ backgroundColor: config.accentColor }}
              >
                Apply & Close
              </button>
            </div>
          </aside>
        </>
      )}

      <footer dir="rtl" className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-400">BOOKS·AI</footer>
    </div>
  );
}