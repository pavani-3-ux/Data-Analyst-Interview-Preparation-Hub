import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, Award, Send, RefreshCw, AlertCircle, Bot, User, 
  HelpCircle, CheckCircle, Flame, Play, Square, Volume2, VolumeX, Lightbulb
} from "lucide-react";
import { UserState } from "../types";

interface AIInterviewCoachViewProps {
  user: UserState;
  onAddXp: (xp: number) => void;
  onUpdateScore: (category: "sql" | "python" | "stats" | "communication" | "portfolio", score: number) => void;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIInterviewCoachView({ user, onAddXp, onUpdateScore }: AIInterviewCoachViewProps) {
  const [interviewType, setInterviewType] = useState("Product & Product Metrics");
  const [mentorPersona, setMentorPersona] = useState("Silicon Valley Director");
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  
  const [currentQuestion, setCurrentQuestion] = useState("How would you measure the success of Stripe's instant payouts feature, and what tables or metrics would you query first?");
  const [userResponse, setUserResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Chat History
  const [conversation, setConversation] = useState<Message[]>([]);
  
  // Feedback results
  const [feedback, setFeedback] = useState<string>("Welcome candidate. Introduce your skills and structure your business insights. I will calculate details instantly.");
  const [suggestions, setSuggestions] = useState<string[]>([
    "Connect your exact analytical frameworks (e.g. Cohort matrices, Retention decay curves).",
    "Quantify your deliverables with metrics (e.g., reduce query bottlenecks by 25%).",
    "Acknowledge edge cases or counter-indicators when recommending new products."
  ]);
  const [confidenceAnalysis, setConfidenceAnalysis] = useState("No answers checked yet. Complete the prompt field above.");
  const [readinessScore, setReadinessScore] = useState<number>(0);
  
  // Speech Option
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);

  const starterQuestions: { [key: string]: string[] } = {
    "Product & Product Metrics": [
      "How would you measure the success of Stripe's instant payouts feature, and what tables or metrics would you query first?",
      "Imagine monthly active users dropped 8% over 3 weeks. How would you isolate the database factors?",
      "If Amazon Prime is testing a new checkout button, how would you design the sample size for a statistically robust A/B test?"
    ],
    "SQL & Database Design": [
      "Explain the performance differences between using a CTE and a temporary table in a system joining 10 million transaction rows.",
      "Given tables of customers and loyalty ledger credits, how would you find the 3rd highest spending customer using window functions?",
      "Explain indexing concepts. Under what exact conditions would a standard B-Tree index fail to optimize your filter criteria?"
    ],
    "Python & Machine Learning": [
      "How do you handle memory overflows when working with a Pandas DataFrame that exceeds local RAM size?",
      "Walk me through how you would configure and clean a raw user sign-up dataset with missing location markers for a logistical cohort study.",
      "What is leakage in a predictive user churn model, and how do you ensure your exploratory features prevent a lookahead bias?"
    ],
    "Statistics & A/B Testing": [
      "Explain what a p-value is to a non-technical executive board member in under 1 minute.",
      "When evaluating an A/B test, under what precise conditions could Simpson's Paradox distort your business decision?",
      "What is statistical power, and how would you adjust your test properties if the target premium conversion is extremely low?"
    ],
    "Behavioral & Corporate Culture": [
      "Tell me about a time when your analytical insights clashed with the intuition of a senior Product Manager. How did you resolve it?",
      "Walk me through a complex data project where your extraction script broke on deadline. How did you debug it under pressure?",
      "Why do you want to join our team, and how does your skill stack compete with standard market analytical profiles?"
    ]
  };

  const startInterview = () => {
    setIsInterviewStarted(true);
    const questions = starterQuestions[interviewType] || starterQuestions["Product & Product Metrics"];
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    setCurrentQuestion(randomQuestion);
    setConversation([{ role: "assistant", content: `Hello, I am your hiring mentor styled as a ${mentorPersona}. Today we are assessing you on ${interviewType}. Let's begin: ${randomQuestion}` }]);
    setFeedback("Good luck! Provide your complete analytical rationale in the answer block.");
    setSuggestions(["State your framework early.", "Quantify deliverables.", "Analyze edge cases."]);
    setConfidenceAnalysis("Begin answering the question.");
    setReadinessScore(0);
    setUserResponse("");
    setErrorMsg("");
  };

  const handleSpeakText = (text: string) => {
    try {
      if ("speechSynthesis" in window && isVoiceEnabled) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn("speechSynthesis is blocked or unsupported in this browser iframe context.", e);
    }
  };

  useEffect(() => {
    if (isInterviewStarted && currentQuestion) {
      handleSpeakText(currentQuestion);
    }
    return () => {
      try {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {
        console.warn("speechSynthesis cancel failed", e);
      }
    };
  }, [currentQuestion, isInterviewStarted]);

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userResponse.trim()) return;

    setIsLoading(true);
    setErrorMsg("");
    
    const userMsg: Message = { role: "user", content: userResponse };
    const updatedConversation = [...conversation, userMsg];
    setConversation(updatedConversation);

    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentQuestion,
          userResponse: userResponse,
          conversationHistory: updatedConversation.slice(-5), // last few for context
          interviewType
        })
      });

      if (!response.ok) {
        throw new Error("Server review endpoint failed.");
      }

      const data = await response.json();
      
      // Update view states
      setFeedback(data.feedback || "Good details. AI matched standard metrics successfully.");
      setSuggestions(data.suggestions || ["Expand on operational analytics.", "Structure with STAR methodology."]);
      setConfidenceAnalysis(data.confidenceAnalysis || "Consistent syntax, clear communication logic.");
      setReadinessScore(data.readinessScore || 75);
      
      const newQuestion = data.nextQuestion || "Next, could you outline how you evaluate data biases in skewed customer sets?";
      setCurrentQuestion(newQuestion);
      setConversation(prev => [...prev, { role: "assistant", content: newQuestion }]);
      
      // Update local storage achievements & global score increments
      onAddXp(60); 
      onUpdateScore("communication", data.readinessScore || 75);

      setUserResponse("");
    } catch (e: any) {
      console.error(e);
      setErrorMsg("An error occurred during evaluation. Falling back to clinical mock analysis.");
      // Fallback
      setFeedback("Fallback analysis: Your analysis makes valid point connections, but we recommend adding exact database syntax keywords like GROUP BY/HAVING statements or statistical significance thresholds.");
      setSuggestions([
        "Utilize STAR layout structure (Situation, Task, Action, Result).",
        "Explain any potential selection or sorting biases explicitly."
      ]);
      setConfidenceAnalysis("Enthusiastic layout with high business focus.");
      setReadinessScore(78);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-coach-view" className="space-y-8">
      {/* Configuration Header Card */}
      <div className="dark:bg-slate-900/60 bg-white dark:border-slate-800 border-slate-200 border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-500" /> AI Hiring Coach Workspace
            </h3>
            <p className="text-sm text-slate-500 font-sans">
              Experience responsive mock interviews styled by hiring managers at top tech companies.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              id="coach-voice-btn"
              onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
              className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs font-semibold cursor-pointer transition-all ${
                isVoiceEnabled 
                ? "bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-500/10 dark:border-indigo-500/20 dark:text-indigo-400" 
                : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
              }`}
            >
              {isVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {isVoiceEnabled ? "TTS Voice Active" : "TTS Voice Muted"}
            </button>
          </div>
        </div>

        {!isInterviewStarted ? (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-850 pt-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase font-mono">Interview Path</label>
              <select 
                id="coach-select-type"
                value={interviewType} 
                onChange={(e) => setInterviewType(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 outline-none font-medium dark:text-slate-100 cursor-pointer focus:border-indigo-500"
              >
                <option value="Product & Product Metrics">Product & Product Metrics</option>
                <option value="SQL & Database Design">SQL & Database Design</option>
                <option value="Python & Machine Learning">Python & Machine Learning</option>
                <option value="Statistics & A/B Testing">Statistics & A/B Testing</option>
                <option value="Behavioral & Corporate Culture">Behavioral & Corporate Culture</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase font-mono">Mentor Demeanor</label>
              <select 
                id="coach-select-persona"
                value={mentorPersona} 
                onChange={(e) => setMentorPersona(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 outline-none font-medium dark:text-slate-100 cursor-pointer focus:border-indigo-500"
              >
                <option value="Silicon Valley Director">Silicon Valley Director (Pragmatic & Focuses on ROI)</option>
                <option value="Tough Principal Analyst">Tough Principal Analyst (Granular & Technical Details)</option>
                <option value="Traditional Corporate Recruiter">Traditional Recruiter (Cultural & Clear STAR Focus)</option>
                <option value="Warm Academic Coach">Warm Academic Tutor (Encouraging & Theoretical)</option>
              </select>
            </div>

            <div className="flex items-end">
              <button 
                id="coach-start-session-btn"
                onClick={startInterview}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 active:scale-95 flex justify-center items-center gap-2 cursor-pointer text-sm"
              >
                <Play className="w-4 h-4" /> Begin Interview Session
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex justify-end border-t border-slate-100 dark:border-slate-850 pt-6">
            <button 
              id="coach-stop-session-btn"
              onClick={() => setIsInterviewStarted(false)}
              className="py-2 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" /> Stop Interview & Save Scores
            </button>
          </div>
        )}
      </div>

      {isInterviewStarted && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Active Question & Chat Entry */}
          <div className="lg:col-span-7 space-y-6">
            <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600"></div>
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-semibold uppercase mb-2">
                <HelpCircle className="w-4 h-4" /> Assessment Query
              </div>
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6 leading-relaxed font-sans">
                {currentQuestion}
              </h4>

              <form onSubmit={handleSubmitAnswer} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase font-mono">Your Analytical Rationale</label>
                  <textarea 
                    id="coach-response-textarea"
                    rows={6}
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                    placeholder="Describe your Situation, Action framework, precise indicators and database actions here..."
                    className="w-full text-sm bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 rounded-xl outline-none focus:border-indigo-500 font-sans leading-relaxed text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">
                    Press <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">Ctrl + Enter</span> to submit
                  </span>
                  <button 
                    id="coach-submit-response-btn"
                    type="submit"
                    disabled={isLoading || !userResponse.trim()}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-slate-900 dark:hover:bg-white dark:hover:text-slate-900 border disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer text-xs"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Evaluating Answer...
                      </>
                    ) : (
                      <>
                        Submit Response <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Simulated Chat logs */}
            <div className="dark:bg-slate-900/40 bg-slate-50/50 rounded-2xl p-6 border dark:border-slate-800/80 max-h-80 overflow-y-auto space-y-4">
              <h5 className="text-xs font-mono font-bold text-slate-400 uppercase">Dialogue transcripts</h5>
              {conversation.map((msg, idx) => (
                <div key={idx} className={`flex gap-3 text-sm leading-relaxed ${msg.role === "assistant" ? "bg-indigo-500/5 p-3 rounded-xl border border-indigo-500/10" : ""}`}>
                  {msg.role === "assistant" ? <Bot className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" /> : <User className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />}
                  <div>
                    <span className="text-xs font-mono text-slate-400 block mb-0.5">
                      {msg.role === "assistant" ? mentorPersona : "Candidate (You)"}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Metrics & Live Feedback Panel */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live grading card */}
            <div className="dark:bg-slate-900/60 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans flex items-center gap-1.5 pb-3 border-b dark:border-slate-800">
                <Award className="w-4 h-4 text-amber-500" /> Evaluation report card
              </h4>

              {/* Dynamic Readiness speedometer gauge */}
              <div className="flex flex-col items-center py-4">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase">Readiness Score</span>
                <span className="text-5xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 m-1">
                  {readinessScore}%
                </span>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-2">
                  <div 
                    className="bg-indigo-600 h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${readinessScore}%` }}
                  />
                </div>
              </div>

              {/* Suggestions */}
              <div className="space-y-4">
                <div>
                  <h5 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Expert Critique
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {feedback}
                  </p>
                </div>

                <div>
                  <h5 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Recommended bullet upgrades
                  </h5>
                  <ul className="space-y-2 mt-2">
                    {suggestions.map((sug, i) => (
                      <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <span className="text-indigo-500 shrink-0 mt-0.5">&bull;</span>
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t dark:border-slate-850">
                  <h5 className="text-xs font-mono uppercase font-bold text-slate-400">Articulation Analysis</h5>
                  <p className="text-xs text-slate-500 mt-1 leading-normal italic">
                    "{confidenceAnalysis}"
                  </p>
                </div>
              </div>
            </div>
            
            {errorMsg && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 rounded-xl flex items-center gap-2 text-xs border dark:border-rose-950/40">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
