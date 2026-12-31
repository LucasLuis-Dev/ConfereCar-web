import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'cc-vehicle-card-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vehicle-card-skeleton.component.html',
  styleUrl: './vehicle-card-skeleton.component.scss',
})
export class VehicleCardSkeletonComponent {}
