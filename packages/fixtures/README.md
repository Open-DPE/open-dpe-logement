# @open-dpe-logement/fixtures

Fixtures de données d'entrée utilisées pour les tests.

## Usage

```ts
import { loadFixtures } from "@open-dpe-logement/fixtures";
import { diagnostic } from "@open-dpe-logement/models";

const fixtures: diagnostic.Diagnostic[] = (await loadFixtures())
    .map((i) => diagnostic.Diagnostic.safeParse(i))
    .filter((i) => i.success)
    .map((i) => i.data)
```

## Commandes

```sh
npm run generate # Génère les fixtures JSON
npm run build
npm run test
```
