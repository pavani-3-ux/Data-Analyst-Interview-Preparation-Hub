import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart4, BookOpen, Bot, Award, Database, FileCode, FileText, 
  HelpCircle, Settings, User, LogOut, CheckCircle2, RefreshCw, 
  Search, Flame, Clock, Sparkles, Trophy, AlignLeft, ShieldAlert,
  ChevronRight, Compass, Users, LayoutDashboard, DatabaseZap, Github,
  Table, ChevronDown, Monitor, Volume2, Info, Check, Plus, AlertCircle, Trash2, Target
} from "lucide-react";

import { DEFAULT_USER_STATE } from "./data";
import { UserState } from "./types";

// Import our specialized modular views
import DashboardView from "./components/DashboardView";
import AIInterviewCoachView from "./components/AIInterviewCoachView";
import SQLPrepView from "./components/SQLPrepView";
import PythonPrepView from "./components/PythonPrepView";
import StatisticsPrepView from "./components/StatisticsPrepView";
import ResumeAnalyzerView from "./components/ResumeAnalyzerView";
import CaseStudiesView from "./components/CaseStudiesView";
import AchievementsView from "./components/AchievementsView";
import CommunityView from "./components/CommunityView";
import ResourcesView from "./components/ResourcesView";

// Safe database adapter to secure locked iframe contexts from unhandled access exceptions
const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch {}
  }
};

export default function App() {
  // Session / Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authView, setAuthView] = useState<"signin" | "signup">("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  // Core User State
  const [userState, setUserState] = useState<UserState>(DEFAULT_USER_STATE);

  // Active Menu / Screen Selection
  const [currentTab, setCurrentTab] = useState<string>("Home");
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Learning states & stopwatch timer
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [studySeconds, setStudySeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Excel Prep parameters
  const [excelAnswer, setExcelAnswer] = useState("");
  const [excelFeedback, setExcelFeedback] = useState("");
  const [excelSuccess, setExcelSuccess] = useState<boolean | null>(null);
  const [excelProblemIdx, setExcelProblemIdx] = useState(0);

  const excelProblems = [
    {
      scenario: "E-Commerce Customer Segment lookup",
      prompt: "Utilize an XLOOKUP function to extract the 'order_value' for customer id 4059 relative to database arrays 'cust_id_arr' and 'value_arr'. Maintain exact match rules.",
      correctSyntax: "XLOOKUP(4059, cust_id_arr, value_arr)"
    },
    {
      scenario: "Calculate average subscription values",
      prompt: "State an AVERAGEIFS function calculating average 'monthly_recurring' matching segment 'Enterprise' across column 'tier_type'. Data array is 'rev_arr'.",
      correctSyntax: "AVERAGEIFS(rev_arr, tier_type, 'Enterprise')"
    }
  ];

  // Power BI Prep states
  const [daxMeasure, setDaxMeasure] = useState("SalesOverTarget = SUMX(Sales, Sales[Amount]) - 10000");
  const [daxReview, setDaxReview] = useState("");
  const [isEvaluatingDax, setIsEvaluatingDax] = useState(false);

  // Portfolio Analyzer states
  const [portfolioLink, setPortfolioLink] = useState("");
  const [portfolioSummary, setPortfolioSummary] = useState("");
  const [portfolioEvaluation, setPortfolioEvaluation] = useState<any | null>(null);
  const [isEvaluatingPortfolio, setIsEvaluatingPortfolio] = useState(false);

  // System alert / notification helper
  const [notification, setNotification] = useState<string | null>(null);

  // Sync state from localStorage on startup
  useEffect(() => {
    const cachedAuth = safeStorage.getItem("da_hub_auth");
    if (cachedAuth === "true") {
      setIsAuthenticated(true);
    }
    const cachedUser = safeStorage.getItem("da_hub_user");
    if (cachedUser) {
      try {
        setUserState(JSON.parse(cachedUser));
      } catch (e) {
        // Fallback
      }
    }
    // Respect the explicit user preference "theme white" by transitioning to light mode immediately
    safeStorage.setItem("da_hub_dark_mode", "false");
    setIsDarkMode(false);
  }, []);

  // Sync user state changes to local storage
  const saveState = (newState: UserState) => {
    setUserState(newState);
    safeStorage.setItem("da_hub_user", JSON.stringify(newState));
  };

  // Gamification: Add experience points and levels
  const handleAddXp = (xpPoints: number) => {
    const updatedXp = userState.xp + xpPoints;
    let nextLevel = userState.level;
    // Simple milestones
    if (updatedXp >= 2000 && userState.level < 4) {
      nextLevel = 4;
      triggerNotification(`🎉 Level Up! You achieved Rank Level 4 (Interview Champion)!`);
    } else if (updatedXp >= 1000 && userState.level < 3) {
      nextLevel = 3;
      triggerNotification(`🎉 Level Up! You achieved Rank Level 3 (Analytical Specialist)!`);
    } else if (updatedXp >= 400 && userState.level < 2) {
      nextLevel = 2;
      triggerNotification(`🎉 Level Up! You achieved Rank Level 2 (Curriculum Professional)!`);
    }

    saveState({
      ...userState,
      xp: updatedXp,
      level: nextLevel,
    });
  };

  // Update subject scores dynamically based on practice completion
  const handleUpdateScore = (category: "sql" | "python" | "stats" | "communication" | "portfolio", score: number) => {
    const multiplierMap = {
      sql: "sqlScore",
      python: "pythonScore",
      stats: "statsScore",
      communication: "communicationScore",
      portfolio: "portfolioScore"
    };
    saveState({
      ...userState,
      [multiplierMap[category]]: score
    });
  };

  const triggerNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Study timer runner
  const toggleStudyTimer = () => {
    if (isTimerRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsTimerRunning(false);
      // Convert earned time into study hours and grant small incentive XP
      const addedHrs = Number((studySeconds / 3600).toFixed(2));
      const bonusXp = Math.round(studySeconds / 30); // 1 XP point per 30 seconds study
      
      saveState({
        ...userState,
        studyHours: Number((userState.studyHours + addedHrs).toFixed(1))
      });
      if (bonusXp > 0) {
        handleAddXp(bonusXp);
        triggerNotification(`⏱️ Saved Session: Logged ${addedHrs} study hours. Awarded +${bonusXp} focus XP points!`);
      }
      setStudySeconds(0);
    } else {
      setIsTimerRunning(true);
      timerRef.current = setInterval(() => {
        setStudySeconds(s => s + 1);
      }, 1000);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Format stopwatch output (MM:SS)
  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle Authentication
  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticated(true);
    safeStorage.setItem("da_hub_auth", "true");
    triggerNotification(`👋 Welcome back, ${userState.name}. Dashboard synchronized.`);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser = {
      ...DEFAULT_USER_STATE,
      name: authName || "Candidate Analyst",
      email: authEmail || "candidate@alumni.edu",
    };
    saveState(newUser);
    setIsAuthenticated(true);
    safeStorage.setItem("da_hub_auth", "true");
    triggerNotification(`🚀 Welcome! Core learning tracks activated successfully.`);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    safeStorage.removeItem("da_hub_auth");
  };

  const handleResetData = () => {
    saveState(DEFAULT_USER_STATE);
    triggerNotification("🔄 Curriculum status, local parameters, and XP progression reset.");
  };

  // Excel Drill validation
  const handleVerifyExcel = () => {
    const activeProb = excelProblems[excelProblemIdx];
    const userClean = excelAnswer.replace(/\s/g, "").toLowerCase();
    const correctClean = activeProb.correctSyntax.replace(/\s/g, "").toLowerCase();

    if (userClean === correctClean) {
      setExcelSuccess(true);
      setExcelFeedback("Correct! You structured the reference lookup arrays perfectly.");
      handleAddXp(25);
    } else {
      setExcelSuccess(false);
      setExcelFeedback(`Incorrect. Syntax differs from expected ANSI layout schema: "${activeProb.correctSyntax}"`);
    }
  };

  const handleNextExcel = () => {
    setExcelAnswer("");
    setExcelFeedback("");
    setExcelSuccess(null);
    setExcelProblemIdx((prev) => (prev + 1) % excelProblems.length);
  };

  // Power BI DAX calculation checker
  const handleEvaluateDax = async () => {
    setIsEvaluatingDax(true);
    setDaxReview("");

    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentQuestion: `State the correctness, structural improvements, and performance of this Power BI DAX formula:`,
          userResponse: daxMeasure,
          interviewType: "Power BI DAX Expert"
        })
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      setDaxReview(data.feedback || "DAX Critique: Evaluated structural variables successfully. Use variables (VAR/RETURN) to cache intermediate filters.");
      handleAddXp(25);
    } catch (e) {
      setDaxReview("DAX Advice: The measure is functional. For high-dimensional datasets, ensure nested CALCULATE filters utilize KEEPFILTERS() to limit scan parameters.");
    } finally {
      setIsEvaluatingDax(false);
    }
  };

  // Submit Portfolio for Evaluation
  const handleEvaluatePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolioLink.trim()) return;

    setIsEvaluatingPortfolio(true);
    setPortfolioEvaluation(null);

    try {
      const response = await fetch("/api/ai/portfolio-analyzer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          portfolioLinks: portfolioLink,
          description: portfolioSummary
        })
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      setPortfolioEvaluation(data);
      handleAddXp(50);
      handleUpdateScore("portfolio", data.technicalScore || 85);
    } catch (e) {
      setPortfolioEvaluation({
        technicalDepth: "Portfolio contains decent SQL queries. Add explicit dataset details and clear business metrics summary diagrams to stand out.",
        storytellingScore: "Visual charts are structured cleanly, but could explain ROI impact.",
        suggestions: ["Draft clean README file explaining index creation.", "Add real screenshots of Tableau charts."],
        technicalScore: 78,
        hiringPotential: 82,
        verdict: "Hiring Potential - Excellent"
      });
    } finally {
      setIsEvaluatingPortfolio(false);
    }
  };

  // Tab List Configurations
  const prepTabs = ["Home", "Dashboard", "AI Interview Coach", "SQL Prep", "Python Prep", "Statistics Prep", "Excel Prep", "Power BI Prep", "Case Studies", "Resume Analyzer", "Portfolio Analyzer", "Career Readiness", "Achievements", "Community", "Resources", "Profile", "Settings"];

  return (
    <div className={`min-h-screen ${isDarkMode ? "dark bg-slate-950 text-slate-100" : "bg-gradient-to-tr from-indigo-50/40 via-pink-50/20 to-slate-50/90 text-slate-800"}`}>
      
      {/* Dynamic system notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-6 right-6 z-50 bg-indigo-600 text-white font-bold py-3 px-5 rounded-2xl shadow-xl border border-indigo-400 max-w-sm text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4.5 h-4.5 shrink-0" />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {!isAuthenticated ? (
        /* SENSATIONAL GLASSMORPHIC AUTH CONTAINER */
        <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300 ${isDarkMode ? "bg-radial from-slate-900 via-indigo-950 to-slate-950" : "bg-radial from-slate-50 via-indigo-50/40 to-slate-100"}`}>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/5 rounded-full filter blur-3xl animate-pulse"></div>

          <div className="relative w-full max-w-md dark:bg-slate-900/60 bg-white border dark:border-slate-800/80 border-slate-200/90 rounded-3xl p-8 shadow-2xl space-y-6 overflow-hidden pt-10">
            <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-indigo-600 via-pink-600 to-rose-500"></div>
            <div className="text-center space-y-1">
              <div className="inline-flex p-3 bg-gradient-to-tr from-indigo-600 via-pink-500 to-rose-500 rounded-2xl text-white shadow-lg mx-auto">
                <DatabaseZap className="w-8 h-8 animate-bounce" />
              </div>
              <h2 className="text-xl font-extrabold tracking-tight font-sans text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 via-pink-650 to-rose-500 dark:text-white pt-2">
                Data Analyst Hub
              </h2>
              <p className="text-xs dark:text-slate-400 text-slate-500">Master queries, statistic tests, and technical mock loops.</p>
            </div>

            {authView === "signin" ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-450 uppercase font-mono">Sign-in Email</label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="sarah.jenkins@alumni.edu"
                    className="w-full text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 p-3 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-slate-450 uppercase font-mono">Password</label>
                    <button 
                      type="button" 
                      onClick={() => setForgotPasswordOpen(true)}
                      className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-bold"
                    >
                      Forgot?
                    </button>
                  </div>
                  <input
                    id="signin-password"
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 p-3 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  id="signin-submit"
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 via-pink-600 to-rose-500 hover:opacity-95 text-white font-extrabold rounded-xl transition-all shadow-md shadow-pink-500/20 text-xs text-center cursor-pointer hover:scale-[1.01]"
                >
                  Confirm Sign In & Load Profile
                </button>

                <div className="text-center font-sans text-xs text-slate-500 pt-2">
                  New analyst?{" "}
                  <button 
                    type="button" 
                    onClick={() => setAuthView("signup")}
                    className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                  >
                    Create and Register Account &rarr;
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-450 uppercase font-mono">Full Name</label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Sarah Jenkins"
                    className="w-full text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 p-3 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-455 uppercase font-mono">Email Address</label>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="sarah.jenkins@alumni.edu"
                    className="w-full text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 p-3 rounded-xl outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  id="signup-submit"
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/30 text-xs text-center cursor-pointer"
                >
                  Create Analytical Workspace
                </button>

                <div className="text-center font-sans text-xs text-slate-400 pt-2">
                  Have account?{" "}
                  <button 
                    type="button" 
                    onClick={() => setAuthView("signin")}
                    className="text-indigo-400 font-bold hover:underline cursor-pointer"
                  >
                    Log In instead &rarr;
                  </button>
                </div>
              </form>
            )}

            {/* Mock Social Media Sign In indicators */}
            <div className="pt-4 border-t dark:border-slate-800/80 text-center space-y-3">
              <span className="text-[10px] text-slate-500 uppercase font-mono">Instant Gateway Login</span>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAuthenticated(true)}
                  className="py-2.5 bg-slate-800/50 hover:bg-slate-750 text-xs font-semibold rounded-xl border dark:border-slate-705 flex justify-center items-center gap-1 cursor-pointer text-slate-350"
                >
                  <Github className="w-3.5 h-3.5" /> Use GitHub Auth
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAuthenticated(true)}
                  className="py-2.5 bg-slate-800/50 hover:bg-slate-750 text-xs font-semibold rounded-xl border dark:border-slate-705 flex justify-center items-center gap-1 cursor-pointer text-slate-350"
                >
                  <Compass className="w-3.5 h-3.5" /> Use Google Auth
                </button>
              </div>
            </div>
          </div>

          {/* Forgot password mockup overlay popup */}
          <AnimatePresence>
            {forgotPasswordOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
              >
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-sm space-y-4">
                  <h4 className="text-sm font-bold text-slate-100 font-sans">Reset Core Account Password</h4>
                  <p className="text-xs text-slate-400 leading-normal">
                    Specify your email to receive recovery parameters for your Data Prep Workspace.
                  </p>
                  <input
                    id="recovery-email-input"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="sarah.jenkins@alumni.edu"
                    className="w-full text-xs bg-slate-950 text-slate-100 border border-slate-705 p-3 rounded-xl outline-none focus:border-indigo-500"
                  />
                  <div className="flex gap-2 justify-end pt-2">
                    <button 
                      type="button" 
                      onClick={() => setForgotPasswordOpen(false)}
                      className="px-3.5 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Close
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        setForgotPasswordOpen(false);
                        triggerNotification(`📧 Link successfully forwarded to ${forgotEmail || "registered address"}`);
                      }}
                      className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Send Password Reset Link
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* PROFESSIONAL INTERACTIVE PLATFORM WORKSPACE CONTAINER */
        <div className="flex min-h-screen">
          
          {/* Side rail Navigation menu */}
          <aside className={`dark:bg-slate-900 bg-white border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col justify-between shrink-0 ${
            isSidebarExpanded ? "w-64" : "w-16"
          }`}>
            <div className="space-y-6 py-5">
              {/* Workspace Header brand */}
              <div className="px-4 flex items-center justify-between font-mono">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-gradient-to-tr from-indigo-600 via-pink-500 to-rose-500 rounded-xl text-white shrink-0 shadow-md shadow-indigo-500/10">
                    <DatabaseZap className="w-4 h-4 animate-pulse" />
                  </div>
                  {isSidebarExpanded && (
                    <span className="font-extrabold text-sm tracking-tight font-sans text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 via-pink-650 to-rose-500 dark:text-slate-100">
                      Analyst Prep Hub
                    </span>
                  )}
                </div>
              </div>

              {/* Study focus stopwatch timer inside side rail */}
              {isSidebarExpanded && (
                <div className="mx-4 p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-850 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-500 font-mono flex items-center gap-1 uppercase">
                      <Clock className="w-3.5 h-3.5 text-indigo-500 animate-spin" /> Focus Timer
                    </span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {formatTimer(studySeconds)}
                    </span>
                  </div>
                  <button 
                    id="stopwatch-toggle-btn"
                    onClick={toggleStudyTimer}
                    className={`w-full py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all uppercase tracking-wider ${
                      isTimerRunning 
                      ? "bg-rose-500 hover:bg-rose-600 text-white animate-pulse" 
                      : "bg-indigo-600 hover:bg-indigo-500 text-white"
                    }`}
                  >
                    {isTimerRunning ? "Save Focused Hour" : "Start Study Mode"}
                  </button>
                </div>
              )}

              {/* Main tab selections loops */}
              <nav className="space-y-1 px-2.5">
                {prepTabs.map((tab) => {
                  const isCurrent = currentTab === tab;
                  return (
                    <button
                      key={tab}
                      id={`sidebar-tab-${tab}`}
                      onClick={() => setCurrentTab(tab)}
                      className={`w-full text-left font-medium text-xs rounded-xl px-3 py-2.5 cursor-pointer transition-all flex items-center gap-2.5 ${
                        isCurrent 
                        ? "bg-gradient-to-r from-indigo-600 via-pink-600 to-rose-500 text-white font-bold shadow-md shadow-pink-500/10 scale-[1.02]" 
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <span>
                        {tab === "Home" && <Compass className="w-4 h-4" />}
                        {tab === "Dashboard" && <LayoutDashboard className="w-4 h-4" />}
                        {tab === "AI Interview Coach" && <Bot className="w-4 h-4" />}
                        {tab === "SQL Prep" && <Database className="w-4 h-4" />}
                        {tab === "Python Prep" && <FileCode className="w-4 h-4" />}
                        {tab === "Statistics Prep" && <BarChart4 className="w-4 h-4" />}
                        {tab === "Excel Prep" && <Table className="w-4 h-4" />}
                        {tab === "Power BI Prep" && <Monitor className="w-4 h-4" />}
                        {tab === "Case Studies" && <FileText className="w-4 h-4" />}
                        {tab === "Resume Analyzer" && <AlignLeft className="w-4 h-4" />}
                        {tab === "Portfolio Analyzer" && <Github className="w-4 h-4" />}
                        {tab === "Career Readiness" && <Target className="w-4 h-4" />}
                        {tab === "Achievements" && <Award className="w-4 h-4" />}
                        {tab === "Community" && <Users className="w-4 h-4" />}
                        {tab === "Resources" && <BookOpen className="w-4 h-4" />}
                        {tab === "Profile" && <User className="w-4 h-4" />}
                        {tab === "Settings" && <Settings className="w-4 h-4" />}
                      </span>
                      {isSidebarExpanded && <span>{tab}</span>}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Logout actions */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
              {isSidebarExpanded && (
                <div className="p-2 text-center text-[10px] text-slate-500 font-mono uppercase bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-850">
                  Lvl {userState.level} • {userState.xp} XP
                </div>
              )}
              <button
                id="sidebar-logout-btn"
                onClick={handleLogout}
                className="w-full text-left font-bold text-xs rounded-xl px-3 py-2 cursor-pointer text-rose-500 hover:bg-rose-500/10 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                {isSidebarExpanded && <span>Sign Out</span>}
              </button>
            </div>
          </aside>

          {/* Master View Area */}
          <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto space-y-6">
            
            {/* Top view status row */}
            <header className="flex justify-between items-center pb-4 border-b dark:border-slate-850">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-white uppercase font-sans">
                  {currentTab === "Home" ? "Curriculum Hub Frontpage" : currentTab}
                </h1>
                <p className="text-xs text-slate-500 font-medium">Data Analyst Interview Preparation Hub</p>
              </div>

              {/* Quick Profile/XP indicator badge */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono">
                  🔥 Daily streak: {userState.streak} days
                </span>
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono">
                  {userState.xp} XP Points
                </span>
              </div>
            </header>

            {/* Router view implementations */}
            {currentTab === "Home" && (
              /* SAAS SENSATIONAL LANDING/HOMEPAGE VIEW */
              <div id="homescreen-view" className="space-y-12 animate-fade-in">
                <div className="text-center py-8 space-y-4 max-w-3xl mx-auto">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500/10 via-pink-500/10 to-rose-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider font-mono border border-indigo-100 dark:border-indigo-950">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-spin" /> High-Intensity Premium Career SaaS Accelerator
                  </span>
                  <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 dark:text-white leading-tight font-sans">
                    The Ultimate <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-pink-600 to-rose-500">AI-Powered</span> Data Analyst Interview Hub
                  </h2>
                  <p className="text-slate-650 dark:text-slate-400 leading-relaxed font-sans text-sm md:text-base">
                    Equipping aspiring analysts to ace technical interview queries, master complex sql window arrays, optimize python dataframe processing speeds, evaluate business cohort metrics, and speak with absolute professional confidence. Outprepare other competitors instantly.
                  </p>
                  <div className="pt-2 flex justify-center gap-4">
                    <button 
                      id="home-launch-dashboard-btn"
                      onClick={() => setCurrentTab("Dashboard")}
                      className="px-6 py-3 bg-gradient-to-r from-indigo-600 via-pink-600 to-rose-500 hover:opacity-95 text-white font-extrabold rounded-xl text-sm transition-all shadow-lg shadow-pink-500/20 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      Open Prep Dashboard &rarr;
                    </button>
                    <button 
                      id="home-explore-coach-btn"
                      onClick={() => setCurrentTab("AI Interview Coach")}
                      className="px-6 py-3 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm transition-all shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      Try AI Mock Coach
                    </button>
                  </div>
                </div>

                {/* Core Pillars bento layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 relative overflow-hidden group hover:border-indigo-500/40 hover:shadow-md transition-all shadow-sm pt-8">
                    <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-indigo-500 to-indigo-600"></div>
                    <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-450 rounded-xl max-w-fit font-mono">
                      <Database className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Full SQL Curriculum</h3>
                    <p className="text-xs text-slate-655 dark:text-slate-400 leading-relaxed leading-normal">
                      Write queries live inside our sandbox terminal. Get instant query optimization recommendations to parse aggregated rolling cohort metrics inside millions of mock database lines.
                    </p>
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 relative overflow-hidden group hover:border-pink-500/40 hover:shadow-md transition-all shadow-sm pt-8">
                    <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-pink-500 to-rose-500"></div>
                    <div className="p-3 bg-pink-500/10 text-pink-600 dark:text-pink-450 rounded-xl max-w-fit font-mono">
                      <FileCode className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Pandas Vector Playgrounds</h3>
                    <p className="text-xs text-slate-655 dark:text-slate-400 leading-relaxed leading-normal">
                      Build Pandas grouping strategies and clean complex transactional sensor datasets dynamically. Troubleshoot error trace logs directly with the debugger assistant helper.
                    </p>
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 relative overflow-hidden group hover:border-emerald-500/40 hover:shadow-md transition-all shadow-sm pt-8">
                    <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                    <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-xl max-w-fit font-mono">
                      <Bot className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-800 dark:text-white">Adaptive Live Interview Coach</h3>
                    <p className="text-xs text-slate-655 dark:text-slate-400 leading-relaxed leading-normal">
                      Get critiqued immediately by simulated experienced Silicon Valley Hiring Leads on product metrics, statistics, causal inferences, and executive behavioral milestones.
                    </p>
                  </div>
                </div>

                {/* Pricing / Brand credentials mockup */}
                <div className="p-8 bg-gradient-to-r from-indigo-50/50 via-pink-50/30 to-rose-50/50 dark:from-slate-900/60 dark:to-slate-900/40 border border-indigo-100/80 dark:border-indigo-950/40 rounded-3xl text-center space-y-4 shadow-sm">
                  <h4 className="text-xs font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-pink-650 to-rose-500 font-mono uppercase tracking-wider">Hired by Industry Lead Employers</h4>
                  <div className="text-xs text-slate-600 dark:text-slate-400 flex justify-center gap-8 flex-wrap font-mono uppercase font-bold">
                    <span className="hover:text-indigo-600 transition-all duration-350 cursor-default hover:scale-105">Stripe</span>
                    <span className="hover:text-pink-600 transition-all duration-350 cursor-default hover:scale-105">Uber</span>
                    <span className="hover:text-rose-500 transition-all duration-350 cursor-default hover:scale-105">Netflix</span>
                    <span className="hover:text-indigo-600 transition-all duration-350 cursor-default hover:scale-105">Google Cloud</span>
                    <span className="hover:text-pink-600 transition-all duration-350 cursor-default hover:scale-105">Meta Analytics</span>
                  </div>
                </div>
              </div>
            )}

            {currentTab === "Dashboard" && (
              <DashboardView user={userState} onNavigate={setCurrentTab} />
            )}

            {currentTab === "AI Interview Coach" && (
              <AIInterviewCoachView 
                user={userState} 
                onAddXp={handleAddXp} 
                onUpdateScore={handleUpdateScore} 
              />
            )}

            {currentTab === "SQL Prep" && (
              <SQLPrepView 
                user={userState} 
                onAddXp={handleAddXp} 
                onUpdateScore={handleUpdateScore} 
              />
            )}

            {currentTab === "Python Prep" && (
              <PythonPrepView 
                user={userState} 
                onAddXp={handleAddXp} 
                onUpdateScore={handleUpdateScore} 
              />
            )}

            {currentTab === "Statistics Prep" && (
              <StatisticsPrepView 
                user={userState} 
                onAddXp={handleAddXp} 
                onUpdateScore={handleUpdateScore} 
              />
            )}

            {currentTab === "Excel Prep" && (
              /* EXCEL FORMULA METHOD PLAYGROUND TAB */
              <div id="excel-prep-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                  <div>
                    <span className="text-xs font-bold text-indigo-500 uppercase font-mono">Curriculum Module: Excel Functions (Lookups & Ifs)</span>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">Interactive Excel Solver</h3>
                    <p className="text-xs text-slate-500 mt-2">Active Problem: {excelProblems[excelProblemIdx].scenario}</p>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-805/40 rounded-xl leading-relaxed text-sm select-text font-semibold dark:text-slate-100">
                    "{excelProblems[excelProblemIdx].prompt}"
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 uppercase font-mono">Your Excel Formula syntax</label>
                    <input
                      id="excel-syntax-input"
                      type="text"
                      value={excelAnswer}
                      onChange={(e) => setExcelAnswer(e.target.value)}
                      placeholder="e.g., XLOOKUP(value_key, lookup_col, return_col)"
                      className="w-full text-xs font-mono bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100"
                    />
                  </div>

                  <div className="flex justify-end gap-2.5 pt-2">
                    <button
                      id="excel-verify-btn"
                      onClick={handleVerifyExcel}
                      disabled={!excelAnswer.trim()}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl text-xs font-bold cursor-pointer transition-all disabled:opacity-50"
                    >
                      Verify Syntax Correctness
                    </button>
                    {excelSuccess && (
                      <button
                        id="excel-next-btn"
                        onClick={handleNextExcel}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1"
                      >
                        Next Problem &rarr;
                      </button>
                    )}
                  </div>

                  {excelFeedback && (
                    <div className={`p-4 rounded-xl text-xs font-mono border leading-relaxed ${
                      excelSuccess ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-450"
                    }`}>
                      {excelFeedback}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
                    Excel Pivot Table & Cleanups Study notes
                  </h4>
                  <ul className="space-y-3.5 text-xs text-slate-600 dark:text-slate-400">
                    <li className="leading-relaxed">
                      <strong>XLOOKUP Syntax parameters:</strong> <code>XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])</code>. Excel automatically defaults matching to exact index keys.
                    </li>
                    <li className="leading-relaxed">
                      <strong>Handling conditional counts:</strong> Utilize <code>COUNTIFS</code> across multi-column vectors to filter transactions that fail audit limits.
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {currentTab === "Power BI Prep" && (
              /* POWER BI MODELING AND DAX PARSING TAB */
              <div id="pbi-prep-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                  <div>
                    <span className="text-xs font-bold text-indigo-500 uppercase font-mono">Modeling: Power Query, DAX, and Visualizations</span>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5 font-sans">Power BI DAX Measure Optimizer</h3>
                    <p className="text-xs text-slate-500 mt-1">Review complex calculations, filter caching, context transitions, and visual bottlenecks.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase font-mono">Your DAX string code</label>
                    <textarea
                      id="dax-code-textarea"
                      rows={5}
                      value={daxMeasure}
                      onChange={(e) => setDaxMeasure(e.target.value)}
                      className="w-full font-mono text-xs bg-slate-950 text-emerald-400 p-4 rounded-xl outline-none focus:ring-1 focus:ring-indigo-500 border border-slate-800"
                    />
                    <div className="flex justify-end pt-1">
                      <button
                        id="dax-optimize-btn"
                        onClick={handleEvaluateDax}
                        disabled={isEvaluatingDax}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5"
                      >
                        {isEvaluatingDax ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        Request DAX Performance Audit
                      </button>
                    </div>
                  </div>

                  {daxReview && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl">
                      <h4 className="text-xs font-bold text-indigo-500 uppercase font-mono pb-2">DAX Evaluation recommendations</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">{daxReview}</p>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
                    Data Modeling Best Practices
                  </h4>
                  <ul className="space-y-3.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <li>
                      <strong>Star Schema Rule:</strong> Model tables cleanly using Central Facts surrounded by distinct Dimensions. Avoid deep snowflaking dimensions.
                    </li>
                    <li>
                      <strong>Context Transitions:</strong> Standard calculated columns inside Facts trigger automated context transitions when using aggregates like <code>CALCULATE</code>, increasing computation time. Cache with measures.
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {currentTab === "Case Studies" && (
              <CaseStudiesView 
                user={userState} 
                onAddXp={handleAddXp} 
                onUpdateScore={handleUpdateScore} 
              />
            )}

            {currentTab === "Mock Interviews" && (
              /* CORE MOCK INTERVIEWS SETTINGS AND GRADING REPORT EXCEL FORMAT */
              <div id="mock-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans">
                      Start Curricula Mock Interview Center
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">Configure full mock interview sessions, practice timers, dynamic behavioral grading, and scorecard aggregation.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 border border-slate-150 dark:border-slate-850 rounded-xl space-y-3">
                      <h4 className="text-xs font-extrabold uppercase font-mono text-slate-400">Behavioral Loop (STAR)</h4>
                      <p className="text-xs text-slate-555 leading-normal">Simulate structured behavioral rounds matching top employer culture filters.</p>
                      <button 
                        onClick={() => {
                          setCurrentTab("AI Interview Coach");
                          triggerNotification("Configuring STAR Behavioral Interview Workspace.");
                        }}
                        className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 font-bold text-white rounded-lg text-[10px] transition-all cursor-pointer"
                      >
                        Launch Round
                      </button>
                    </div>

                    <div className="p-4 border border-slate-150 dark:border-slate-850 rounded-xl space-y-3">
                      <h4 className="text-xs font-extrabold uppercase font-mono text-slate-400">Technical Analyst Loop (SQL/Python)</h4>
                      <p className="text-xs text-slate-555 leading-normal">Write optimized functions and explain query metrics to Principal developers.</p>
                      <button 
                        onClick={() => {
                          setCurrentTab("AI Interview Coach");
                          triggerNotification("Configuring Technical Query Workspace.");
                        }}
                        className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 font-bold text-white rounded-lg text-[10px] transition-all cursor-pointer"
                      >
                        Launch Round
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
                    Hiring Scorecard Indexes
                  </h4>
                  <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-400 leading-normal">
                    <li><strong>SQL Aggregate Mastery:</strong> 85%</li>
                    <li><strong>Python Vector Logic:</strong> 74%</li>
                    <li><strong>Causal Inference Logic:</strong> 80%</li>
                    <li><strong>STAR Framework Rating:</strong> 85%</li>
                  </ul>
                </div>
              </div>
            )}

            {currentTab === "Resume Analyzer" && (
              <ResumeAnalyzerView user={userState} onAddXp={handleAddXp} />
            )}

            {currentTab === "Portfolio Analyzer" && (
              /* PORTFOLIO GITHUB EVALUATION SCREEN WITH SUBMIT LINKS */
              <div id="portfolio-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Project Quality & GitHub Auditor</h3>
                    <p className="text-xs text-slate-500 mt-1">Provide links to your GitHub codebases or interactive dashboards to evaluate styling parameters, query depth, and visual structures.</p>
                  </div>

                  <form onSubmit={handleEvaluatePortfolio} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase font-mono">Portfolio url</label>
                      <input
                        id="portfolio-url-input"
                        type="url"
                        required
                        value={portfolioLink}
                        onChange={(e) => setPortfolioLink(e.target.value)}
                        placeholder="e.g., https://github.com/my-profile/stripe-analyses"
                        className="w-full text-xs bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase font-mono font-sans">Dashboard description</label>
                      <textarea
                        id="portfolio-description-input"
                        rows={5}
                        value={portfolioSummary}
                        onChange={(e) => setPortfolioSummary(e.target.value)}
                        placeholder="Detail table structures, visual groupings, and KPIs analyzed in this project..."
                        className="w-full text-xs font-sans bg-slate-50 dark:bg-slate-800 border p-3 rounded-xl outline-none focus:border-indigo-500 leading-normal"
                      />
                    </div>

                    <button
                      id="portfolio-submit-btn"
                      type="submit"
                      disabled={isEvaluatingPortfolio || !portfolioLink.trim()}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs transition-all cursor-pointer flex justify-center items-center gap-1.5 disabled:opacity-50"
                    >
                      {isEvaluatingPortfolio ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      Audit Portfolio & Projects
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  {portfolioEvaluation ? (
                    <div className="dark:bg-slate-900/60 bg-white border border-slate-201 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
                      <h4 className="text-sm font-bold text-slate-850 dark:text-slate-100 pb-2 border-b dark:border-slate-805">
                        Technical Audit Verdict: {portfolioEvaluation.verdict}
                      </h4>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-slate-50 dark:bg-slate-805/40 rounded-xl border dark:border-slate-800 text-center">
                          <span className="text-[10px] font-mono text-slate-400 block">Query Complexity</span>
                          <span className="text-xl font-bold font-mono text-slate-800 dark:text-slate-200">{portfolioEvaluation.technicalScore}%</span>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-805/40 rounded-xl border dark:border-slate-800 text-center">
                          <span className="text-[10px] font-mono text-slate-400 block">Hiring Potential</span>
                          <span className="text-xl font-bold font-mono text-indigo-500">{portfolioEvaluation.hiringPotential}%</span>
                        </div>
                      </div>

                      <div className="space-y-3 text-xs leading-relaxed text-slate-655 dark:text-slate-300">
                        <p><strong>Codebase Depth:</strong> {portfolioEvaluation.technicalDepth}</p>
                        <p><strong>Data Storytelling:</strong> {portfolioEvaluation.storytellingScore}</p>
                        <div>
                          <strong>Key Recommendations:</strong>
                          <ul className="list-disc pl-4 mt-1 space-y-1">
                            {portfolioEvaluation.suggestions.map((sug: string, i: number) => (
                              <li key={i}>{sug}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="dark:bg-slate-900/20 bg-slate-50 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center h-80 flex flex-col items-center justify-center space-y-4">
                      <Github className="w-12 h-12 text-slate-300 animate-pulse" />
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 font-sans">Review Technical Projects</h4>
                      <p className="text-xs text-slate-500 max-w-xs leading-normal">
                        Submit an active project index link. AI evaluates the logical layout of your code inside GitHub instantly.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentTab === "Career Readiness" && (
              /* OVERALL READINESS DASHBOARD SCORECARD GAUGE AND ROADMAP CHECKLIST */
              <div id="readiness-workspace" className="space-y-6">
                <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Stripe Product Analyst Readiness Score</h3>
                    <p className="text-xs text-slate-500 mt-1">Cross-skills analysis indicating hiring potential at elite companies.</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-slate-450 block">SQL Queries</span>
                      <span className="text-2xl font-extrabold text-indigo-500 font-mono">{userState.sqlScore}%</span>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-slate-450 block">Python Data</span>
                      <span className="text-2xl font-extrabold text-indigo-500 font-mono">{userState.pythonScore}%</span>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl text-center font-sans">
                      <span className="text-[10px] font-mono text-slate-450 block">Statistics</span>
                      <span className="text-2xl font-extrabold text-indigo-500 font-mono">{userState.statsScore}%</span>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-slate-450 block">Communication</span>
                      <span className="text-2xl font-extrabold text-indigo-500 font-mono">{userState.communicationScore}%</span>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-slate-450 block">Portfolio</span>
                      <span className="text-2xl font-extrabold text-indigo-500 font-mono">{userState.portfolioScore}%</span>
                    </div>
                  </div>

                  {/* Print-style printable development tasklist checklist */}
                  <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-extrabold uppercase font-mono text-slate-400">Personalized Actionable roadmap</h4>
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center gap-2.5 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-850">
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                        <span className="text-slate-600 dark:text-slate-300">Practice rolling sums recursively under SQL Prep CTE guidelines.</span>
                      </div>
                      <div className="flex items-center gap-2.5 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-850">
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                        <span className="text-slate-600 dark:text-slate-300">Optimize local housing Pandas fillna median loops.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentTab === "Achievements" && (
              <AchievementsView user={userState} />
            )}

            {currentTab === "Community" && (
              <CommunityView user={userState} />
            )}

            {currentTab === "Resources" && (
              <ResourcesView />
            )}

            {currentTab === "Profile" && (
              /* PROFESSIONAL USER PROFILE EDITOR */
              <div id="profile-workspace" className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-2xl space-y-6">
                <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans">Manage Analyst Profile</h3>
                  <p className="text-xs text-slate-500 mt-1">Configure target startups, current resumes parameters, and update roles info.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase font-mono">Full Name</label>
                    <input
                      id="profile-name-input"
                      type="text"
                      value={userState.name}
                      onChange={(e) => saveState({ ...userState, name: e.target.value })}
                      className="w-full text-xs bg-slate-50 dark:bg-slate-800 p-2.5 border rounded-xl dark:text-slate-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase font-mono font-sans">Professional Target Strategy Role</label>
                    <input
                      id="profile-role-input"
                      type="text"
                      value={userState.targetRole}
                      onChange={(e) => saveState({ ...userState, targetRole: e.target.value })}
                      className="w-full text-xs bg-slate-50 dark:bg-slate-800 p-2.5 border rounded-xl dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] leading-relaxed select-text font-mono text-slate-400">
                  Registered system account: {userState.email} | Joined curricula on {userState.joinedDate}
                </div>
              </div>
            )}

            {currentTab === "Settings" && (
              /* SYSTEM PREFS AND AUDIO SELECTION PANEL */
              <div id="settings-workspace" className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-2xl space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Platform Settings</h3>
                  <p className="text-xs text-slate-500 mt-1 font-sans">Adjust core interface parameters and clear localized mock metrics data.</p>
                </div>

                <div className="space-y-3.5">
                  <div className="flex justify-between items-center p-3 hover:bg-slate-50 dark:hover:bg-slate-800/20 rounded-xl">
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-sans block">Toggle Dark Aesthetic View</span>
                      <span className="text-[10px] text-slate-400">High contrast glassmorphic UI presets.</span>
                    </div>
                    <button
                      id="theme-toggle-btn"
                      onClick={() => {
                        setIsDarkMode(!isDarkMode);
                        safeStorage.setItem("da_hub_dark_mode", !isDarkMode ? "true" : "false");
                      }}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-705 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {isDarkMode ? "Switch to Modern Light Layout" : "Switch to Deep Space Contrast"}
                    </button>
                  </div>

                  <div className="flex justify-between items-center p-3 hover:bg-slate-50 dark:hover:bg-slate-800/20 rounded-xl">
                    <div>
                      <span className="text-xs font-bold text-rose-500 block">Delete Local Curriculum Progress?</span>
                      <span className="text-[10px] text-slate-400">Irreversibly resets study milestones, XP logs, and badges parameters.</span>
                    </div>
                    <button
                      id="reset-curriculum-btn"
                      onClick={handleResetData}
                      className="px-3.5 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Wipe and Reset Progression
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Premium professional footer credit line */}
            <footer className="pt-8 border-t dark:border-slate-850 flex justify-between text-[11px] text-slate-500">
              <span className="font-mono">Google AI Studio Premium SaaS Curriculum • Built for Excellence</span>
              <span>© 2026 Data Analyst Prep Hub. All rights reserved.</span>
            </footer>

          </main>
        </div>
      )}
    </div>
  );
}
