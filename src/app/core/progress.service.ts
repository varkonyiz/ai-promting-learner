import { Injectable, computed, effect, signal } from '@angular/core';
import { Badge, PracticeRecord, ProgressState } from './models';
import { TECHNIQUES } from './techniques.data';

const STORAGE_KEY = 'promptcraft.progress.v1';

export const SHARP_SHOOTER_SCORE = 80;
export const PERFECTIONIST_SCORE = 95;

export const BADGES: Badge[] = [
  { id: 'first-steps', icon: '👣', name: 'First Steps', description: 'Complete your first technique lesson.' },
  { id: 'scholar', icon: '🎓', name: 'Scholar', description: 'Complete every technique lesson.' },
  { id: 'first-eval', icon: '🔍', name: 'Self-Starter', description: 'Evaluate your first prompt in the practice field.' },
  { id: 'sharp', icon: '🎯', name: 'Sharp Shooter', description: `Score ${SHARP_SHOOTER_SCORE} or higher on a practice prompt.` },
  { id: 'perfectionist', icon: '💎', name: 'Perfectionist', description: `Score ${PERFECTIONIST_SCORE} or higher on a practice prompt.` },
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

/** Single source of truth for the XP → level curve. */
function levelInfoFor(totalXp: number): { level: number; into: number; needed: number } {
  let xp = totalXp;
  let level = 1;
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level++;
  }
  return { level, into: xp, needed: xpForLevel(level) };
}

/** Calendar day in the user's local timezone, e.g. "2026-07-09". */
function localDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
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

  /** Level plus progress within it (into/needed XP and 0–1 ratio). */
  readonly levelProgress = computed(() => {
    const info = levelInfoFor(this.state().xp);
    return { ...info, ratio: info.into / info.needed };
  });

  readonly level = computed(() => this.levelProgress().level);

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
    this.state.update((s) => ({
      ...s,
      completedTechniques: [...s.completedTechniques, id],
    }));
    this.awardXp(technique.xp, `${technique.icon} Lesson complete: ${technique.title}`);
  }

  recordEvaluation(score: number, excerpt: string): number {
    const prevBest = this.state().bestScore;
    const record: PracticeRecord = {
      date: new Date().toISOString(),
      score,
      excerpt: excerpt.slice(0, 80),
    };
    this.state.update((s) => ({
      ...s,
      evaluationCount: s.evaluationCount + 1,
      bestScore: Math.max(s.bestScore, score),
      history: [record, ...s.history].slice(0, 20),
    }));

    let xp = Math.max(5, Math.round(score / 5));
    if (score > prevBest && prevBest > 0) xp += 15;
    this.awardXp(xp, score > prevBest && prevBest > 0 ? '🏅 New personal best!' : '✍️ Practice XP earned');
    this.touchStreak();
    return xp;
  }

  private awardXp(amount: number, reason: string): void {
    const before = levelInfoFor(this.state().xp).level;
    this.state.update((s) => ({ ...s, xp: s.xp + amount }));
    const after = levelInfoFor(this.state().xp).level;
    this.celebrate('⚡', `+${amount} XP — ${reason}`);
    if (after > before) {
      this.celebrate('🎉', `Level up! You reached level ${after}`);
    }
    this.checkBadges();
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
    if (s.bestScore >= SHARP_SHOOTER_SCORE) award('sharp');
    if (s.bestScore >= PERFECTIONIST_SCORE) award('perfectionist');
    if (this.level() >= 5) award('level-5');
    if (s.streak >= 3) award('streak-3');

    if (earned.size !== s.badges.length) {
      this.state.update((st) => ({ ...st, badges: [...earned] }));
    }
  }

  private touchStreak(): void {
    const today = localDay(new Date());
    const s = this.state();
    if (s.lastVisit === today) return;
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const streak = s.lastVisit === localDay(yesterdayDate) ? s.streak + 1 : 1;
    this.state.update((st) => ({ ...st, lastVisit: today, streak }));
    this.checkBadges();
  }

  private celebrate(icon: string, text: string): void {
    const id = ++this.celebrationId;
    this.celebrations.update((list) => [...list, { id, icon, text }]);
    setTimeout(() => {
      this.celebrations.update((list) => list.filter((c) => c.id !== id));
    }, 4000);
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
