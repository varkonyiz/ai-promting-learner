/** A single live check inside a technique try-out playground. */
export interface TryItCheck {
  id: string;
  label: string;
  /** Regex source evaluated (case-insensitive) against the user's draft. */
  pattern: string;
  /** Minimum number of matches required (default 1). */
  minMatches?: number;
  /** Shown while the check is unmet. */
  hint: string;
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Technique {
  id: string;
  icon: string;
  title: string;
  tagline: string;
  difficulty: Difficulty;
  minutes: number;
  xp: number;
  /** Paragraphs explaining the theory. */
  description: string[];
  whenToUse: string[];
  weakPrompt: string;
  weakWhy: string;
  strongPrompt: string;
  strongWhy: string;
  tryIt: {
    instructions: string;
    starter: string;
    checks: TryItCheck[];
  };
}

export interface DimensionResult {
  key: string;
  label: string;
  icon: string;
  /** 0–100 for this dimension. */
  score: number;
  weight: number;
  positives: string[];
  suggestions: string[];
}

export interface EvaluationResult {
  score: number;
  grade: string;
  headline: string;
  wordCount: number;
  dimensions: DimensionResult[];
  /** The highest-impact improvements, ordered. */
  quickWins: string[];
  warnings: string[];
}

export interface PracticeRecord {
  date: string;
  score: number;
  excerpt: string;
}

export interface Badge {
  id: string;
  icon: string;
  name: string;
  description: string;
}

export interface ProgressState {
  xp: number;
  completedTechniques: string[];
  evaluationCount: number;
  bestScore: number;
  history: PracticeRecord[];
  badges: string[];
  lastVisit: string;
  streak: number;
}
