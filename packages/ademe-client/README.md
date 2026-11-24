# @open-dpe-logement/ademe-client

Client HTTP de l'API publique de l'[observatoire DPE-Audit](https://eu1.anypoint.mulesoft.com/exchange/portals/ademe/).

## Installation

```sh
npm i @open-dpe-logement/ademe-client
```

Nécessite Node.js ≥ 18. Package ESM uniquement.

> Usage côté serveur uniquement : `client_secret` ne doit jamais être exposé au navigateur.

## Usage

```ts
import { HttpError, fetchXML } from "@open-dpe-logement/ademe-client";

try {
  const xml = await fetchXML({
    type: "dpe", // "dpe" ou "audit"
    id: "2233E1234567A",
    options: {
      client_id: "xxxxxxx",
      client_secret: "xxxxxxx",
      timeoutMs: 5000, // optionnel, 5000 par défaut
    },
  });
  console.log(xml); // XML brut, sans traitement
} catch (error) {
  if (error instanceof HttpError && error.code === 404) {
    console.log("DPE introuvable");
  } else {
    throw error;
  }
}
```

⚠️ Le parsing du XML relève de `@open-dpe-logement/ademe-parser`.

## Erreurs

`fetchXML` retourne le corps d'une réponse 200, sans en contrôler le contenu, et lève une erreur dans tous les autres cas. `HttpError` correspond à une erreur documentée de l'API ; les autres erreurs sont levées telles quelles.

| Cas                                                 | Erreur                     | Propriétés                                                       |
| --------------------------------------------------- | -------------------------- | ---------------------------------------------------------------- |
| Erreur documentée par l'API                         | `HttpError`                | `code` (`errorDetails.code`), `message` (`errorDetails.message`) |
| Autre réponse en échec (passerelle, redirection...) | `SyntaxError`, `TypeError` | Statut HTTP non disponible                                       |
| Délai `timeoutMs` dépassé                           | `DOMException`             | `name` : `TimeoutError`                                          |
| Erreur réseau, DNS, connexion coupée                | `TypeError`                | `cause` (détail, si disponible)                                  |
| En-tête invalide                                    | `TypeError`                | `message` : peut contenir la valeur de l'identifiant             |
| `timeoutMs` négatif ou non entier                   | `RangeError`               |                                                                  |

Les redirections ne sont pas suivies, pour ne pas transmettre les identifiants à un autre hôte : elles sont traitées comme une réponse en échec. Le délai `timeoutMs` couvre la réponse complète (en-têtes et corps).

Le `message` d'une erreur native ne doit pas être relayé à un client : celui d'un en-tête invalide peut contenir `client_id` ou `client_secret`.

## Commandes

```sh
npm run build
npm run check-types
npm run test
```
