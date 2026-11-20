# @open-dpe-logement/engine

Moteur de calcul 3CL-DPE 2021.

## Installation

```sh
npm i @open-dpe-logement/engine
```

## Usage

```ts
import { parse } from "@open-dpe-logement/schemas";
import { createContext, rules, isApplicable } from "@open-dpe-logement/engine";

const result = parse(data); // Diagnostic validé et normalisé
if (!result.success) throw result.error;
const diagnostic = result.data;

const simulation = createContext({ situation: diagnostic }); // scenario: 'conventionnel'
const depensier = createContext({
	situation: diagnostic,
	scenario: "depensier",
});

for (const installation of diagnostic.ventilation.installations) {
	simulation.get("ventilation . installation", installation); // Données utiles de l'installation
	simulation.get("ventilation . installation . cef", installation); // Une seule donnée
	rules["ventilation . installation . cef"]; // Métadonnées : titre, unité, sources
}

simulation.log(); // Journal des valeurs calculées
```

## API publique

Le moteur est la source de vérité unique sur la manière de consulter les données calculées. Ces données ne sont pas persistées (diagnostic dynamique) : elles ne sont pas décrites par `@open-dpe-logement/schemas`, qui ne porte que les données d'entrée.

| Export          | Rôle                                                                    |
| --------------- | ----------------------------------------------------------------------- |
| `createContext` | Crée une simulation pour une situation et un scénario                   |
| `rules`         | Registre de l'ensemble des règles et de leurs métadonnées               |
| `NonApplicable` | Valeur d'une donnée non applicable (`isApplicable` pour la discriminer) |
| `Scenario`      | Scénarios de calcul (`conventionnel`, `depensier`)                      |

### Règles

- **Toutes les règles sont publiques** (principe de transparence) : leur nom fait partie de l'API. Renommer une règle ou modifier le type de sa valeur est un changement majeur.
- Une règle `prive` n'est pas masquée : c'est une fonction anonyme, ni mise en cache ni journalisée.
- **Règles de facilitation** : chaque entité expose une règle portant le nom de son espace de noms (ex. `ventilation . installation`). Elle regroupe les données utiles au consommateur et applique les gardes à sa place, sans exposer les règles intermédiaires.

### Valeurs non applicables

Une donnée non applicable à une variante vaut `NonApplicable`, jamais `null` : le consommateur distingue ainsi une règle non applicable d'une règle applicable qui retournerait `null`.

### Simulations

- Créer une simulation (`createContext`) par situation et par scénario : les valeurs calculées sont mises en cache pour la durée de la simulation.
- Le `scope` passé à `get` doit être une entité de la situation de la simulation (même diagnostic normalisé). Le cache étant indexé par règle et par scope, une entité d'une autre situation produit des résultats incohérents. Cette cohérence relève du consommateur.

## Organisation

```text
/src
├── core/
├── rules/                 # Implémentation du modèle de calculs
├── functions/             # Fonctions génériques (règles anonymes)
├── mecanisms/             # Extensions du modèle publicode
├── tables/                # Tables de valeurs forfaitaires
├── types/                 # Types additionnels
```

## Formules de calcul

### Tags JSDoc

- `@formule` : Documente la formule de calcul implémentée
- `@guard` : Documente la condition d'application de la formule de calcul
- `@abaque` : Documente l'abaque utilisée par la formule de calcul

## Modèle public

Un modèle public **inspirées par [publicodes](https://publi.codes/)** est en cours de rédaction. Compte tenu des limites de publicodes, un vocabulaire de types et de mécanismes est utilisé.

### Namespace dynamique

Déclare un namespace itérable dynamiquement.

```yaml
une liste:
  type: liste
  valeur:
    - foo
    - bar

# foo:
# bar:
[élément]:
  pour chaque: élément
  dans: une liste
```

### Règles privées

On considère une règle privée comme une fonction pure réutilisable par d'autres règles.

Ces règles sont définies dans les fichiers suffixés par le mot clé `functions`.

### Types

#### `liste`

Déclaire une liste d'éléments.

```yaml
une liste:
  type: liste
  contient: un élément

un élément:
un élément . propriété:
  valeur: 10

somme d'une liste:
  valeur: # vaut N * 10
    somme:
      pour chaque: élément
      dans: une liste
      valeur: élément . propriété
```

### Mécanismes

### `importe`

Importe toutes les règles du namespace.

```yaml
foo:
foo . a:
foo . b:

bar:
bar . foo:
  importe: foo
# bar . foo . a
# bar . foo . b
```

#### `satisfait`

Filtre une liste en vérifiant que chaque élément passe les conditions.

```yaml
ma liste:
  type: liste
  contient: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

ma liste > 5: # [6, 7, 8, 9, 10]
  chaque: element
  dans: ma liste
  satisfait: element > 5
```

#### `agrège`

Agrège les valeurs de plusieurs listes.

```yaml
liste: # [foo, bar]
  agrège:
    - [foo]
    - [bar]
```

#### `taille`

Retourle la taille d'une liste.

```yaml
ma liste:
  type: liste
  contient: ["'foo'", "'bar'"]

taille de ma liste: # 2
  taille: ma liste

taille de ma liste: # 2
  valeur: ma liste . n
```

#### `évalue`

Evalue une expression.

#### `valeur forfaitaire`

Retourne une valeur déterminée depuis l'une des [tables de valeurs forfaitaires](./docs/tables/).

```yaml
ma valeur:
  valeur forfaitaire:
    table: refroidissement . eer
    valeur: eer
    criteres:
      zone_climatique: "'H1a'"
      annee_installation: 2010

avec interpolation linéaire:
  valeur forfaitaire:
    table: enveloppe . baie . ujn
    valeur: ujn
    criteres:
      delar: 0.08
    interpolation:
      x: 0.85
      points:
        x: uw
        y: ujn

avec interpolation bilinéaire:
  valeur forfaitaire:
    table: enveloppe . baie . uw
    valeur: uw
    criteres:
      mitoyennete: "'vide_sanitaire'"
      annee_construction: 2000
    interpolation:
      x: 4.5
      y: 1.8
      points:
        x: 2s/p
        y: u
        z: ue
```

## Todo

- [x] climat
- [x] batiment
- [ ] diagnostic
- [ ] eclairage
- [ ] common

- [ ] chauffage
- [x] chauffage.emetteur
- [x] chauffage.emission
- [x] chauffage.generateur
- [ ] chauffage.installation
- [ ] chauffage.systeme

- [ ] ecs
- [ ] ecs.generateur
- [ ] ecs.installation
- [ ] ecs.systeme

- [ ] enveloppe
- [x] enveloppe.baie
- [x] enveloppe.masque
- [x] enveloppe.local-non-chauffe
- [x] enveloppe.local-non-chauffe.baie
- [x] enveloppe.local-non-chauffe.paroi
- [x] enveloppe.niveau
- [x] enveloppe.mur
- [x] enveloppe.mur.composant
- [x] enveloppe.plancher-bas
- [x] enveloppe.plancher-haut
- [x] enveloppe.pont-thermique
- [x] enveloppe.porte

- [ ] refroidissement
- [ ] refroidissement.generateur
- [ ] refroidissement.installation
- [ ] refroidissement.systeme

- [ ] ventilation
- [ ] ventilation.installation
