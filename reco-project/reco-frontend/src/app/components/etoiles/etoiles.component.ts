import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-etoiles',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="etoiles" role="group" aria-label="Ta note">
      <button
        *ngFor="let n of [5, 4, 3, 2, 1]"
        type="button"
        class="etoile"
        [class.etoile--pleine]="valeur !== null && n <= valeur"
        [attr.aria-label]="'Noter ' + n + ' sur 5'"
        [attr.aria-pressed]="valeur === n"
        (click)="choisie.emit(n)"
      >★</button>
    </div>
  `
})
export class EtoilesComponent {
  @Input() valeur: number | null = null;
  @Output() choisie = new EventEmitter<number>();
}
