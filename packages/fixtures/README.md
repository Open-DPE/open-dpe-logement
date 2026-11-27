# @open-dpe-logement/fixtures

Diagnostics Open DPE Logement réels, utilisés pour les tests. Ils sont convertis à la volée depuis les XML d'[`ademe-fixtures`](../ademe-fixtures).

## Installation

> Package privé (`private: true`) pour la réalisation des tests uniquement.

```sh
npm i -D @open-dpe-logement/fixtures
```

Les fixtures XML doivent être chargées au préalable (`npm run load` dans [`ademe-fixtures`](../ademe-fixtures)).

## Usage

```ts
import { loadFixtures } from "@open-dpe-logement/fixtures";

const fixtures = await loadFixtures(); // 100 diagnostics issus de DPE

for (const { id, diagnostic, source } of fixtures) {
  diagnostic; // Diagnostic validé et normalisé
  source; // DPE d'origine, dont les résultats déclarés
}

// 20 maisons, versions 2.5 et 2.6
await loadFixtures({
  size: 20,
  versions: ["2.5", "2.6"],
  filter: ({ diagnostic }) => diagnostic.batiment.type === "maison",
});

// 20 états initiaux d'Audit
await loadFixtures({
  type: "audit",
  size: 20,
  filter: ({ scenario, etape }) => scenario === "0" && etape === "0",
});
```

| Option     | Défaut  | Description                                               |
| ---------- | ------- | --------------------------------------------------------- |
| `type`     | `"dpe"` | `"dpe"` ou `"audit"`                                      |
| `size`     | `100`   | Nombre de fixtures ; `Infinity` pour l'ensemble du corpus |
| `versions` | Toutes  | Versions ADEME, filtrées avant la conversion              |
| `filter`   | Aucun   | Fonction appliquée à chaque fixture convertie             |
| `seed`     | `0`     | Point de départ du tirage                                 |

| Fixture             | DPE           | Audit                                     |
| ------------------- | ------------- | ----------------------------------------- |
| `type`              | `"dpe"`       | `"audit"`                                 |
| `id`                | Numéro du DPE | Numéro de l'Audit, commun à ses logements |
| `version`           | Version ADEME | Version ADEME                             |
| `scenario`, `etape` |               | Logement concerné                         |
| `diagnostic`        | `Diagnostic`  | `Diagnostic`                              |
| `source`            | `DPE`         | `{ audit, logement }`                     |

Un Audit produit une fixture par logement (couple scénario / étape).

### Tirage

À options et corpus identiques, le tirage est le même. Le rang d'une source ne dépend que de son identifiant et de `seed` : compléter le corpus insère des fixtures sans modifier l'ordre des autres. Aucune fixture particulière n'est garantie, le corpus étant régénérable.

### Conversion

| Cas                                                   | Comportement                                         |
| ----------------------------------------------------- | ---------------------------------------------------- |
| Donnée non valide (`ademe-schemas` ou `schemas`)      | Fixture écartée, remplacée par la suivante           |
| XML mal formé, exception du mapper                    | Erreur levée                                         |
| `size` non atteint, ou aucune fixture avec `Infinity` | Erreur levée : compléter le corpus ou réduire `size` |
| `size` négatif ou nul                                 | `RangeError`                                         |

Le taux de conversion relève d'[`ademe-mapper`](../ademe-mapper).

### Durée

| Chargement                  | Durée indicative |
| --------------------------- | ---------------- |
| 100 DPE                     | 3 s              |
| Ensemble des DPE (2 244)    | 35 s             |
| Ensemble des Audits (1 002) | 55 s             |

Un `filter` sélectif convertit et écarte les fixtures intermédiaires. Les fichiers de test étant isolés par Vitest, la durée se paie pour chacun d'eux : charger le minimum utile.

## Dépendances

| Package              | Contrainte                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `schemas`, `ademe-*` | Ne peuvent pas utiliser `fixtures` (cycle) : utiliser [`ademe-fixtures`](../ademe-fixtures) |
| `client`             | Non utilisé ici : il dépend d'`engine`, dont les tests peuvent utiliser `fixtures`          |

## Commandes

```sh
npm run build
npm run check-types
npm run test
```
