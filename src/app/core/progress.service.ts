import { Injectable, computed, effect, signal } from '@angular/core';
import { Badge, PracticeRecord, ProgressState } from './models';
import { TECHNIQUES } from './techniques.data';

const STORAGE_KEY = 'promptcraft.progress.v1';

export const BADGES: Badge[] = [
  { id: 'first-steps', icon: '👣', name: 'First Steps', description: 'Complete your first technique lesson.' },
  { id: 'scholar', icon: '🎓', name: 'Scholar', description: 'Complete every technique lesson.' },
  { id: 'first-eval', icon: '🔍', name: 'Self-Starter', description: 'Evaluate your first prompt in the practice field.' },
  { id: 'sharp', icon: '🎯', name: 'Sharp Shooter', description: 'Score 80 or higher on a practice prompt.' },
  { id: 'perfectionist', icon: '💎', name: 'Perfectionist', description: 'Score 95 or higher on a practice prompt.' },
  { id: 'persistent', icon: '🔥', name: 'Persistent', description: 'Evaluate 10 prompts in the practice field.' },
  { id: 'level-5', icon: '🚀', name: 'Rising Star', description: 'Reach level 5.' },
  { id: 'streak-3', icon: '📅', name: 'Habit Builder', description: 'Practice on 3 different days in a row.' },
];

const EMPTY: ProgressState = {
  xp: 0,
  completedTechniques: [],
  evaluationCount: 0,
  bestScore: 0,
  history: [],
  badges: [],
  lastVisit: '',
  streak: 0,
};

/** XP required to go from `level` to `level + 1`. */
export function xpForLevel(level: number): number {
  return 80 + (level - 1) * 60;
}

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly state = signal<ProgressState>(this.load());

  /** Toast queue for XP / badge celebrations. */
  readonly celebrations = signal<{ id: number; icon: string; text: string }[]>([]);
  private celebrationId = 0;

  readonly xp = computed(() => this.state().xp);
  readonly completedTechniques = computed(() => this.state().completedTechniques);
  readonly evaluationCount = computed(() => this.state().evaluationCount);
  readonly bestScore = computed(() => this.state().bestScore);
  readonly history = computed(() => this.state().history);
  readonly earnedBadges = computed(() => this.state().badges);
  readonly streak = computed(() => this.state().streak);

  readonly level = computed(() => {
    let xp = this.state().xp;
    let level = 1;
    while (xp >= xpForLevel(level)) {
      xp -= xpForLevel(level);
      level++;
    }
    return level;
  });

  /** Progress within the current level, 0–1. */
  readonly levelProgress = computed(() => {
    let xp = this.state().xp;
    let level = 1;
    while (xp >= xpForLevel(level)) {
      xp -= xpForLevel(level);
      level++;
    }
    return { into: xp, needed: xpForLevel(level), ratio: xp / xpForLevel(level) };
  });

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state()));
      } catch {
        // Storage may be unavailable (private mode, quota) — the app still works, progress just isn't persisted.
      }
    });
    this.touchStreak();
  }

  isTechniqueCompleted(id: string): boolean {
    return this.state().completedTechniques.includes(id);
  }

  completeTechnique(id: string): void {
    if (this.isTechniqueCompleted(id)) return;
    const technique = TECHNIQUES.find((t) => t.id === id);
    if (!technique) return;
    this.mutate((s) => ({
      ...s,
      completedTechniques: [...s.completedTechniques, id],
    }));
    this.awardXp(technique.xp, `${technique.icon} Lesson complete: ${technique.title}`);
    this.checkBadges();
  }

  recordEvaluation(score: number, excerpt: string): number {
    const prevBest = this.state().bestScore;
    const record: PracticeRecord = {
      date: new Date().toISOString(),
      score,
      excerpt: excerpt.slice(0, 80),
    };
    this.mutate((s) => ({
      ...s,
      evaluationCount: s.evaluationCount + 1,
      bestScore: Math.max(s.bestScore, score),
      history: [record, ...s.history].slice(0, 20),
    }));

    let xp = Math.max(5, Math.round(score / 5));
    if (score > prevBest && prevBest > 0) xp += 15;
    this.awardXp(xp, score > prevBest && prevBest > 0 ? '🏅 New personal best!' : '✍️ Practice XP earned');
    this.touchStreak();
    this.checkBadges();
    return xp;
  }

  private awardXp(amount: number, reason: string): void {
    const before = this.level();
    this.mutate((s) => ({ ...s, xp: s.xp + amount }));
    this.celebrate('⚡', `+${amount} XP — ${reason}`);
    if (this.level() > before) {
      this.celebrate('🎉', `Level up! You reached level ${this.level()}`);
    }
  }

  private checkBadges(): void {
    const s = this.state();
    const earned = new Set(s.badges);
    const award = (id: string) => {
      if (earned.has(id)) return;
      const badge = BADGES.find((b) => b.id === id)!;
      earned.add(id);
      this.celebrate(badge.icon, `Badge unlocked: ${badge.name}`);
    };

    if (s.completedTechniques.length >= 1) award('first-steps');
    if (s.completedTechniques.length >= TECHNIQUES.length) award('scholar');
    if (s.evaluationCount >= 1) award('first-eval');
    if (s.evaluationCount >= 10) award('persistent');
    if (s.bestScore >= 80) award('sharp');
    if (s.bestScore >= 95) award('perfectionist');
    if (this.level() >= 5) award('level-5');
    if (s.streak >= 3) award('streak-3');

    if (earned.size !== s.badges.length) {
      this.mutate((st) => ({ ...st, badges: [...earned] }));
    }
  }

  private touchStreak(): void {
    const today = new Date().toISOString().slice(0, 10);
    const s = this.state();
    if (s.lastVisit === today) return;
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const streak = s.lastVisit === yesterday ? s.streak + 1 : 1;
    this.mutate((st) => ({ ...st, lastVisit: today, streak }));
    this.checkBadges();
  }

  private celebrate(icon: string, text: string): void {
    const id = ++this.celebrationId;
    this.celebrations.update((list) => [...list, { id, icon, text }]);
    setTimeout(() => {
      this.celebrations.update((list) => list.filter((c) => c.id !== id));
    }, 4000);
  }

  private mutate(fn: (s: ProgressState) => ProgressState): void {
    this.state.update(fn);
  }

  private load(): ProgressState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...EMPTY };
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      return {
        ...EMPTY,
        ...parsed,
        completedTechniques: Array.isArray(parsed.completedTechniques) ? parsed.completedTechniques : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
        badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      };
    } catch {
      return { ...EMPTY };
    }
  }
}
