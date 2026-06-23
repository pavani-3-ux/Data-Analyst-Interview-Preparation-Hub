import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  BarChart2, Info, CheckCircle2, XCircle, Sparkles, 
  RefreshCw, Terminal, HelpCircle, ArrowRight, BookOpen
} from "lucide-react";
import { STATS_QUIZZES } from "../data";
import { StatsQuiz, UserState } from "../types";

interface StatisticsPrepViewProps {
  user: UserState;
  onAddXp: (xp: number) => void;
  onUpdateScore: (category: "sql" | "python" | "stats" | "communication" | "portfolio", score: number) => void;
}

export default function StatisticsPrepView({ user, onAddXp, onUpdateScore }: StatisticsPrepViewProps) {
  const [currentQuiz, setCurrentQuiz] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [scoreCount, setScoreCount] = useState(0);

  // Stats AI tutor state
  const [statsQuery, setStatsQuery] = useState("");
  const [tutorReply, setTutorReply] = useState("");
  const [isLoadingTutor, setIsLoadingTutor] = useState(false);

  const activeQuiz = STATS_QUIZZES[currentQuiz];

  const handleOptionClick = (idx: number) => {
    if (quizSubmitted) return;
    setSelectedOption(idx);
  };

  const handleQuizSubmit = () => {
    if (selectedOption === null || quizSubmitted) return;
    setQuizSubmitted(true);
    const isCorrect = selectedOption === activeQuiz.answerIndex;
    if (isCorrect) {
      setScoreCount(prev => prev + 1);
      onAddXp(30);
    } else {
      onAddXp(5);
    }
    
    // Update statistical subject competence
    const calculatedPercentage = Math.round(((scoreCount + (isCorrect ? 1 : 0)) / (currentQuiz + 1)) * 100);
    onUpdateScore("stats", Math.max(calculatedPercentage, 60));
  };

  const handleNextQuiz = () => {
    setSelectedOption(null);
    setQuizSubmitted(false);
    setCurrentQuiz((prev) => (prev + 1) % STATS_QUIZZES.length);
  };

  const handleQueryTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statsQuery.trim()) return;

    setIsLoadingTutor(true);
    setTutorReply("");

    try {
      // Direct post to internal routing
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentQuestion: `Explain this statistics, machine learning, or A/B testing query simply and mathematically to an interviewer:`,
          userResponse: statsQuery,
          interviewType: "Statistics Expert AI Tutor"
        })
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setTutorReply(data.feedback || "Tutor: P-value refers to the mathematical probability under the null hypothesis model... Check parameters.");
      onAddXp(20);
    } catch (e) {
      setTutorReply("Tutor: Standard deviation tracks the dispersion of points around their average. Significance tests verify standard errors mapping bounds.");
    } finally {
      setIsLoadingTutor(false);
    }
  };

  return (
    <div id="statistics-prep-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Interactive quiz deck */}
      <div className="lg:col-span-7 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-2 border-b dark:border-slate-805">
            <div>
              <span className="text-xs font-bold text-pink-500 uppercase font-mono">Topic: {activeQuiz.topic}</span>
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-0.5">Statistical Aptitude Quiz</h4>
            </div>
              <span className="text-xs font-mono font-bold text-slate-605 dark:text-slate-400">
              Question {currentQuiz + 1} of {STATS_QUIZZES.length}
            </span>
          </div>

          <h5 className="text-base font-semibold leading-relaxed text-slate-850 dark:text-slate-100 font-sans">
            "{activeQuiz.question}"
          </h5>

          <div className="space-y-3 pt-2">
            {activeQuiz.options.map((opt, i) => {
              let btnStyle = "border-slate-150 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800";
              if (selectedOption === i) {
                btnStyle = "border-pink-300 bg-pink-500/5 text-pink-700 dark:text-pink-300 font-semibold";
              }
              if (quizSubmitted) {
                if (i === activeQuiz.answerIndex) {
                  btnStyle = "border-emerald-300 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold";
                } else if (selectedOption === i) {
                  btnStyle = "border-rose-300 bg-rose-500/10 text-rose-700 dark:text-rose-450";
                } else {
                  btnStyle = "opacity-50 border-slate-100 dark:border-slate-800";
                }
              }

              return (
                <button
                  key={i}
                  id={`quiz-option-${i}`}
                  onClick={() => handleOptionClick(i)}
                  disabled={quizSubmitted}
                  className={`w-full text-left p-3.5 border rounded-xl text-xs transition-all flex items-start justify-between cursor-pointer ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {quizSubmitted && i === activeQuiz.answerIndex && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-2" />}
                  {quizSubmitted && selectedOption === i && i !== activeQuiz.answerIndex && <XCircle className="w-4 h-4 text-rose-500 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-4">
            <span className="text-xs text-indigo-950 dark:text-slate-350 font-sans font-extrabold tracking-wide">
              Correct drills: {scoreCount} / {currentQuiz + (quizSubmitted ? 1 : 0)}
            </span>
            <div className="flex gap-2">
              {!quizSubmitted ? (
                <button
                  id="quiz-submit-btn"
                  onClick={handleQuizSubmit}
                  disabled={selectedOption === null}
                  className="px-4 py-2 bg-pink-600 hover:bg-pink-550 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all disabled:opacity-50"
                >
                  Verify Answer Drill
                </button>
              ) : (
                <button
                  id="quiz-next-btn"
                  onClick={handleNextQuiz}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all flex items-center gap-1"
                >
                  Next Question <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {quizSubmitted && (
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-800 rounded-xl text-xs leading-relaxed font-sans text-slate-800 dark:text-slate-200 font-medium">
              <strong className="text-pink-650 block mb-1 uppercase font-mono tracking-wider text-[10px]">Statistical Rationale:</strong>
              {activeQuiz.explanation}
            </div>
          )}
        </div>

        {/* Formulas card info log */}
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-850 dark:text-slate-100 font-sans flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <BookOpen className="w-4 h-4 text-pink-500" /> Essential Mathematical Formulations
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/30 border border-slate-150 dark:border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] font-mono uppercase font-extrabold text-slate-600 dark:text-slate-350">P-Value Significance</span>
              <p className="text-xs text-slate-755 dark:text-slate-200 leading-normal font-sans font-medium">
                If <code>P &lt; 0.05</code>, we reject the null model (H₀). The delta conversion lift has a &lt;5% probability of occurring by baseline anomaly.
              </p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/30 border border-slate-150 dark:border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] font-mono uppercase font-extrabold text-slate-600 dark:text-slate-350">Statistical Power (1 - &beta;)</span>
              <p className="text-xs text-slate-755 dark:text-slate-200 leading-normal font-sans font-medium">
                Typically target <code>0.80</code>. Represents the likelihood of detecting a true lift effect of a specified minimum size.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Tutor doubt clarify */}
      <div className="lg:col-span-5 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans flex items-center gap-1.5 pb-2 border-b border-slate-200 dark:border-slate-800">
            <Sparkles className="w-4.5 h-4.5 text-pink-500" /> Statistics Expert AI Tutor
          </h4>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-normal font-medium">
            Ask the tutor deep stats or causal inference interview questions (e.g., "Explain Simpson's paradox", "What is covariance vs correlation?").
          </p>

          <form onSubmit={handleQueryTutor} className="space-y-3">
            <textarea
              id="stats-tutor-input"
              rows={4}
              value={statsQuery}
              onChange={(e) => setStatsQuery(e.target.value)}
              placeholder="Ask a mathematical or testing question..."
              className="w-full text-xs font-sans bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl outline-none focus:border-pink-500 leading-relaxed text-slate-800 dark:text-slate-150"
            />
            <button
              id="stats-tutor-submit"
              type="submit"
              disabled={isLoadingTutor || !statsQuery.trim()}
              className="w-full py-2 bg-pink-600 hover:bg-pink-550 text-white font-bold rounded-xl text-xs transition-all flex justify-center items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isLoadingTutor ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Ask Statistics Tutor
            </button>
          </form>

          {tutorReply && (
            <div className="p-4 bg-pink-50/20 dark:bg-pink-950/5 rounded-xl border border-pink-100 dark:border-pink-950/20 select-text font-sans text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              <span className="font-bold text-pink-500 block mb-1">AI Tutor response:</span>
              {tutorReply}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
