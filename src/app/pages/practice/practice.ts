import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EvaluatorService } from '../../core/evaluator.service';
import { ProgressService } from '../../core/progress.service';
import { EvaluationResult } from '../../core/models';

const SAMPLE_PROMPT = `You are an experienced hiking guide. Plan a one-day hike near Budapest for two beginners in October, so that we are back in the city by 20:00.

Context: we are reasonably fit but have never hiked more than 2 hours, and we travel by public transport.

Format the answer as:
1) Route name and total length
2) Hour-by-hour itinerary
3) Packing list of max 10 items (e.g. water, headlamp)

Avoid routes that need special equipment, and keep the tone practical.`;

@Component({
  selector: 'app-practice',
  imports: [FormsModule, RouterLink],
  templateUrl: './practice.html',
  styleUrl: './practice.scss',
})
export class PracticePage {
  private readonly evaluator = inject(EvaluatorService);
  protected readonly progress = inject(ProgressService);

  protected readonly prompt = signal('');
  protected readonly result = signal<EvaluationResult | null>(null);
  protected readonly earnedXp = signal(0);
  protected readonly expanded = signal<string | null>(null);

  protected readonly wordCount = computed(() => {
    const text = this.prompt().trim();
    return text ? text.split(/\s+/).length : 0;
  });

  /** Circumference-based dash offset for the SVG score ring (r = 52). */
  protected readonly ringOffset = computed(() => {
    const score = this.result()?.score ?? 0;
    const circumference = 2 * Math.PI * 52;
    return circumference * (1 - score / 100);
  });

  protected readonly celebrate = computed(() => (this.result()?.score ?? 0) >= 80);

  protected evaluate(): void {
    const text = this.prompt().trim();
    if (!text) return;
    const result = this.evaluator.evaluate(text);
    this.result.set(result);
    this.expanded.set(null);
    this.earnedXp.set(this.progress.recordEvaluation(result.score, text));
  }

  protected useSample(): void {
    this.prompt.set(SAMPLE_PROMPT);
    this.result.set(null);
  }

  protected reset(): void {
    this.prompt.set('');
    this.result.set(null);
  }

  protected toggle(key: string): void {
    this.expanded.update((current) => (current === key ? null : key));
  }

  protected scoreColor(score: number): string {
    if (score >= 70) return 'var(--success)';
    if (score >= 40) return 'var(--accent)';
    return 'var(--danger)';
  }
}
