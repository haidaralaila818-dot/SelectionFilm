import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Utilisateur } from '../models/models';

const API_URL = 'http://localhost:8080/api/auth';
const CLE_JETON = 'reco.jeton';

interface AuthReponse {
  token: string;
  utilisateur: Utilisateur;
}

/** Garde le jeton JWT et la personne connectée. Le jeton reste dans le navigateur après un rechargement. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  // Un signal est une valeur que l'écran suit : quand elle change, la page se met à jour toute seule
  readonly utilisateur = signal<Utilisateur | null>(null);

  constructor(private http: HttpClient) {}

  get jeton(): string | null {
    try {
      return localStorage.getItem(CLE_JETON);
    } catch {
      return null;
    }
  }

  /** Au démarrage : si un jeton existe, on demande au serveur qui c'est. */
  restaurerSession(): void {
    if (!this.jeton) {
      return;
    }
    this.http.get<Utilisateur>(`${API_URL}/me`).subscribe({
      next: u => this.utilisateur.set(u),
      error: () => this.deconnecter()
    });
  }

  connecter(email: string, motDePasse: string): Observable<AuthReponse> {
    return this.http.post<AuthReponse>(`${API_URL}/login`, { email, motDePasse }).pipe(tap(r => this.ouvrir(r)));
  }

  inscrire(nom: string, email: string, motDePasse: string): Observable<AuthReponse> {
    return this.http
      .post<AuthReponse>(`${API_URL}/register`, { nom, email, motDePasse })
      .pipe(tap(r => this.ouvrir(r)));
  }

  deconnecter(): void {
    try {
      localStorage.removeItem(CLE_JETON);
    } catch {
      /* stockage indisponible : on ignore */
    }
    this.utilisateur.set(null);
  }

  private ouvrir(r: AuthReponse): void {
    try {
      localStorage.setItem(CLE_JETON, r.token);
    } catch {
      /* stockage indisponible : la session durera jusqu'au rechargement */
    }
    this.utilisateur.set(r.utilisateur);
  }
}
