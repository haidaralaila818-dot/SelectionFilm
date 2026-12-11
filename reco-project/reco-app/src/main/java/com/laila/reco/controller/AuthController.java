package com.laila.reco.controller;

import com.laila.reco.dto.AuthReponse;
import com.laila.reco.model.Utilisateur;
import com.laila.reco.repository.UtilisateurRepository;
import com.laila.reco.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record InscriptionRequest(
            @NotBlank String nom,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 72) String motDePasse) {
    }

    public record ConnexionRequest(@NotBlank String email, @NotBlank String motDePasse) {
    }

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UtilisateurRepository utilisateurRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> inscrire(@Valid @RequestBody InscriptionRequest req) {
        String email = req.email().trim().toLowerCase();
        if (utilisateurRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Cet email est déjà utilisé.");
        }
        Utilisateur u = utilisateurRepository.save(
                new Utilisateur(req.nom().trim(), email, passwordEncoder.encode(req.motDePasse())));
        return ResponseEntity.ok(new AuthReponse(jwtService.creer(u.getEmail()), u));
    }

    @PostMapping("/login")
    public ResponseEntity<?> connecter(@Valid @RequestBody ConnexionRequest req) {
        Utilisateur u = utilisateurRepository.findByEmail(req.email().trim().toLowerCase()).orElse(null);
        // Même message dans les deux cas : on ne révèle pas si l'email existe
        if (u == null || !passwordEncoder.matches(req.motDePasse(), u.getMotDePasse())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Email ou mot de passe incorrect.");
        }
        return ResponseEntity.ok(new AuthReponse(jwtService.creer(u.getEmail()), u));
    }

    /** Renvoie le profil de la personne connectée (sert à restaurer la session au rechargement). */
    @GetMapping("/me")
    public ResponseEntity<Utilisateur> moi(Authentication auth) {
        return utilisateurRepository.findByEmail(auth.getName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }
}
