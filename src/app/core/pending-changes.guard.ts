import { CanDeactivateFn } from '@angular/router';
import { CanLeaveForm } from './models';

export const pendingChangesGuard: CanDeactivateFn<CanLeaveForm> = (component) =>
  component.canDeactivate();
