# @open-dpe-logement/ademe-fixtures

Fixtures réelles issues de l'[observatoire DPE-Audit](https://observatoire-dpe-audit.ademe.fr/) (ADEME, open data `dpe03existant`) : XML sources versionnés, exposés sous forme d'objets JS (JSON généré via [`ademe-parser`](../ademe-parser)).

> Package privé (`private: true`), jamais publié : données de test uniquement. Chaque consommateur l'ajoute en devDependency (workspace npm).

## Consommateurs

| Package                           | Usage                                                                  |
| --------------------------------- | ---------------------------------------------------------------------- |
| [`ademe-models`](../ademe-models) | Validation de l'ensemble des fixtures par les schémas Zod              |
| [`ademe-mapper`](../ademe-mapper) | Taux de transformation vers le schéma interne + validité du diagnostic |
| [`fixtures`](../fixtures)         | Génération des diagnostics au format interne                           |

## Organisation

```text
data/
├── xml/                       # XML réels, versionnés
│   ├── dpe/<numero_dpe>.xml   # voir data/xml/dpe/README.md
│   └── audit/                 # À venir
└── json/                      # Miroir JSON de xml/, généré au build (gitignoré)
    ├── dpe/<numero_dpe>.json
    └── audit/
```

## Usage

```ts
import { loadDPEFixtures, loadAuditFixtures } from "@open-dpe-logement/ademe-fixtures";

const dpes = await loadDPEFixtures();     // unknown[]
const audits = await loadAuditFixtures(); // unknown[]
```

Les données sont **non typées et non validées** : le consommateur les valide avec le schéma [`ademe-models`](../ademe-models) adapté (`dpe.DPELogementExistant.safeParse(fixture)`).

## Génération

`data/json/` est produit par le build (`tsc` puis `scripts/generate.mjs`) et mis en cache par Turbo (`turbo.json` du package) :

```sh
npm run build --workspace=@open-dpe-logement/ademe-fixtures
```

Les XML sources DOIVENT être compatibles avec les schémas couverts par `ademe-models`, qui le vérifie dans ses propres tests.

## Tests

```sh
npm run test
```

Seul contrat testé : une fixture exposée par XML source.

## Périmètre

- ✅ DPE Logement existant (v2 à v2.6)
- ⏳ Audit
- ❌ DPE Logement neuf
- ❌ DPE Logement tertiaire

## Ajouter une fixture

Voir [`data/xml/dpe/README.md`](./data/xml/dpe/README.md).
