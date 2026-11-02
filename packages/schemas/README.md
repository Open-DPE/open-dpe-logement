# @open-dpe-logement/schemas

Schémas de données publiques DPE Logement : validation et normalisation d'un diagnostic.

## Installation

```sh
npm i @open-dpe-logement/schemas
```

## Usage

```ts
import { parse, ValidationError } from "@open-dpe-logement/schemas";

const result = parse(data); // data: unknown

if (result.success) {
	console.log(result.data.batiment.type); // Diagnostic validé et normalisé
} else if (result.error instanceof ValidationError) {
	console.log(result.error.issues); // Issues de structure et de règles métier
}
```

`parse` ne lève jamais d'exception sur une donnée invalide : le résultat est un `Result<Diagnostic>` (`@open-dpe-logement/common`).

## Validation

La validation s'effectue en deux temps :

| Étape         | Contrôle                                                                 | Issues                                                       |
| ------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Structure     | Types, énumérations, bornes, champs requis                               | Issues Zod natives (`invalid_type`, `too_small`...)          |
| Règles métier | Cohérence des années, unicité et existence des références, compatibilité | Issues `custom`, code métier dans `params.code` (ci-dessous) |

Les règles métier ne sont évaluées que si la structure est valide. Elles sont alors toutes évaluées en une passe : chaque issue est remontée, même lorsque plusieurs domaines sont en erreur.

| `params.code`   | Cas                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------- |
| `NOT_FOUND`     | Référence inconnue (local non chauffé, paroi, mur, baie, générateur, émetteur)               |
| `UNPROCESSABLE` | Règle métier non respectée (année incohérente, référence dupliquée, générateur incompatible) |

## Normalisation

| Donnée              | Normalisation                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Références          | Espaces de bord retirés, minuscules, espaces internes multiples réduits à un seul                                             |
| Références internes | Chaque `reference_xxx` est conservée et l'entité référencée est liée (ex. `position.local_non_chauffe`, `systeme.generateur`) |
| Générateurs         | Les générateurs référencés par aucun système sont retirés                                                                     |

Les entités liées sont partagées et non dupliquées : `pont_thermique.mur` est le même objet que l'élément de `enveloppe.murs`.

## API

Chaque domaine est exposé sous un espace de noms qui regroupe ses types, ses gardes de type (`isXxx`) et ses énumérations (`enums`).

```ts
import { enveloppe, chauffage } from "@open-dpe-logement/schemas";

const murs: enveloppe.Mur[] = diagnostic.enveloppe.murs;

enveloppe.enums.mitoyennete.local_non_chauffe; // "local_non_chauffe"

const centraux = diagnostic.chauffage.installations
	.flatMap((installation) => installation.systemes)
	.filter(chauffage.isSystemeCentral);
```

| Espace de noms    | Contenu                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------- |
| `diagnostic`      | `Diagnostic`, générateurs                                                               |
| `batiment`        | Bâtiment, maison, immeuble, appartements visités                                        |
| `enveloppe`       | Niveaux, locaux non chauffés, murs, planchers, baies, portes, masques, ponts thermiques |
| `chauffage`       | Émetteurs, cascades, installations, systèmes                                            |
| `ecs`             | Installations, systèmes                                                                 |
| `refroidissement` | Installations, systèmes                                                                 |
| `ventilation`     | Installations                                                                           |
| `production`      | Panneaux photovoltaïques                                                                |

Les schémas Zod sont internes et ne font pas partie de l'API publique.

## Commandes

```sh
npm run build
npm run check-types
npm run test
```
