package com.laila.reco.dto;

import com.laila.reco.model.Oeuvre;
import com.laila.reco.model.TypeOeuvre;

public class OeuvreDto {
    private Long id;
    private String titre;
    private TypeOeuvre type;
    private String genre;
    private Integer annee;
    private String description;

    public static OeuvreDto from(Oeuvre o) {
        OeuvreDto dto = new OeuvreDto();
        dto.id = o.getId();
        dto.titre = o.getTitre();
        dto.type = o.getType();
        dto.genre = o.getGenre();
        dto.annee = o.getAnnee();
        dto.description = o.getDescription();
        return dto;
    }

    public Long getId() { return id; }
    public String getTitre() { return titre; }
    public TypeOeuvre getType() { return type; }
    public String getGenre() { return genre; }
    public Integer getAnnee() { return annee; }
    public String getDescription() { return description; }
}
