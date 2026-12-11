package com.laila.reco.dto;

import com.laila.reco.model.Utilisateur;

public record AuthReponse(String token, Utilisateur utilisateur) {
}
