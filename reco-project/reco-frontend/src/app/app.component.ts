import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { ConnexionComponent } from './components/connexion/connexion.component';
import { OeuvreListComponent } from './components/oeuvre-list/oeuvre-list.component';
import { RecommandationsComponent } from './components/recommandations/recommandations.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ConnexionComponent, OeuvreListComponent, RecommandationsComponent],
  template: `
    <div class="page">
      <header class="entete">
        <div class="marque">
          <h1>Reco</h1>
          <p>films, séries, livres et podcasts</p>
        </div>

        <div class="profil" *ngIf="auth.utilisateur() as u">
          <p class="profil__nom">Connecté : <strong>{{ u.nom }}</strong></p>
          <button type="button" class="btn btn--calme" (click)="auth.deconnecter()">Se déconnecter</button>
        </div>
      </header>

      <main *ngIf="auth.utilisateur() as u; else connexion">
        <app-recommandations
          [utilisateurId]="u.id"
          [nomUtilisateur]="u.nom"
          [rafraichir]="compteurRafraichissement"></app-recommandations>

        <app-oeuvre-list
          [utilisateurId]="u.id"
          [nomUtilisateur]="u.nom"
          (noteEnregistree)="compteurRafraichissement = compteurRafraichissement + 1"></app-oeuvre-list>
      </main>

      <ng-template #connexion>
        <app-connexion></app-connexion>
      </ng-template>
    </div>
  `
})
export class AppComponent implements OnInit {
  compteurRafraichissement = 0;

  constructor(public auth: AuthService) {}

  ngOnInit(): void {
    this.auth.restaurerSession();
  }
}
