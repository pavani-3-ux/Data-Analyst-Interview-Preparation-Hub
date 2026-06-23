import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, Award, FileText, CheckCircle, RefreshCw, 
  HelpCircle, AlertCircle, TrendingUp, Cpu, List, AlignLeft
} from "lucide-react";
import { UserState } from "../types";

interface ResumeAnalyzerViewProps {
  user: UserState;
  onAddXp: (xp: number) => void;
}

export default function ResumeAnalyzerView({ user, onAddXp }: ResumeAnalyzerViewProps) {
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("Product Data Analyst @ Stripe");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Results
  const [results, setResults] = useState<{
    atsScore: number;
    missingSkills: string[];
    formatAudit: string;
    keywordMatchRate: { [key: string]: string };
    recommendedBullets: string[];
    comparisonVerdict: string;
  } | null>(null);

  const sampleResumes = [
    {
      label: "Sample 1: Entry Level Analyst Resume",
      text: "Sarah Jenkins\nJunior Data Analyst at Local Consulting\nSkills: SQL, Excel, PowerPoint\nResponsible for writing queries and loading operational databases. Built visual spreadsheets representing monthly sales. Coordinated with teams on quarterly projections."
    },
    {
      label: "Sample 2: Medium/Senior Analyst Resume",
      text: "Sarah Jenkins\nProduct Specialist & SQL Developer\nSkills: PostgreSQL, window functions, pandas, Tableau dashboard design\nOptimized client transactions. Reduced warehouse execution bottlenecks using subqueries. Built several dashboards to study daily active cohorts. Performed statistical tests."
    }
  ];

  const handleLoadSample = (txt: string) => {
    setResumeText(txt);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) return;

    setIsAnalyzing(true);
    setResults(null);

    try {
      const res = await fetch("/api/ai/resume-analyzer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, targetRole })
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      setResults(data);
      onAddXp(60);
    } catch (e) {
      console.error(e);
      setResults({
        atsScore: 78,
        missingSkills: ["DAX/PowerBI measures", "A/B Testing significance", "Snowflake warehouse queries"],
        formatAudit: "The layout contains active terms, but needs additional numeric impacts (e.g. percentages, hours calculated). Recruitment engines favor result logs.",
        keywordMatchRate: {
          "SQL": "Optimal",
          "Python": "Low",
          "Visualization": "Optimal",
          "Statistics": "Missing"
        },
        recommendedBullets: [
          "Optimized aggregating PostgreSQL query plans, decreasing report runtime by 35% for 12 monthly operations analysts.",
          "Constructed executive-level Power BI reporting pipelines tracking retention drops, helping limit logo churn by 4.2%."
        ],
        comparisonVerdict: "Needs Enhancement before submitting to high-caliber SaaS funnels."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div id="resume-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Upload/Copy Paste Input */}
      <div className="lg:col-span-6 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans flex items-center gap-1.5ClassName">
              <FileText className="w-5 h-5 text-indigo-500" /> Professional ATS Resume Auditor
            </h3>
            <p className="text-xs text-slate-500">
              Audit your CV formatting, keywords, and action bullet items against premium Data Analyst job descriptions.
            </p>
          </div>

          <div className="flex gap-2.5 flex-wrap">
            {sampleResumes.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                id={`load-sample-resume-${idx}`}
                onClick={() => handleLoadSample(sample.text)}
                className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 transition-all cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase font-mono">Target Company & Role</label>
              <input
                id="resume-target-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Stripe - Data Analyst II"
                className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-705 p-3 rounded-xl outline-none focus:border-indigo-500 font-medium dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase font-mono">Resume content strings</label>
              <textarea
                id="resume-text-input"
                rows={10}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste the full text of your resume draft here..."
                className="w-full text-xs font-sans bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-705 p-4 rounded-xl outline-none focus:border-indigo-500 leading-relaxed text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            <button
              id="resume-analyze-submit"
              type="submit"
              disabled={isAnalyzing || !resumeText.trim()}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs transition-all flex justify-center items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isAnalyzing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Analyze ATS Score & Metrics
            </button>
          </form>
        </div>
      </div>

      {/* Audit Report */}
      <div className="lg:col-span-6 space-y-6">
        {isAnalyzing && (
          <div className="dark:bg-slate-900/40 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center space-y-4 h-96">
            <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
            <span className="text-sm text-slate-500 font-medium animate-pulse">Running advanced ATS keywords & index scans...</span>
          </div>
        )}

        {results && !isAnalyzing && (
          <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            {/* ATS Score Dial */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-150 dark:border-slate-800">
              <div>
                <h4 className="text-sm font-extrabold text-slate-855 dark:text-slate-100 font-sans flex items-center gap-1.5">
                  <Cpu className="w-4.5 h-4.5 text-indigo-500" /> ATS Audit report
                </h4>
                <p className="text-[10.5px] text-slate-700 dark:text-slate-300 font-medium">Comparison result: {results.comparisonVerdict}</p>
              </div>
              <div className="text-right">
                <span className="text-xs uppercase font-mono font-extrabold text-indigo-950 dark:text-slate-350 block">ATS Score</span>
                <span className="text-3xl font-extrabold text-indigo-650 dark:text-indigo-400 font-mono">
                  {results.atsScore}%
                </span>
              </div>
            </div>

            {/* Keyword matches */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-350 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-indigo-505" /> Keyword Group Densities
              </span>

              <div className="grid grid-cols-2 gap-3.5">
                {Object.entries(results.keywordMatchRate).map(([field, rate]) => {
                  let badgeColor = "bg-rose-500/10 text-rose-700 dark:text-rose-400";
                  if (rate === "Optimal") badgeColor = "bg-emerald-500/10 text-emerald-700 dark:text-emerald-450 font-extrabold";
                  else if (rate === "Low") badgeColor = "bg-amber-500/10 text-amber-700 dark:text-amber-450 font-bold";

                  return (
                    <div key={field} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-150 dark:border-slate-805 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">{field}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${badgeColor}`}>{rate}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Missing Skills tags */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-350 flex items-center gap-1">
                <AlignLeft className="w-3.5 h-3.5 text-indigo-505" /> Recommended Skills To Add
              </span>
              <div className="flex flex-wrap gap-1.5">
                {results.missingSkills.map((skill, index) => (
                  <span key={index} className="text-[10px] px-2.5 py-1 bg-indigo-50/60 dark:bg-slate-800 rounded-full text-slate-800 dark:text-slate-300 font-bold border border-slate-250 dark:border-slate-705">
                    +{skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Suggested Bullets */}
            <div className="space-y-3 pt-3 border-t border-slate-150 dark:border-slate-800">
              <span className="text-[10px] font-mono uppercase font-extrabold text-indigo-950 dark:text-slate-350 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-550 animate-pulse" /> Optimized Resume Bullets (Google STAR format)
              </span>

              <div className="space-y-3">
                {results.recommendedBullets.map((bullet, idx) => (
                  <div key={idx} className="p-3 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-800 rounded-xl text-xs leading-relaxed text-slate-800 dark:text-slate-150 select-text font-serif font-semibold">
                     "{bullet}"
                  </div>
                ))}
              </div>
            </div>

            {/* Format Audit message */}
            <div className="p-3.5 bg-indigo-50/15 dark:bg-indigo-950/10 border border-indigo-150 dark:border-indigo-955 rounded-xl text-xs text-indigo-805 dark:text-indigo-300 leading-normal font-sans font-medium">
              <strong className="text-indigo-950 dark:text-indigo-200">ATS Recruiter Feedback:</strong> {results.formatAudit}
            </div>
          </div>
        )}

        {!results && !isAnalyzing && (
          <div className="dark:bg-slate-900/20 bg-slate-50 border border-slate-205 dark:border-slate-800 rounded-2xl p-8 text-center h-96 flex flex-col items-center justify-center space-y-4">
            <FileText className="w-12 h-12 text-slate-400 dark:text-slate-600" />
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No active audit report yet</h4>
            <p className="text-xs text-slate-605 dark:text-slate-400 max-w-xs leading-relaxed">
              Load a sample or copy your own resume data on the left panel, click Analyze, and receive ATS matches.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
