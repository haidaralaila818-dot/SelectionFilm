import { Component, Input } from '@angular/core';
import { Oeuvre } from '../../models/models';

// La couleur d'une couverture indique la famille du genre. Toutes gardent un contraste
// suffisant avec du texte blanc.
const FAMILLES: { motsCles: string[]; teinte: string }[] = [
  // tension
  { motsCles: ['action', 'thriller', 'policier', 'horreur'], teinte: '#8a5a12' },
  // sentiments
  { motsCles: ['romance', 'comédie', 'comedie', 'musical'], teinte: '#9e3552' },
  // imaginaire
  { motsCles: ['science', 'dystopie', 'fantasy', 'fantastique', 'conte', 'aventure'], teinte: '#3b4ba8' },
  // récits
  { motsCles: ['roman', 'drame', 'histor', 'biograph', 'société', 'societe', 'actualité', 'culture'], teinte: '#36643a' }
];

// Genres inconnus : une teinte stable choisie parmi celles-ci
const AUTRES = ['#1f6f63', '#46546b', '#6b3f8f'];

function indexPour(texte: string, taille: number): number {
  let h = 0;
  for (let i = 0; i < texte.length; i++) {
    h = (h * 31 + texte.charCodeAt(i)) >>> 0;
  }
  return h % taille;
}

function teintePour(genre: string | null | undefined, titre: string): string {
  const g = (genre || '').toLowerCase();
  for (const famille of FAMILLES) {
    if (famille.motsCles.some(mot => g.includes(mot))) {
      return famille.teinte;
    }
  }
  return AUTRES[indexPour(genre || titre, AUTRES.length)];
}

/**
 * Couverture générée à partir des données : la teinte dépend de la famille du genre,
 * le cadre fin signale un film, le double cadre une série, la tranche sur le côté un livre
 * et le rond en haut à gauche un podcast.
 */
@Component({
  selector: 'app-couverture',
  standalone: true,
  template: `
    <div
      class="couverture"
      [class.couverture--livre]="oeuvre.type === 'LIVRE'"
      [class.couverture--serie]="oeuvre.type === 'SERIE'"
      [class.couverture--podcast]="oeuvre.type === 'PODCAST'"
      [style.background-color]="teinte"
    >
      <span class="couverture__annee">{{ oeuvre.annee }}</span>
      <h3 class="couverture__titre" [class.couverture__titre--long]="oeuvre.titre.length > 22">{{ oeuvre.titre }}</h3>
    </div>
  `
})
export class CouvertureComponent {
  @Input({ required: true }) oeuvre!: Oeuvre;

  get teinte(): string {
    return teintePour(this.oeuvre.genre, this.oeuvre.titre);
  }
}
