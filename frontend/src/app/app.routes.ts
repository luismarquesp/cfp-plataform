import { Route } from '@angular/router';
import { CfpDashboardComponent } from './cfp/cfp-dashboard.component';
import { CfpSubmissionComponent } from './cfp/cfp-submission.component';

export const appRoutes: Route[] = [
  {
    path: '',
    component: CfpSubmissionComponent,
  },
  {
    path: 'dashboard',
    component: CfpDashboardComponent,
  },
];
