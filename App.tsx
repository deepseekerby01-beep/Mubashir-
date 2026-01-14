
import React, { useState, useEffect } from 'react';
import { MedicalSubject, DiagramType, DiagramResult } from './types';
import Sidebar from './components/Sidebar';
import { GeminiService } from './services/geminiService';
import { 
  Search, 
  Sparkles, 
  Download, 
  Share2, 
  Loader2, 
  ChevronRight,
  Info,
  Clock,
  Zap,
  Crown,
  Settings2,
  FileText
} from 'lucide-react';

const App: React.FC = () => {
  const [subject, setSubject] = useState<MedicalSubject>(MedicalSubject.ANATOMY);
  const [diagType, setDiagType] = useState<DiagramType>(DiagramType.ANATOMICAL);
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [result, setResult] = useState<DiagramResult | null>(null);
  const [history, setHistory] = useState<DiagramResult[]>([]);
  const [showKeyModal, setShowKeyModal] = useState(false);

  // Check if Pro is available when toggled
  const handleProToggle = async () => {
    if (!isPro) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        setShowKeyModal(true);
        return;
      }
    }
    setIsPro(!isPro);
  };

  const handleOpenKeySelector = async () => {
    await window.aistudio.openSelectKey();
    setIsPro(true);
    setShowKeyModal(false);
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!topic.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const [imageUrl, clinicalNotes] = await Promise.all([
        GeminiService.generateMedicalDiagram(topic, subject, diagType, isPro),
        GeminiService.generateClinicalNotes(topic, subject)
      ]);

      const newResult: DiagramResult = {
        imageUrl,
        clinicalNotes,
        subject,
        topic,
        type: diagType,
        isPro,
        timestamp: Date.now()
      };

      setResult(newResult);
      setHistory(prev => [newResult, ...prev].slice(0, 15));
    } catch (err: any) {
      // Logic to reset key selection state and prompt if the key selection is stale or invalid
      if (err.message?.includes("Requested entity was not found")) {
        await window.aistudio.openSelectKey();
        setIsGenerating(false);
        return;
      }
      alert("An error occurred during synthesis. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden text-slate-800">
      <Sidebar currentSubject={subject} onSubjectChange={setSubject} />

      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Control Bar */}
        <header className="border-b border-slate-100 px-6 py-4 flex flex-col md:flex-row items-center gap-4 bg-white/80 backdrop-blur-md sticky top-0 z-20">
          <form onSubmit={handleGenerate} className="flex-1 w-full flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={`Search ${subject} concepts...`}
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none"
              />
            </div>
            
            <div className="hidden lg:flex gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
              {Object.values(DiagramType).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDiagType(t)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-tight transition-all ${
                    diagType === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {t.split(' ')[0]}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isGenerating || !topic.trim()}
              className="bg-blue-600 text-white px-5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-100 transition-all"
            >
              {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
              <span>{isGenerating ? 'Analyzing' : 'Create'}</span>
            </button>
          </form>

          <div className="flex items-center gap-4 border-l pl-4 border-slate-100">
            <button
              onClick={handleProToggle}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
                isPro 
                  ? 'border-amber-200 bg-amber-50 text-amber-700' 
                  : 'border-slate-200 text-slate-500 grayscale'
              }`}
            >
              <Crown size={14} fill={isPro ? "currentColor" : "none"} />
              <span className="text-xs font-bold uppercase tracking-tighter">Pro 2K</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {!result && !isGenerating ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-6">
              <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center">
                <Sparkles className="text-blue-500" size={40} />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Visualize Medical Complexity</h2>
                <p className="text-slate-500 leading-relaxed">
                  Enter any MBBS concept to generate high-fidelity diagrams. Use <b>Pro Mode</b> for 2K anatomical illustrations or <b>Standard Mode</b> for free conceptual flowcharts.
                </p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-2">
                {["Circle of Willis", "Krebs Cycle", "Brachial Plexus", "Nephron Histology"].map(t => (
                  <button 
                    key={t}
                    onClick={() => { setTopic(t); handleGenerate(); }}
                    className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    Try "{t}"
                  </button>
                ))}
              </div>

              {history.length > 0 && (
                <div className="w-full pt-12 text-left">
                  <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                    <Clock size={12} /> Recent Lab Work
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {history.map((h, i) => (
                      <button 
                        key={i} 
                        onClick={() => { setResult(h); setTopic(h.topic); }}
                        className="group relative aspect-square rounded-2xl overflow-hidden border border-slate-100 shadow-sm"
                      >
                        <img src={h.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex flex-col justify-end p-3 text-left">
                          <p className="text-[9px] font-bold text-white/60 uppercase">{h.subject}</p>
                          <p className="text-[11px] font-bold text-white truncate">{h.topic}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Main Viewport */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden shadow-2xl shadow-slate-200/50">
                  <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-600 p-2 rounded-lg text-white">
                        <Settings2 size={16} />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 leading-none">{isGenerating ? 'Synthesizing Rendering...' : result?.topic}</h4>
                        <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-tight">
                          {isGenerating ? 'Processing Model Weights' : `${result?.subject} • ${result?.type}`}
                        </p>
                      </div>
                    </div>
                    {result && !isGenerating && (
                      <button 
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = result.imageUrl;
                          a.download = `${result.topic}.png`;
                          a.click();
                        }}
                        className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"
                      >
                        <Download size={20} />
                      </button>
                    )}
                  </div>
                  
                  <div className="aspect-square flex items-center justify-center p-4">
                    {isGenerating ? (
                      <div className="text-center space-y-4">
                        <Loader2 className="animate-spin text-blue-500 mx-auto" size={40} />
                        <p className="text-sm font-bold text-slate-400 animate-pulse">Rendering anatomical vectors...</p>
                      </div>
                    ) : (
                      <img src={result?.imageUrl} className="max-w-full max-h-full rounded-xl" />
                    )}
                  </div>
                </div>
              </div>

              {/* Lab Notes & Quiz */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col h-full min-h-[500px]">
                  <div className="flex items-center gap-2 mb-6 text-blue-600">
                    <FileText size={20} />
                    <h4 className="font-black text-xs uppercase tracking-widest">Professor's Insight</h4>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    {isGenerating ? (
                      <div className="space-y-4">
                        <div className="h-4 bg-slate-50 rounded-full w-3/4 animate-pulse" />
                        <div className="h-4 bg-slate-50 rounded-full w-full animate-pulse" />
                        <div className="h-4 bg-slate-50 rounded-full w-2/3 animate-pulse" />
                      </div>
                    ) : (
                      <div className="prose prose-sm text-slate-600 prose-headings:text-slate-900 prose-strong:text-blue-700">
                        {result?.clinicalNotes ? (
                          <div className="whitespace-pre-wrap leading-relaxed">
                            {result.clinicalNotes.split('\n').map((line, i) => {
                                if (line.startsWith('**')) return <p key={i} className="font-bold text-slate-900 mt-4 border-l-2 border-blue-500 pl-2">{line.replace(/\*\*/g, '')}</p>;
                                return <p key={i} className="mb-2 text-xs">{line}</p>;
                            })}
                          </div>
                        ) : "Clinical summary will be calculated here."}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Key Selection Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-8 shadow-2xl space-y-6">
            <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center">
              <Crown className="text-amber-500" size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Unlock Pro Synthesis</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Gemini 3 Pro generates 2K high-resolution medical illustrations. This feature requires selecting a personal API key from a paid GCP project.
              </p>
            </div>
            <div className="space-y-3">
              <button 
                onClick={handleOpenKeySelector}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-100"
              >
                Select Premium API Key
              </button>
              <button 
                onClick={() => setShowKeyModal(false)}
                className="w-full py-3 text-slate-400 font-bold hover:text-slate-600 transition-colors"
              >
                Keep Standard Free Version
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
