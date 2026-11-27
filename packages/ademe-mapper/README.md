# @open-dpe-logement/ademe-mapper

Conversion des données de l'observatoire DPE-Audit (schéma ADEME) vers le schéma de données publiques Open DPE Logement.

## Installation

```sh
npm i @open-dpe-logement/ademe-mapper
```

## Usage

```ts
import type { audit, dpe } from "@open-dpe-logement/ademe-schemas";
import { createContext, mapDiagnostic } from "@open-dpe-logement/ademe-mapper";
import {
	type DiagnosticDto,
	parseDiagnostic,
} from "@open-dpe-logement/schemas";

function mapDPE(data: dpe.DPE): DiagnosticDto {
	return mapDiagnostic(createContext({ ...data, type: "dpe" }));
}

// Un Audit regroupe plusieurs logements (couples scénario / étape) : un diagnostic par logement
function mapAudit(data: audit.Audit): DiagnosticDto[] {
	return data.logement_collection.map((logement) =>
		mapDiagnostic(createContext({ ...data, type: "audit", logement })),
	);
}

const diagnostic = parseDiagnostic(mapDPE(data)); // Lève une ValidationError si la donnée n'est pas valide
```

⚠️ Le résultat est typé mais **non validé** : il peut porter une donnée invalide ou des propriétés hors schéma. La validation et la normalisation relèvent de [`schemas`](../schemas) (`parseDiagnostic`, `parseDiagnosticDto`).

## Support

| Source                                                  | Statut | Commentaire                                                      |
| ------------------------------------------------------- | :----: | ---------------------------------------------------------------- |
| DPE logement existant : maison, immeuble, appartement   |   ✅   | Vérifié sur le corpus réel [`ademe-fixtures`](../ademe-fixtures) |
| Audit                                                   |   ✅   | Vérifié sur le corpus réel, logement par logement                |
| DPE appartement généré depuis les données d'un immeuble |   ⏳   | Mappé comme un DPE appartement, sans traitement propre           |
| DPE logement neuf (étude thermique RT2012, RE2020)      |   ❌   | Hors périmètre                                                   |

## Conventions

| Convention                      | Règle                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Versions                        | Aucune liste de versions ADEME supportées : chaque mapper gère les écarts entre versions                                                   |
| Incompatibilités                | Un mapper ne lève pas d'erreur : il documente le cas dans le code et retourne une donnée invalide, rejetée par `schemas`                   |
| Référence introuvable           | `introuvable:<références source>` (`createReferenceIntrouvable`) : ne correspond à aucune entité, sans masquer les autres règles métier    |
| Donnée obligatoire indéterminée | `undefined` (`invalide`), jamais `null` ni une valeur par défaut ; `0` pour une surface ou un nombre de logements, hors bornes             |
| Références                      | Composées par chaque sous-mapper (`createReference`) ; une référence partagée est composée de façon identique côté entité et côté référent |

## Valeurs reconstituées

| Donnée                            | Règle                                                                                                                                                |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reference` d'un Audit            | `<numero_audit>:<scenario>:<etape>`                                                                                                                  |
| `batiment.adresse.code_insee`     | Adresse non géocodée : code postal, sauf en Corse (`2A000` ou `2B000`, pour déterminer le département)                                               |
| `batiment.altitude`               | Arrondie au mètre                                                                                                                                    |
| Surface d'un logement visité      | Déclarée, à défaut surface moyenne des logements de l'immeuble (absente avant la v2.3)                                                               |
| Nombre de modules photovoltaïques | Déclaré, à défaut déduit de la surface des capteurs (1,6 m² par module)                                                                              |
| `batiment.logements`              | DPE immeuble : nombre déclaré, sans correction. DPE appartement : nombre déclaré, 3 au minimum (sans effet sur la méthode)                           |
| `mur.annee_construction`          | Début de la période portée par le matériau (béton cellulaire, ossature bois) si elle est postérieure au bâtiment, sauf isolation déclarée antérieure |
| `plancher_haut.configuration`     | Combles aménagés et chaume : rampants. Sans local adjacent : terrasse (dalle béton, plafond lourd, bac acier) ou rampants. Local adjacent : plancher |
| Générateur « autre combustion »   | Chauffage (113 à 116) : générateur à air chaud si le réseau est aéraulique, chaudière sinon. ECS (78 à 81) : chaudière                               |
| Émetteur « autres équipements »   | Hydraulique s'il est associé à un générateur nécessairement hydraulique, émission directe sinon                                                      |
| Cascade                           | Chaudières à combustion, PAC hybrides et générateurs inconnus d'une même installation. Une PAC hybride est portée par sa partie chaudière            |

## Générateurs mixtes

Un même appareil, décrit une fois par usage dans la donnée ADEME, devient un seul générateur référencé par les systèmes de chaque usage (`fusionneGenerateursMixtes`, en fin de `mapDiagnostic`).

| Usages                      | Appariement                                                                                                                                                                                          | Condition                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Chauffage + ECS             | `reference_generateur_mixte` : celle de l'ECS désigne le chauffage, celle du chauffage désigne l'ECS, ou les deux sont communes. Un seul générateur de chauffage (PAC hybride : sa partie chaudière) | Même type et même énergie une fois mappés |
| Chauffage + refroidissement | Aucun lien dans la donnée ADEME : une seule PAC air/air de chauffage et une seule de climatisation dans le logement                                                                                  | PAC air/air                               |

| Règle       | Application                                                                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Référence   | Celle du générateur de chauffage. Les systèmes de l'autre usage y sont redirigés, le générateur absorbé est retiré                            |
| Valeurs     | Celles du chauffage priment. Les valeurs absentes sont reprises de l'autre usage : stockage et COP de l'ECS, SEER de la climatisation, année… |
| Sans fusion | Lien absent, ambigu, ou types et énergies différents : générateurs conservés séparément                                                       |

## Ponts thermiques : identification des parois

Les parois liées par un pont thermique sont identifiées par la première stratégie concluante (`referenceParoiMappers`). Une stratégie n'est concluante que si une seule paroi correspond, sauf la table de valeurs.

| Stratégie               | Parois    | Règle                                                                                                         |
| ----------------------- | --------- | ------------------------------------------------------------------------------------------------------------- |
| Référence               | Toutes    | `reference_1`/`reference_2` est la référence de la paroi                                                      |
| Référence : description | Toutes    | `reference_1`/`reference_2` est la description de la paroi                                                    |
| Description             | Toutes    | La description du pont cite le nom de la paroi, début de sa description (LICIEL) : « Mur 1 Nord / Fenêtre 2 » |
| Référence approchée     | Toutes    | `reference_1`/`reference_2` inclut la référence de la paroi, ou l'inverse                                     |
| Plancher unique         | Planchers | Aucune référence, un seul plancher de ce type                                                                 |
| Ouverture               | Murs      | Mur porteur de l'ouverture identifiée                                                                         |
| Table de valeurs        | Murs      | Mur de même isolation que la valeur tabulée, hors circulation si possible                                     |

Un pont thermique nul n'est pas mappé : il serait recalculé forfaitairement. Il est soit justifié (`k_saisi` = 0, dont les menuiseries de toiture), soit forfaitaire pour un plancher ou un refend (`k` = 0) : aucune valeur tabulée n'étant nulle, la paroi est de structure légère et son pont thermique est négligé.

Si le mur ou la paroi n'est pas identifiable, le pont thermique est mappé sans paroi liée (`autre`), pour des raisons de couverture :

| Règle             | Application                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Valeur            | `k` de la donnée source, saisi ou calculé. Figée : elle ne dépend plus des parois. Non mappé si elle est nulle                                                                                                                                                |
| Nature de `k`     | Selon le logiciel, `k` est linéique, linéique avec pourcentage partiel inclus, ou inclut déjà la longueur. Une nature autre que linéique n'est retenue que si elle seule explique les déperditions totales de la donnée source (`deperdition_pont_thermique`) |
| Refend (immeuble) | Tous liés ou tous `autre` : la longueur totale des refends liés est ramenée à une valeur par défaut, un refend non lié serait compté deux fois                                                                                                                |

Les stratégies « Description » et « Ouverture » ont été confrontées aux ponts dont la référence est connue : 113 882 désignations exactes, aucune erreur.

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

Tests d'intégration sur le corpus réel [`ademe-fixtures`](../ademe-fixtures), DPE et Audits. Le corpus étant régénérable et hors dépôt, la non-régression ne dépend d'aucune fixture en particulier :

| Vérification | Attendu                                                                                                                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mapping      | Aucune exception                                                                                                                                                                                |
| Validation   | Issues aux seuls chemins recensés dans [`INCOMPATIBILITES`](./tests/incompatibilites.ts)                                                                                                        |
| Taux         | Par type et version, au moins égal à [`OBJECTIFS`](./tests/incompatibilites.ts)                                                                                                                 |
| Repli        | Part des ponts thermiques `autre`, au plus égale à [`PONTS_AUTRES_MAX`](./tests/incompatibilites.ts) : le diagnostic restant valide, une stratégie défaillante ne serait pas détectée autrement |

Chaque incompatibilité porte sa cause :

| Cause           | Signification                                  |
| --------------- | ---------------------------------------------- |
| `donnee-source` | Donnée ADEME incompatible : rejet légitime     |
| `hors-methode`  | Équipement hors méthode 3CL : rejet volontaire |

Les règles de mapping sont testées sur une fixture quelconque dont seules les propriétés testées sont modifiées. Les utilitaires de références (`createReference`, `findReference`) sont testés unitairement. Exception : les tests d'intermittence (`tests/chauffage.test.ts`) portent sur des fixtures désignées par leur numéro.

Le suivi des taux relève de `npm run coverage` : statistiques et erreurs regroupées par type (`dpe`, `audit`) puis par version ADEME. Un Audit compte une évaluation par logement (couple scénario / étape).

## Taux de transformation

Mesurés le 25/11/2026 sur 2 244 DPE et 1 002 Audits (4 659 logements). Aucune exception.

| Version | DPE    | Audit  |
| ------- | ------ | ------ |
| v2      | 92,4 % | 94,6 % |
| v2.1    | 95,0 % | 93,3 % |
| v2.2    | 97,1 % | 91,8 % |
| v2.3    | 95,6 % | 92,2 % |
| v2.4    | 98,0 % | 91,9 % |
| v2.5    | 97,5 % | 90,6 % |
| v2.6    | 97,6 % | -      |

Ponts thermiques sans paroi liée : 0,7 % (DPE), 2,9 % (Audit).

Principale incompatibilité : espace tampon solarisé non identifiable.
