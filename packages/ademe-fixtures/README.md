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
import { parse } from "@open-dpe-logement/ademe-schemas";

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
npm run load  # Crée des fixtures depuis l'open data de l'ADEME
npm run clear # Supprime les fixtures locales (data/dpe et data/audit)
```

## Charger des fixtures

```sh
npm run load -- --type=dpe --size=1000 --qs="version_dpe:(2.6 OR 2.5)"
```

| Argument                         | Défaut                                   | Description                                                         |
| -------------------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| `--type`                         | `dpe`                                    | `dpe` ou `audit`                                                    |
| `--size`                         | `1`                                      | Nombre de fixtures à créer (10 000 au plus)                         |
| `--qs`                           | `version_dpe:>=2` (DPE), aucun (audit)   | Filtre open data ; remplace entièrement le filtre par défaut        |
| `--seed`                         | Aléatoire                                | Point de départ du tirage, entier de 0 à 999 999                    |
| `--dry-run`                      | Non                                      | Affiche le pool sans rien télécharger                               |
| `--client_id`, `--client_secret` | `ADEME_CLIENT_ID`, `ADEME_CLIENT_SECRET` | Identifiants de l'API ADEME, lus dans le fichier `.env` à la racine |

`ademe-client` doit être compilé (`npx turbo build --filter=@open-dpe-logement/ademe-client`). Le fichier `.env` est lu à partir de Node.js 20.12.

1. **Pool** : numéros tirés aléatoirement dans l'open data selon `--type`, `--size` et `--qs`, avec 20 % de réserve. Les fixtures présentes sont exclues.
2. **Téléchargement** : XML bruts de l'API ADEME. Une ressource indisponible est remplacée par la réserve.

La stratégie d'échantillonnage relève du consommateur. Les chargements se cumulent : un cas rare demande un `--qs` dédié.

```sh
npm run load -- --size=900
npm run load -- --size=50 --qs="type_energie_principale_chauffage:Charbon AND version_dpe:>=2"
```

| `--type` | Jeu de données                                                            | Particularités                                                                  |
| -------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `dpe`    | [`dpe03existant`](https://data.ademe.fr/datasets/dpe03existant/api-doc)   | Les versions 1 et 1.1, non supportées, sont publiées                            |
| `audit`  | [`audit-opendata`](https://data.ademe.fr/datasets/audit-opendata/api-doc) | Audit complet, quels que soient l'étape et le scénario ; aucun champ de version |

À graine, filtre et corpus présent identiques, le tirage est le même tant que l'open data n'est pas mis à jour.

### Quotas

L'API ADEME admet 100 requêtes par seconde, 1 000 par minute et 10 000 par jour. Les deux premiers sont respectés automatiquement. Le quota journalier ne l'est que pour un même chargement : les chargements précédents de la journée ne sont pas décomptés.

Un chargement interrompu (quota, identifiants refusés, API indisponible) conserve les fixtures créées : le relancer pour le nombre restant.
