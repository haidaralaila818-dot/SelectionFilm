import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OeuvreRecommandee } from '../models/models';

const API_URL = 'http://localhost:8080/api/recommandations';

@Injectable({ providedIn: 'root' })
export class RecommandationService {
  constructor(private http: HttpClient) {}

  getRecommandations(limite = 10): Observable<OeuvreRecommandee[]> {
    // La personne est identifiée par le jeton ajouté par l'intercepteur
    return this.http.get<OeuvreRecommandee[]>(`${API_URL}?limite=${limite}`);
  }
}
