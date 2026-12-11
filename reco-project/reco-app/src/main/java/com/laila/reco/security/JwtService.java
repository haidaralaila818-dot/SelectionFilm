package com.laila.reco.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/** Crée et vérifie les jetons JWT. Le jeton contient l'email de l'utilisateur et une date d'expiration. */
@Service
public class JwtService {

    private final SecretKey cle;
    private final long dureeMillis;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-heures}") long heures) {
        this.cle = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.dureeMillis = heures * 3_600_000L;
    }

    public String creer(String email) {
        Date maintenant = new Date();
        return Jwts.builder()
                .subject(email)
                .issuedAt(maintenant)
                .expiration(new Date(maintenant.getTime() + dureeMillis))
                .signWith(cle)
                .compact();
    }

    /** Renvoie l'email contenu dans le jeton, ou null si le jeton est invalide ou expiré. */
    public String emailDepuis(String jeton) {
        try {
            return Jwts.parser().verifyWith(cle).build()
                    .parseSignedClaims(jeton)
                    .getPayload()
                    .getSubject();
        } catch (Exception e) {
            return null;
        }
    }
}
