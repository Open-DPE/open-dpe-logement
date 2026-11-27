# Changelog

Les versions suivent la [gestion sémantique de version](https://semver.org/lang/fr/). Les paquets publics sont publiés ensemble, à la même version.

## [1.0.0] - non publié

Première version stable.

### Paquets

| Paquet                              | Rôle                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `@open-dpe-logement/schemas`        | Schémas de données publiques : validation, normalisation et sérialisation d'un diagnostic |
| `@open-dpe-logement/engine`         | Moteur de calcul 3CL-DPE 2021                                                             |
| `@open-dpe-logement/client`         | Point d'entrée : récupération d'un DPE ou d'un Audit, conversion, validation et calcul    |
| `@open-dpe-logement/ademe-client`   | Client HTTP de l'API publique de l'observatoire DPE-Audit                                 |
| `@open-dpe-logement/ademe-parser`   | Normalisation du XML de l'observatoire                                                    |
| `@open-dpe-logement/ademe-schemas`  | Types et validation des exports de l'observatoire (DPE v2 à v2.6, Audit v2.0 à v2.5)      |
| `@open-dpe-logement/ademe-mapper`   | Conversion du schéma de l'observatoire vers le schéma Open DPE Logement                   |
| `@open-dpe-logement/web-components` | Composants web d'affichage des données du DPE                                             |

Nécessite Node.js 18 ou plus. Paquets ESM uniquement.

### Périmètre

| Diagnostic                                          | Statut                                                 |
| --------------------------------------------------- | ------------------------------------------------------ |
| Logement existant : maison                          | Supporté                                               |
| Logement existant : appartement, immeuble           | Expérimental                                           |
| Appartement généré depuis les données d'un immeuble | Mappé comme un DPE appartement, sans traitement propre |
| Logement neuf, tertiaire                            | Hors périmètre                                         |

### API du moteur

- Simulation par situation et par scénario : `createContext(diagnostic, scenario?)`.
- `evalue(règle, scope?)` évalue une règle, `applicable(règle, scope?)` indique si elle s'applique. Une règle restreinte à une partie des situations ou des entités déclare une `condition` ; hors de ce périmètre, `evalue` lève une erreur.
- Registre des règles et de leurs métadonnées : `rules`. Toutes les règles sont publiques : leur nom et le type de leur valeur font partie de l'API.

### Choix de doctrine

Écarts à la lettre de la méthode, ou interprétations retenues, documentés dans le code et les README :

| Sujet                                             | Choix                                                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| DH19 de décembre en zone H2d (§18)                | Valeurs corrigées (DH21 − 2 × Nref), comme le Moteur DPE 2024.6.1.0 ([#68](https://github.com/Open-DPE/open-dpe-logement/issues/68)) |
| Pertes de stockage des CET et PAC double service  | Récupérées pour le chauffage (§9.1.1), selon la formule du §11.6.1 ([#65](https://github.com/Open-DPE/open-dpe-logement/issues/65))  |
| Base collective + appoint individuel (§9.8)       | Base assurant 50 % du besoin si sa puissance n'est pas définie, comme le Moteur DPE 2024.6.1.0                                       |
| Intermittence base + appoint (§8)                 | Seule l'intermittence de l'appoint est prise en compte                                                                               |
| Interpolation des tables                          | `umur0` bornée à sa grille ; Ue extrapolé, 2S/P au moins égal à 1                                                                    |
| Configuration des installations (relève, appoint) | Déduite des équipements, non saisie                                                                                                  |
| Générateurs mixtes (`ademe-mapper`)               | Un seul générateur par appareil : chauffage et ECS liés dans la donnée source, PAC air/air de chauffage et de climatisation          |

Les valeurs de la méthode font foi : une table n'est corrigée que si une source externe confirme l'erreur.
