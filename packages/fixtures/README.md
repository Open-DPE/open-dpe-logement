# @open-dpe-logement/fixtures

Fixtures de données d'entrée utilisées pour les tests.

## Usage

```ts
import { loadFixtures } from "@open-dpe-logement/fixtures";
import { diagnosic } from "@open-dpe-logement/models";

const fixtures: diagnosic.Diagnostic[] = (await loadFixtures())
    .map((i) => diagnosic.Diagnostic.safeParse(i))
    .filter((i) => i.success)
    .map((i) => i.data)
```

## Commandes

```sh
npm run generate # Génère les fixtures JSON
npm run build
npm run test
```
