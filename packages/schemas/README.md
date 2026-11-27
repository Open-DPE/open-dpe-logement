# @open-dpe-logement/schemas

Schémas de données publiques DPE Logement : validation et normalisation d'un diagnostic.

## Installation

```sh
npm i @open-dpe-logement/schemas
```

## Usage

```ts
import { parseDiagnostic, ValidationError } from "@open-dpe-logement/schemas";

try {
	const diagnostic = parseDiagnostic(data); // data: unknown
	console.log(diagnostic.batiment.type); // Diagnostic validé et normalisé
} catch (error) {
	if (error instanceof ValidationError) {
		console.log(error.issues); // Issues de structure et de règles métier
	} else {
		throw error;
	}
}
```

| Fonction              | Entrée       | Retour                                                    |
| --------------------- | ------------ | --------------------------------------------------------- |
| `parseDiagnostic`     | `unknown`    | `Diagnostic` : donnée validée, entités liées (normalisée) |
| `parseDiagnosticDto`  | `unknown`    | `DiagnosticDto` : donnée validée, références non liées    |
| `serializeDiagnostic` | `Diagnostic` | `DiagnosticDto` : donnée d'échange, sérialisable en JSON  |

Les trois fonctions lèvent une `ValidationError` si la donnée n'est pas valide. `parseDiagnostic` et `parseDiagnosticDto` appliquent les mêmes contrôles.

### Sérialisation

```ts
import {
	serializeDiagnostic,
	type DiagnosticDto,
} from "@open-dpe-logement/schemas";

const data: DiagnosticDto = serializeDiagnostic(diagnostic); // Diagnostic normalisé -> DTO
const json = JSON.stringify(data);
```

`serializeDiagnostic` est l'inverse de `parseDiagnostic` : les entités liées sont retirées, seules les références (`reference_xxx`) sont conservées. Le résultat est une donnée d'entrée valide de `parseDiagnostic`.

### Validation d'une entité

Chaque domaine et chaque entité exposent une fonction `parseXxxDto`, qui valide l'entité seule et retourne son DTO :

```ts
import { ventilation } from "@open-dpe-logement/schemas";

const data = ventilation.parseVentilationDto(value); // VentilationDto
const installation = ventilation.installation.parseInstallationDto(value); // InstallationDto
```

| Contrôle                                                          | `parseXxxDto` | `parseDiagnostic` |
| ----------------------------------------------------------------- | :-----------: | :---------------: |
| Structure                                                         |       ✅       |         ✅         |
| Règles propres à l'entité (ex. unicité des références)            |       ✅       |         ✅         |
| Règles qui dépendent du reste du diagnostic (années, références…) |       ❌       |         ✅         |

Le nom `parseXxx` est réservé à la donnée normalisée, aux entités liées (`parseDiagnostic`) : une entité seule ne peut pas être liée aux entités qu'elle référence. Les chemins des issues sont relatifs à l'entité validée.

| Domaine           | Fonctions                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `batiment`        | `parseBatimentDto`, `appartement.parseAppartementDto`                                                                                                                                                                                                                                                                                                                      |
| `chauffage`       | `parseChauffageDto`, `cascade.parseCascadeDto`, `emetteur.parseEmetteurDto`, `installation.parseInstallationDto`, `systeme.parseSystemeDto`                                                                                                                                                                                                                                |
| `ecs`             | `parseEcsDto`, `installation.parseInstallationDto`, `systeme.parseSystemeDto`                                                                                                                                                                                                                                                                                              |
| `enveloppe`       | `parseEnveloppeDto`, `baie.parseBaieDto`, `localNonChauffe.parseLocalNonChauffeDto`, `localNonChauffe.baie.parseBaieDto`, `localNonChauffe.paroi.parseParoiDto`, `masque.parseMasqueDto`, `mur.parseMurDto`, `niveau.parseNiveauDto`, `plancherBas.parsePlancherBasDto`, `plancherHaut.parsePlancherHautDto`, `pontThermique.parsePontThermiqueDto`, `porte.parsePorteDto` |
| `generateur`      | `parseGenerateurDto`                                                                                                                                                                                                                                                                                                                                                       |
| `production`      | `parseProductionDto`, `panneauPhotovoltaique.parsePanneauPhotovoltaiqueDto`                                                                                                                                                                                                                                                                                                |
| `refroidissement` | `parseRefroidissementDto`, `installation.parseInstallationDto`, `systeme.parseSystemeDto`                                                                                                                                                                                                                                                                                  |
| `ventilation`     | `parseVentilationDto`, `installation.parseInstallationDto`                                                                                                                                                                                                                                                                                                                 |

Une règle est portée par la plus petite entité qui contient toutes ses données :

| Entité               | Règles propres                                                                                                                                                        |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chaque collection    | Références uniques (systèmes : au sein de leur installation)                                                                                                          |
| `batiment`           | Code INSEE d'un département métropolitain, année de rénovation postérieure à la construction                                                                          |
| `chauffage`          | Émetteurs des systèmes existants                                                                                                                                      |
| `chauffage.cascade`  | Générateurs cités une seule fois                                                                                                                                      |
| `chauffage.systeme`  | Émetteurs desservis une seule fois                                                                                                                                    |
| `enveloppe`          | Locaux non chauffés des parois, baies associées (existantes et réciproques), murs et parois des ponts thermiques existants                                            |
| Mur, plancher        | Années de rénovation et d'isolation postérieures à la construction de la paroi                                                                                        |
| Baie                 | Baie associée distincte de la baie                                                                                                                                    |
| Porte                | Surface vitrée inférieure ou égale à 60 % de la surface de la porte                                                                                                   |
| Local non chauffé    | Au moins une paroi ou une baie ; espace tampon solarisé avec une baie verticale donnant sur l'extérieur                                                               |
| Racine du diagnostic | Date d'établissement postérieure à la visite, années comparées à la construction du bâtiment et à la visite, générateurs référencés (existence, usage, compatibilité) |

## Validation

La validation s'effectue en deux temps :

| Étape         | Contrôle                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------- |
| Structure     | Types, énumérations, bornes, champs requis, règles propres à l'entité                         |
| Règles métier | Règles qui dépendent du reste du diagnostic : années, existence des références, compatibilité |

| Règle                                                           | Emplacement                   | Documentation                                        |
| --------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------- |
| Propre à l'entité (ex. unicité des références d'une collection) | Schéma (`superRefine`)        | `description` du schéma, reprise dans le JSON Schema |
| Dépend du reste du diagnostic                                   | Fonction `parseXxx` (interne) | Annotations `@assert`                                |

| Cas                                   | Règles métier                                                                                                     |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Structure valide                      | Évaluées en une passe, sur tous les domaines                                                                      |
| Type ou énumération invalide          | Non évaluées                                                                                                      |
| Valeur hors bornes ou format invalide | Évaluées : une issue peut découler de la valeur invalide (ex. référence vide, donc non trouvée)                   |
| Référence non trouvée                 | Les règles qui dépendent de l'entité référencée ne sont pas évaluées (ex. émetteurs d'un système sans générateur) |

Les références sont uniques au sein de leur collection : celles des systèmes, au sein de leur installation.

### Erreurs

| `ValidationError` | Contenu                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| `issues`          | Liste `{ path, message }` : chemin depuis la racine de la donnée, pour les deux étapes, et message |
| `cause`           | `ZodError` d'origine                                                                               |

Le message d'une règle métier est en français et décrit le défaut constaté (ex. `référence non trouvée`). Celui d'une issue de structure est le message Zod natif. Les messages ne font pas partie du contrat public.

## Normalisation

| Donnée              | Normalisation                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Références          | Espaces de bord retirés, minuscules, espaces internes multiples réduits à un seul                                               |
| Références internes | Chaque `reference_xxx` est conservée et l'entité référencée est liée (ex. `position.local_non_chauffe`, `systeme.generateur`)   |
| Générateurs         | Tous les générateurs sont conservés, y compris ceux qu'aucun système ne référence                                               |
| Parois déperditives | Discriminant `_kind` (`TypeParoi`) ajouté à chaque mur, plancher, baie et porte : union `enveloppe.paroi.Paroi`, gardes `isXxx` |

Le discriminant `_kind` n'existe que dans le diagnostic normalisé : ignoré en entrée de `parseDiagnostic`, retiré par `serializeDiagnostic`.

Les entités liées sont partagées et non dupliquées : `pont_thermique.mur` est le même objet que l'élément de `enveloppe.murs`.

## API

L'API est namespacée par domaine, puis par entité. Chaque domaine expose les types de son entité racine (ex. `enveloppe.Enveloppe`) et un espace de noms par entité. Chaque entité regroupe :

| Export       | Contenu                                                           |
| ------------ | ----------------------------------------------------------------- |
| Types        | Entité normalisée (`Mur`), variantes (`Maison`, `SystemeCentral`) |
| Types `Dto`  | Format d'échange de l'entité, références non liées (`MurDto`)     |
| Gardes       | Fonctions `isXxx` de discrimination des variantes, métier et DTO  |
| Validation   | Fonction `parseXxxDto` de l'entité seule (principales entités)    |
| Énumérations | Objet de valeurs homonyme de son type (`TypeBatiment`)            |

Une énumération est un objet métier pur, sans Zod : le même identifiant désigne la valeur (`TypeBatiment.maison`) et le type (`TypeBatiment`, union de ses valeurs).

```ts
import { batiment, enveloppe, chauffage } from "@open-dpe-logement/schemas";

const murs: enveloppe.mur.Mur[] = diagnostic.enveloppe.murs;

const type: batiment.TypeBatiment = batiment.TypeBatiment.maison; // "maison"

const centraux = diagnostic.chauffage.installations
	.flatMap((installation) => installation.systemes)
	.filter(chauffage.systeme.isSystemeCentral);
```

Une garde s'applique à l'entité normalisée comme à son DTO. Passée à `filter`, elle type une collection d'entités normalisées ; pour une collection de DTO, l'appeler dans une condition. Les gardes d'`enveloppe.paroi`, fondées sur `_kind`, ne s'appliquent qu'aux entités normalisées.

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

- [ ] Implémenter la validation de l'adresse depuis la Base Adresse Nationale après vérification de son impact sur le taux de couveture des données ADEME.
