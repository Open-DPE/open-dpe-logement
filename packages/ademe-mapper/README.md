# @open-dpe-logement/ademe-mapper

Conversion des données de l'observatoire DPE-Audit (schéma ADEME) vers le schéma de données publiques Open DPE Logement.

## Installation

```sh
npm i @open-dpe-logement/ademe-mapper
```

## Usage

```ts
import { map, PackageError } from "@open-dpe-logement/ademe-mapper";

const result = map({ type: "dpe", data: dpe });
const result = map({ type: "audit", data: audit, scenario: "0", etape: "0" });

if (result.success)
	console.log(result.data); // Diagnostic validé
else console.log(result.error); // PackageError
```

`map` mappe la donnée source puis la valide (`parse` de `@open-dpe-logement/schemas`) : un succès est toujours un `Diagnostic` valide.

Un Audit regroupe plusieurs logements : le couple `scenario` / `etape` désigne celui à convertir.

## Support

| Source                | Statut          | Commentaire                                                                             |
| --------------------- | --------------- | --------------------------------------------------------------------------------------- |
| DPE logement existant | ✅ Stable       | Vérifié sur le corpus réel [`ademe-fixtures`](../ademe-fixtures)                        |
| Audit                 | ⚠️ Expérimental | Aucune fixture Audit à date : seule la sélection du logement (`BAD_REQUEST`) est testée |

## Erreurs

| Code            | Cas                                                                       | `cause`                           | `data`                       |
| --------------- | ------------------------------------------------------------------------- | --------------------------------- | ---------------------------- |
| `BAD_REQUEST`   | Couple scénario / étape absent de l'Audit source                          | -                                 | `null`                       |
| `UNPROCESSABLE` | Diagnostic mappé invalide (donnée source incompatible ou bug d'un mapper) | Erreur de validation de `schemas` | Diagnostic mappé, non validé |

`data` permet de lire directement, aux chemins des issues de validation, la donnée produite par les mappers.

## Conventions

| Convention       | Règle                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Versions         | Aucune liste de versions ADEME supportées : chaque mapper gère les écarts entre versions                                                   |
| Incompatibilités | Un mapper ne lève pas d'erreur : il documente le cas dans le code et retourne une donnée invalide, rejetée par la validation finale        |
| Références       | Composées par chaque sous-mapper (`createReference`) ; une référence partagée est composée de façon identique côté entité et côté référent |

## Chauffage : intermittence

L'intermittence (régulation zonale, programmation centrale) est portée par l'installation. Elle est déduite de chaque émetteur ADEME :

| `enum_equipement_intermittence_id`      | `programmation`                    | `regulation`                    |
| --------------------------------------- | ---------------------------------- | ------------------------------- |
| 1 absent                                | `absent`                           | Régulation pièce par pièce (\*) |
| 2 central sans minimum de température   | `central_sans_minimum_temperature` | Régulation pièce par pièce (\*) |
| 3 central avec minimum de température   | `central_avec_minimum_temperature` | Régulation pièce par pièce (\*) |
| 4 par pièce avec minimum de température | `absent`                           | `sans_detection_presence`       |
| 5 par pièce avec minimum + détection    | `absent`                           | `avec_detection_presence`       |
| 6 central collectif                     | `central_avec_minimum_temperature` | Régulation pièce par pièce (\*) |
| 7 central collectif + détection         | `central_avec_minimum_temperature` | `avec_detection_presence`       |

(\*) `sans_detection_presence` si `enum_type_regulation_id` vaut « avec régulation pièce par pièce », sauf émission directe (ligne unique des systèmes divisés dans le tableau I0) ou radiateur avec robinets thermostatiques (régulation portée par l'émetteur) : `absent` sinon.

Une installation ADEME est découpée en autant d'installations que d'intermittences distinctes parmi ses émetteurs :

| Règle          | Application                                                                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Base + appoint | Pas de découpage : les émetteurs de l'appoint desservent les mêmes pièces. Seule l'intermittence de l'appoint est retenue (3CL-DPE 2021, §8) |
| Salle de bain  | Appoint électrique de la salle de bain traité comme une installation distincte, découpée selon la même règle                                 |
| Surface        | Surface d'origine répartie au prorata des surfaces chauffées des émetteurs de chaque groupe                                                  |
| Systèmes       | Un générateur est rattaché aux groupes contenant un émetteur de même lien, à défaut au premier : il peut être partagé entre installations    |
| Références     | Inchangées sans découpage, suffixées de l'index du groupe (installation et système) sinon                                                    |

## Commandes

```sh
npm run coverage    # Taux de transformation et erreurs les plus fréquentes, par type (dpe, audit) et version (coverage-report.json)
npm run test
npm run build
npm run check-types
```

## Tests

Tests d'intégration sur le corpus réel [`ademe-fixtures`](../ademe-fixtures). La non-régression est vérifiée fixture par fixture, et non par taux de succès :

| Fixture                                                         | Attendu                                                          |
| --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Recensée dans [`EXPECTED_INVALID`](./tests/expected-invalid.ts) | `UNPROCESSABLE`, issues de validation aux seuls chemins recensés |
| Recensée, devenue valide                                        | Échec du test : retirer la fixture de la liste                   |
| Non recensée                                                    | Diagnostic valide                                                |
| v2, v2.1 (références optionnelles)                              | Diagnostic valide **ou** `UNPROCESSABLE`, sans exception         |

Chaque fixture recensée porte sa cause :

| Cause           | Signification                                                   |
| --------------- | --------------------------------------------------------------- |
| `donnee-source` | Donnée ADEME incompatible : rejet légitime                      |
| `hors-methode`  | Équipement hors méthode 3CL : rejet volontaire                  |
| `mapper`        | Défaut connu du mapper : à corriger, puis à retirer de la liste |

Les utilitaires de composition et de résolution des références (`createReference`, `findReference`) sont testés unitairement.

Le suivi des taux de transformation relève de `npm run coverage` : statistiques et erreurs regroupées par type (`dpe`, `audit`) puis par version ADEME. Un Audit compte une évaluation par logement (couple scénario / étape).

## Incompatibilités

Certains jeux de données issus de l'observatoire DPE-Audit ne peuvent pas être reconstitués pour l'une des raisons suivantes :

- Référence manquante ou inconnue (mur, générateur, local non chauffé...) ;
- Données XML obsolètes.

## @next

- [ ] Mapper les générateurs mixtes en une même entité
