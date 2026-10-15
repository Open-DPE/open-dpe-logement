# @open-dpe-logement/ademe-models

Modèles TypeScript pour les exports XML **DPE** produits par l'[observatoire DPE-Audit](https://gitlab.com/observatoire-dpe/observatoire-dpe) (données open data ADEME, jeu `dpe03existant`).

Ce package fait le pont entre le XML réel tel que publié par l'ADEME et des types TypeScript exploitables : un XSD ADEME par version → un type `DPE` correspondant, plus un parseur qui normalise le XML brut vers la forme attendue par ces types.

## Installation

```sh
npm i @open-dpe-logement/ademe-models
```

## Usage

```ts
import { parse } from "@open-dpe-logement/ademe-models";

const parsed = parse("dpe", {});
const parsed = parse("audit", {});
if (parsed.success) console.log(parsed.data)
else console.log(parsed.error)
```

## Commandes

```sh
npm run generate:enums # Génère les énumérations depuis la documentation de l'observatoire DPE-Audit
npm run build
npm run check-types
npm run test
```

## Périmètre

- ✅ Audit
  - ✅ audit_v2.0.xsd
  - ✅ audit_v2.1.xsd
  - ✅ audit_v2.2.xsd
  - ✅ audit_v2.3.xsd
  - ✅ audit_v2.4.xsd
  - ✅ audit_v2.5.xsd
- ✅ DPE Logement existant
  - ❌ v1.xsd
  - ✅ v2.xsd
  - ✅ v2.2.xsd
  - ✅ v2.3.xsd
  - ✅ v2.4.xsd
  - ✅ v2.5.xsd
  - ✅ v2.6.xsd
- ❌ DPE Logement neuf
- ❌ DPE Tertiaire

## Schémas de données publiques

`schemas/` conserve les schémas XSD officiels ADEME tels que publiés, pour référence lors de la mise à jour des types.

## Enums

Les enums DPE (`src/dpe/enums.ts`) sont **générées**, pas écrites à la main :

```sh
npm run generate:enums:dpe
```

- Source : `data/enums.dpe.json` (paires id → libellé, une entrée par enum)
- Sortie : `src/dpe/enums.ts` (commenté `@generated`, ne pas éditer directement)
- Règle de typage : une enum dont toutes les clés sont des entiers devient un type à clés `string`

## Tests

Tests sur le corpus réel [`ademe-fixtures`](../ademe-fixtures) : chaque XML est normalisé par [`ademe-parser`](../ademe-parser) puis validé par le schéma. Pour chaque fixture :

| Vérification     | Attendu                                                         |
| ---------------- | --------------------------------------------------------------- |
| Parsing XML      | Succès                                                          |
| Validation       | Succès (détail Zod en cas d'échec)                              |
| `numero_dpe`     | Identique au nom du fichier source                              |
| Anonymisation    | Aucun champ personnel (cf. [Anonymisation](#anonymisation))     |

Chaque version XSD supportée doit être représentée par au moins une fixture. C'est ici, et nulle part ailleurs, que la conformité du corpus réel est vérifiée.

## Limites connues

- `xsi:nil="true"` sur un élément nillable n'est pas géré explicitement par le parseur (les éditeurs observés omettent en général l'élément plutôt que d'utiliser `xsi:nil`) — à corriger si une fixture réelle l'exploite

## Différences XML/Typescript

### Numéro DPE/Audit

Les propriétés `numero_dpe` et `numero_audit` ne sont décrites dans aucun des fichiers XSD. Ces propriétés sont cependant resenginées à la racine des exports XML.

### Énumérations

```xml
<xs:element name="enum_zone_climatique_id">
    <xs:simpleType>
        <xs:restriction base="xs:int">
            <xs:minInclusive value="1"/>
            <xs:maxInclusive value="8"/>
        </xs:restriction>
    </xs:simpleType>
</xs:element>
```

⏬ devient ⏬

```typescript
type Type = {
    enum_type_doublage_id: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8"
}
```

### Booleans

```xml
<xs:element name="batiment_materiaux_anciens" type="s_oui_non"  />
```

⏬ devient ⏬

```typescript
type Type = {
    batiment_materiaux_anciens: boolean
}
```

### Collections

```xml
<xs:element name="mur_collection">
    <xs:complexType>
        <xs:sequence>
            <xs:element name="mur" minOccurs="0" maxOccurs="unbounded" nillable="true">
                ...
            </xs:element>
        <xs:sequence>
    <xs:complexType>
<xs:sequence>
```

⏬ devient ⏬

```typescript
type Type = {
    mur_collection: [{...}]
}
```

### Anonymisation

Champs non couverts par souci d'anonymisation des données :

- administratif/nom_proprietaire
- administratif/siren_proprietaire
- administratif/nom_proprietaire_installation_commune
- administratif/diagnostiqueur
- administratif/auditeur
- administratif/consentement_proprietaire
- administratif/information_consentement_proprietaire
- administratif/information_formulaire_consentement
- administratif/geolocalisation/adresses/adresse_proprietaire
- administratif/enum_consentement_formulaire_id
- administratif/enum_commanditaire_id

### Propriétés optionnelles

Champs déclarés `minOccurs="0"`/`nillable="true"` dans le XSD ADEME (toutes versions,
sauf mention contraire) mais modélisés comme requis à l'origine dans les schémas Zod —
corrigés en `.nullable().optional()` :

- `reference` (donnée_entree de tout équipement : mur, baie_vitree, plancher_haut,
  plancher_bas, porte, pont_thermique, ventilation, climatisation, installation_chauffage
  [+ émetteur + générateur], installation_ecs [+ générateur], production_elec_enr, ets
  [+ baie_ets]) — v2/v2.1 uniquement (seules versions où le champ existe avec ce statut)
- `logement/enveloppe/baie_vitree_collection/donnee_intermediaire/ujn`
- `logement/enveloppe/baie_vitree_collection/donnee_intermediaire/ug`
- `logement/enveloppe/mur_collection/donnee_intermediaire/umur0`
- `logement/enveloppe/mur_collection/donnee_entree/surface_paroi_totale`
- `logement/enveloppe/plancher_haut_collection/donnee_intermediaire/uph0`
- `logement/enveloppe/plancher_bas_collection/donnee_intermediaire/upb0`
- `logement/enveloppe/porte_collection/donnee_entree/nb_porte`
- `logement/enveloppe/porte_collection/donnee_entree/enum_type_pose_id` — v2/v2.1
  uniquement (requis à partir de v2.2)
- `logement/enveloppe/pont_thermique_collection/donnee_entree/pourcentage_valeur_pont_thermique`
  — v2/v2.1 uniquement (requis à partir de v2.2)
- `logement/installation_ecs_collection/donnee_intermediaire/fecs`
- `logement/sortie/qualite_isolation/qualite_isol_plancher_haut_toit_terrasse`
- `logement/sortie/qualite_isolation/qualite_isol_plancher_haut_comble_amenage`
- `logement/sortie/qualite_isolation/qualite_isol_plancher_haut_comble_perdu`
- `logement/sortie/qualite_isolation/qualite_isol_plancher_bas`
- `logement/sortie/confort_ete`
- `logement/sortie/ef_conso/conso_auxiliaire_distribution_fr`
- `logement/sortie/ep_conso/ep_conso_auxiliaire_distribution_fr`
- `logement/sortie/emission_ges/emission_ges_auxiliaire_distribution_fr`
- `logement/sortie/cout/cout_auxiliaire_distribution_fr`

Cas particulier : `administratif/geolocalisation/adresses/adresse_bien/label_brut_avec_complement`
n'existe pas du tout dans le XSD v2/v2.1 (ajouté en v2.2) — retiré du schéma Zod v2
plutôt que rendu optionnel.

### Valeurs par défaut

Champs déclarés requis dans le XSD ADEME (toutes versions) mais fréquemment absents des
données publiées (écart XSD-requis vs données réelles, indépendant d'une version
particulière — voir analyse du corpus). Plutôt que de rejeter ces enregistrements,
une valeur de repli documentée est substituée à l'absence de donnée :

- `descriptif_travaux/pack_travaux_collection/travaux_collection/performance_recommande` → `"Non renseigné"`
- `descriptif_travaux/pack_travaux_collection/travaux_collection/description_travaux` → `"Non renseigné"`
- `descriptif_travaux/commentaire_travaux` → `"Non renseigné"`
- `descriptif_simplifie_collection/description` → `"Non renseigné"`
- `fiche_technique_collection/sous_fiche_technique_collection/valeur` → `"Non renseigné"`
- `justificatif_collection/description` → `"Non renseigné"`
- `dpe_immeuble/logement_visite_collection/description` → `"Non renseigné"`

Implémentation : `z.string().nullable().optional().transform((v) => v ?? "Non renseigné")`
plutôt que `z.string().default(...)` — `.default()` ne s'applique qu'à une entrée
`undefined`, pas à `null` (constaté sur le corpus : ces champs arrivent en `null`, jamais
`undefined`, une fois retirés du XML ou vidés par le diagnostiqueur).
