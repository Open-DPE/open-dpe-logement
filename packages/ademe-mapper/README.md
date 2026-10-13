# @open-dpe-logement/ademe-mapper

Conversion des données issues de l'observatoire DPE-Audit.

## Installation

```sh
npm i @open-dpe-logement/ademe-mapper
```

## Usages

```ts
import { mapFromDPE, mapFromAudit } from "@open-dpe-logement/ademe-mapper"

const data = mapFromDPE({/* dpe */})
const data = mapFromAudit({/* audit */}, "0")
```

## Commandes

```sh
npm run test
npm run coverage    # Taux de couverture du mapper
```

## Tests

Tests d'intégration sur le corpus réel [`ademe-fixtures`](../ademe-fixtures), indépendants de son contenu. Pour chaque fixture :

| Version       | Issue attendue                                                                      |
| ------------- | ----------------------------------------------------------------------------------- |
| Non supportée | `SupportError`                                                                      |
| Supportée     | Diagnostic valide (`diagnostic.Diagnostic`) **ou** `MappingError` (incompatibilité) |

Toute autre issue (exception inattendue, diagnostic invalide) fait échouer le test.

## Support

|    XSD     | Support |       Commentaire       |
| :--------: | :-----: | :---------------------: |
|   DPEv1    |   non   |    Version obsolète     |
|   DPEv2    |   non   | Références optionnelles |
|  DPEv2.2   |   oui   |            -            |
|  DPEv2.3   |   oui   |            -            |
|  DPEv2.4   |   oui   |            -            |
|  DPEv2.5   |   oui   |            -            |
|  DPEv2.6   |   oui   |            -            |
| Audit_v2.0 |   oui   |            -            |
| Audit_v2.1 |   oui   |            -            |
| Audit_v2.2 |   oui   |            -            |
| Audit_v2.3 |   oui   |            -            |
| Audit_v2.4 |   oui   |            -            |
| Audit_v2.5 |   oui   |            -            |

## Incompatibilités

Certains jeux de données issus de l'observatoire DPE-Audit ne peuvent pas être reconstitués pour l'une des raisons suivantes :

- Référence manquante ou inconnue ;
