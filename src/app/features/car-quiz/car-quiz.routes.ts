import { Routes } from '@angular/router';

export const CAR_QUIZ_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/car-quiz/car-quiz.page').then((m) => m.CarQuizPage),
  },
];
