import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProgressService } from '../../core/progress.service';
import { TECHNIQUES, getTechnique } from '../../core/techniques.data';
import { linkedSignal } from '@angular/core';

@Component({
  selector: 'app-technique',
  imports: [RouterLink, FormsModule],
  templateUrl: './technique.html',
  styleUrl: './technique.scss',
})
export class TechniquePage {
  private readonly router = inject(Router);
  protected readonly progress = inject(ProgressService);

  /** Route param, bound via withComponentInputBinding. */
  readonly id = input.required<string>();

  protected readonly technique = computed(() => {
    const t = getTechnique(this.id());
    if (!t) this.router.navigateByUrl('/learn');
    return t;
  });

  /** The user's draft in the playground; resets when navigating between lessons. */
  protected readonly draft = linkedSignal(() => this.technique()?.tryIt.starter ?? '');

  protected readonly checkResults = computed(() => {
    const t = this.technique();
    if (!t) return [];
    const text = this.draft();
    return t.tryIt.checks.map((check) => {
      let passed = false;
      try {
        const matches = text.match(new RegExp(check.pattern, 'gim'));
        passed = (matches?.length ?? 0) >= (check.minMatches ?? 1);
      } catch {
        passed = false;
      }
      return { ...check, passed };
    });
  });

  protected readonly passedCount = computed(() => this.checkResults().filter((c) => c.passed).length);
  protected readonly allPassed = computed(
    () => this.checkResults().length > 0 && this.passedCount() === this.checkResults().length,
  );

  protected readonly completed = computed(() => {
    const t = this.technique();
    return t ? this.progress.completedTechniques().includes(t.id) : false;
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
