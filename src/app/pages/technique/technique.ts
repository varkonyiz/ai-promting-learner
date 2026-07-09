import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProgressService } from '../../core/progress.service';
import { TECHNIQUES, getTechnique } from '../../core/techniques.data';

@Component({
  selector: 'app-technique',
  imports: [RouterLink, FormsModule],
  templateUrl: './technique.html',
  styleUrl: './technique.scss',
})
export class TechniquePage {
  protected readonly progress = inject(ProgressService);

  /** Route param, bound via withComponentInputBinding; validity is guaranteed by the route guard. */
  readonly id = input.required<string>();

  protected readonly technique = computed(() => getTechnique(this.id()));

  /** The user's draft in the playground; resets when navigating between lessons. */
  protected readonly draft = linkedSignal(() => this.technique()?.tryIt.starter ?? '');

  /** Checks compiled once per technique, not on every keystroke. */
  private readonly compiledChecks = computed(() => {
    const t = this.technique();
    return (t?.tryIt.checks ?? []).map((check) => {
      let regex: RegExp | null = null;
      try {
        regex = new RegExp(check.pattern, 'gim');
      } catch {
        // A malformed pattern in the lesson data shows as a never-passing check
        // instead of breaking the page.
      }
      return { check, regex };
    });
  });

  protected readonly checkResults = computed(() => {
    const text = this.draft();
    return this.compiledChecks().map(({ check, regex }) => ({
      ...check,
      passed: regex ? (text.match(regex)?.length ?? 0) >= (check.minMatches ?? 1) : false,
    }));
  });

  protected readonly passedCount = computed(() => this.checkResults().filter((c) => c.passed).length);
  protected readonly allPassed = computed(
    () => this.checkResults().length > 0 && this.passedCount() === this.checkResults().length,
  );

  protected readonly completed = computed(() => {
    const t = this.technique();
    return t ? this.progress.isTechniqueCompleted(t.id) : false;
  });

  protected readonly next = computed(() => {
    const t = this.technique();
    if (!t) return null;
    const idx = TECHNIQUES.findIndex((x) => x.id === t.id);
    return TECHNIQUES[idx + 1] ?? null;
  });

  protected complete(): void {
    const t = this.technique();
    if (t && this.allPassed()) {
      this.progress.completeTechnique(t.id);
    }
  }
}
