import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BADGES, ProgressService } from '../../core/progress.service';
import { TECHNIQUES } from '../../core/techniques.data';
import { scoreBand } from '../../core/evaluator.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, DatePipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  protected readonly progress = inject(ProgressService);
  protected readonly badges = BADGES;
  protected readonly techniqueCount = TECHNIQUES.length;

  protected readonly band = scoreBand;

  protected readonly nextTechnique = computed(() => {
    const done = this.progress.completedTechniques();
    return TECHNIQUES.find((t) => !done.includes(t.id)) ?? null;
  });

  protected readonly recentHistory = computed(() => this.progress.history().slice(0, 6));

  protected hasBadge(id: string): boolean {
    return this.progress.earnedBadges().includes(id);
  }
}
