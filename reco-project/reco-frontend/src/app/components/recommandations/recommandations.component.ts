import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OeuvreRecommandee } from '../../models/models';
import { RecommandationService } from '../../services/recommandation.service';
import { CouvertureComponent } from '../couverture/couverture.component';

@Component({
  selector: 'app-recommandations',
  standalone: true,
  imports: [CommonModule, CouvertureComponent],
  template: `
    <section class="section">
      <h2>Recommandé pour {{ nomUtilisateur }}</h2>

      <p class="alerte" role="alert" *ngIf="erreur">
        Impossible de charger les recommandations. Vérifie que le backend tourne, puis regarde ses logs :
        docker compose logs backend --tail 60
      </p>

      <ul class="reco__liste" *ngIf="recommandations.length > 0">
        <li class="reco__item" *ngFor="let item of recommandations; trackBy: suivre">
          <app-couverture [oeuvre]="item.oeuvre"></app-couverture>
          <p class="reco__score">
            <span class="visually-hidden">Score prédit :</span>
            {{ formater(item.scorePredit) }} sur 5
            <span class="jauge" aria-hidden="true"><span [style.width.%]="item.scorePredit * 20"></span></span>
          </p>
        </li>
      </ul>

      <p class="vide" *ngIf="!erreur && recommandations.length === 0">
        Note quelques œuvres du catalogue pour recevoir des recommandations.
      </p>
    </section>
  `
})
export class RecommandationsComponent implements OnChanges {
  @Input() utilisateurId!: number;
  @Input() nomUtilisateur = '';
  // Incrémenté par le parent à chaque nouvelle note ou changement de profil : force le rechargement
  @Input() rafraichir = 0;

  recommandations: OeuvreRecommandee[] = [];
  erreur = false;

  constructor(private recommandationService: RecommandationService) {}

  ngOnChanges(): void {
    this.recommandationService.getRecommandations(this.utilisateurId).subscribe({
      next: data => {
        this.erreur = false;
        this.recommandations = data;
      },
      error: () => {
        this.erreur = true;
        this.recommandations = [];
      }
    });
  }

  suivre(_: number, item: OeuvreRecommandee): number {
    return item.oeuvre.id;
  }

  formater(score: number): string {
    return score.toFixed(1).replace('.', ',');
  }
}
