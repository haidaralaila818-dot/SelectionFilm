export type TypeOeuvre = 'FILM' | 'SERIE' | 'LIVRE' | 'PODCAST';

export const TYPES_OEUVRE: { valeur: TypeOeuvre; libelle: string; pluriel: string }[] = [
  { valeur: 'FILM', libelle: 'Film', pluriel: 'films' },
  { valeur: 'SERIE', libelle: 'Série', pluriel: 'séries' },
  { valeur: 'LIVRE', libelle: 'Livre', pluriel: 'livres' },
  { valeur: 'PODCAST', libelle: 'Podcast', pluriel: 'podcasts' }
];

export function libelleType(type: TypeOeuvre): string {
  return TYPES_OEUVRE.find(t => t.valeur === type)?.libelle ?? type;
}

export interface Oeuvre {
  id: number;
  titre: string;
  type: TypeOeuvre;
  genre: string;
  annee: number | null;
  description: string;
  ajoutePar?: string | null;
}

export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
}

export interface NoteRequest {
  utilisateurId: number;
  oeuvreId: number;
  valeur: number;
}

export interface OeuvreRecommandee {
  oeuvre: Oeuvre;
  scorePredit: number;
}
