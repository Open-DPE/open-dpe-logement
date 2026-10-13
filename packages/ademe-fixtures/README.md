# @open-dpe-logement/ademe-fixtures

Fixtures réelles issues de l'[observatoire DPE-Audit](https://observatoire-dpe-audit.ademe.fr/) (ADEME, open data `dpe03existant`) : XML sources versionnés, exposés sous forme d'objets JS (JSON généré via [`ademe-parser`](../ademe-parser)).

> Package privé (`private: true`), jamais publié : données de test uniquement. Chaque consommateur l'ajoute en devDependency (workspace npm).

## Usage

```ts
import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { dpe, audit } from "@open-dpe-logement/ademe-models";

const fixtures: dpe.DPELogementExistant[] = (await loadFixtures("dpe"))
    .map((i) => dpe.DPELogementExistant.safeParse(i))

const fixtures: audit.Audit[] = (await loadFixtures("audit"))
    .map((i) => audit.Audit.safeParse(i))
```

## Commandes

```sh
npm run generate # Génère les fixtures JSON
npm run build
npm run test
```

## Périmètre

- ✅ DPE Logement existant (v2 à v2.6)
- ⏳ Audit
- ❌ DPE Logement neuf
- ❌ DPE Logement tertiaire
