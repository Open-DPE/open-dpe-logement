# @open-dpe-logement/ademe-fixtures

Fixtures réelles issues de l'[observatoire DPE-Audit](https://observatoire-dpe-audit.ademe.fr/) (ADEME, open data `dpe03existant`)

## Installation

> Package privé (`private: true`) pour la réalisation des tests uniquement.

```sh
npm i -D @open-dpe-logement/ademe-fixtures
```

## Usage

```ts
import { loadFixtures } from "@open-dpe-logement/ademe-fixtures";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { parse } from "@open-dpe-logement/ademe-models";

const fixtures = (await loadFixtures("dpe"))
    .map((fixture) => ({ ...fixture, data: parseXML(fixture.xml) }))
    .map((fixture) => ({ ...fixture, data: parse("dpe", fixture.data) }))
const fixtures = (await loadFixtures("audit"))
    .map((fixture) => ({ ...fixture, data: parseXML(fixture.xml) }))
    .map((fixture) => ({ ...fixture, data: parse("audit", fixture.data) }))
```

## Commandes

```sh
npm run build
npm run test
```

## Ajouter une fixture

Déposer le fichier XML brut dans `data/dpe/` ou `data/audit/`.
