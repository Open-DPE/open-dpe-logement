# @open-dpe-logement/import

Importation des données issues de l'observatoire DPE-Audit.

## Installation

```sh
npm i @open-dpe-logement/import
```

## Usages

```ts
import { transform, ImportError } from "@open-dpe-logement/import"

const result = transform({ type: "dpe", data: dpe })
const result = transform({ type: "audit", data: audit, scenario: "0" })

if (result.success) console.log(result.data) // Diagnostic validé
else console.log(result.error)               // {ImportError}
```

## Erreurs

| Issue                                                        | Code `ImportError`    | Classe                                                   |
| ------------------------------------------------------------ | --------------------- | -------------------------------------------------------- |
| Version source non supportée (DPE v2/v2.1)                   | `UNSUPPORTED_VERSION` | `ImportError`                                            |
| Scénario absent de l'Audit source                            | `SCENARIO_NOT_FOUND`  | `ImportError`                                            |
| Incompatibilité de la donnée source (référence manquante...) | `MAPPING_ERROR`       | `MappingError` (`path` : chemin XML source, `message`)   |
| Diagnostic produit invalide (bug du mapper)                  | `INVALID_DIAGNOSTIC`  | `ImportError` (`ValidationError` de `models` en `cause`) |

## Commandes

```sh
npm run coverage    # Taux de transformation par version et erreurs les plus fréquentes (coverage-report.json)
npm run test
npm run build
npm run check-types
```

## Tests

Tests d'intégration sur le corpus réel [`ademe-fixtures`](../ademe-fixtures). Pour chaque fixture :

| Version       | Issue attendue                                                                      |
| ------------- | ----------------------------------------------------------------------------------- |
| Non supportée | `UNSUPPORTED_VERSION`                                                               |
| Supportée     | Diagnostic valide (`diagnostic.Diagnostic`) **ou** `MappingError` (incompatibilité) |

Toute autre issue (`INVALID_DIAGNOSTIC`, exception) fait échouer le test.

Seuil de non-régression : chaque version supportée doit atteindre un taux de succès d'au moins 95 % (96 % à 100 % à date).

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

- Référence manquante ou inconnue (mur, générateur, local non chauffé...) ;
- Données XML obsolètes.
