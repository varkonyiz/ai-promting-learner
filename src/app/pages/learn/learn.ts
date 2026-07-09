import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProgressService } from '../../core/progress.service';
import { TECHNIQUES } from '../../core/techniques.data';

@Component({
  selector: 'app-learn',
  imports: [RouterLink],
  templateUrl: './learn.html',
  styleUrl: './learn.scss',
})
export class LearnPage {
  protected readonly progress = inject(ProgressService);
  protected readonly techniques = TECHNIQUES;
}
