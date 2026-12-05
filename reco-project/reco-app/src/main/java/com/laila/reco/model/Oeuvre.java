package com.laila.reco.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.HashSet;
import java.util.Set;

@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "oeuvres")
public class Oeuvre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String titre;

    // Colonne en varchar (et non en ENUM MySQL) pour pouvoir ajouter de nouveaux types plus tard
    // sans migration de la base.
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "varchar(20)")
    private TypeOeuvre type;

    private String genre;

    private Integer annee;

    @Column(length = 1000)
    private String description;

    // Nom de la personne qui a ajouté l'œuvre au catalogue (vide pour les œuvres du seed)
    private String ajoutePar;

    // Relation inverse ignorée en JSON pour éviter les boucles infinies
    @JsonIgnore
    @OneToMany(mappedBy = "oeuvre", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Note> notes = new HashSet<>();

    public Oeuvre() {
    }

    public Oeuvre(String titre, TypeOeuvre type, String genre, Integer annee, String description) {
        this.titre = titre;
        this.type = type;
        this.genre = genre;
        this.annee = annee;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public TypeOeuvre getType() {
        return type;
    }

    public void setType(TypeOeuvre type) {
        this.type = type;
    }

    public String getGenre() {
        return genre;
    }

    public void setGenre(String genre) {
        this.genre = genre;
    }

    public Integer getAnnee() {
        return annee;
    }

    public void setAnnee(Integer annee) {
        this.annee = annee;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAjoutePar() {
        return ajoutePar;
    }

    public void setAjoutePar(String ajoutePar) {
        this.ajoutePar = ajoutePar;
    }

    public Set<Note> getNotes() {
        return notes;
    }

    public void setNotes(Set<Note> notes) {
        this.notes = notes;
    }
}
