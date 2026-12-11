import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="connexion">
      <h2>{{ modeInscription ? 'Créer un compte' : 'Se connecter' }}</h2>

      <form class="connexion__form" (ngSubmit)="valider()">
        <label class="champ" *ngIf="modeInscription">
          <span>Nom</span>
          <input name="nom" [(ngModel)]="nom" autocomplete="name" required>
        </label>
        <label class="champ">
          <span>Email</span>
          <input name="email" type="email" [(ngModel)]="email" autocomplete="email" required>
        </label>
        <label class="champ">
          <span>Mot de passe</span>
          <input
            name="mdp"
            type="password"
            [(ngModel)]="motDePasse"
            [attr.autocomplete]="modeInscription ? 'new-password' : 'current-password'"
            required>
          <small *ngIf="modeInscription">8 caractères minimum.</small>
        </label>

        <p class="alerte" role="alert" *ngIf="erreur">{{ erreur }}</p>

        <button type="submit" class="btn" [disabled]="enCours">
          {{ modeInscription ? 'Créer mon compte' : 'Se connecter' }}
        </button>
      </form>

      <p class="connexion__bascule">
        {{ modeInscription ? 'Déjà un compte ?' : 'Pas encore de compte ?' }}
        <button type="button" class="lien" (click)="basculer()">
          {{ modeInscription ? 'Se connecter' : 'Créer un compte' }}
        </button>
      </p>

      <p class="connexion__demo" *ngIf="!modeInscription">
        Compte de démonstration : aminata&#64;example.com / demo1234
      </p>
    </section>
  `
})
export class ConnexionComponent {
  modeInscription = false;
  nom = '';
  email = '';
  motDePasse = '';
  erreur = '';
  enCours = false;

  constructor(private auth: AuthService) {}

  basculer(): void {
    this.modeInscription = !this.modeInscription;
    this.erreur = '';
  }

  valider(): void {
    this.erreur = '';
    if (!this.email.trim() || !this.motDePasse || (this.modeInscription && !this.nom.trim())) {
      this.erreur = 'Remplis tous les champs.';
      return;
    }
    if (this.modeInscription && this.motDePasse.length < 8) {
      this.erreur = 'Le mot de passe doit contenir au moins 8 caractères.';
      return;
    }

    this.enCours = true;
    const appel = this.modeInscription
      ? this.auth.inscrire(this.nom.trim(), this.email.trim(), this.motDePasse)
      : this.auth.connecter(this.email.trim(), this.motDePasse);

    appel.subscribe({
      next: () => (this.enCours = false),
      error: (e: HttpErrorResponse) => {
        this.enCours = false;
        if (e.status === 401) {
          this.erreur = 'Email ou mot de passe incorrect.';
        } else if (e.status === 409) {
          this.erreur = 'Cet email est déjà utilisé. Connecte-toi plutôt.';
        } else if (e.status === 400) {
          this.erreur = 'Vérifie les champs : email valide et mot de passe de 8 caractères minimum.';
        } else {
          this.erreur = 'Impossible de joindre le serveur. Vérifie que le backend tourne.';
        }
      }
    });
  }
}
