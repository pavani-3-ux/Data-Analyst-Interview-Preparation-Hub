import React from "react";
import { Award, Shield, Trophy, Flame, Target, Star, Brain, Heart, Users } from "lucide-react";
import { ACHIEVEMENT_BADGES } from "../data";
import { UserState } from "../types";

interface AchievementsViewProps {
  user: UserState;
}

export default function AchievementsView({ user }: AchievementsViewProps) {
  // Mock leaderboard showing Sarah J. relative to other competitors
  const competitors = [
    { name: "Alex Rover", role: "Product Analyst @ Uber", xp: 2150, current: false },
    { name: "Diana Prince", role: "Risk Specialist @ Netflix", xp: 1980, current: false },
    { name: "Sarah Jenkins", role: "Junior Analyst (You)", xp: user.xp, current: true },
    { name: "Chris Evans", role: "Financial Specialist @ JPM", xp: 1320, current: false },
    { name: "Morgan Freeman", role: "Marketing Intern @ Spotify", xp: 1100, current: false }
  ];

  return (
    <div id="achievements-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Badges catalog listing */}
      <div className="lg:col-span-8 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 mb-6">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 font-sans">
              <Star className="w-5 h-5 text-indigo-500" /> Professional Credentials & Badges
            </h3>
            <p className="text-xs text-slate-500">Collect experience points to earn credentials recognized by recruitment partners.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const isUnlocked = user.xp >= badge.unlockedAtXp;
              
              // Map icon name
              let iconComponent = <Shield className="w-6 h-6" />;
              if (badge.iconName === "Database") iconComponent = <Star className="w-6 h-6 text-indigo-500" />;
              else if (badge.iconName === "FileCode") iconComponent = <Brain className="w-6 h-6 text-emerald-500" />;
              else if (badge.iconName === "Layout") iconComponent = <Shield className="w-6 h-6 text-pink-500" />;
              else if (badge.iconName === "Award") iconComponent = <Award className="w-6 h-6 text-pink-500" />;
              else iconComponent = <Trophy className="w-6 h-6 text-amber-500 animate-pulse" />;

              return (
                <div 
                  key={badge.id}
                  className={`p-4 border rounded-2xl flex gap-4 transition-all ${
                    isUnlocked 
                    ? "dark:bg-indigo-500/5 bg-slate-50/50 border-indigo-200/60 dark:border-indigo-500/10 shadow-sm"
                    : "opacity-45 dark:bg-slate-900/25 border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className={`p-3.5 rounded-xl self-start ${isUnlocked ? "bg-indigo-500/10" : "bg-slate-100 dark:bg-slate-800"}`}>
                    {iconComponent}
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{badge.name}</h4>
                      {isUnlocked ? (
                        <span className="text-[9px] uppercase font-bold text-emerald-500 font-mono">Unlocked</span>
                      ) : (
                        <span className="text-[9px] uppercase font-bold text-slate-400 font-mono">Locks at {badge.unlockedAtXp} XP</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Leaderboard rankings */}
      <div className="lg:col-span-4 space-y-6">
        <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-150 dark:border-slate-800">
            <Trophy className="w-4.5 h-4.5 text-amber-500" /> Study Cohort Leaderboard
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            See how your daily XP accumulation stacks against professional candidates worldwide this month.
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {competitors.map((comp, idx) => (
              <div 
                key={idx} 
                className={`py-3 flex justify-between items-center ${
                  comp.current ? "bg-indigo-50/20 dark:bg-indigo-500/5 px-2 -mx-2 rounded-xl" : ""
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-bold text-slate-400">#{idx + 1}</span>
                    <span className={`text-xs font-bold ${comp.current ? "text-indigo-600 dark:text-indigo-400" : "text-slate-800 dark:text-slate-200"}`}>
                      {comp.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-mono pl-5">{comp.role}</span>
                </div>
                <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-350">{comp.xp} XP</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
