import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
    title: 'PromptCraft — Learn the craft of AI prompting',
  },
  {
    path: 'learn',
    loadComponent: () => import('./pages/learn/learn').then((m) => m.LearnPage),
    title: 'Learn techniques — PromptCraft',
  },
  {
    path: 'learn/:id',
    loadComponent: () => import('./pages/technique/technique').then((m) => m.TechniquePage),
    title: 'Technique — PromptCraft',
  },
  {
    path: 'practice',
    loadComponent: () => import('./pages/practice/practice').then((m) => m.PracticePage),
    title: 'Practice field — PromptCraft',
  },
  { path: '**', redirectTo: '' },
];
