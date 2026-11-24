# @open-dpe-logement/web-components

Librairie de composants web (Web Components) dédiés à l'affichage des données du DPE.

## Installation

```sh
npm i @open-dpe-logement/web-components
```

## Usage

L'import du package enregistre l'ensemble des composants :

```ts
import "@open-dpe-logement/web-components";
```

```html
<open-dpe-logement-etiquette-energie value="C"></open-dpe-logement-etiquette-energie>
<open-dpe-logement-enum name="energie" value="gaz_naturel"></open-dpe-logement-enum>
<open-dpe-logement-performance-mur u="0.28"></open-dpe-logement-performance-mur>
```

Le package nécessite un navigateur : l'import échoue côté serveur (SSR), où `HTMLElement` n'est pas défini.

## Composants

Les balises sont préfixées par `open-dpe-logement-`. Les valeurs attendues sont celles des énumérations de `@open-dpe-logement/schemas`.

| Balise                      | Attributs                                                                                           | Affichage                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `classe-climat`             | `value` (`Etiquette`), `size`                                                                       | Lettre de la classe climat sur sa couleur  |
| `classe-energie`            | `value` (`Etiquette`), `size`                                                                       | Lettre de la classe énergie sur sa couleur |
| `confort-ete`               | `value` (`ConfortEte`)                                                                              | Libellé du confort d'été sur sa couleur    |
| `enum`                      | `name`, `value`                                                                                     | Libellé d'une valeur d'énumération         |
| `etiquette-climat`          | `value` (`Etiquette`)                                                                               | Étiquette climat                           |
| `etiquette-energie`         | `value` (`Etiquette`)                                                                               | Étiquette énergie                          |
| `icon`                      | `name` (`passoire`, `enveloppe`), `size`, `color`                                                   | Icône                                      |
| `icon-confort-ete`          | `value` (`ConfortEte`), `size`, `color`                                                             | Icône du confort d'été                     |
| `icon-energie`              | `value` (`Energie`), `size`, `color`                                                                | Icône de l'énergie                         |
| `icon-etiquette`            | `value` (`Etiquette`), `size`, `color`                                                              | Lettre de l'étiquette                      |
| `icon-usage`                | `value` (`Usage`), `size`, `color`                                                                  | Icône de l'usage                           |
| `performance-enveloppe`     | `ubat`                                                                                              | Ubat sur la couleur de son niveau          |
| `performance-menuiserie`    | `u`                                                                                                 | U sur la couleur de son niveau             |
| `performance-mur`           | `u`                                                                                                 | U sur la couleur de son niveau             |
| `performance-plancher-bas`  | `u`                                                                                                 | U sur la couleur de son niveau             |
| `performance-plancher-haut` | `configuration` (`Configuration`), `u`                                                              | U sur la couleur de son niveau             |
| `repartition-deperditions`  | `dp-murs`, `dp-planchers-bas`, `dp-planchers-hauts`, `dp-baies`, `dp-portes`, `pt`, `dr`, `percent` | Schéma de répartition des déperditions     |

| Attribut           | Format                                                                | Défaut         |
| ------------------ | --------------------------------------------------------------------- | -------------- |
| `size`             | Pixels                                                                | `24`           |
| `color`            | Couleur CSS                                                           | `currentColor` |
| `u`, `ubat`        | W/(m².K), strictement positif                                         | Requis         |
| `dp-*`, `pt`, `dr` | W/K, ou % si `percent` ; supérieur ou égal à 0                        | Requis         |
| `percent`          | Booléen : change l'unité affichée, les valeurs doivent déjà être en % | Absent         |

### Valeurs non exploitables

Une valeur absente, inconnue ou invalide n'affiche aucune donnée. Une donnée manquante n'est jamais affichée comme un zéro. Exception : `enum` affiche `-` si `value` est vide ou vaut `null` ou `undefined`.

### Niveaux de performance

Seuils de l'arrêté du 31 mars 2021, annexe 8 (§ 1.3 et 2.3), en W/(m².K) :

| Composant                                | Très bonne | Bonne  | Moyenne | Insuffisante |
| ---------------------------------------- | ---------- | ------ | ------- | ------------ |
| `performance-enveloppe`                  | ≤ 0,45     | ≤ 0,65 | ≤ 0,85  | > 0,85       |
| `performance-mur`                        | < 0,30     | < 0,45 | < 0,65  | ≥ 0,65       |
| `performance-plancher-bas`               | < 0,25     | < 0,45 | < 0,65  | ≥ 0,65       |
| `performance-plancher-haut` (`plancher`) | < 0,15     | < 0,20 | < 0,30  | ≥ 0,30       |
| `performance-plancher-haut` (`rampants`) | < 0,18     | < 0,25 | < 0,30  | ≥ 0,30       |
| `performance-plancher-haut` (`terrasse`) | < 0,25     | < 0,30 | < 0,35  | ≥ 0,35       |
| `performance-menuiserie`                 | < 1,6      | < 2,2  | < 3     | ≥ 3          |

### Énumérations

Chaque énumération de `@open-dpe-logement/schemas` a un `name` (exhaustivité vérifiée par les tests). Une énumération dérivée, sous-ensemble d'une autre (ex. `generateur.EnergieGenerateur`), utilise le `name` de son énumération parente. Format : `domaine:entité:énumération`, sans répéter le nom du domaine ou de l'entité ; les énumérations de `common` n'ont pas de préfixe. Les `name` font partie de l'API publique : en renommer ou en retirer un est un changement majeur.

| Énumération (`schemas`)                             | `name`                                          |
| --------------------------------------------------- | ----------------------------------------------- |
| `batiment.CodeDepartement`                          | `batiment:code-departement`                     |
| `batiment.TypeBatiment`                             | `batiment:type`                                 |
| `batiment.appartement.Position`                     | `batiment:appartement:position`                 |
| `batiment.appartement.Typologie`                    | `batiment:appartement:typologie`                |
| `chauffage.TauxCharge`                              | `chauffage:taux-charge`                         |
| `chauffage.TypeChauffage`                           | `chauffage:type`                                |
| `chauffage.emetteur.TemperatureDistribution`        | `chauffage:emetteur:temperature-distribution`   |
| `chauffage.emetteur.TypeEmetteur`                   | `chauffage:emetteur:type`                       |
| `chauffage.installation.TypeProgrammation`          | `chauffage:installation:type-programmation`     |
| `chauffage.installation.TypeRegulation`             | `chauffage:installation:type-regulation`        |
| `chauffage.installation.UsageSolaire`               | `chauffage:installation:usage-solaire`          |
| `chauffage.systeme.Role`                            | `chauffage:systeme:role`                        |
| `chauffage.systeme.TypeDistribution`                | `chauffage:systeme:type-distribution`           |
| `chauffage.systeme.TypeEmission`                    | `chauffage:systeme:type-emission`               |
| `common.Energie`                                    | `energie`                                       |
| `common.Mois`                                       | `mois`                                          |
| `common.Scenario`                                   | `scenario`                                      |
| `common.Usage`                                      | `usage`                                         |
| `common.UsageElectricite`                           | `usage-electricite`                             |
| `common.ZoneClimatique`                             | `zone-climatique`                               |
| `diagnostic.Etiquette`                              | `diagnostic:etiquette`                          |
| `diagnostic.Methode`                                | `diagnostic:methode`                            |
| `ecs.installation.UsageSolaire`                     | `ecs:installation:usage-solaire`                |
| `ecs.systeme.Bouclage`                              | `ecs:systeme:bouclage`                          |
| `enveloppe.ConfortEte`                              | `enveloppe:confort-ete`                         |
| `enveloppe.Inertie`                                 | `enveloppe:inertie`                             |
| `enveloppe.baie.NatureLameAir`                      | `enveloppe:baie:nature-lame-air`                |
| `enveloppe.baie.TypeBaie`                           | `enveloppe:baie:type`                           |
| `enveloppe.baie.TypeFermeture`                      | `enveloppe:baie:type-fermeture`                 |
| `enveloppe.baie.TypeSurvitrage`                     | `enveloppe:baie:type-survitrage`                |
| `enveloppe.localNonChauffe.TypeLocalNonChauffe`     | `enveloppe:local-non-chauffe:type`              |
| `enveloppe.masque.SecteurOrientation`               | `enveloppe:masque:secteur-orientation`          |
| `enveloppe.masque.TypeMasque`                       | `enveloppe:masque:type`                         |
| `enveloppe.mur.Doublage`                            | `enveloppe:mur:doublage`                        |
| `enveloppe.mur.Materiau`                            | `enveloppe:mur:materiau`                        |
| `enveloppe.paroi.Inertie`                           | `enveloppe:paroi:inertie`                       |
| `enveloppe.paroi.MateriauMenuiserie`                | `enveloppe:paroi:materiau-menuiserie`           |
| `enveloppe.paroi.Mitoyennete`                       | `enveloppe:paroi:mitoyennete`                   |
| `enveloppe.paroi.Orientation`                       | `enveloppe:paroi:orientation`                   |
| `enveloppe.paroi.TypeIsolation`                     | `enveloppe:paroi:type-isolation`                |
| `enveloppe.paroi.TypeParoi`                         | `enveloppe:paroi:type`                          |
| `enveloppe.paroi.TypePose`                          | `enveloppe:paroi:type-pose`                     |
| `enveloppe.paroi.TypeVitrage`                       | `enveloppe:paroi:type-vitrage`                  |
| `enveloppe.plancherBas.TypePlancherBas`             | `enveloppe:plancher-bas:type`                   |
| `enveloppe.plancherHaut.Configuration`              | `enveloppe:plancher-haut:configuration`         |
| `enveloppe.plancherHaut.TypePlancherHaut`           | `enveloppe:plancher-haut:type`                  |
| `enveloppe.pontThermique.TypePontThermique`         | `enveloppe:pont-thermique:type`                 |
| `enveloppe.porte.MateriauMenuiserie`                | `enveloppe:paroi:materiau-menuiserie`           |
| `enveloppe.porte.TypeVitrage`                       | `enveloppe:paroi:type-vitrage`                  |
| `generateur.BienergieGenerateur`                    | `energie`                                       |
| `generateur.EnergieGenerateur`                      | `energie`                                       |
| `generateur.Label`                                  | `generateur:label`                              |
| `generateur.LabelChauffage`                         | `generateur:label`                              |
| `generateur.LabelEcs`                               | `generateur:label`                              |
| `generateur.ModeCombustion`                         | `generateur:mode-combustion`                    |
| `generateur.TypeGenerateur`                         | `generateur:type`                               |
| `generateur.TypeGenerateurChauffage`                | `generateur:type`                               |
| `generateur.TypeGenerateurEcs`                      | `generateur:type`                               |
| `generateur.TypeGenerateurRefroidissement`          | `generateur:type`                               |
| `production.panneauPhotovoltaique.Orientation`      | `production:panneau-photovoltaique:orientation` |
| `ventilation.installation.TypeVentilation`          | `ventilation:installation:type`                 |
| `ventilation.installation.TypeVentilationMecanique` | `ventilation:installation:type`                 |
| `ventilation.installation.TypeVentilationNaturelle` | `ventilation:installation:type`                 |

## Commandes

| Commande              | Effet                                        |
| --------------------- | -------------------------------------------- |
| `npm run build`       | Compile `src/` → `dist/` (types + JS, `tsc`) |
| `npm run check-types` | Vérification TypeScript sans émission        |
| `npm test`            | Lance la suite de tests                      |

## Organisation

```text
/src
├── <component>/
│   └── index.ts
├── shared/
│   ├── colors.ts                   # Palettes
│   └── components.ts               # Classes de base et lecture des attributs
└── index.ts                        # Point d'entrée
```
