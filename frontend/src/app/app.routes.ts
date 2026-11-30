import { Route } from '@angular/router';
import { CfpDashboardComponent } from './cfp/cfp-dashboard.component';
import { CfpSubmissionComponent } from './cfp/cfp-submission.component';
import { EventoFormComponent } from './evento/evento-form.component';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'talks/new',
  },
  {
    path: 'event/new',
    component: EventoFormComponent,
  },
  {
    path: 'talks/new',
    component: CfpSubmissionComponent,
  },
  {
    path: 'dashboard',
    component: CfpDashboardComponent,
  },
];
