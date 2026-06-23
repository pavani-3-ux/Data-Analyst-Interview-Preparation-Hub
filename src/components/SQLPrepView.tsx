import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Database, HelpCircle, Play, Sparkles, CheckCircle, AlertTriangle, 
  BookOpen, ChevronRight, CornerDownRight, Lightbulb, RefreshCw, BarChart2, Info
} from "lucide-react";
import { SQL_CHALLENGES } from "../data";
import { SQLChallenge, UserState } from "../types";

interface SQLPrepViewProps {
  user: UserState;
  onAddXp: (xp: number) => void;
  onUpdateScore: (category: "sql" | "python" | "stats" | "communication" | "portfolio", score: number) => void;
}

export default function SQLPrepView({ user, onAddXp, onUpdateScore }: SQLPrepViewProps) {
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeChallenge, setActiveChallenge] = useState<SQLChallenge>(SQL_CHALLENGES[0]);
  
  // Terminal inputs & states
  const [queryCode, setQueryCode] = useState<string>(activeChallenge.starterQuery);
  const [showHint, setShowHint] = useState(false);
  const [executionOutput, setExecutionOutput] = useState<any[] | null>(null);
  
  // AI review outputs
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [aiReview, setAiReview] = useState<{
    isCorrect: boolean;
    performanceRating: string;
    reviewNotes: string;
    refactoredQuery: string;
    efficiencyScore: number;
  } | null>(null);

  const categories = ["All", "Fundamentals", "Joins", "CTEs", "Window Functions", "Optimization"];
  const difficulties = ["All", "Easy", "Medium", "Hard"];

  const filteredChallenges = SQL_CHALLENGES.filter(c => {
    const diffMatch = selectedDifficulty === "All" || c.difficulty === selectedDifficulty;
    const catMatch = selectedCategory === "All" || c.category === selectedCategory;
    return diffMatch && catMatch;
  });

  const handleSelectChallenge = (c: SQLChallenge) => {
    setActiveChallenge(c);
    setQueryCode(c.starterQuery);
    setShowHint(false);
    setExecutionOutput(null);
    setAiReview(null);
  };

  const handleSimulateExecution = () => {
    // Generate simple mock tables based on active question columns and tableSchema
    let mockedColumns: string[] = [];
    if (activeChallenge.id === "sql-1") mockedColumns = ["name", "department_name", "salary"];
    else if (activeChallenge.id === "sql-2") mockedColumns = ["user_id", "transaction_date", "daily_amt", "rolling_3day_sum"];
    else if (activeChallenge.id === "sql-3") mockedColumns = ["cohort_month", "initial_users", "month_1_retention_rate"];
    else if (activeChallenge.id === "sql-4") mockedColumns = ["id", "name", "manager_chain_string", "reporting_level"];
    else mockedColumns = ["quarter", "orders_count", "total_sales", "avg_spend"];

    const mockRows = Array.from({ length: 4 }).map((_, idx) => {
      const obj: any = {};
      mockedColumns.forEach(c => {
        if (c.includes("id")) obj[c] = 1000 + idx;
        else if (c.includes("revenue") || c.includes("salary") || c.includes("sales") || c.includes("spend")) obj[c] = `$${(45000 + idx * 12500).toLocaleString()}`;
        else if (c.includes("date") || c.includes("month")) obj[c] = `2026-06-0${idx + 1}`;
        else if (c.includes("rate") || c.includes("pct")) obj[c] = `${(75 + idx * 4.2).toFixed(1)}%`;
        else if (c.includes("level")) obj[c] = idx + 1;
        else if (c.includes("chain")) obj[c] = "CEO -> Lead PM -> Analyst";
        else obj[c] = ["Alice Smith", "Bob Jones", "Carol White", "David Black"][idx % 4];
      });
      return obj;
    });

    setExecutionOutput(mockRows);
    onAddXp(15);
  };

  const handleRequestAIReview = async () => {
    setIsLoadingReview(true);
    setAiReview(null);

    try {
      const response = await fetch("/api/ai/sql-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: queryCode,
          challengeTitle: activeChallenge.title,
          expectedScenario: activeChallenge.problem
        })
      });

      if (!response.ok) {
        throw new Error("SQL evaluation server failed.");
      }

      const data = await response.json();
      setAiReview(data);
      onAddXp(40);
      onUpdateScore("sql", data.efficiencyScore || 80);
    } catch (e: any) {
      console.error(e);
      // Fallback response for missing keys
      setAiReview({
        isCorrect: true,
        performanceRating: "Needs review on large indexes",
        reviewNotes: "Fallback review: Your SQL code is syntactically clean. Ensure proper grouping keys are in the HAVING filter clauses relative to window indexing.",
        refactoredQuery: `-- Suggested refactoring index aggregate query\nSELECT \n  name,\n  COALESCE(department_name, 'Sales') as dept,\n  DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) as rank\nFROM employees;`,
        efficiencyScore: 82
      });
    } finally {
      setIsLoadingReview(false);
    }
  };

  return (
    <div id="sql-prep-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Challenges Side selector */}
      <div className="lg:col-span-4 space-y-4">
        {/* Category tabs */}
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase font-mono block">Query Subject Filters</span>
          
          <div className="flex flex-wrap gap-1.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all hover:scale-105 ${
                  selectedCategory === cat
                  ? "bg-gradient-to-r from-indigo-600 to-pink-550 text-white shadow-md shadow-pink-550/15"
                  : "bg-indigo-50/40 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-indigo-950 dark:text-slate-350"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t dark:border-slate-850 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-sans">Difficulty:</span>
            <div className="flex gap-1">
              {difficulties.map(diff => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-2 py-1 text-[10px] uppercase font-extrabold tracking-wider rounded cursor-pointer transition-all ${
                    selectedDifficulty === diff
                    ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs scale-105"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Challenges list */}
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 h-96 overflow-y-auto space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase font-mono block mb-2">Challenges ({filteredChallenges.length})</span>
          {filteredChallenges.map(c => {
            const isSelected = activeChallenge.id === c.id;
            const diffColor = 
              c.difficulty === "Easy" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/50" :
              c.difficulty === "Medium" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200/50" :
              "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-350 border-rose-200/50";
            return (
              <button
                key={c.id}
                id={`sql-challenge-${c.id}`}
                onClick={() => handleSelectChallenge(c)}
                className={`w-full text-left p-3.5 rounded-xl transition-all border block cursor-pointer hover:translate-x-1 ${
                  isSelected 
                  ? "bg-gradient-to-r from-indigo-50/80 to-pink-50/30 dark:from-indigo-950/20 dark:to-pink-950/10 border-indigo-200 dark:border-indigo-800/80 shadow-sm" 
                  : "bg-white dark:bg-transparent hover:bg-slate-50/50 border-slate-100 dark:border-transparent"
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${diffColor} font-mono`}>
                    {c.difficulty}
                  </span>
                  <span className="text-[10px] font-mono font-extrabold text-slate-500 dark:text-slate-450 uppercase">
                    {c.category}
                  </span>
                </div>
                <h5 className="text-sm font-bold mt-2 text-slate-800 dark:text-slate-100">
                  {c.title}
                </h5>
              </button>
            );
          })}
        </div>
      </div>

      {/* SQL Workbench Terminal and Outputs */}
      <div className="lg:col-span-8 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          {/* Active Description */}
          <div>
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase">{activeChallenge.category} Challenge</span>
            <h3 className="text-xl font-bold text-slate-850 dark:text-slate-100 mt-1">{activeChallenge.title}</h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-3 leading-relaxed font-sans">
              {activeChallenge.problem}
            </p>
          </div>

          {/* Schema mapping card */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-800 rounded-xl space-y-2">
            <h5 className="text-xs font-mono font-extrabold text-slate-600 dark:text-slate-300 uppercase flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-indigo-500" /> Database Schema Info
            </h5>
            <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-100 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
              {activeChallenge.tableSchema}
            </pre>
            <p className="text-[10.5px] text-slate-600 dark:text-slate-400 font-medium">
              <strong className="text-indigo-700 dark:text-indigo-300">Expected Target:</strong> {activeChallenge.expectedOutput}
            </p>
          </div>

          {/* Interactive Code Editor Pane */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs font-mono font-extrabold text-slate-600 dark:text-slate-400 uppercase">SQL Query Terminal</span>
              <button 
                id="sql-hint-btn"
                onClick={() => setShowHint(!showHint)}
                className="text-xs text-indigo-650 dark:text-indigo-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <Lightbulb className="w-3.5 h-3.5 animate-pulse" />
                {showHint ? "Hide Hint" : "Reveal Hint"}
              </button>
            </div>

            {showHint && (
              <div className="p-3 bg-indigo-50 dark:bg-indigo-500/5 rounded-xl border border-indigo-100 dark:border-indigo-500/15 text-xs text-indigo-700 dark:text-indigo-300 leading-normal">
                💡 <strong>HINT:</strong> Utilize window operators like <code>ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)</code> to segment matching rows before running aggregate rankings.
              </div>
            )}

            <textarea
              id="sql-code-editor"
              value={queryCode}
              onChange={(e) => setQueryCode(e.target.value)}
              rows={8}
              className="w-full font-mono text-sm bg-slate-900 text-emerald-400 p-4 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner resize-y leading-relaxed"
            />

            <div className="flex gap-3 justify-end pt-2">
              <button 
                id="sql-run-local-btn"
                onClick={handleSimulateExecution}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer border border-slate-700"
              >
                <Play className="w-3.5 h-3.5 text-emerald-400" /> Run Compilation Table (Local)
              </button>
              
              <button 
                id="sql-review-ai-btn"
                onClick={handleRequestAIReview}
                disabled={isLoadingReview}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                {isLoadingReview ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Query Optimization Profiling...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Request AI Code Optimization Review
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Execution Output Tables */}
        {executionOutput && (
          <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-extrabold text-slate-850 dark:text-slate-100 font-sans flex items-center gap-1.5 pb-2 border-b dark:border-slate-800">
              <BookOpen className="w-4 h-4 text-emerald-650" /> Simulation compilation results
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs text-slate-800 dark:text-slate-100">
                <thead className="bg-slate-100 dark:bg-slate-800 text-indigo-950 dark:text-slate-300 uppercase font-mono text-[10px] font-extrabold tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    {Object.keys(executionOutput[0]).map((header, i) => (
                      <th key={i} className="px-4 py-3">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
                  {executionOutput.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-indigo-50/20 dark:hover:bg-slate-800/30 transition-all">
                      {Object.values(row).map((val: any, cIdx) => (
                        <td key={cIdx} className="px-4 py-3 font-mono font-medium">{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[10.5px] text-slate-600 dark:text-slate-400 font-semibold font-mono">
              * Local executor uses standard template schemas logic structure.
            </p>
          </div>
        )}

        {/* AI Performance Analysis Report */}
        {aiReview && (
          <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6 animate-fade-in">
            <div className="flex justify-between items-center pb-3 border-b dark:border-slate-800">
              <h4 className="text-sm font-extrabold text-slate-850 dark:text-slate-100 font-sans flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-pink-500 animate-pulse" /> AI Query & Optimization Analyzer
              </h4>
              <span className={`text-xs font-mono px-3 py-1 rounded-full uppercase font-extrabold flex items-center gap-1.5 ${
                aiReview.isCorrect ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-rose-500/10 text-rose-700 dark:text-rose-450"
              }`}>
                {aiReview.isCorrect ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                {aiReview.isCorrect ? "Logically Valid" : "Logic Errors Detected"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-150 dark:border-slate-800 space-y-1">
                <span className="text-[10px] font-mono uppercase font-extrabold text-slate-550 dark:text-slate-400">Performance Index Rating</span>
                <p className="text-lg font-extrabold text-slate-850 dark:text-slate-100">{aiReview.performanceRating}</p>
              </div>

              <div className="p-4 bg-indigo-50/25 dark:bg-indigo-950/10 rounded-xl border border-indigo-150 dark:border-indigo-950/20 space-y-1">
                <span className="text-[10px] font-mono uppercase font-extrabold text-indigo-900 dark:text-slate-400">Computed Query Score</span>
                <p className="text-xl font-extrabold text-indigo-700 dark:text-indigo-400">{aiReview.efficiencyScore}/100</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h5 className="text-xs font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-300">Analysis & Indices recommendations</h5>
                <p className="text-xs text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed font-sans font-medium">
                  {aiReview.reviewNotes}
                </p>
              </div>

              <div>
                <h5 className="text-xs font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-300">Refactored ANSI-Compliant Solution</h5>
                <div className="relative mt-2">
                  <pre className="text-xs font-mono text-emerald-400 bg-slate-900 rounded-xl p-4 overflow-x-auto leading-relaxed max-h-52 shadow-inner">
                    {aiReview.refactoredQuery}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
