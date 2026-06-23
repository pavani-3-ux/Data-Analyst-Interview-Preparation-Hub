export interface UserState {
  name: string;
  email: string;
  role: string;
  level: number;
  xp: number;
  streak: number;
  targetRole: string;
  studyHours: number;
  completedTopics: string[];
  mockScores: { [key: string]: number };
  badges: string[];
  sqlScore: number;
  pythonScore: number;
  statsScore: number;
  communicationScore: number;
  portfolioScore: number;
  joinedDate: string;
}

export interface SQLChallenge {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  category: "Fundamentals" | "Joins" | "CTEs" | "Window Functions" | "Optimization";
  problem: string;
  tableSchema: string;
  expectedOutput: string;
  starterQuery: string;
}

export interface PythonChallenge {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: "Pandas" | "NumPy" | "Data Cleaning" | "EDA" | "Data Structures";
  problem: string;
  starterCode: string;
}

export interface StatsQuiz {
  id: string;
  topic: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface BusinessCase {
  id: string;
  title: string;
  industry: string;
  difficulty: string;
  datasetDesc: string;
  problemStatement: string;
  expectedApproach: string;
  sampleSolution: string;
}

export interface ForumPost {
  id: string;
  title: string;
  author: string;
  authorRole: string;
  category: "General" | "Interview Experiences" | "SQL Help" | "Resumes" | "Study Groups";
  content: string;
  timestamp: string;
  likes: number;
  replies: {
    author: string;
    content: string;
    timestamp: string;
  }[];
}

export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  unlockedAtXp: number;
  iconName: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  type: "Note" | "Cheat Sheet" | "Book" | "Template" | "Video Guide";
  category: "SQL" | "Python" | "Statistics" | "Power BI" | "Excel" | "Behavioral";
  description: string;
  downloadUrl?: string;
  content: string;
}
