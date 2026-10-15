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
import { parse } from "@open-dpe-logement/ademe-models";

const xml = "<dpe>...</dpe>"; // ou <audit>...</audit>
const parsed = parseXML(xml); // Result<Record<string, unknown>> : objet JS brut, non validé

if (parsed.success) {
  const data = parse("dpe", parsed.data);
} else {
  console.log(parsed.error); // ParserError { code, message }
}
```

## Erreurs

| Code            | Cas                                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| `MALFORMED_XML` | XML mal formé : vide, tronqué, balise non fermée, plusieurs racines (ligne et colonne dans `message`) |
| `INVALID_XML`   | XML bien formé mais racine sans élément enfant (vide ou texte seul)                                   |

## Convention de normalisation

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

Les énumérations sont converties en chaîne de caractères.

Propriétés concernées : `enum_xxxx`

### Nombres

Les valeurs numériques sont arrondies à deux décimales.

### Booleans

Les valeurs au format `s_oui_non` dans le format XSD sont converties en boolean.

Propriétés concernées :

- appartement_non_visite
- aspect_traversant
- batiment_materiaux_anciens
- brasseur_air
- calcul_ue
- double_fenetre
- enduit_isolant_paroi_ancienne
- inertie_lourde
- inertie_paroi_verticale_lourd
- inertie_plancher_bas_lourd
- inertie_plancher_haut_lourd
- isolation_toiture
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

```json
{
  "dpe_a_remplacer": ""
}
```

⏬ devient ⏬

```typescript
const value = {
  dpe_a_remplacer: null;
}
```

### Collections

Propriétés concernées : `xxxx_collection`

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

## Limite connue

Ne gère pas explicitement `xsi:nil="true"` sur les éléments nillable (à date, non observé dans les fixtures réelles : les éditeurs omettent en général l'élément plutôt que de le marquer `nil`).
