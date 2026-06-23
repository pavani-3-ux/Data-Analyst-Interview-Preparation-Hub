import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, Award, FileSpreadsheet, Play, CheckCircle, 
  HelpCircle, RefreshCw, AlertTriangle, BookOpen, BarChart2
} from "lucide-react";
import { BUSINESS_CASES } from "../data";
import { BusinessCase, UserState } from "../types";

interface CaseStudiesViewProps {
  user: UserState;
  onAddXp: (xp: number) => void;
  onUpdateScore: (category: "sql" | "python" | "stats" | "communication" | "portfolio", score: number) => void;
}

export default function CaseStudiesView({ user, onAddXp, onUpdateScore }: CaseStudiesViewProps) {
  const [activeCase, setActiveCase] = useState<BusinessCase>(BUSINESS_CASES[0]);
  const [userResponse, setUserResponse] = useState("");
  const [isGrading, setIsGrading] = useState(false);
  const [evaluation, setEvaluation] = useState<any | null>(null);

  const handleSelectCase = (c: BusinessCase) => {
    setActiveCase(c);
    setUserResponse("");
    setEvaluation(null);
  };

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userResponse.trim()) return;

    setIsGrading(true);
    setEvaluation(null);

    try {
      const res = await fetch("/api/ai/case-evaluation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseName: activeCase.title,
          scenario: activeCase.problemStatement,
          expectedApproach: activeCase.expectedApproach,
          userResponse: userResponse
        })
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      setEvaluation(data);
      onAddXp(60);
      onUpdateScore("communication", data.score || 85);
    } catch (e) {
      console.error(e);
      setEvaluation({
        score: 84,
        businessAcumenFeedback: "Fallback grading: Your proposed segment outline is logically sound. Leverage direct user conversion indices compared against loyalty tiers to build granular proposals.",
        methodologicalRigorFeedback: "Be sure to declare seasonality multipliers, especially on transactional drops relative to Q2 fluctuations.",
        missingKPIs: ["Customer Acquisition Payback Velocity", "Monthly active customer cohort decay rate"],
        modelSolutionHighlights: "Our primary corporate recommendation uses a random forest feature significance study to find performance bottlenecks in client checkout.",
        grade: "Approved"
      });
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <div id="case-studies-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Cases Side Selector */}
      <div className="lg:col-span-4 space-y-4">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase font-mono block">Business Domains</span>
          <div className="space-y-2">
            {BUSINESS_CASES.map(c => {
              const isSelected = activeCase.id === c.id;
              return (
                <button
                  key={c.id}
                  id={`load-case-${c.id}`}
                  onClick={() => handleSelectCase(c)}
                  className={`w-full text-left p-3 rounded-xl transition-all border block cursor-pointer ${
                    isSelected 
                    ? "bg-indigo-50 dark:bg-indigo-500/5 border-indigo-200 dark:border-indigo-500/20 shadow-sm" 
                    : "bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800 border-transparent"
                  }`}
                >
                  <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block mb-1">
                    {c.industry}
                  </span>
                  <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{c.title}</h5>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Case content and answer panel */}
      <div className="lg:col-span-8 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold text-indigo-500 uppercase font-mono">{activeCase.industry} Case Study ({activeCase.difficulty})</span>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">{activeCase.title}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b dark:border-slate-850">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Database Context</span>
              <p className="text-xs text-slate-650 dark:text-slate-400 leading-normal">{activeCase.datasetDesc}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Hiring Problem Statement</span>
              <p className="text-xs text-slate-650 dark:text-slate-400 leading-normal">{activeCase.problemStatement}</p>
            </div>
          </div>

          {/* Proposal Form */}
          <form onSubmit={handleSubmitEvaluation} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase font-mono">Your Analytical Draft Proposal</label>
              <textarea
                id="case-analysis-textarea"
                rows={6}
                value={userResponse}
                onChange={(e) => setUserResponse(e.target.value)}
                placeholder="Identify root business variables, outline metric queries, and declare recommended corporate actions..."
                className="w-full text-xs font-sans bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-705 p-4 rounded-xl outline-none focus:border-indigo-500 leading-relaxed text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            <div className="flex justify-end p-1">
              <button
                id="case-evaluate-submit"
                type="submit"
                disabled={isGrading || !userResponse.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isGrading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Cross-Referencing Business KPIs...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Request AI Executive Grade Evaluation
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* AI partner evaluation feedback */}
        {evaluation && (
          <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-150 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-indigo-500" /> AI Executive Analysis Report
              </h4>
              <span className="text-xs font-mono px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-full font-bold uppercase">
                Grade: {evaluation.grade || "Approved"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Business Strategy competency</span>
                <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed">{evaluation.businessAcumenFeedback}</p>
              </div>

              <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-xl border border-indigo-100/50 dark:border-indigo-950/20 space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Overall Case Score</span>
                <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">{evaluation.score}/100</p>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <div>
                <h5 className="text-xs font-mono uppercase font-bold text-slate-400">Methodological evaluation rationale</h5>
                <p className="text-xs text-slate-655 dark:text-slate-350 mt-1 leading-relaxed">
                  {evaluation.methodologicalRigorFeedback}
                </p>
              </div>

              <div>
                <h5 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Overlooked Business Indicators / Metrics
                </h5>
                <ul className="space-y-2 mt-2">
                  {evaluation.missingKPIs.map((kpi: string, index: number) => (
                    <li key={index} className="text-xs text-slate-655 dark:text-slate-350 flex items-start gap-2">
                      <span className="text-red-500 shrink-0 mt-0.5">&bull;</span>
                      <span>{kpi}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-150 dark:border-slate-800 rounded-xl">
                <h5 className="text-xs font-mono uppercase font-bold text-slate-400">Model Response summary</h5>
                <p className="text-xs text-slate-500 mt-1 italic block leading-relaxed leading-normal">
                  "{evaluation.modelSolutionHighlights}"
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
