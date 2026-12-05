import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Utilisateur } from './models/models';
import { UtilisateurService } from './services/utilisateur.service';
import { OeuvreListComponent } from './components/oeuvre-list/oeuvre-list.component';
import { RecommandationsComponent } from './components/recommandations/recommandations.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, OeuvreListComponent, RecommandationsComponent],
  template: `
    <div class="page">
      <header class="entete">
        <div class="marque">
          <h1>Reco</h1>
          <p>films, séries, livres et podcasts</p>
        </div>

        <div class="profil">
          <label class="champ">
            <span>Profil</span>
            <select [(ngModel)]="utilisateurIdCourant" (ngModelChange)="onUtilisateurChange()">
              <option *ngFor="let u of utilisateurs" [ngValue]="u.id">{{ u.nom }}</option>
            </select>
          </label>
          <button type="button" class="btn btn--calme" (click)="afficherFormulaire = !afficherFormulaire">
            {{ afficherFormulaire ? 'Annuler' : 'Nouveau profil' }}
          </button>
        </div>
      </header>

      <form *ngIf="afficherFormulaire" class="formulaire" (ngSubmit)="creerUtilisateur()">
        <label class="champ">
          <span>Nom</span>
          <input name="nom" [(ngModel)]="nouveau.nom" required>
        </label>
        <label class="champ">
          <span>Email</span>
          <input name="email" type="email" [(ngModel)]="nouveau.email" required>
        </label>
        <label class="champ">
          <span>Mot de passe</span>
          <input name="mdp" type="password" [(ngModel)]="nouveau.motDePasse" required>
        </label>
        <button type="submit" class="btn">Créer le profil</button>
        <p class="alerte" role="alert" *ngIf="erreur">{{ erreur }}</p>
      </form>

      <main *ngIf="utilisateurIdCourant !== null; else aucunProfil">
        <app-recommandations
          [utilisateurId]="utilisateurIdCourant"
          [nomUtilisateur]="utilisateurCourant?.nom ?? ''"
          [rafraichir]="compteurRafraichissement"></app-recommandations>

        <app-oeuvre-list
          [utilisateurId]="utilisateurIdCourant"
          [nomUtilisateur]="utilisateurCourant?.nom ?? ''"
          (noteEnregistree)="compteurRafraichissement = compteurRafraichissement + 1"></app-oeuvre-list>
      </main>

      <ng-template #aucunProfil>
        <p class="vide section">Crée un premier profil pour noter des œuvres et recevoir des recommandations.</p>
      </ng-template>
    </div>
  `
})
export class AppComponent implements OnInit {
  utilisateurs: Utilisateur[] = [];
  utilisateurIdCourant: number | null = null;
  compteurRafraichissement = 0;

  afficherFormulaire = false;
  nouveau = { nom: '', email: '', motDePasse: '' };
  erreur = '';

  constructor(private utilisateurService: UtilisateurService) {}

  get utilisateurCourant(): Utilisateur | undefined {
    return this.utilisateurs.find(u => u.id === this.utilisateurIdCourant);
  }

  ngOnInit(): void {
    this.chargerUtilisateurs();
  }

  chargerUtilisateurs(selectionnerId?: number): void {
    this.utilisateurService.getAll().subscribe(data => {
      this.utilisateurs = data;
      if (selectionnerId !== undefined) {
        this.utilisateurIdCourant = selectionnerId;
      } else if (this.utilisateurIdCourant === null && data.length > 0) {
        this.utilisateurIdCourant = data[0].id;
      }
    });
  }

  onUtilisateurChange(): void {
    this.compteurRafraichissement++;
  }

  creerUtilisateur(): void {
    this.erreur = '';
    this.utilisateurService.create(this.nouveau).subscribe({
      next: cree => {
        this.nouveau = { nom: '', email: '', motDePasse: '' };
        this.afficherFormulaire = false;
        this.chargerUtilisateurs(cree.id);
      },
      error: () => (this.erreur = "Impossible de créer le profil : cet email est peut-être déjà utilisé, ou un champ est invalide.")
    });
  }
}
