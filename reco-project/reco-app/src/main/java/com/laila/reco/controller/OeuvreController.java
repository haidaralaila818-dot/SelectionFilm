package com.laila.reco.controller;

import com.laila.reco.model.Oeuvre;
import com.laila.reco.model.Utilisateur;
import com.laila.reco.repository.OeuvreRepository;
import com.laila.reco.repository.UtilisateurRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/oeuvres")
@CrossOrigin(origins = "*")
public class OeuvreController {

    private final OeuvreRepository oeuvreRepository;

    private final UtilisateurRepository utilisateurRepository;

    public OeuvreController(OeuvreRepository oeuvreRepository, UtilisateurRepository utilisateurRepository) {
        this.oeuvreRepository = oeuvreRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping
    public List<Oeuvre> getAll() {
        return oeuvreRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Oeuvre> getById(@PathVariable Long id) {
        return oeuvreRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody Oeuvre oeuvre, Authentication auth) {
        if (oeuvreRepository.existsByTitreIgnoreCaseAndType(oeuvre.getTitre().trim(), oeuvre.getType())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Cette œuvre existe déjà dans le catalogue.");
        }
        oeuvre.setId(null);
        // « Ajouté par » vient du jeton, pas du navigateur : impossible à falsifier
        oeuvre.setAjoutePar(utilisateurRepository.findByEmail(auth.getName()).map(Utilisateur::getNom).orElse(null)); // une création ne doit jamais écraser une œuvre existante
        oeuvre.setTitre(oeuvre.getTitre().trim());
        return ResponseEntity.ok(oeuvreRepository.save(oeuvre));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Oeuvre> update(@PathVariable Long id, @Valid @RequestBody Oeuvre oeuvreDetails) {
        return oeuvreRepository.findById(id)
                .map(oeuvre -> {
                    oeuvre.setTitre(oeuvreDetails.getTitre());
                    oeuvre.setType(oeuvreDetails.getType());
                    oeuvre.setGenre(oeuvreDetails.getGenre());
                    oeuvre.setAnnee(oeuvreDetails.getAnnee());
                    oeuvre.setDescription(oeuvreDetails.getDescription());
                    return ResponseEntity.ok(oeuvreRepository.save(oeuvre));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!oeuvreRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        oeuvreRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
