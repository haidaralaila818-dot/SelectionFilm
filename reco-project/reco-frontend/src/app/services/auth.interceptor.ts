import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/** Ajoute le jeton à chaque requête vers l'API. Si le serveur répond 401 (jeton expiré), on déconnecte. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const jeton = auth.jeton;
  const requete = jeton ? req.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } }) : req;

  return next(requete).pipe(
    catchError((e: HttpErrorResponse) => {
      const estConnexion = req.url.includes('/api/auth/login') || req.url.includes('/api/auth/register');
      if (e.status === 401 && !estConnexion) {
        auth.deconnecter();
      }
      return throwError(() => e);
    })
  );
};
