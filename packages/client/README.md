# @open-dpe-logement/client

Point d'entrée unique pour l'essentiel des cas d'usage : récupération d'un DPE ou d'un Audit, conversion en diagnostic, validation, sérialisation et calcul.

## Installation

```sh
npm i @open-dpe-logement/client
```

Nécessite Node.js ≥ 18. Package ESM uniquement.

## Usage

```ts
import { createContext, fetchDPE, mapDPE } from "@open-dpe-logement/client";

const dpe = await fetchDPE("2233E1234567A", { client_id, client_secret }); // DPE de l'observatoire
const diagnostic = mapDPE(dpe); // Diagnostic validé et normalisé

const simulation = createContext(diagnostic);
const etiquette = simulation.evalue("diagnostic . etiquette energie");
const cep = simulation.evalue("diagnostic . cep . m²");
```

⚠️ `fetchDPE` et `fetchAudit` sont réservées au serveur : `client_secret` ne doit jamais être exposé au navigateur. Les autres fonctions s'exécutent dans les deux environnements.

### Audit

Un Audit regroupe plusieurs logements (couples scénario / étape) : un diagnostic par logement. L'état initial porte le scénario `"0"` et l'étape `"0"`.

```ts
import { fetchAudit, mapAudit } from "@open-dpe-logement/client";

const audit = await fetchAudit("A23000000000A", { client_id, client_secret });

const etatInitial = audit.logement_collection.find(
	({ caracteristique_generale: { enum_scenario_id, enum_etape_id } }) =>
		enum_scenario_id === "0" && enum_etape_id === "0",
);

if (etatInitial) {
	const diagnostic = mapAudit(audit, etatInitial);
}
```

La conversion peut échouer pour un logement et réussir pour les autres : traiter l'erreur logement par logement.

### Échange entre serveur et navigateur

Un diagnostic normalisé lie ses entités entre elles : l'échanger au format DTO.

```ts
// Serveur
const body = JSON.stringify(serializeDiagnostic(mapDPE(dpe)));

// Navigateur
const diagnostic = parseDiagnostic(await response.json());
```

## API

| Export                                                                                                                            | Rôle                                                  | Erreurs                                              |
| --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| `fetchDPE(id, options)`                                                                                                           | Récupère un DPE (`DPE`)                               | `HttpError`, `AdemeValidationError`, erreurs natives |
| `fetchAudit(id, options)`                                                                                                         | Récupère un Audit (`Audit`)                           | `HttpError`, `AdemeValidationError`, erreurs natives |
| `mapDPE(dpe)`                                                                                                                     | Convertit un DPE en `Diagnostic`                      | `ValidationError`                                    |
| `mapAudit(audit, logement)`                                                                                                       | Convertit un logement de l'Audit en `Diagnostic`      | `ValidationError`                                    |
| `parseDiagnostic`, `parseDiagnosticDto`                                                                                           | Valident un diagnostic, avec ou sans lier les entités | `ValidationError`                                    |
| `serializeDiagnostic`                                                                                                             | Convertit un `Diagnostic` en `DiagnosticDto`          | `ValidationError`                                    |
| `createContext`                                                                                                                   | Crée une simulation pour une situation et un scénario |                                                      |
| `rules`                                                                                                                           | Registre des règles de calcul et de leurs métadonnées |                                                      |
| `Scenario`                                                                                                                        | Scénarios de calcul                                   |                                                      |
| `batiment`, `chauffage`, `common`, `diagnostic`, `ecs`, `enveloppe`, `generateur`, `production`, `refroidissement`, `ventilation` | Types, gardes et énumérations par domaine             |                                                      |

`logement` doit provenir de `audit.logement_collection` : cette cohérence relève du consommateur.

Les types associés sont exportés : `DPE`, `Audit`, `LogementAudit`, `FetchXMLOptions`, `Diagnostic`, `DiagnosticDto`, `Issue`, `Context`, `Registry`, `Rule`, `RuleDef`, `RuleMeta`, `Scope`.

## Erreurs

| Erreur                 | Signification                                                       | Origine                                                              |
| ---------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `HttpError`            | Erreur documentée de l'API (ex. `code` 404 : ressource introuvable) | [`ademe-client`](../ademe-client)                                    |
| `AdemeValidationError` | Ressource non conforme au schéma ADEME, ou version non supportée    | [`ademe-schemas`](../ademe-schemas)                                  |
| `ValidationError`      | Donnée incompatible avec le schéma Open DPE Logement                | [`schemas`](../schemas)                                              |
| Autres erreurs         | Réseau, délai dépassé, XML mal formé                                | [`ademe-client`](../ademe-client), [`ademe-parser`](../ademe-parser) |

Les deux erreurs de validation portent des `issues` (`{ path, message }`) et ont la même propriété `name` (`ValidationError`) : les distinguer avec `instanceof`.

Le `message` d'une erreur native ne doit pas être relayé à un client : il peut contenir `client_id` ou `client_secret`.

## Périmètre

Les autres cas d'usage relèvent du package concerné.

| Besoin                                      | Package                               |
| ------------------------------------------- | ------------------------------------- |
| XML brut de l'observatoire                  | [`ademe-client`](../ademe-client)     |
| Lecture d'un XML déjà téléchargé            | [`ademe-parser`](../ademe-parser)     |
| Types et gardes par version du schéma ADEME | [`ademe-schemas`](../ademe-schemas)   |
| Conversion sans validation                  | [`ademe-mapper`](../ademe-mapper)     |
| Affichage                                   | [`web-components`](../web-components) |

## Commandes

```sh
npm run build
npm run check-types
npm run test
```

## Tests

Tests sur un échantillon du corpus réel [`ademe-fixtures`](../ademe-fixtures), API simulée.

| Vérification | Attendu                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------- |
| API publique | Liste exacte des exports, chargement dans Node (si le package est compilé)                    |
| Récupération | Ressource demandée, erreurs de l'API, donnée non conforme, XML mal formé                      |
| Conversion   | Diagnostic ou `ValidationError`, logements d'un Audit indépendants                            |
| Parcours     | Récupération, conversion, échange JSON et calcul : même résultat avant et après sérialisation |

La couverture du corpus complet relève d'`ademe-schemas` et d'`ademe-mapper`.
