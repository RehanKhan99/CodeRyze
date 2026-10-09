export type Difficulty = 'easy' | 'medium' | 'hard';
export type TemplateLanguage = 'cpp' | 'java' | 'python';

export interface ProblemListItem {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  acceptance_rate: number;
}

export interface ProblemExample {
  id: number;
  input: string;
  output: string;
  explanation: string | null;
  order: number;
}

export interface SampleTestCase {
  id: number;
  input: string;
  expected_output: string;
  is_sample: boolean;
  order: number;
}

export interface ProblemDetail {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  description: string;
  constraints: unknown[];
  hints: unknown[];
  examples: ProblemExample[];
  test_cases: SampleTestCase[];
  templates: Partial<Record<TemplateLanguage, string>>;
}

export interface RunResult {
  status: string;
  stdout: string;
  stderr: string;
  compile_output: string;
  time: string | number | null;
  memory: number | null;
  expected_output: string | null;
  passed: boolean | null;
}

export interface Submission {
  id: number;
  problem_id: number;
  language: string;
  verdict: string;
  runtime_ms: number | null;
  memory_kb: number | null;
  passed_count: number;
  total_count: number;
  failed_test_index: number | null;
  error_message: string | null;
  created_at: string;
  code?: string;
}

export interface SubmissionCreated {
  submission_id: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  college: string;
  solved: number;
  score: number;
  streak: number;
  rating: number;
  change: number;
}

export interface LeaderboardResponse {
  global_entries: LeaderboardEntry[];
  weekly_entries: LeaderboardEntry[];
}

export interface DashboardProblem {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  acceptance_rate: number;
}

export interface DashboardActivity {
  type: string;
  problem: string;
  time: string;
}

export interface DashboardResponse {
  user: User;
  streak: number;
  problems_solved: number;
  total_problems: number;
  score: number;
  current_level: string;
  xp: number;
  xp_to_next: number;
  recommended_problems: DashboardProblem[];
  recent_activity: DashboardActivity[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface ProblemListResponse {
  items: ProblemListItem[];
  total: number;
}

export interface RunResponse {
  results: RunResult[];
}
