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

`data/` conserve les valeurs d'énumérations telles que publiées par l'observatoire.

## Tests

Tests sur le corpus réel [`ademe-fixtures`](../ademe-fixtures) : chaque XML est normalisé par [`ademe-parser`](../ademe-parser) puis validé par le schéma. Pour chaque fixture :

| Vérification  | Attendu                                                     |
| ------------- | ----------------------------------------------------------- |
| Parsing XML   | Succès                                                      |
| Validation    | Succès (détail Zod en cas d'échec)                          |
| `numero_dpe`  | Identique au nom du fichier source                          |
| Anonymisation | Aucun champ personnel (cf. [Anonymisation](#anonymisation)) |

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

### Descriptions / Commentaires

Champs déclarés requis dans le XSD ADEME (toutes versions) mais fréquemment absents des
données publiées (écart XSD-requis vs données réelles, indépendant d'une version
particulière — voir analyse du corpus). Plutôt que de rejeter ces enregistrements,
ces propriétés sont déclarées optionnelles.

### Suppression des énumérations obsolètes / hors méthode

- enum_type_generateur_ch_id: 113, 114, 115, 116, 117, 118, 143, 144
- enum_type_generateur_ecs_id: 78, 79, 80, 81, 82, 83

## Todo

- [ ] Vérifier la transformation des installations de chauffage avec N émissions de surface chauffée différente.
