# @open-dpe-logement/ademe-parser

Normalisation du XML brut de l'[observatoire DPE-Audit](https://observatoire-dpe-audit.ademe.fr/) (ADEME) vers un objet JS.

## Installation

```sh
npm i @open-dpe-logement/ademe-parser
```

## Commandes

```sh
npm run build
npm run check-types
npm run test
```

## Usage

```ts
import { parseXML } from "@open-dpe-logement/ademe-parser";
import { parse } from "@open-dpe-logement/ademe-schemas";

const xml = "<dpe>...</dpe>"; // ou <audit>...</audit>
const data = parseXML(xml); // unknown : objet JS brut, non validé
const result = parse("dpe", data); // Validation par ademe-schemas
```

Le retour n'est pas typé : le contenu du XML n'est pas contrôlé, sa conformité relève de `@open-dpe-logement/ademe-schemas`.

## Erreurs

Seule la syntaxe XML est contrôlée.

| Cas                                                                          | Comportement                                                                   |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| XML mal formé : vide, tronqué, balise non fermée, texte hors racine          | Lève une `Error`, `message` au format `<motif>:<ligne>:<colonne>`              |
| XML bien formé, contenu non conforme (racine vide, texte seul, autre racine) | Retourné sans contrôle (`null`, chaîne, objet) : à valider par `ademe-schemas` |

## Convention de normalisation

### Entités XML

Les références de caractères et entités prédéfinies sont décodées (ex. `Fen&#xEA;tre` devient `Fenêtre`).

### Références

Les références internes sont converties en minuscules et normalisées en
espacement (espaces de bord retirés, espaces internes multiples réduits à
un seul — le XML ADEME contient des références au double espacement
irrégulier, ex. `"mur  1"`, corpus réel).

Propriétés concernées :

- reference
- reference_1
- reference_2
- reference_lnc
- reference_paroi
- reference_generateur_mixte

### Énumérations

Les énumérations sont conservées en chaîne de caractères.

Propriétés concernées : `enum_xxxx`, ainsi que les énumérations XSD sans ce préfixe :

- ban_type
- classe_bilan_dpe
- classe_conso_energie
- classe_emission_ges
- qualite_isol
- qualite_isol_enveloppe
- qualite_isol_menuiserie
- qualite_isol_mur
- qualite_isol_plancher_bas
- qualite_isol_plancher_haut_comble_amenage
- qualite_isol_plancher_haut_comble_perdu
- qualite_isol_plancher_haut_toit_terrasse

### Textes

Les valeurs `xs:string` dans le format XSD sont conservées en chaîne de caractères, même si leur contenu est numérique (ex. code postal `02100`).

Propriétés concernées : `STRING_ONLY_TAGS` ([`src/parser.ts`](./src/parser.ts))

### Nombres

Les valeurs numériques des autres propriétés sont converties en nombre, sans arrondi.

### Booleans

Les valeurs au format `s_oui_non` dans le format XSD sont converties en boolean.

Propriétés concernées :

- appartement_non_visite
- aspect_traversant
- batiment_materiaux_anciens
- brasseur_air
- calcul_ue
- consentement_proprietaire
- double_fenetre
- enduit_isolant_paroi_ancienne
- inertie_lourde
- inertie_paroi_verticale_lourd
- inertie_plancher_bas_lourd
- inertie_plancher_haut_lourd
- isolation_toiture
- paroi_ancienne
- paroi_lourde
- personne_morale
- plusieurs_facade_exposee
- position_volume_chauffe
- position_volume_chauffe_stockage
- presence_joint
- presence_production_pv
- presence_protection_solaire_hors_fermeture
- presence_regulation_combustion
- presence_retour_isolation
- presence_ventouse
- protection_solaire_exterieure
- reseau_distribution_isole
- ventilation_post_2012
- vitrage_vir

### Nulls

```xml
<dpe_a_remplacer xsi:nil="true"/>
```

⏬ devient ⏬

```typescript
const value = {
  dpe_a_remplacer: null,
}
```

### Collections

Propriétés concernées : `xxxx_collection`, quel que soit le nom de l'élément répété. Les éléments vides (`xsi:nil="true"`) sont retirés.

```xml
<mur_collection>
    <mur>...<mur>
    <mur>...<mur>
    <mur>...<mur>
<mur_collection>
```

⏬ devient ⏬

```typescript
const value = {
    mur_collection: [{...}, {...}, {...}]
}
```
