# @open-dpe-logement/ademe-schemas

Modèles TypeScript pour les exports XML produits par l'[observatoire DPE-Audit](https://gitlab.com/observatoire-dpe/observatoire-dpe).

Ce package fait le pont entre le XML réel tel que publié par l'ADEME et des types TypeScript exploitables : un XSD ADEME par version → un type `DPE` ou `Audit` correspondant.

## Installation

```sh
npm i @open-dpe-logement/ademe-schemas
```

## Usage

```ts
import * as ademe from "@open-dpe-logement/ademe-schemas";

try {
  const dpe: ademe.dpe.DPE = ademe.dpe.parseDPE({/** data **/});
  ademe.dpe.isDPEv2(dpe);
  ademe.dpe.isDPEv22(dpe);
  ademe.dpe.isDPEv23(dpe);
  ademe.dpe.isDPEv24(dpe);
  ademe.dpe.isDPEv25(dpe);
  ademe.dpe.isDPEv26(dpe);

  const audit: ademe.audit.Audit = ademe.audit.parseAudit({/** data **/});
  ademe.audit.isAuditv20(audit);
  ademe.audit.isAuditv21(audit);
  ademe.audit.isAuditv22(audit);
  ademe.audit.isAuditv23(audit);
  ademe.audit.isAuditv24(audit);
  ademe.audit.isAuditv25(audit);
} catch (e) {
  if (e instanceof ademe.ValidationError) {
    console.log(e.issues)
  }
}
```

## Commandes

```sh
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

## Tests

Tests sur le corpus réel [`ademe-fixtures`](../ademe-fixtures) : chaque XML est normalisé par [`ademe-parser`](../ademe-parser) puis validé par le schéma. Pour chaque fixture :

| Vérification  | Attendu                                                     |
| ------------- | ----------------------------------------------------------- |
| Parsing XML   | Succès                                                      |
| Validation    | Succès (détail Zod en cas d'échec)                          |
| `numero_dpe`  | Identique au nom du fichier source                          |
| Anonymisation | Aucun champ personnel (cf. [Anonymisation](#anonymisation)) |

Chaque version XSD supportée doit être représentée par au moins une fixture. C'est ici, et nulle part ailleurs, que la conformité du corpus réel est vérifiée.

## Différences XML/Typescript

### Numéro DPE/Audit

Les propriétés `numero_dpe` et `numero_audit` ne sont décrites dans aucun des fichiers XSD. Ces propriétés sont cependant resenginées à la racine des exports XML.

### Discriminant de version

`parseDPE` et `parseAudit` copient à la racine la version déclarée dans `administratif`. Elle détermine le schéma appliqué et permet de préciser le type ; la donnée source n'est pas modifiée.

| Donnée  | Source                                | Racine                  |
| ------- | ------------------------------------- | ----------------------- |
| `DPE`   | `administratif.enum_version_id`       | `enum_version_id`       |
| `Audit` | `administratif.enum_version_audit_id` | `enum_version_audit_id` |

Une version absente ou hors périmètre lève une `ValidationError`, dont l'issue porte sur la propriété de la racine.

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

### Données complémentaires

Champs libres non exposés dans les schméas publics.
