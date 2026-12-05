package com.laila.reco.repository;

/**
 * Projection légère d'une note : uniquement des identifiants et la valeur.
 * Évite de charger des entités liées (proxies Hibernate « lazy ») pour le calcul des recommandations.
 */
public interface NoteSimple {
    Long getUtilisateurId();

    Long getOeuvreId();

    Integer getValeur();
}
