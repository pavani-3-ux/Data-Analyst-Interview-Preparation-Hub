import React from "react";
import { motion } from "motion/react";
import { 
  Sparkles, Award, Clock, BookOpen, Calendar, ChevronRight, 
  TrendingUp, CheckCircle, Database, FileCode, Layout, 
  HelpCircle, CheckSquare, Target
} from "lucide-react";
import { UserState } from "../types";

interface DashboardViewProps {
  user: UserState;
  onNavigate: (tab: string) => void;
}

export default function DashboardView({ user, onNavigate }: DashboardViewProps) {
  // Hardcoded historical analytics for beautiful SVG presentation
  const weeklyStudyHours = [3.2, 4.5, 6.0, 5.2, 8.5, 7.1, 4.5];
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  
  const recentActivities = [
    { title: "Completed: Employee Top Earners (SQL)", time: "2 hours ago", xp: "+50 XP", type: "sql" },
    { title: "Submitted Resume ATS Check", time: "1 day ago", xp: "+100 XP", type: "resume" },
    { title: "Passed 'Statistical Power' Quiz", time: "2 days ago", xp: "+45 XP", type: "stats" },
    { title: "Reviewed Stripe Customer Churn Case", time: "3 days ago", xp: "+80 XP", type: "case" },
  ];

  return (
    <div id="dashboard-view" className="space-y-8">
      {/* Premium Hero Welcome */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-pink-600 to-rose-500 border border-transparent p-8 text-white shadow-xl shadow-pink-500/10">
        <div className="absolute top-0 right-0 p-4 opacity-15">
          <Sparkles className="w-48 h-48 text-white rotate-12" />
        </div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white uppercase tracking-wider backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 animate-spin" />
            Interview-Ready Track Active
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-sans">
            Welcome back, {user.name}! 🚀
          </h2>
          <p className="text-white/95 leading-relaxed font-sans text-sm md:text-base font-medium">
            Your adaptive roadmap currently targets <span className="bg-white/15 px-2 py-0.5 rounded-lg font-bold">{user.targetRole}</span>. You are building exceptional proficiency across SQL window queries and product case structures.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button 
              id="dashboard-start-mock-btn"
              onClick={() => onNavigate("AI Interview Coach")}
              className="px-5 py-2.5 bg-white hover:bg-slate-50 text-indigo-700 font-extrabold rounded-xl text-sm transition-all shadow-md hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              Start Simulated Interview
              <ChevronRight className="w-4 h-4 text-indigo-600" />
            </button>
            <button 
              id="dashboard-upload-resume-btn"
              onClick={() => onNavigate("Resume Analyzer")}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/20 font-bold text-sm transition-all flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
            >
              Optimize ATS Resume
            </button>
          </div>
        </div>
      </div>

      {/* Gamification Level & Daily Streak Gauge */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-tr from-indigo-50 via-indigo-100/30 to-white dark:from-indigo-950/20 dark:via-indigo-950/10 dark:to-slate-900 border border-indigo-200/60 dark:border-indigo-850/50 rounded-2xl p-6 shadow-sm shadow-indigo-100/10 hover:shadow-md transition-all duration-300 flex flex-col justify-between group hover:scale-[1.02]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-indigo-950 dark:text-slate-350 text-xs uppercase font-extrabold font-mono tracking-wider">Platform Rank</span>
            <div className="p-2 bg-indigo-500/15 rounded-xl text-indigo-650 dark:text-indigo-400 group-hover:animate-bounce">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold font-sans text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 to-indigo-500 dark:text-slate-100">Lvl {user.level}</span>
            <div className="mt-2 text-xs text-slate-505 dark:text-slate-400 flex justify-between font-medium">
              <span>{user.xp} XP total</span>
              <span>Next Lvl: 2,000 XP</span>
            </div>
            <div className="w-full bg-slate-200/80 dark:bg-slate-800/80 rounded-full h-1.5 mt-1.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-600 to-indigo-400 h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: `${(user.xp / 2000) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-tr from-emerald-50 via-emerald-100/30 to-white dark:from-emerald-950/20 dark:via-emerald-950/10 dark:to-slate-900 border border-emerald-200/60 dark:border-emerald-850/50 rounded-2xl p-6 shadow-sm shadow-emerald-100/10 hover:shadow-md transition-all duration-300 flex flex-col justify-between group hover:scale-[1.02]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-emerald-950 dark:text-slate-355 text-xs uppercase font-extrabold font-mono tracking-wider">Completed Topics</span>
            <div className="p-2 bg-emerald-500/15 rounded-xl text-emerald-650 dark:text-emerald-400">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold font-sans text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 to-emerald-500 dark:text-slate-100">{user.completedTopics.length}</span>
            <p className="text-xs text-slate-505 dark:text-slate-400 mt-2 font-medium">
              +{user.completedTopics.length * 50} total sub-skill XP points. Excellent!
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-tr from-amber-50 via-amber-100/30 to-white dark:from-amber-950/20 dark:via-amber-950/10 dark:to-slate-900 border border-amber-200/60 dark:border-amber-850/50 rounded-2xl p-6 shadow-sm shadow-amber-100/10 hover:shadow-md transition-all duration-300 flex flex-col justify-between group hover:scale-[1.02]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-amber-950 dark:text-slate-355 text-xs uppercase font-extrabold font-mono tracking-wider">Daily Streak</span>
            <div className="p-2 bg-amber-500/15 rounded-xl text-amber-650 dark:text-amber-400 group-hover:animate-pulse">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold font-sans text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-500 dark:text-slate-100">{user.streak} Days</span>
            <p className="text-xs text-slate-505 dark:text-slate-400 mt-2 font-medium">
              🔥 Keep it up! 2 days to next milestone.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-tr from-pink-50 via-pink-100/30 to-white dark:from-pink-950/20 dark:via-pink-950/10 dark:to-slate-900 border border-pink-200/60 dark:border-pink-850/50 rounded-2xl p-6 shadow-sm shadow-pink-100/10 hover:shadow-md transition-all duration-300 flex flex-col justify-between group hover:scale-[1.02]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-pink-950 dark:text-slate-355 text-xs uppercase font-extrabold font-mono tracking-wider">Study Hours</span>
            <div className="p-2 bg-pink-500/15 rounded-xl text-pink-650 dark:text-pink-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold font-sans text-transparent bg-clip-text bg-gradient-to-r from-pink-700 to-pink-500 dark:text-slate-100">{user.studyHours} hrs</span>
            <p className="text-xs text-slate-550 dark:text-slate-400 mt-2 font-medium">
              Goal: 40 hrs this month
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Visualization Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 dark:bg-slate-900/60 bg-white dark:border-slate-800 border-slate-200 border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans">
                Learning Performance Trends
              </h3>
              <p className="text-xs text-slate-500 font-sans">Study hours invested over the past week</p>
            </div>
            <div className="flex items-center gap-2 text-xs bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg border dark:border-slate-700/50">
              <span className="inline-block w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
              <span className="text-slate-700 dark:text-slate-300 font-medium">Daily Investment</span>
            </div>
          </div>

          {/* SVG Custom Interactive Line Graph */}
          <div className="h-56 w-full relative">
            <svg viewBox="0 0 500 180" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="gradient-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              <line x1="0" y1="30" x2="500" y2="30" stroke="#94a3b8" strokeOpacity="0.1" strokeDasharray="4" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="#94a3b8" strokeOpacity="0.1" strokeDasharray="4" />
              <line x1="0" y1="130" x2="500" y2="130" stroke="#94a3b8" strokeOpacity="0.1" strokeDasharray="4" />
              
              {/* SVG Area fill */}
              <path
                d="M 10 160 L 10 120 L 90 90 L 170 50 L 250 70 L 330 30 L 410 40 L 490 100 L 490 160 Z"
                fill="url(#gradient-area)"
              />
              
              {/* Curve Line */}
              <path
                d="M 10 120 Q 50 105 90 90 T 170 50 T 250 70 T 330 30 T 410 40 T 490 100"
                fill="none"
                stroke="#6366f1"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Data points */}
              <circle cx="10" cy="120" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
              <circle cx="90" cy="90" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
              <circle cx="170" cy="50" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
              <circle cx="250" cy="70" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
              <circle cx="330" cy="30" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
              <circle cx="410" cy="40" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
              <circle cx="490" cy="100" r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />

              {/* Day Labels */}
              {weekdays.map((day, i) => (
                <text
                  key={day}
                  x={10 + i * 80}
                  y="175"
                  fill="#64748b"
                  fontSize="10"
                  textAnchor="middle"
                  className="font-mono"
                >
                  {day}
                </text>
              ))}
              
              {/* Hour values */}
              {weeklyStudyHours.map((hrs, i) => (
                <text
                  key={i}
                  x={10 + i * 80}
                  y={((150 - hrs * 15) < 25 ? 25 : (150 - hrs * 15)) - 10}
                  fill="#475569"
                  fontSize="9"
                  textAnchor="middle"
                  className="dark:fill-slate-400 font-mono font-medium"
                >
                  {hrs}h
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Skill Subject Mastery Gauges */}
        <div className="dark:bg-slate-900/60 bg-white dark:border-slate-800 border-slate-200 border rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans mb-4">
            Subject Mastery Metrics
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-indigo-500" /> SQL Optimization</span>
                <span>{user.sqlScore}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-2">
                <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${user.sqlScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center gap-1.5"><FileCode className="w-3.5 h-3.5 text-emerald-500" /> Python (Pandas/NumPy)</span>
                <span>{user.pythonScore}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${user.pythonScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-pink-500" /> Statistics & A/B Testing</span>
                <span>{user.statsScore}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-2">
                <div className="bg-pink-500 h-2 rounded-full" style={{ width: `${user.statsScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center gap-1.5"><Target className="w-3.5 h-3.5 text-blue-500" /> Portfolio Quality</span>
                <span>{user.portfolioScore}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${user.portfolioScore}%` }} />
              </div>
            </div>
            
            <button 
              id="dashboard-view-plans-btn"
              onClick={() => onNavigate("Career Readiness")}
              className="mt-4 w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 rounded-xl transition-all border dark:border-slate-700/50 flex justify-center items-center gap-1 cursor-pointer"
            >
              Analyze Skill Gaps
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Activities & Prep Milestones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Recents list */}
        <div className="dark:bg-slate-900/60 bg-white dark:border-slate-800 border-slate-200 border rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-850 dark:text-slate-100 font-sans mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-500" /> Recent Activities
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/50 space-y-3.5">
            {recentActivities.map((act, index) => (
              <div key={index} className="flex justify-between items-center pt-3First:pt-2">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-slate-850 dark:text-slate-100">{act.title}</p>
                  <p className="text-xs text-slate-650 dark:text-slate-350 font-medium">{act.time}</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-mono">
                  {act.xp}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Structured adaptive roadmap next milestones */}
        <div className="dark:bg-slate-900/60 bg-white dark:border-slate-800 border-slate-200 border rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-850 dark:text-slate-100 font-sans mb-1 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Recommended Study Steps
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mb-4">Tailored based on your Stripe Product Analyst profile</p>
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="mt-1 bg-indigo-500/10 text-indigo-600 p-1 rounded">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200">Solve "Rolling 30-Day Active Users"</h4>
                  <p className="text-xs text-slate-650 dark:text-slate-350 font-medium">Practice writing complex CTEs in SQL Prep.</p>
                  <button 
                    onClick={() => onNavigate("SQL Prep")}
                    className="mt-1 text-xs text-indigo-700 dark:text-indigo-400 font-extrabold hover:underline cursor-pointer"
                  >
                    Solve Challenge &rarr;
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-1 bg-amber-500/10 text-amber-600 p-1 rounded">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200">Take "Statistical Power" Quiz</h4>
                  <p className="text-xs text-slate-650 dark:text-slate-350 font-medium">Reinforce significance bounds in Statistics Prep.</p>
                  <button 
                    onClick={() => onNavigate("Statistics Prep")}
                    className="mt-1 text-xs text-indigo-700 dark:text-indigo-400 font-extrabold hover:underline cursor-pointer"
                  >
                    Review Stats &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-4 border-t border-slate-150 dark:border-slate-800/50 text-xs text-slate-700 dark:text-slate-300 font-semibold font-mono text-center">
            You completed 3 out of 10 primary analyst roadmap blocks. Excellent!
          </div>
        </div>
      </div>
    </div>
  );
}
