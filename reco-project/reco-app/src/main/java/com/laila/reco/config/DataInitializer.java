package com.laila.reco.config;

import com.laila.reco.model.Note;
import com.laila.reco.model.Oeuvre;
import com.laila.reco.model.TypeOeuvre;
import com.laila.reco.model.Utilisateur;
import com.laila.reco.repository.NoteRepository;
import com.laila.reco.repository.OeuvreRepository;
import com.laila.reco.repository.UtilisateurRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.ArrayList;
import java.util.List;

/**
 * Remplit la base avec des données de démonstration au démarrage.
 *
 * - Idempotent : chaque œuvre (par titre), utilisateur (par email) et note (par couple
 *   utilisateur/œuvre) n'est créé que s'il n'existe pas déjà. Une base à moitié remplie
 *   par un démarrage précédent est donc complétée au lieu d'être ignorée.
 * - Transactionnel : tout ou rien, pas de seed partiel.
 * - En cas d'erreur, la cause complète est écrite dans les logs sans arrêter l'application.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final OeuvreRepository oeuvreRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final NoteRepository noteRepository;
    private final PlatformTransactionManager transactionManager;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(OeuvreRepository oeuvreRepository,
                           UtilisateurRepository utilisateurRepository,
                           NoteRepository noteRepository,
                           PlatformTransactionManager transactionManager,
                           PasswordEncoder passwordEncoder) {
        this.oeuvreRepository = oeuvreRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.noteRepository = noteRepository;
        this.transactionManager = transactionManager;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        try {
            new TransactionTemplate(transactionManager).executeWithoutResult(status -> seed());
        } catch (Exception e) {
            log.error("SEED ECHOUE : aucune donnée de démonstration n'a été enregistrée par ce démarrage.", e);
        }
    }

    private void seed() {
        List<Oeuvre> oeuvres = new ArrayList<>();
        int oeuvresCreees = 0;
        for (Oeuvre modele : catalogue()) {
            Oeuvre existante = oeuvreRepository.findFirstByTitre(modele.getTitre()).orElse(null);
            if (existante == null) {
                existante = oeuvreRepository.save(modele);
                oeuvresCreees++;
            }
            oeuvres.add(existante);
        }

        List<Utilisateur> utilisateurs = new ArrayList<>();
        int utilisateursCrees = 0;
        for (Utilisateur modele : personnes()) {
            Utilisateur existant = utilisateurRepository.findByEmail(modele.getEmail()).orElse(null);
            if (existant == null) {
                modele.setMotDePasse(passwordEncoder.encode(modele.getMotDePasse()));
                existant = utilisateurRepository.save(modele);
                utilisateursCrees++;
            } else if (!existant.getMotDePasse().startsWith("$2")) {
                // Compte créé avant l'authentification : mot de passe encore en clair, on le hache
                existant.setMotDePasse(passwordEncoder.encode(existant.getMotDePasse()));
                utilisateurRepository.save(existant);
            }
            utilisateurs.add(existant);
        }

        int notesCreees = 0;
        for (int[] n : notes()) {
            Utilisateur utilisateur = utilisateurs.get(n[0]);
            Oeuvre oeuvre = oeuvres.get(n[1]);
            boolean dejaNotee = noteRepository
                    .findByUtilisateurIdAndOeuvreId(utilisateur.getId(), oeuvre.getId())
                    .isPresent();
            if (!dejaNotee) {
                noteRepository.save(new Note(utilisateur, oeuvre, n[2]));
                notesCreees++;
            }
        }

        log.info("Seed terminé : {} œuvres, {} utilisateurs, {} notes créés ({} œuvres, {} utilisateurs en base au total).",
                oeuvresCreees, utilisateursCrees, notesCreees, oeuvres.size(), utilisateurs.size());
    }

    private List<Oeuvre> catalogue() {
        return List.of(
                new Oeuvre("Inception", TypeOeuvre.FILM, "Science-fiction", 2010,
                        "Un voleur spécialisé dans l'infiltration des rêves doit implanter une idée dans l'esprit d'une cible."),
                new Oeuvre("Interstellar", TypeOeuvre.FILM, "Science-fiction", 2014,
                        "Des astronautes traversent un trou de ver pour chercher une nouvelle planète habitable pour l'humanité."),
                new Oeuvre("The Dark Knight", TypeOeuvre.FILM, "Action", 2008,
                        "Un justicier affronte un criminel imprévisible qui plonge Gotham dans le chaos."),
                new Oeuvre("Parasite", TypeOeuvre.FILM, "Thriller", 2019,
                        "Une famille modeste s'infiltre peu à peu dans la vie d'une famille riche, avec des conséquences inattendues."),
                new Oeuvre("Intouchables", TypeOeuvre.FILM, "Comédie dramatique", 2011,
                        "L'amitié improbable entre un riche tétraplégique et son aide à domicile issu de banlieue."),
                new Oeuvre("Titanic", TypeOeuvre.FILM, "Romance", 1997,
                        "Une histoire d'amour entre deux passagers de classes sociales opposées à bord d'un paquebot condamné."),
                new Oeuvre("Le Fabuleux Destin d'Amélie Poulain", TypeOeuvre.FILM, "Comédie romantique", 2001,
                        "Une jeune serveuse parisienne décide de rendre la vie des autres plus belle, en secret."),
                new Oeuvre("La La Land", TypeOeuvre.FILM, "Comédie musicale", 2016,
                        "Un pianiste de jazz et une actrice en devenir poursuivent leurs rêves à Los Angeles."),
                new Oeuvre("Le Petit Prince", TypeOeuvre.LIVRE, "Conte", 1943,
                        "Un aviateur échoué dans le désert rencontre un petit garçon venu d'une autre planète."),
                new Oeuvre("1984", TypeOeuvre.LIVRE, "Dystopie", 1949,
                        "Dans un régime totalitaire où tout est surveillé, un homme tente de penser librement."),
                new Oeuvre("L'Alchimiste", TypeOeuvre.LIVRE, "Roman initiatique", 1988,
                        "Un jeune berger part à la recherche d'un trésor et découvre sa propre destinée."),
                new Oeuvre("Harry Potter à l'école des sorciers", TypeOeuvre.LIVRE, "Fantasy", 1997,
                        "Un orphelin découvre qu'il est un sorcier et entre à Poudlard."),
                new Oeuvre("Une si longue lettre", TypeOeuvre.LIVRE, "Roman", 1979,
                        "Une veuve sénégalaise écrit à son amie d'enfance pour raconter sa vie et la condition des femmes."),
                new Oeuvre("Les Soleils des indépendances", TypeOeuvre.LIVRE, "Roman", 1968,
                        "Un prince malinké déchu peine à trouver sa place dans une Afrique nouvellement indépendante."),
                new Oeuvre("Le Devoir de violence", TypeOeuvre.LIVRE, "Roman historique", 1968,
                        "Une fresque sombre de l'histoire d'un empire africain imaginaire, du Moyen Âge à la colonisation."),
                // Index 15 à 17 : les séries (les indices du tableau de notes en dépendent)
                new Oeuvre("Squid Game", TypeOeuvre.SERIE, "Thriller", 2021,
                        "Des personnes endettées acceptent de participer à des jeux d'enfants mortels pour gagner une fortune."),
                new Oeuvre("La Casa de Papel", TypeOeuvre.SERIE, "Action", 2017,
                        "Un groupe de braqueurs mené par le Professeur s'attaque à la Fabrique nationale de la monnaie et du timbre d'Espagne."),
                new Oeuvre("Stranger Things", TypeOeuvre.SERIE, "Science-fiction", 2016,
                        "Dans une petite ville américaine, la disparition d'un enfant révèle des expériences secrètes et des phénomènes surnaturels.")
        );
    }

    private List<Utilisateur> personnes() {
        return List.of(
                new Utilisateur("Aminata", "aminata@example.com", "demo1234"),
                new Utilisateur("Moussa", "moussa@example.com", "demo1234"),
                new Utilisateur("Fatoumata", "fatoumata@example.com", "demo1234"),
                new Utilisateur("Ibrahim", "ibrahim@example.com", "demo1234"),
                new Utilisateur("Awa", "awa@example.com", "demo1234")
        );
    }

    /**
     * {indexUtilisateur, indexOeuvre, valeur}
     * Deux familles de goûts : science-fiction/thriller (Aminata, Moussa) et romance/romans (Fatoumata, Awa).
     * Ibrahim fait le pont entre les deux. Aminata a peu de notes pour avoir des recommandations à recevoir.
     */
    private int[][] notes() {
        return new int[][]{
                {0, 0, 5}, {0, 1, 5}, {0, 2, 4}, {0, 5, 2}, {0, 9, 5},
                {1, 0, 5}, {1, 1, 4}, {1, 2, 5}, {1, 3, 5}, {1, 9, 4}, {1, 8, 3}, {1, 11, 4},
                {2, 5, 5}, {2, 6, 5}, {2, 7, 4}, {2, 4, 5}, {2, 12, 5}, {2, 8, 4}, {2, 0, 2},
                {3, 0, 4}, {3, 2, 4}, {3, 3, 4}, {3, 4, 4}, {3, 10, 5}, {3, 13, 4}, {3, 14, 4},
                {4, 6, 4}, {4, 7, 5}, {4, 5, 4}, {4, 12, 5}, {4, 13, 5}, {4, 11, 5}, {4, 10, 4},
                // Séries
                {0, 15, 4}, {0, 17, 5}, {1, 15, 5}, {1, 16, 4}, {2, 16, 3}, {3, 15, 4}, {3, 17, 5}, {4, 16, 4}
        };
    }
}
