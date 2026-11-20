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

### Sérialisation

```ts
import {
	parse,
	serialize,
	type DiagnosticData,
} from "@open-dpe-logement/schemas";

const data: DiagnosticData = serialize(diagnostic); // Diagnostic normalisé -> format d'échange
const json = JSON.stringify(data);
```

`serialize` est l'inverse de `parse` : les entités liées sont retirées, seules les références (`reference_xxx`) sont conservées. Le résultat est une donnée d'entrée valide de `parse`. `serialize` lève une `ZodError` si le diagnostic a été modifié et n'est plus valide.

## Validation

La validation s'effectue en deux temps :

| Étape         | Contrôle                                                                 | Issues                                                       |
| ------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Structure     | Types, énumérations, bornes, champs requis                               | Issues Zod natives (`invalid_type`, `too_small`...)          |
| Règles métier | Cohérence des années, unicité et existence des références, compatibilité | Issues `custom`, code métier dans `params.code` (ci-dessous) |

Les chemins des issues (`path`) partent de la racine de la donnée, pour les deux étapes. Les références sont uniques au sein de leur collection ; celles des systèmes, au sein de leur domaine (toutes installations confondues). Les règles métier ne sont évaluées que si la structure est valide. Elles sont alors toutes évaluées en une passe : chaque issue est remontée, même lorsque plusieurs domaines sont en erreur.

| `params.code`   | Cas                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------- |
| `NOT_FOUND`     | Référence inconnue (local non chauffé, paroi, mur, baie, générateur, émetteur)               |
| `UNPROCESSABLE` | Règle métier non respectée (année incohérente, référence dupliquée, générateur incompatible) |

Les codes sont exportés par `ISSUE_CODES` (type `IssueCode`) :

```ts
import { ISSUE_CODES, ValidationError } from "@open-dpe-logement/schemas";

const introuvables = error.issues.filter(
	(issue) =>
		issue.code === "custom" && issue.params?.code === ISSUE_CODES.NOT_FOUND,
);
```

## Normalisation

| Donnée              | Normalisation                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Références          | Espaces de bord retirés, minuscules, espaces internes multiples réduits à un seul                                             |
| Références internes | Chaque `reference_xxx` est conservée et l'entité référencée est liée (ex. `position.local_non_chauffe`, `systeme.generateur`) |
| Générateurs         | Tous les générateurs sont conservés, y compris ceux qu'aucun système ne référence                                             |
| Parois déperditives | Discriminant `_kind` (`TypeParoi`) ajouté à chaque mur, plancher, baie et porte : union `enveloppe.paroi.Paroi`, gardes `isXxx` |

Le discriminant `_kind` n'existe que dans le diagnostic normalisé : ignoré en entrée de `parse`, retiré par `serialize`.

Les entités liées sont partagées et non dupliquées : `pont_thermique.mur` est le même objet que l'élément de `enveloppe.murs`.

## API

L'API est namespacée par domaine, puis par entité. Chaque domaine expose les types de son entité racine (ex. `enveloppe.Enveloppe`) et un espace de noms par entité. Chaque entité regroupe :

| Export         | Contenu                                                           |
| -------------- | ----------------------------------------------------------------- |
| Types          | Entité normalisée (`Mur`), variantes (`Maison`, `SystemeCentral`) |
| Types `Schema` | Format d'entrée de l'entité, références non liées (`MurSchema`)   |
| Gardes         | Fonctions `isXxx` de discrimination des variantes                 |
| Énumérations   | Objet de valeurs homonyme de son type (`TypeBatiment`)            |

Une énumération est un objet métier pur, sans Zod : le même identifiant désigne la valeur (`TypeBatiment.maison`) et le type (`TypeBatiment`, union de ses valeurs).

```ts
import { batiment, enveloppe, chauffage } from "@open-dpe-logement/schemas";

const murs: enveloppe.mur.Mur[] = diagnostic.enveloppe.murs;

const type: batiment.TypeBatiment = batiment.TypeBatiment.maison; // "maison"

const centraux = diagnostic.chauffage.installations
	.flatMap((installation) => installation.systemes)
	.filter(chauffage.systeme.isSystemeCentral);
```

| Domaine           | Entités                                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `diagnostic`      | `generateur`                                                                                                                                                    |
| `batiment`        | `appartement` (bâtiment, maison et immeuble à la racine du domaine)                                                                                             |
| `enveloppe`       | `baie`, `localNonChauffe` (`baie`, `paroi`), `masque`, `mur`, `niveau`, `paroi` (définitions communes), `plancherBas`, `plancherHaut`, `pontThermique`, `porte` |
| `chauffage`       | `cascade`, `emetteur`, `installation`, `systeme`                                                                                                                |
| `ecs`             | `installation`, `systeme`                                                                                                                                       |
| `refroidissement` | `installation`, `systeme`                                                                                                                                       |
| `ventilation`     | `installation`                                                                                                                                                  |
| `production`      | `panneauPhotovoltaique`                                                                                                                                         |

Les schémas Zod et les fonctions de normalisation sont internes et ne font pas partie de l'API publique.

### Imports

Chaque domaine et chaque entité est importable directement par un sous-chemin, en kebab-case :

```ts
import { TypeVentilation } from "@open-dpe-logement/schemas/ventilation/installation";
import { isMaison } from "@open-dpe-logement/schemas/batiment";
import type { Baie } from "@open-dpe-logement/schemas/enveloppe/local-non-chauffe/baie";
```

| Sous-chemin                                     | Namespace équivalent               |
| ----------------------------------------------- | ---------------------------------- |
| `.../schemas/<domaine>`                         | `<domaine>`                        |
| `.../schemas/<domaine>/<entite>`                | `<domaine>.<entite>`               |
| `.../schemas/enveloppe/local-non-chauffe/baie`  | `enveloppe.localNonChauffe.baie`   |
| `.../schemas/production/panneau-photovoltaique` | `production.panneauPhotovoltaique` |

La liste des sous-chemins est déclarée explicitement dans `exports` (`package.json`) : c'est le contrat public du package. Tout autre chemin est inaccessible (`ERR_PACKAGE_PATH_NOT_EXPORTED`). Ajouter un sous-chemin est une évolution mineure ; en retirer ou en renommer un est un changement cassant.

Les sous-chemins nécessitent `moduleResolution` à `bundler`, `node16` ou `nodenext`. La résolution `node` (node10) n'est pas supportée.

## Commandes

```sh
npm run build
npm run check-types
npm run test
```

## Todo

- [ ] Assert : référence unique pour toutes les entités
- [ ] Assert : relation one to one bidirectionnelle
