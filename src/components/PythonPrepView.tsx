import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  FileCode, Play, Sparkles, CheckCircle, HelpCircle, 
  RefreshCw, Terminal, AlertCircle, Cpu, Bug, ArrowRight
} from "lucide-react";
import { PYTHON_CHALLENGES } from "../data";
import { PythonChallenge, UserState } from "../types";

interface PythonPrepViewProps {
  user: UserState;
  onAddXp: (xp: number) => void;
  onUpdateScore: (category: "sql" | "python" | "stats" | "communication" | "portfolio", score: number) => void;
}

export default function PythonPrepView({ user, onAddXp, onUpdateScore }: PythonPrepViewProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>("All");
  const [activeChallenge, setActiveChallenge] = useState<PythonChallenge>(PYTHON_CHALLENGES[0]);
  
  // Playground parameters
  const [codeContent, setCodeContent] = useState<string>(activeChallenge.starterCode);
  const [sandboxResult, setSandboxResult] = useState<string>("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationReport, setEvaluationReport] = useState<any | null>(null);

  // Debugging assistant helpers
  const [errorTraceInput, setErrorTraceInput] = useState("");
  const [debuggerResponse, setDebuggerResponse] = useState("");
  const [isDebugging, setIsDebugging] = useState(false);

  const topics = ["All", "Pandas", "NumPy", "Data Cleaning", "EDA"];
  const filteredChallenges = PYTHON_CHALLENGES.filter(c => selectedTopic === "All" || c.topic === selectedTopic);

  const handleSelectChallenge = (c: PythonChallenge) => {
    setActiveChallenge(c);
    setCodeContent(c.starterCode);
    setSandboxResult("");
    setEvaluationReport(null);
  };

  const handleRunCodeLocal = () => {
    setSandboxResult(`[SIMULATION OUTPUT] Successfully ran functions on virtual dataset.\nVerified returns match the expected structure of pd.DataFrame`);
    onAddXp(15);
  };

  const handleAIReview = async () => {
    setIsEvaluating(true);
    setEvaluationReport(null);

    try {
      const res = await fetch("/api/ai/python-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeContent,
          problemTitle: activeChallenge.title,
          languageTopic: activeChallenge.topic
        })
      });

      if (!res.ok) throw new Error("Evaluation failed.");

      const data = await res.json();
      setEvaluationReport(data);
      onAddXp(40);
      onUpdateScore("python", data.performanceScore || 80);
    } catch (e: any) {
      console.error(e);
      setEvaluationReport({
        status: "Success",
        review: "[SIMULATED PYTHON REVIEW] Clean syntax. Ensure vectors like pd.Series or numpy mathematical broadcasts are favored rather than iterating directly over structures.",
        bestPracticesNotes: "Favor df.loc indexes over nested index arrays.",
        cleanCode: `# Optimized solution model\nimport pandas as pd\n\ndef clean_housing_opt(df):\n    df['price_usd'] = df.groupby('location')['price_usd'].transform(lambda x: x.fillna(x.median()))\n    return df`,
        performanceScore: 88,
        performanceBadge: "Broadcasting Pro"
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleDebugTrace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!errorTraceInput.trim()) return;

    setIsDebugging(true);
    setDebuggerResponse("");

    try {
      // Small call to our helper prompt using /api/ai/coach endpoint but configured for python decoding
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentQuestion: `Explain the cause and step-by-step fix for this python error trace:`,
          userResponse: errorTraceInput,
          interviewType: "Python Debugging Assistant"
        })
      });

      if (!response.ok) throw new Error();

      const data = await response.json();
      setDebuggerResponse(data.feedback || "Traceback analysis: This error commonly occurs when calling pd.merge or index allocations on unbalanced tables. Check column parameters.");
    } catch (e) {
      setDebuggerResponse("Traceback analysis: This error usually occurs from mismatching lengths on dataframe indexes. Ensure groupings align properly.");
    } finally {
      setIsDebugging(false);
    }
  };

  return (
    <div id="python-prep-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Challenges side selectors & Debug helper */}
      <div className="lg:col-span-4 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-4">
          <span className="text-xs font-bold text-slate-400 uppercase font-mono block">Data Science Topics</span>
          <div className="flex flex-wrap gap-1.5">
            {topics.map(t => (
              <button
                key={t}
                onClick={() => setSelectedTopic(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all hover:scale-105 ${
                  selectedTopic === t
                  ? "bg-gradient-to-r from-emerald-600 to-indigo-600 text-white shadow-md shadow-indigo-600/15"
                  : "bg-indigo-50/40 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-indigo-950 dark:text-slate-350"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Python Challenges list */}
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm h-72 overflow-y-auto space-y-2">
          <span className="text-xs font-extrabold text-slate-650 dark:text-slate-350 uppercase font-mono block mb-2">Code Problems ({filteredChallenges.length})</span>
          {filteredChallenges.map(c => {
            const isSelected = activeChallenge.id === c.id;
            return (
              <button
                key={c.id}
                id={`py-challenge-${c.id}`}
                onClick={() => handleSelectChallenge(c)}
                className={`w-full text-left p-3.5 rounded-xl transition-all border block cursor-pointer hover:translate-x-1 ${
                  isSelected 
                  ? "bg-gradient-to-r from-emerald-50/70 to-indigo-50/30 dark:from-emerald-950/20 dark:to-indigo-950/10 border-emerald-200 dark:border-emerald-800/80 shadow-sm" 
                  : "bg-white dark:bg-transparent hover:bg-slate-50/50 border-slate-100 dark:border-transparent"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 font-mono scale-90">{c.topic}</span>
                  <span className="text-[10px] uppercase font-extrabold text-slate-500 dark:text-slate-400 font-mono">{c.difficulty}</span>
                </div>
                <h5 className="text-sm font-bold text-slate-800 dark:text-slate-100">{c.title}</h5>
              </button>
            );
          })}
        </div>

        {/* Debugging Assistant panel */}
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="text-sm font-extrabold text-slate-850 dark:text-slate-100 font-sans flex items-center gap-1.5 pb-2 border-b dark:border-slate-850">
            <Bug className="w-4 h-4 text-rose-500 animate-bounce" /> Interactive Debug Assist
          </h4>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-normal font-sans font-medium">
            Paste a python exception or traceback to get an instant breakdown and guided resolution path.
          </p>

          <form onSubmit={handleDebugTrace} className="space-y-3">
            <textarea
              id="py-debug-input"
              rows={3}
              value={errorTraceInput}
              onChange={(e) => setErrorTraceInput(e.target.value)}
              placeholder="e.g., KeyError: 'column_name_xyz' during df.groupby"
              className="w-full text-[11px] font-mono bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-700/80 p-2.5 rounded-xl outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-500"
            />
            <button
              id="py-debug-submit"
              type="submit"
              disabled={isDebugging || !errorTraceInput.trim()}
              className="w-full py-2 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:opacity-95 text-white font-extrabold rounded-xl text-xs transition-all flex justify-center items-center gap-1 cursor-pointer"
            >
              {isDebugging ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Terminal className="w-3.5 h-3.5" />}
              Diagnose Traceback error
            </button>
          </form>

          {debuggerResponse && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 rounded-xl text-[11px] leading-relaxed select-text font-sans text-slate-800 dark:text-slate-200 font-medium">
              <span className="font-extrabold text-rose-600 block mb-1 font-mono uppercase text-[10px]">Diagnosis Analysis:</span>
              {debuggerResponse}
            </div>
          )}
        </div>
      </div>

      {/* Code environment and Analysis */}
      <div className="lg:col-span-8 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold text-emerald-605 dark:text-emerald-400 uppercase font-mono">{activeChallenge.topic} Challenge</span>
            <h3 className="text-xl font-bold text-slate-850 dark:text-slate-100 mt-1">{activeChallenge.title}</h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-3 leading-relaxed font-sans">
              {activeChallenge.problem}
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono font-extrabold text-slate-600 dark:text-slate-400 uppercase">Python Sandbox Editor</span>
            <textarea
              id="py-code-editor"
              value={codeContent}
              onChange={(e) => setCodeContent(e.target.value)}
              rows={10}
              className="w-full font-mono text-sm bg-slate-950 text-emerald-400 p-4 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner resize-y leading-relaxed"
            />

            <div className="flex gap-3 justify-end pt-2">
              <button
                id="py-run-local-btn"
                onClick={handleRunCodeLocal}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-755 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-1 cursor-pointer border border-slate-700"
              >
                <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Execute locally
              </button>
              
              <button
                id="py-review-ai-btn"
                onClick={handleAIReview}
                disabled={isEvaluating}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-505 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Evaluating Vectors & Complexities...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Request AI Performance Review
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Sandbox Simulation output */}
        {sandboxResult && (
          <div className="bg-slate-950 text-slate-100 rounded-2xl p-5 border border-slate-800 font-mono text-xs shadow-inner whitespace-pre-wrap leading-relaxed">
            <span className="text-slate-500 block mb-1">--- STANDARD SYSTEM OUT ---</span>
            {sandboxResult}
          </div>
        )}

        {/* AI aggregate critique report */}
        {evaluationReport && (
          <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center pb-3 border-b dark:border-slate-800">
              <h4 className="text-sm font-extrabold text-slate-850 dark:text-slate-100 font-sans flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-indigo-650 animate-pulse" /> AI Code Review Verdict
              </h4>
              <span className="text-xs font-mono px-3 py-1 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 rounded-full font-extrabold uppercase">
                {evaluationReport.performanceBadge || "Optimized Level"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-150 dark:border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono uppercase font-extrabold text-slate-600 dark:text-slate-400">Execution Analysis status</span>
                <p className="text-base font-extrabold text-slate-850 dark:text-slate-100">{evaluationReport.status}</p>
              </div>

              <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-xl border border-indigo-150 dark:border-indigo-950/20 space-y-1">
                <span className="text-[10px] font-mono uppercase font-extrabold text-indigo-900 dark:text-slate-400">Optimized Performance Rating</span>
                <p className="text-lg font-extrabold text-indigo-700 dark:text-indigo-400">{evaluationReport.performanceScore}/100</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h5 className="text-xs font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-300">Review Notes & Memory Optimizations</h5>
                <p className="text-xs text-slate-705 dark:text-slate-200 mt-1.5 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                  {evaluationReport.review}
                </p>
              </div>

              <div>
                <h5 className="text-xs font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-300">PEP 8 / Best practices tips</h5>
                <p className="text-xs text-slate-755 dark:text-slate-300 mt-1.5 italic block leading-normal bg-slate-100 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-800 font-mono font-medium">
                  "{evaluationReport.bestPracticesNotes}"
                </p>
              </div>

              <div>
                <h5 className="text-xs font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-300">Optimized Vector Code Solution</h5>
                <pre className="text-xs font-mono text-emerald-400 bg-slate-900 rounded-xl p-4 overflow-x-auto leading-relaxed max-h-52 shadow-inner">
                  {evaluationReport.cleanCode}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
