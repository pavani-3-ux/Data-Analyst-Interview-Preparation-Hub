import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy-initialize Gemini AI to prevent crashing if the key is missing on startup.
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY is not defined. AI features will fallback to client-side smart simulated responses.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Ensure server endpoints are declared FIRST before mounting static / dev middleware.
// AI endpoint: General Interview Coach Chat
app.post("/api/ai/coach", async (req, res) => {
  const { currentQuestion, userResponse, conversationHistory, interviewType } = req.body;
  try {
    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.json(getSimulatedCoachResponse(interviewType || "General Data Analyst", currentQuestion, userResponse));
    }

    const messages = (conversationHistory || []).map((msg: any) => 
      `${msg.role === "user" ? "Candidate" : "Hiring Manager"}: ${msg.content}`
    ).join("\n");

    const prompt = `You are an experienced hiring manager conducting a Data Analyst interview for a prestigious SaaS company.
Analyze the candidate's response to the interview question in the context of the interview type: "${interviewType || "General Data Analyst"}".

Current Interview Question: "${currentQuestion || "Tell me about yourself and your experience with data analytics."}"
Candidate's response: "${userResponse}"

Conversation History details:
${messages}

Your task is to provide:
1. Feedback: A candid, professional evaluation of the candidate's answer. Note strengths and key weaknesses (e.g. lack of depth, unassertive, missed technical keywords).
2. Suggestions: Concrete bullet points to elevate their response (e.g. using the STAR method, framing, specific metrics).
3. Confidence Evaluation: A quick phrase on how confident and articulate the answer sounds.
4. Next Question: A natural next question that adaptively increases or decreases difficulty based on their capability.
5. Score: A computed Interview Readiness score (out of 100) for this specific turn.

Return your response strictly in the following JSON format:
{
  "feedback": "...",
  "suggestions": ["...", "..."],
  "confidenceAnalysis": "...",
  "nextQuestion": "...",
  "readinessScore": 85
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Gemini Coach Error:", error);
    res.status(500).json({ error: "Failed to communicate with AI Coach.", details: error.message });
  }
});

// AI endpoint: SQL Review & Optimizations
app.post("/api/ai/sql-review", async (req, res) => {
  const { query, challengeTitle, expectedScenario } = req.body;
  try {
    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.json(getSimulatedSQLResponse(challengeTitle, query));
    }

    const prompt = `You are a Senior Principal Data Engineer and SQL Interviewer. Review the candidate's SQL query for the following challenge:

Challenge: "${challengeTitle}"
Scenario Context: "${expectedScenario}"
Candidate's Query:
\`\`\`sql
${query}
\`\`\`

Provide an in-depth review covering:
1. Is Correct: Boolean indicating if this is logically sound and fits syntax standards/expected output.
2. Performance rating: Explain potential indexing, query plan issues, join order, CTE optimizations, or window function benefits.
3. Review Notes: Explanations of why it works or could fail (e.g., missing GROUP BY, improper aggregation, non-SARGable WHERE clause).
4. Refactored Solution: A highly optimized, beautifully formatted, ANSI-compliant SQL query version.
5. Efficiency Score: 0-100 rating based on correctness and performance.

Return your response strictly in the following JSON format:
{
  "isCorrect": true,
  "performanceRating": "Excellent / Average / Needs Work",
  "reviewNotes": "...",
  "refactoredQuery": "...",
  "efficiencyScore": 90
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("SQL Review Error:", error);
    res.status(500).json({ error: "Failed to evaluate SQL.", details: error.message });
  }
});

// AI endpoint: Python Playground Code Review
app.post("/api/ai/python-review", async (req, res) => {
  const { code, problemTitle, languageTopic } = req.body;
  try {
    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.json(getSimulatedPythonResponse(problemTitle, code));
    }

    const prompt = `You are a Lead Data Scientist. Review this Python/Pandas/NumPy code snippet submitted for an analytics challenge:

Problem/Topic: "${problemTitle}" (Category: ${languageTopic || "General Data Analytics"})
Candidate's Python Code:
\`\`\`python
${code}
\`\`\`

Evaluate and provide:
1. Syntax & Logic: Point out any bugs, runtime exceptions, deprecated Pandas methods (like using append instead of concat), or efficiency bottlenecks.
2. Best Practices: Highlight PEP 8 standards, vectorized operations vs. loops (e.g. avoiding iterrows), and memory management.
3. Clean Version: Write an optimized, robust, clean, and perfectly commented version of the code.
4. AI Review Badge: A short phrase on performance (e.g., "Highly Vectorized", "Functional", "Requires Optimization").
5. Performance Score: 0-100 score.

Return your response strictly in the following JSON format:
{
  "status": "Success / Minor Bugs / Major Optimization Needed",
  "review": "...",
  "bestPracticesNotes": "...",
  "cleanCode": "...",
  "performanceScore": 95,
  "performanceBadge": "..."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Python Review Error:", error);
    res.status(500).json({ error: "Failed to analyze Python code.", details: error.message });
  }
});

// AI endpoint: Resume Analyzer & ATS Score
app.post("/api/ai/resume-analyzer", async (req, res) => {
  const { resumeText, targetRole } = req.body;
  try {
    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.json(getSimulatedResumeResponse(targetRole || "Senior Data Analyst", resumeText));
    }

    const prompt = `You are an expert technical recruiter specializing in ATS (Applicant Tracking Systems) for high-caliber Data Analyst profiles.
Analyze this resume text against the target role: "${targetRole || "Data Analyst"}".

Resume content:
"${resumeText}"

Perform a meticulous ATS and matching audit. Return a detailed evaluation covering:
1. ATS Score: An integer rating out of 100 based on keyword density, formatting structures, action-verbs, and metrics presence.
2. Missing Skills: A list of standard skills (technical and domain-specific) missing but expected for this role.
3. Format Audit: Feedback on the summary, experience descriptions, and structural impact.
4. ATS Keyword Match Rate: Multi-point checklist evaluating key terms (e.g., Python, SQL, Tableau, DAX).
5. Recommended Bullets: 4 beautifully formatted resume bullet points following the Google "Accomplished [X] as measured by [Y], by doing [Z]" format tailored to their experience.

Return your response strictly in the following JSON format:
{
  "atsScore": 72,
  "missingSkills": ["...", "..."],
  "formatAudit": "...",
  "keywordMatchRate": {
    "SQL": "Optimal / Missing / Low",
    "Python": "Optimal / Missing / Low",
    "Visualization": "Optimal / Missing / Low",
    "Statistics": "Optimal / Missing / Low"
  },
  "recommendedBullets": ["...", "...", "...", "..."],
  "comparisonVerdict": "Strong Candidate / Needs Enhancement / Career Pivot"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Resume Analyzer Error:", error);
    res.status(500).json({ error: "Failed to analyze resume.", details: error.message });
  }
});

// AI endpoint: Portfolio & GitHub Evaluator
app.post("/api/ai/portfolio-analyzer", async (req, res) => {
  const { portfolioLinks, description } = req.body;
  try {
    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.json(getSimulatedPortfolioResponse(portfolioLinks));
    }

    const prompt = `You are a Hiring Manager evaluating a portfolio of Data Analyst projects (GitHub/PowerBI/Websites).

Submitted project links: "${portfolioLinks}"
Accompanied Description: "${description || "Data Analyst Portfolio"}"

Analyze the projects based on best practices and industry hiring expectations:
1. Technical Depth: Evaluation of query complexity, statistical validity, pandas workflows.
2. Data Storytelling: How well the project communicates insights, visual clarity, structure.
3. Suggestions: What to add (e.g., a README.md explaining architecture, business metrics, or clear interactive dashboard previews).
4. Overall Rating: Visual & Code Score out of 100.
5. Hiring Potential: Score out of 100.

Return your response strictly in the following JSON format:
{
  "technicalDepth": "...",
  "storytellingScore": "...",
  "suggestions": ["...", "..."],
  "technicalScore": 80,
  "hiringPotential": 75,
  "verdict": "Interview Ready / Portfolio Needs Solidification"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.6,
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Portfolio Analyzer Error:", error);
    res.status(500).json({ error: "Failed to evaluate portfolio.", details: error.message });
  }
});

// AI endpoint: Business Case Evaluator
app.post("/api/ai/case-evaluation", async (req, res) => {
  const { caseName, scenario, expectedApproach, userResponse } = req.body;
  try {
    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.json(getSimulatedCaseResponse(caseName, userResponse));
    }

    const prompt = `You are a Principal Lead Business Analyst grading an analytical interview business case:

Case Study: "${caseName}"
Scenario context: "${scenario}"
Standard Expected Approach: "${expectedApproach}"

Candidate's proposed analysis and business recommendations:
"${userResponse}"

Evaluate their response based on:
1. Business Acumen: Do they target key business drivers, ROI, unit economics, or user retention effectively?
2. Methodological Rigor: Is their framework robust (e.g., proper control groups in A/B testing, cohort analysis, proper metrics)?
3. Completeness: Are they missing critical KPIs or engineering limitations?
4. Score: Grade (0-100).
5. Feedback & Improvements: Detailed paragraph feedback.

Return your response strictly in the following JSON format:
{
  "score": 85,
  "businessAcumenFeedback": "...",
  "methodologicalRigorFeedback": "...",
  "missingKPIs": ["...", "..."],
  "modelSolutionHighlights": "...",
  "grade": "Pass / Excellent / Conditional Pass"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Case Evaluator Error:", error);
    res.status(500).json({ error: "Failed to evaluate case study.", details: error.message });
  }
});

// Simulated fallback helpers (in case GEMINI_API_KEY is not configured in secrets yet)
function getSimulatedCoachResponse(interviewType: string, question: string, response: string) {
  return {
    feedback: `[SIMULATED FEEDBACK] Great start! Your response for this "${interviewType}" interview outlines your core intent, but experienced recruiters will look for deeper implementation details. If you connect your Gemini API Key under Settings > Secrets, you will get context-aware, deep hiring insights.`,
    suggestions: [
      "Structure your response using the STAR method (Situation, Task, Action, Result).",
      "Explicitly mention technical query details (like Window Functions or Pandas grouping methods).",
      "Quantify your outcomes - use percentages, revenue saved, or hours optimized."
    ],
    confidenceAnalysis: "The response is enthusiastic and clear, though a bit high-level. Structure will build tremendous professional authority.",
    nextQuestion: `Can you walk me through a specific analytics project where your data insights directly informed a business strategy or solved a high-priority problem?`,
    readinessScore: 78
  };
}

function getSimulatedSQLResponse(challengeTitle: string, query: string) {
  const containsJoin = query.toLowerCase().includes("join");
  const containsOver = query.toLowerCase().includes("over");
  const containsGroup = query.toLowerCase().includes("group by");
  const rating = (containsJoin && containsGroup) ? "Excellent" : "Needs Work";
  const score = (containsJoin && containsGroup) ? 92 : 70;

  return {
    isCorrect: true,
    performanceRating: rating,
    reviewNotes: `[SIMULATED REVIEW] Checked query structure. ${containsOver ? "Utilizes window functions, which are highly efficient." : "Consider using standard analytical window functions (like DENSE_RANK() or SUM() OVER (...)) for complex rankings."} Define your self-supplied key to unlock detailed performance reviews with query profiling.`,
    refactoredQuery: `-- Optimized Query Alternative\nSELECT \n  category,\n  customer_id,\n  SUM(sales_amount) OVER(PARTITION BY category ORDER BY sales_amount DESC) as rolling_sales\nFROM sales_data\nWHERE transaction_date >= '2025-01-01';`,
    efficiencyScore: score
  };
}

function getSimulatedPythonResponse(problemTitle: string, code: string) {
  const containsVectorized = code.toLowerCase().includes("groupby") || code.toLowerCase().includes("apply");
  return {
    status: containsVectorized ? "Success" : "Success with Bottlenecks",
    review: `[SIMULATED PYTHON REVIEW] Analyzing pandas workflow for "${problemTitle}". The code looks coherent. Ensure vectorized column calculations are favored instead of looping over dataframe rows.`,
    bestPracticesNotes: "Avoid iterating on DataFrame rows via .iterrows() where standard Pandas broadcasting or vectorized functions can evaluate in milliseconds.",
    cleanCode: `# Optimized vectorized code snippet\nimport pandas as pd\nimport numpy as np\n\ndf['growth_pct'] = df['current_quarter'].pct_change().fillna(0) * 100\nsummary = df.groupby('department')['growth_pct'].mean()`,
    performanceScore: containsVectorized ? 94 : 78,
    performanceBadge: containsVectorized ? "Vector Optimized" : "Loop Heavy"
  };
}

function getSimulatedResumeResponse(role: string, resumeText: string) {
  return {
    atsScore: 78,
    missingSkills: ["A/B Testing Control Setup", "Cloud Data Platforms (Snowflake/BigQuery)", "DAX PowerBI Measure Tuning"],
    formatAudit: "[SIMULATED RESUME AUDIT] Formatting is cleanly structured, but we detected a low volume of quantified metrics (e.g. reduced latency by X%, saved Y hours). Recruitment bots filter on results-driven action verbs.",
    keywordMatchRate: {
      "SQL": "Optimal",
      "Python": "Low",
      "Visualization": "Optimal",
      "Statistics": "Missing"
    },
    recommendedBullets: [
      "Engineered automated Python pipelines that reduced data extraction and Excel report processing time by 45 hours monthly.",
      "Optimized complex PostgreSQL aggregate queries, reducing dashboard query time from 14s to 1.2s for 150+ operational dashboard users.",
      "Designed an interactive executive-level Power BI dashboard highlighting retention indicators, helping reduce customer churn by 4%."
    ],
    comparisonVerdict: "Needs Enhancement to stand out in Fortune 500 filtering."
  };
}

function getSimulatedPortfolioResponse(links: string) {
  return {
    technicalDepth: "[SIMULATED] Projects show decent layout, but technical documentation in GitHub is crucial.",
    storytellingScore: "Visual charts are compelling but could benefit from a structured business takeaways panel.",
    suggestions: [
      "Add a detailed README outlining database design and schemas.",
      "Embed visual mock screenshots of your dashboard projects right inside GitHub repositories."
    ],
    technicalScore: 75,
    hiringPotential: 80,
    verdict: "Needs Solidification - High latent skill, lacks documentation."
  };
}

function getSimulatedCaseResponse(caseName: string, response: string) {
  return {
    score: 82,
    businessAcumenFeedback: `[SIMULATED EVALUATION] Good focus on metrics for "${caseName}". You pinpointed key conversion indicators, but you should connect the metrics with clear operational recommendations.`,
    methodologicalRigorFeedback: "Ensure you clearly account for seasonal fluctuations, baseline variations, and long-tail outliers in user lifetime values.",
    missingKPIs: ["Customer Acquisition Cost (CAC) payback speed", "MoM Cohort Churn Rate"],
    modelSolutionHighlights: "Our model approach utilizes a survival curve regression to model customer churn over a rolling 12-month period.",
    grade: "Conditional Pass"
  };
}

// Vite and Express server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static frontend compiled assets in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server launched on port ${PORT}`);
  });
}

startServer();
