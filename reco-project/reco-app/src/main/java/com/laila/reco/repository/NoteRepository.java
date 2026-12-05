package com.laila.reco.repository;

import com.laila.reco.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface NoteRepository extends JpaRepository<Note, Long> {
    @Query("select n.utilisateur.id as utilisateurId, n.oeuvre.id as oeuvreId, n.valeur as valeur from Note n")
    List<NoteSimple> findAllSimples();

    List<Note> findByUtilisateurId(Long utilisateurId);
    List<Note> findByOeuvreId(Long oeuvreId);
    Optional<Note> findByUtilisateurIdAndOeuvreId(Long utilisateurId, Long oeuvreId);
}
