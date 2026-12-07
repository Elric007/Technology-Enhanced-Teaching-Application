import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/authentication/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'student',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/student/student-shell.component').then((m) => m.StudentShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/student/dashboard/student-dashboard.component').then(
            (m) => m.StudentDashboardComponent
          ),
      },
      {
        path: 'lessons',
        loadComponent: () =>
          import('./features/student/lessons/student-lessons.component').then(
            (m) => m.StudentLessonsComponent
          ),
      },
      {
        path: 'lessons/:id',
        loadComponent: () =>
          import('./features/student/lessons/lesson-detail.component').then(
            (m) => m.LessonDetailComponent
          ),
      },
      {
        path: 'exercises/:id',
        loadComponent: () =>
          import('./features/student/exercises/exercise-runner.component').then(
            (m) => m.ExerciseRunnerComponent
          ),
      },
      {
        path: 'discussions',
        loadComponent: () =>
          import('./features/student/discussions/student-discussions.component').then(
            (m) => m.StudentDiscussionsComponent
          ),
      },
      {
        path: 'progress',
        loadComponent: () =>
          import('./features/student/progress/student-progress.component').then(
            (m) => m.StudentProgressComponent
          ),
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent
          ),
      },
      {
        path: 'lessons',
        loadComponent: () =>
          import('./features/admin/lessons/admin-lessons.component').then(
            (m) => m.AdminLessonsComponent
          ),
      },
      {
        path: 'media/:type',
        loadComponent: () =>
          import('./features/admin/media/admin-media.component').then(
            (m) => m.AdminMediaComponent
          ),
      },
      {
        path: 'exercises',
        loadComponent: () =>
          import('./features/admin/exercises/admin-exercises.component').then(
            (m) => m.AdminExercisesComponent
          ),
      },
      {
        path: 'discussions',
        loadComponent: () =>
          import('./features/admin/discussions/admin-discussions.component').then(
            (m) => m.AdminDiscussionsComponent
          ),
      },
      {
        path: 'results',
        loadComponent: () =>
          import('./features/admin/results/admin-results.component').then(
            (m) => m.AdminResultsComponent
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/admin/settings/admin-settings.component').then(
            (m) => m.AdminSettingsComponent
          ),
      },
    ],
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'student',
  },
  {
    path: '**',
    redirectTo: 'student',
  },
];
