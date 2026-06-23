import { SQLChallenge, PythonChallenge, StatsQuiz, BusinessCase, AchievementBadge, ResourceItem, UserState } from "./types";

export const DEFAULT_USER_STATE: UserState = {
  name: "Sarah Jenkins",
  email: "sarah.jenkins@alumni.edu",
  role: "Aspiring Senior Data Analyst",
  level: 3,
  xp: 1450,
  streak: 5,
  targetRole: "Product Data Analyst @ Stripe",
  studyHours: 34.5,
  completedTopics: ["SQL Joins", "Excel Pivot Tables", "Descriptive Statistics"],
  mockScores: {
    "SQL Mock": 88,
    "Python Mock": 82,
    "Behavioral Mock": 90,
  },
  badges: ["sql_beginner", "streak_3", "first_mock"],
  sqlScore: 82,
  pythonScore: 74,
  statsScore: 88,
  communicationScore: 85,
  portfolioScore: 70,
  joinedDate: "June 12, 2026",
};

export const SQL_CHALLENGES: SQLChallenge[] = [
  {
    id: "sql-1",
    title: "Employee Department Top Earners",
    difficulty: "Medium",
    category: "Window Functions",
    problem: "Select the name, salary, and department of the users who earn the top salary in each of their specific departments. Handle any ties gracefully.",
    tableSchema: "employees (id INT, name VARCHAR, salary INT, department_id INT)\ndepartments (id INT, department_name VARCHAR)",
    expectedOutput: "Columns: name, department_name, salary",
    starterQuery: "SELECT name, department_name, salary\nFROM (\n  -- Write your subquery / window function here\n) t;"
  },
  {
    id: "sql-2",
    title: "Rolling 30-Day Active Users",
    difficulty: "Hard",
    category: "CTEs",
    problem: "Calculate the rolling 3-day sum of transactions value for each user relative to their purchase date in our online payments dataset.",
    tableSchema: "transactions (transaction_id INT, user_id INT, transaction_date DATE, amount DECIMAL)",
    expectedOutput: "Columns: user_id, transaction_date, amount, rolling_3day_sum",
    starterQuery: "WITH daily_summary AS (\n  SELECT user_id, transaction_date, SUM(amount) as daily_amt\n  FROM transactions\n  GROUP BY user_id, transaction_date\n)\nSELECT user_id, transaction_date, daily_amt\n-- Add window aggregations here\nFROM daily_summary;"
  },
  {
    id: "sql-3",
    title: "Retention Rate & Cohorts",
    difficulty: "Hard",
    category: "Joins",
    problem: "Identify the month-1 user retention percentage. This is defined as the percentage of users who logged in during June 2026 and also had a login activity in July 2026.",
    tableSchema: "user_logins (user_id INT, login_timestamp TIMESTAMP)",
    expectedOutput: "Columns: cohort_month, initial_users, month_1_retention_rate",
    starterQuery: "SELECT \n  '2026-06' AS cohort_month,\n  -- Calculate retention metrics\nFROM user_logins;"
  },
  {
    id: "sql-4",
    title: "Recursive Organizations Hierarchy",
    difficulty: "Hard",
    category: "Optimization",
    problem: "Optimizing query execution speeds can be critical. Write a query using recursive CTEs to list the full reporting chain hierarchy starting from the Chief Executive Officer (parent_id is NULL) down to every team member level.",
    tableSchema: "employees (id INT, name VARCHAR, manager_id INT, group_name VARCHAR)",
    expectedOutput: "Columns: id, name, manager_chain_string, reporting_level",
    starterQuery: "WITH RECURSIVE org_tree AS (\n  -- Recursive CTE starter\n)\nSELECT * FROM org_tree;"
  },
  {
    id: "sql-5",
    title: "Aggregate Sales Groupings",
    difficulty: "Easy",
    category: "Fundamentals",
    problem: "Write a query to extract the total count of completed purchases, total sales amount, and the average customer spend grouped by quarter for the financial year of 2025.",
    tableSchema: "orders (order_id INT, order_date DATE, status VARCHAR, amount DECIMAL)",
    expectedOutput: "Columns: quarter, orders_count, total_sales, avg_spend",
    starterQuery: "SELECT \n  COUNT(order_id) as orders_count\nFROM orders\nWHERE status = 'Completed';"
  }
];

export const PYTHON_CHALLENGES: PythonChallenge[] = [
  {
    id: "py-1",
    title: "Analyzing Customer Acquisition Trends",
    difficulty: "Medium",
    topic: "Pandas",
    problem: "Given a DataFrame df with columns ['user_id', 'signup_date', 'plan_type', 'monthly_revenue'], write a pandas chain to filter out demo plans, extract the signup year-month, and compute the sum of monthly_revenue grouped by plan_type and signup_month.",
    starterCode: "import pandas as pd\n\ndef analyze_acquisition(df: pd.DataFrame) -> pd.DataFrame:\n    # Filter demo plans and build grouped revenues\n    return df"
  },
  {
    id: "py-2",
    title: "Standardizing Messy High-Dimensional Data",
    difficulty: "Medium",
    topic: "Data Cleaning",
    problem: "Write a robust python script to load a raw housing dataframe with columns ['price_usd', 'sqft', 'location']. Fill NaN values in price_usd with the median price of that specific location. Convert price_usd to thousands string formatted (e.g. 540k).",
    starterCode: "import pandas as pd\nimport numpy as np\n\ndef clean_housing(df: pd.DataFrame) -> pd.DataFrame:\n    # 1. Groupby location and fill median\n    # 2. String conversion\n    return df"
  },
  {
    id: "py-3",
    title: "Array Broadcasting Outliers Removal",
    difficulty: "Hard",
    topic: "NumPy",
    problem: "Write a numpy routine that receives a 2D array of sensor values where rows are timestamps and columns are distinct sensors. Replace any element that is more than 3 standard deviations away from its column average with the median value of that sensor column.",
    starterCode: "import numpy as np\n\ndef remove_sensor_outliers(data: np.ndarray) -> np.ndarray:\n    # Utilize broadcasting and filtering matrices\n    return data"
  },
  {
    id: "py-4",
    title: "Exploratory Missing Correlation Audit",
    difficulty: "Easy",
    topic: "EDA",
    problem: "Compute the correlation matrix of numerical columns inside a transactions DataFrame. Filter to show only pairs with a positive Pearson correlation coefficient greater than 0.75, excluding self-correlations.",
    starterCode: "import pandas as pd\n\ndef filter_correlations(df: pd.DataFrame) -> pd.DataFrame:\n    # Evaluate matrix structure and filter\n    return df"
  }
];

export const STATS_QUIZZES: StatsQuiz[] = [
  {
    id: "stat-1",
    topic: "A/B Testing",
    question: "Which of the following occurs when we reject the null hypothesis (H₀) when it is actually true?",
    options: [
      "Type I Error (False Positive)",
      "Type II Error (False Negative)",
      "Statistical Power boost",
      "Confidence level shift"
    ],
    answerIndex: 0,
    explanation: "A Type I error (False Positive) happens when we mistakenly reject a true null hypothesis, concluding there is an effect when there is none. This is typically limited by setting our significance level (alpha)."
  },
  {
    id: "stat-2",
    topic: "Probability Theory",
    question: "If events A and B are independent, what is P(A and B) equal to?",
    options: [
      "P(A) + P(B) - P(A or B)",
      "P(A) * P(B)",
      "P(A | B)",
      "P(A) + P(B)"
    ],
    answerIndex: 1,
    explanation: "For independent events, the probability of both occurring simultaneously is the direct product of their individual probabilities: P(A ∩ B) = P(A) * P(B)."
  },
  {
    id: "stat-3",
    topic: "Regression Models",
    question: "What metric is most suitable to check if adding an additional feature to a linear regression model genuinely improves the model fit, penalizing empty complexity?",
    options: [
      "Adjusted R-squared",
      "Standard R-squared",
      "Mean Absolute Error",
      "Pearson correlation coefficient"
    ],
    answerIndex: 0,
    explanation: "Adjusted R-squared increases only if the new feature improves the model prediction more than would be expected by sheer chance. It penalizes adding non-significant variable overhead."
  },
  {
    id: "stat-4",
    topic: "Hypothesis Testing",
    question: "When applying a Central Limit Theorem, what is the generally accepted minimum sample size (N) for a non-normal parent distribution to justify assuming the distribution of experimental means is approximately normal?",
    options: [
      "N = 5",
      "N = 10",
      "N = 30",
      "N = 500"
    ],
    answerIndex: 2,
    explanation: "According to standard statistical guidelines, a sample size of N >= 30 is typically considered sufficient for the sampling distribution of the mean to follow an approximately normal curve, regardless of the population distribution."
  }
];

export const BUSINESS_CASES: BusinessCase[] = [
  {
    id: "case-1",
    title: "SaaS Sales & Operational Churn Analysis",
    industry: "Enterprise Software",
    difficulty: "Advanced",
    datasetDesc: "12-month transaction tracking database of subscription events, including signup dates, renewal periods, annual contract values (ACVs), support tickets logged, and cancellation dates.",
    problemStatement: "The business has experienced an abrupt 4% increase in logo churn during Q2. Analyze correlation between customer tier, average elapsed support resolution time, and subsequent renewal cancellations.",
    expectedApproach: "1. Clean dates and build monthly active cohort segments.\n2. Segment customers by resolution speed (<4hrs, 4-24hrs, >24hrs).\n3. Use logistic regression or relative survival rates to state impact on expansion probability.",
    sampleSolution: "Our analysis revealed a critical threshold: customers who experience more than 2 high-priority support tickets resolving in >24 hours display a 300% increase in cancellation rates. Designing an automated routing dashboard for tiered users immediately checked this drop."
  },
  {
    id: "case-2",
    title: "HR Analytics: Talent Retention & Salary Disparity",
    industry: "Corporation Operations",
    difficulty: "Medium",
    datasetDesc: "Internal employee records containing hire date, department, salary grade, performance review ratings, last promotion date, and commute distance.",
    problemStatement: "Identify leading indicators of high-performer flight. The executive board is worried that key technical individuals are leaving due to non-competitive compensation structures.",
    expectedApproach: "1. Create comparative market salary bands and calculate salary penetration ratio.\n2. Cross-reference low salary penetrations with employee turnover labels.\n3. Plot a feature importance matrix of tenure, promotion delays, and feedback indexes.",
    sampleSolution: "A random forest evaluation surfaced that employees receiving high scores (4+/5) who experienced a promotion delay exceeding 18 months possessed a 4x turnover coefficient. Salary alignment only checked flight when paired with milestone tracking."
  },
  {
    id: "case-3",
    title: "E-Commerce Customer Lifetime Value & Funnel Drops",
    industry: "Retail Analytics",
    difficulty: "Advanced",
    datasetDesc: "Web clickstream traffic data (sessions, add-to-cart events, checkouts) connected to loyalty account historical orders and referral source parameters.",
    problemStatement: "The marketing team launched a $50k visual advertising program, resulting in a 200% traffic lift but an unexpected 1.5% checkout conversion drop. Locate the primary point of conversion failure.",
    expectedApproach: "1. Map complete funnel drop-offs by device and acquisition channel.\n2. Perform statistical significance testing on cart-to-checkout drops.\n3. Analyze checkout load times and look for javascript action errors on mobile routes.",
    sampleSolution: "The problem was mobile-specific redirect latency. The viral promotional campaign triggered a heavy-weight tracker that crashed checkout page responses on Safari devices on mobile. Resolving this script latency recovered checkout conversions within 48 hours."
  }
];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: "sql_master",
    name: "SQL Master",
    description: "Successfully complete 3 advanced-level SQL challenges with optimized query reviews.",
    unlockedAtXp: 300,
    iconName: "Database"
  },
  {
    id: "py_expert",
    name: "Python Expert",
    description: "Write and optimize complex modular Pandas or NumPy code block playground submissions.",
    unlockedAtXp: 600,
    iconName: "FileCode"
  },
  {
    id: "dash_builder",
    name: "Dashboard Builder",
    description: "Master Case studies and review DAX modeling/Excel pivot solutions.",
    unlockedAtXp: 900,
    iconName: "Layout"
  },
  {
    id: "quiz_champ",
    name: "Interview Champion",
    description: "Achieve an AI Coach Interview readiness scoring exceeding 85%.",
    unlockedAtXp: 1200,
    iconName: "Award"
  },
  {
    id: "data_teller",
    name: "Data Storyteller",
    description: "Evaluate a portfolio project and receive professional feedback highlighting insights.",
    unlockedAtXp: 1500,
    iconName: "Presentation"
  },
  {
    id: "job_ready",
    name: "Job Ready Status",
    description: "Successfully complete all learning pathways, earning an outstanding cumulative rating.",
    unlockedAtXp: 2000,
    iconName: "Sparkles"
  }
];

export const RESOURCE_LIBRARY: ResourceItem[] = [
  {
    id: "res-1",
    title: "Data Analyst SQL Interview Cheat Sheet",
    type: "Cheat Sheet",
    category: "SQL",
    description: "All critical patterns: subqueries, self-joins, running counts, rank window operations, and query planner reading keys.",
    content: "# SQL Interview cheat sheet\n\n- **Window function basic syntax**:\n  `SELECT name, SUM(salary) OVER (PARTITION BY department_id ORDER BY hire_date) FROM employees`\n- **Lag/Lead comparisons**:\n  Comparing month-over-month sales trends with `LAG(sales, 1) OVER (ORDER BY date_month)`."
  },
  {
    id: "res-2",
    title: "Comprehensive Statistics & Probability Guide",
    type: "Note",
    category: "Statistics",
    description: "In-depth summary sheets on hypothesis testing, p-values, sample calculating, power ratios, and causal impact methodologies.",
    content: "# Hypothesis Testing Framework\n\n1. Define H₀ (Null) and H₁ (Alternative).\n2. Choose alpha level (usually 0.05).\n3. Choose statistcal test: Z-test (known population variance) or t-test (unknown variance, small sample).\n4. Evaluate if p-value < alpha."
  },
  {
    id: "res-3",
    title: "Data Analyst Ultimate Resume Template",
    type: "Template",
    category: "Behavioral",
    description: "ATS-optimized Google-format resume template built to emphasize quantitative project impact and core tool stacks.",
    content: "# Google STAR Format Bullet Templates\n\n- Accomplished [X] as measured by [Y], by doing [Z].\n- Optimized SQL extraction codes, speeding up transactional pipeline execution by 20% to aid 12 weekly analysts."
  },
  {
    id: "res-4",
    title: "10 Essential Pandas/Numpy Operations",
    type: "Note",
    category: "Python",
    description: "Quick-reference list of crucial vectorized data analytics operations including multi-column groupings and melting metrics.",
    content: "# Key Pandas commands:\n\n- Pivot table: `df.pivot_table(values='sales', index='region', columns='quarter', aggfunc='sum')`\n- Handling missing values: `df.fillna(method='ffill')`"
  }
];
