import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Oeuvre, TypeOeuvre, TYPES_OEUVRE, libelleType } from '../../models/models';
import { OeuvreService } from '../../services/oeuvre.service';
import { NoteService } from '../../services/note.service';
import { CouvertureComponent } from '../couverture/couverture.component';
import { EtoilesComponent } from '../etoiles/etoiles.component';

type Filtre = 'TOUT' | TypeOeuvre;

@Component({
  selector: 'app-oeuvre-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CouvertureComponent, EtoilesComponent],
  template: `
    <section class="section">
      <div class="section-tete">
        <h2>Catalogue</h2>
        <button type="button" class="btn btn--calme" (click)="afficherFormulaire = !afficherFormulaire">
          {{ afficherFormulaire ? 'Annuler' : 'Ajouter une œuvre' }}
        </button>
      </div>

      <form *ngIf="afficherFormulaire" class="formulaire formulaire--ajout" (ngSubmit)="ajouter()">
        <label class="champ">
          <span>Type</span>
          <select name="type" [(ngModel)]="nouvelle.type">
            <option *ngFor="let t of types" [ngValue]="t.valeur">{{ t.libelle }}</option>
          </select>
        </label>
        <label class="champ champ--large">
          <span>Titre</span>
          <input name="titre" [(ngModel)]="nouvelle.titre" required maxlength="120">
        </label>
        <label class="champ">
          <span>Genre</span>
          <input name="genre" [(ngModel)]="nouvelle.genre" maxlength="60">
        </label>
        <label class="champ champ--court">
          <span>Année</span>
          <input name="annee" type="number" min="1800" max="2100" [(ngModel)]="nouvelle.annee">
        </label>
        <label class="champ champ--pleine">
          <span>Résumé</span>
          <textarea name="description" rows="2" maxlength="500" [(ngModel)]="nouvelle.description"></textarea>
        </label>
        <button type="submit" class="btn">Ajouter au catalogue</button>
        <p class="alerte" role="alert" *ngIf="erreurAjout">{{ erreurAjout }}</p>
      </form>

      <p class="confirmation" role="status" *ngIf="confirmation">{{ confirmation }}</p>

      <div class="filtres" role="group" aria-label="Filtrer par type">
        <button
          *ngFor="let f of filtres"
          type="button"
          class="filtre"
          [class.filtre--actif]="filtre === f.valeur"
          [attr.aria-pressed]="filtre === f.valeur"
          (click)="filtre = f.valeur"
        >{{ f.libelle }}</button>
      </div>

      <p class="alerte" role="alert" *ngIf="erreur">{{ erreur }}</p>

      <div class="grille">
        <article class="oeuvre" *ngFor="let oeuvre of oeuvresFiltrees">
          <app-couverture [oeuvre]="oeuvre"></app-couverture>
          <p class="oeuvre__meta">{{ libelle(oeuvre.type) }}<ng-container *ngIf="oeuvre.genre">, {{ oeuvre.genre | lowercase }}</ng-container></p>
          <p class="oeuvre__resume">{{ oeuvre.description }}</p>
          <p class="oeuvre__auteur" *ngIf="oeuvre.ajoutePar">Ajouté par {{ oeuvre.ajoutePar }}</p>
          <app-etoiles [valeur]="notesChoisies[oeuvre.id] ?? null" (choisie)="noter(oeuvre.id, $event)"></app-etoiles>
        </article>
      </div>

      <p class="vide" *ngIf="oeuvres.length === 0">
        Le catalogue est vide. Utilise « Ajouter une œuvre » pour ajouter le premier titre.
      </p>
      <p class="vide" *ngIf="oeuvres.length > 0 && oeuvresFiltrees.length === 0">
        Aucun titre dans cette catégorie pour l'instant. Utilise « Ajouter une œuvre » pour ajouter le premier.
      </p>
    </section>
  `
})
export class OeuvreListComponent implements OnInit, OnChanges {
  @Input() utilisateurId!: number;
  @Input() nomUtilisateur = '';
  @Output() noteEnregistree = new EventEmitter<void>();

  oeuvres: Oeuvre[] = [];
  notesChoisies: Record<number, number | null> = {};
  erreur = '';

  filtre: Filtre = 'TOUT';
  filtres: { valeur: Filtre; libelle: string }[] = [
    { valeur: 'TOUT', libelle: 'Tout' },
    { valeur: 'FILM', libelle: 'Films' },
    { valeur: 'SERIE', libelle: 'Séries' },
    { valeur: 'LIVRE', libelle: 'Livres' },
    { valeur: 'PODCAST', libelle: 'Podcasts' }
  ];

  types = TYPES_OEUVRE;
  libelle = libelleType;

  afficherFormulaire = false;
  nouvelle = this.formulaireVide();
  erreurAjout = '';
  confirmation = '';

  constructor(private oeuvreService: OeuvreService, private noteService: NoteService) {}

  get oeuvresFiltrees(): Oeuvre[] {
    return this.filtre === 'TOUT' ? this.oeuvres : this.oeuvres.filter(o => o.type === this.filtre);
  }

  ngOnInit(): void {
    this.oeuvreService.getAll().subscribe({
      next: data => (this.oeuvres = data),
      error: () => (this.erreur = 'Impossible de charger le catalogue. Vérifie que le backend tourne.')
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Les notes affichées appartiennent au profil précédent : on repart de zéro au changement de profil
    if (changes['utilisateurId'] && !changes['utilisateurId'].firstChange) {
      this.notesChoisies = {};
      this.erreur = '';
    }
  }

  noter(oeuvreId: number, valeur: number): void {
    const precedente = this.notesChoisies[oeuvreId] ?? null;
    this.notesChoisies[oeuvreId] = valeur;
    this.erreur = '';

    this.noteService.noter({ utilisateurId: this.utilisateurId, oeuvreId, valeur }).subscribe({
      next: () => this.noteEnregistree.emit(),
      error: () => {
        this.notesChoisies[oeuvreId] = precedente;
        this.erreur = "Impossible d'enregistrer la note. Réessaie dans un instant.";
      }
    });
  }

  ajouter(): void {
    this.erreurAjout = '';
    this.confirmation = '';

    const titre = this.nouvelle.titre.trim();
    if (!titre) {
      this.erreurAjout = 'Indique un titre.';
      return;
    }

    this.oeuvreService
      .create({
        titre,
        type: this.nouvelle.type,
        genre: this.nouvelle.genre.trim(),
        annee: this.nouvelle.annee,
        description: this.nouvelle.description.trim(),
        ajoutePar: this.nomUtilisateur || null
      })
      .subscribe({
        next: cree => {
          this.oeuvres = [cree, ...this.oeuvres];
          this.filtre = 'TOUT';
          this.nouvelle = this.formulaireVide();
          this.afficherFormulaire = false;
          this.confirmation = `« ${cree.titre} » a été ajouté au catalogue.`;
        },
        error: (e: HttpErrorResponse) => {
          this.erreurAjout =
            e.status === 409
              ? 'Cette œuvre existe déjà dans le catalogue.'
              : "Impossible d'ajouter l'œuvre. Vérifie que le backend tourne.";
        }
      });
  }

  private formulaireVide(): { type: TypeOeuvre; titre: string; genre: string; annee: number | null; description: string } {
    return { type: 'FILM', titre: '', genre: '', annee: null, description: '' };
  }
}
