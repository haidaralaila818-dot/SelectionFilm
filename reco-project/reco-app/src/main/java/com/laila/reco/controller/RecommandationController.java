package com.laila.reco.controller;

import com.laila.reco.dto.OeuvreRecommandee;
import com.laila.reco.service.RecommandationService;
import com.laila.reco.model.Utilisateur;
import com.laila.reco.repository.UtilisateurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/recommandations")
@CrossOrigin(origins = "*")
public class RecommandationController {

    private final RecommandationService recommandationService;

    private final UtilisateurRepository utilisateurRepository;

    public RecommandationController(RecommandationService recommandationService,
                                    UtilisateurRepository utilisateurRepository) {
        this.recommandationService = recommandationService;
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping
    public List<OeuvreRecommandee> recommander(
            Authentication auth,
            @RequestParam(defaultValue = "10") int limite) {
        Long utilisateurId = utilisateurRepository.findByEmail(auth.getName())
                .map(Utilisateur::getId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return recommandationService.recommander(utilisateurId, limite);
    }
}
