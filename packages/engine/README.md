# @open-dpe-logement/engine

Moteur de calcul 3CL-DPE 2021.

## Installation

```sh
npm i @open-dpe-logement/engine
```

## Usage

```ts
import { parseDiagnostic } from "@open-dpe-logement/schemas";
import { Scenario, createContext, rules } from "@open-dpe-logement/engine";

const diagnostic = parseDiagnostic(data); // Diagnostic validé et normalisé (ValidationError sinon)

const simulation = createContext(diagnostic); // Scénario conventionnel
const depensier = createContext(diagnostic, Scenario.depensier);

for (const installation of diagnostic.ventilation.installations) {
  simulation.evalue("ventilation . installation . cef", installation);
  // Règle restreinte à une variante : vérifier l'applicabilité avant d'évaluer
  if (
    simulation.applicable(
      "ventilation . installation . pvent moy",
      installation,
    )
  )
    simulation.evalue("ventilation . installation . pvent moy", installation);
  rules["ventilation . installation . cef"]; // Métadonnées : titre, unité, sources
}
```

## Support

- ✅ Maison
- ⚠️ Appartement - Expérimental
- ⚠️ Immeuble - Expérimental

## API publique

Le moteur est la source de vérité unique sur la manière de consulter les données calculées. Ces données ne sont pas persistées (diagnostic dynamique) : elles ne sont pas décrites par `@open-dpe-logement/schemas`, qui ne porte que les données d'entrée.

| Export          | Rôle                                                                           |
| --------------- | ------------------------------------------------------------------------------ |
| `createContext` | Crée une simulation pour une situation et un scénario (`evalue`, `applicable`) |
| `rules`         | Registre de l'ensemble des règles et de leurs métadonnées                      |
| `Scenario`      | Scénarios de calcul (`conventionnel`, `depensier`)                             |

### Règles

- **Toutes les règles sont publiques** (principe de transparence) : leur nom fait partie de l'API. Renommer une règle ou modifier le type de sa valeur est un changement majeur.
- Une règle `prive` n'est pas masquée : c'est une fonction anonyme, ni mise en cache ni journalisée.
- Une règle déclare sa `formule` et, si elle ne s'applique qu'à une partie des situations ou des entités, sa `condition`.

### Applicabilité

| Fonction du contexte        | Rôle                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `applicable(règle, scope?)` | Vrai si la règle ne déclare pas de condition ou si elle est remplie. Restreint le type du scope à celui de la formule |
| `evalue(règle, scope?)`     | Valeur de la règle. Lève une erreur si la règle n'est pas applicable                                                  |

La condition reçoit le contexte : elle peut dépendre du scope comme de la situation (ex. méthode du diagnostic).

### Valeurs non applicables

Une règle restreinte à une partie des situations ou des entités déclare une `condition`. Hors de ce périmètre, elle n'a pas de valeur : `applicable` le signale et `evalue` lève une erreur. Une règle applicable peut, elle, retourner `null`.

### Simulations

- Créer une simulation (`createContext`) par situation et par scénario : les valeurs calculées sont mises en cache pour la durée de la simulation.
- Le `scope` passé à `evalue` doit être une entité de la situation de la simulation (même diagnostic normalisé). Le cache étant indexé par règle et par scope, une entité d'une autre situation produit des résultats incohérents. Cette cohérence relève du consommateur.

## Points de contrôle

Données comparées par `npm run calcule` ([`scripts/controles.mjs`](./scripts/controles.mjs)).

| Règle                                              | XPath                                                            |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| `evalue("diagnostic . cef").total`                 | `logement/sortie/ef_conso/conso_5_usages`                        |
| `evalue("diagnostic . eges").total`                | `logement/sortie/emission_ges/emission_ges_5_usages`             |
| `evalue("diagnostic . cef").chauffage.total`       | `logement/sortie/ef_conso/conso_ch`                              |
| `evalue("diagnostic . cef").ecs.total`             | `logement/sortie/ef_conso/conso_ecs`                             |
| `evalue("diagnostic . cef").refroidissement.total` | `logement/sortie/ef_conso/conso_fr`                              |
| `evalue("diagnostic . cef").eclairage.total`       | `logement/sortie/ef_conso/conso_eclairage`                       |
| `evalue("diagnostic . cef").auxiliaires.total`     | `logement/sortie/ef_conso/conso_totale_auxiliaire`               |
| `evalue("chauffage . caux . gen")`                 | `logement/sortie/ef_conso/conso_auxiliaire_generation_ch`        |
| `evalue("chauffage . caux . dist")`                | `logement/sortie/ef_conso/conso_auxiliaire_distribution_ch`      |
| `evalue("ecs . caux . gen")`                       | `logement/sortie/ef_conso/conso_auxiliaire_generation_ecs`       |
| `evalue("ecs . caux . dist")`                      | `logement/sortie/ef_conso/conso_auxiliaire_distribution_ecs`     |
| `evalue("refroidissement . caux . dist")`          | `logement/sortie/ef_conso/conso_auxiliaire_distribution_fr`      |
| `evalue("ventilation . caux")`                     | `logement/sortie/ef_conso/conso_auxiliaire_ventilation`          |
| `evalue("chauffage . bch").total`                  | `logement/sortie/apport_et_besoin/besoin_ch`                     |
| `evalue("ecs . becs").total`                       | `logement/sortie/apport_et_besoin/besoin_ecs`                    |
| `evalue("ecs . nadeq")`                            | `logement/sortie/apport_et_besoin/nadeq`                         |
| `evalue("refroidissement . bfr").total`            | `logement/sortie/apport_et_besoin/besoin_fr`                     |
| `evalue("enveloppe . sse").total`                  | `logement/sortie/apport_et_besoin/surface_sud_equivalente`       |
| `evalue("chauffage . as").total`                   | `logement/sortie/apport_et_besoin/apport_solaire_ch`             |
| `evalue("chauffage . ai").total`                   | `logement/sortie/apport_et_besoin/apport_interne_ch`             |
| `evalue("chauffage . qgen rec").total`             | `logement/sortie/apport_et_besoin/pertes_generateur_ch_recup`    |
| `evalue("ecs . qdw rec").total`                    | `logement/sortie/apport_et_besoin/pertes_distribution_ecs_recup` |
| `evalue("ecs . qgw rec").total`                    | `logement/sortie/apport_et_besoin/pertes_stockage_ecs_recup`     |
| `evalue("refroidissement . as").total`             | `logement/sortie/apport_et_besoin/apport_solaire_fr`             |
| `evalue("refroidissement . ai").total`             | `logement/sortie/apport_et_besoin/apport_interne_fr`             |
| `evalue("enveloppe . confort ete")`                | `logement/sortie/confort_ete/enum_indicateur_confort_ete_id`     |
| `evalue("enveloppe . ubat")`                       | `logement/sortie/qualite_isolation/ubat`                         |
| `evalue("enveloppe . gv")`                         | `logement/sortie/deperdition/deperdition_enveloppe`              |
| `evalue("enveloppe . dp").mur`                     | `logement/sortie/deperdition/deperdition_mur`                    |
| `evalue("enveloppe . dp").plancher_bas`            | `logement/sortie/deperdition/deperdition_plancher_bas`           |
| `evalue("enveloppe . dp").plancher_haut`           | `logement/sortie/deperdition/deperdition_plancher_haut`          |
| `evalue("enveloppe . dp").baie`                    | `logement/sortie/deperdition/deperdition_baie_vitree`            |
| `evalue("enveloppe . dp").porte`                   | `logement/sortie/deperdition/deperdition_porte`                  |
| `evalue("enveloppe . pt")`                         | `logement/sortie/deperdition/deperdition_pont_thermique`         |
| `evalue("ventilation . dr")`                       | `logement/sortie/deperdition/deperdition_renouvellement_air`     |
| `evalue("ventilation . hperm")`                    | `logement/sortie/deperdition/hperm`                              |
| `evalue("ventilation . hvent")`                    | `logement/sortie/deperdition/hvent`                              |

Les consommations d'énergie finale (`ef_conso`) sont publiées déduction faite de l'électricité photovoltaïque autoconsommée (XSD) : elles sont comparées à `total − electricite_renouvelable` de chaque usage.

### Écarts

```sh
npm run calcule                              # Toutes les maisons du corpus, DPE et Audits
npm run calcule -- --type=maison --source=dpe
npm run calcule -- --numero=2101E1042328P    # Détail d'un diagnostic
```

| Argument   | Défaut   | Description                                                             |
| ---------- | -------- | ----------------------------------------------------------------------- |
| `--type`   | `maison` | `maison`, `appartement` ou `immeuble`                                   |
| `--source` | Toutes   | `dpe` ou `audit` (un diagnostic par logement)                           |
| `--numero` | Aucun    | Numéro d'un DPE ou d'un Audit : détail de chaque contrôle, sans rapport |

Le rapport est affiché et écrit dans `data/calcule-report.json` (non versionné). Sa racine porte le nombre de diagnostics comparés (`echantillons`), la durée moyenne de calcul de `diagnostic . etiquette energie` sur une simulation neuve (`duree_moyenne`, en ms) et une synthèse de chaque point de contrôle, toutes sources puis par source : écart relatif signé moyen, écart type, médiane et part à 5 % près. Les données d'origine n'étant pas fiables, un écart n'est pas une erreur du moteur : il doit être attribué au moteur, à [`ademe-mapper`](../ademe-mapper) ou à la source.

| Notion        | Définition                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Divergence    | Écart de plus de 5 %, valeur nulle d'un seul côté ou valeur du moteur non finie                                                 |
| Origine       | Contrôle divergent dont aucun contrôle amont ne diverge : les écarts se traitent de l'amont vers l'aval                         |
| Incohérence   | Diagnostic dont la source se contredit (totaux, facteur d'émission) : compté, puis écarté de la comparaison                     |
| Unité         | Apports, besoins et pertes sont en Wh ou en kWh selon le logiciel d'origine : la plus proche de la valeur du moteur est retenue |
| Regroupement  | Par contrôle, par moteur de calcul d'origine et par version ADEME                                                               |
| Écart relatif | `(moteur - source) / source`, signé, en % ; une donnée d'origine nulle ou une valeur non finie est exclue                       |

## Commandes

```sh
npm run build
npm run calcule
npm run check-types
npm run test
```

## Tests

| Tests                                                  | Vérification                                                                                                                                                     |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/core`, `tests/mecanisms`                        | Socle : cache, contexte, cycles, fonctions de calcul                                                                                                             |
| `tests/registry.test.ts`                               | Métadonnées de chaque règle                                                                                                                                      |
| `tests/rules`                                          | Règles non couvertes par les points de contrôle                                                                                                                  |
| `tests/e2e`, sur [`ademe-fixtures`](../ademe-fixtures) | Toutes les maisons valides du corpus : chaque règle publique est évaluée sans erreur sur chaque scope de son entité où elle est applicable, et au moins une fois |

Aucune valeur non finie (`NaN`, `Infinity`) n'est tolérée. Les règles sans cas dans le corpus (base collective + appoint individuel) sont couvertes par des tests unitaires et déclarées dans [`tests/e2e/maison.test.ts`](./tests/e2e/maison.test.ts).

## Todo

- [ ] Review
- [ ] Intégration des annotations dans les meta descriptions des règles
- [ ] Amélioration des meta descriptions
