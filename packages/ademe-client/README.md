# @open-dpe-logement/ademe-client

Client HTTP de l'API publique de l'[observatoire DPE-Audit](https://eu1.anypoint.mulesoft.com/exchange/portals/ademe/).

## Installation

```sh
npm i @open-dpe-logement/ademe-client
```

## Usage

```ts
import { fetchDPEAudit } from "@open-dpe-logement/ademe-client";
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { parse } from "@open-dpe-logement/ademe-models";

const res = await fetchDPEAudit("dpe", "2233E1234567A", {
  client_id: "xxxxxxx",
  client_secret: "xxxxxxx",
  timeoutMs: 5000, // optionnel, 5000 par défaut
});

if (res.success) {
  console.log(res.data); // XML brut, sans traitement
} else {
  console.log(res.error); // HttpError { code, status, reason, message }
}
```

## Erreurs

| Code                     | Cas                                       | `status` |
| ------------------------ | ----------------------------------------- | -------- |
| `HTTP_BAD_REQUEST`       | 400                                       | 400      |
| `HTTP_UNAUTHORIZED`      | 401, 403 (identifiants invalides)         | 401, 403 |
| `HTTP_NOT_FOUND`         | 404 (numéro DPE/Audit inconnu)            | 404      |
| `HTTP_TOO_MANY_REQUESTS` | 429 (quota dépassé)                       | 429      |
| `HTTP_SERVER_ERROR`      | 5xx                                       | 5xx      |
| `HTTP_ERROR`             | Tout autre statut non 200                 | statut   |
| `HTTP_TIMEOUT`           | Délai `timeoutMs` dépassé                 | `null`   |
| `HTTP_NETWORK_ERROR`     | Erreur réseau, DNS... (erreur en `cause`) | `null`   |

`reason` et `message` reprennent `errorDetails` lorsque l'API retourne une erreur JSON documentée ; à défaut, `reason` vaut `null` et `message` un aperçu du corps (500 caractères au plus).

## Commandes

```sh
npm run test
npm run build
npm run check-types
npm run test
```
