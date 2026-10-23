# Audit `packages/engine` — étape 1 (21/10/2026), recontrôle du 22/10/2026

Axes : 1 = `docs/modele` vs corpus · 2 = `docs/tables` vs corpus · 3 = `src/rules` vs `docs/modele` · 4 = `src/tables` vs `docs/tables`.
Gravité : 🔴 écart de calcul · 🟠 incohérence · 🟡 forme. Chemins relatifs à `packages/engine/`.
Statut au 22/10 : ✅ corrigé · ⚠️ partiellement corrigé · ❌ non corrigé · ➖ sans objet (code supprimé ou réécrit).

## Synthèse du recontrôle

| Section | Écarts | ✅ | ⚠️ | ❌ | ➖ |
|---|---|---|---|---|---|
| Défauts transverses prioritaires (T1-T6) | 6 | 4 | 1 | 1 | 0 |
| Transverse (#1-#25) | 25 | 6 | 4 | 14 | 1 |
| Enveloppe (#1-#46) | 46 | 9 | 9 | 28 | 0 |
| Chauffage (#1-#34) | 34 | 1 | 2 | 31 | 0 |
| ECS / ventilation / refroidissement (#1-#33) | 33 | 1 | 1 | 30 | 1 |
| **Total (hors T1-T6)** | **138** | **17** | **16** | **103** | **2** |

Lecture :
- Les défauts transverses de l'infrastructure sont réglés (interpolation, mois, critères typés, `somme` vide). Reste T5 (NaN de `cef_enr`).
- L'enveloppe progresse (critère `aiu_aue`, `bver`, U0 si isolation absente, Hperm, Q4Paconv côté code).
- Chauffage, ECS, ventilation et refroidissement sont quasiment inchangés.
- Beaucoup d'écarts « ⚠️ » sont corrigés dans le code mais pas dans `docs/modele` : le modèle publié diverge désormais du code.

## Nouveaux écarts relevés au recontrôle

| # | Gravité | Fichier:ligne | Constat |
|---|---|---|---|
| N1 | 🔴 | src/core/context.ts:6, :39-40 ; src/index.ts:27 | `context.ts` importe `../functions/index.js` (supprimé) et fournit `tables`/`functions` au lieu de `tableRepository` ; `createTableRepository` n'est jamais appelé. `core` ne compile pas ; à l'exécution, `context.tableRepository.search` lèverait une TypeError dès la première lecture de table |
| N2 | 🔴 | src/rules/production/production.panneau-photovoltaique.ts:31 | `surface \|\| modules * 1.6` : NaN si surface et nombre de modules sont absents (le modèle prévoit `modules` = 1 par défaut) |
| N3 | 🔴 | src/rules/chauffage/chauffage.generateur.ts:48-51 | `chaudiere_murale` peut valoir `null` (PAC hybride). Avec la nouvelle sémantique (`null` = cellule vide), aucune ligne de `chauffage.pn.csv` ne correspond : `ValeurForfaitaireError` dès que Pdim ≤ 40 |
| N4 | 🔴 | src/rules/enveloppe/enveloppe.porte.ts:116-120 ; porte.u.csv l.3,5,9 | Porte non vitrée sans sas : taux de vitrage `NonApplicable` → seules les cellules vides correspondent, or les lignes non vitrées sont codées `taux_vitrage/eq = 0` : `ValeurForfaitaireError` |
| N5 | 🔴 | src/rules/enveloppe/enveloppe.local-non-chauffe.ts:186-192 | Une porte isolée est comptée dans `aiu . isole`, alors que le corpus impose de considérer les portes comme non isolées pour b (§3.1, 3-*.md:118) |

N3 et N4 sont des effets de la refonte des tables (`null` / `NonApplicable` ne retiennent plus que les cellules vides) : les règles qui s'appuyaient sur le joker implicite sont à revoir.

## Défauts transverses prioritaires

| # | Défaut | Statut | Preuve / reste à faire |
|---|---|---|---|
| T1 | Interpolation : valeur exacte → colonne x renvoyée | ✅ | Interpolation déplacée dans `src/mecanisms/math.ts` : valeur exacte → `y` / `q`, bilinéaire exploite y |
| T2 | Mois `janvier…` vs tables `01…12` | ✅ | `Mois` = `"01"…"12"` (`src/types/index.ts:40-55`), lecture `row.mois === m` (`valeur-forfaitaire.ts:125-130`) |
| T3 | Critère inconnu ou « non applicable » = joker silencieux | ✅ | Critères typés par colonne (`src/tables/query.ts`), `null`/`NonApplicable` = cellule vide. À l'exécution, une clé hors colonne reste ignorée : seul le typage protège |
| T4 | `somme()` vide → chaîne → NaN | ✅ | `somme`/`produit`/`moyenne` filtrent `NonApplicable`, liste vide = 0 (`math.ts`) |
| T5 | `cef_enr` = 0/0 si usage électrique nul | ❌ | `src/rules/common.ts:21-22` sans garde ; même défaut dans `tac . j` (`production.ts:174-176`) |
| T6 | Tests de vérité sur `NonApplicable`, `??` jamais déclenchés | ⚠️ | Corrigé pour `bienergie` (renvoie `null`). Restent : `??` sur nature/épaisseur de lame d'air (`enveloppe.baie.ts:188-201`) ; `!get("… isolation plancher")` sur `boolean \| NonApplicable` (`enveloppe.pont-thermique.ts:115,167`) |

## Transverse

| # | Gravité | Domaine | Constat initial | Statut | Preuve / reste à faire |
|---|---|---|---|---|---|
| 1 | 🔴 | infra | Mois `janvier…` vs `01…12` | ✅ | Voir T2 |
| 2 | 🔴 | infra | Interpolation sur valeur exacte | ✅ | Voir T1 |
| 3 | 🔴 | production | Critères `orientation_pv`/`inclinaison_pv` inexistants → kpv 0 | ⚠️ | Code corrigé (`production.panneau-photovoltaique.ts:18-28`) ; modèle encore en `orientation_pv`/`inclinaison_pv` (`production.panneau-photovoltaique.yaml:23-24`) |
| 4 | 🔴 | production | `somme()` vide → NaN | ✅ | `math.ts` ; le NaN restant de `cef_enr` relève de T5 |
| 5 | 🔴 | common | NaN si usage électrique nul | ❌ | Voir T5 |
| 6 | 🔴 | common | Réseau non listé : 0,12 chaleur et froid (corpus 0,385 chaleur) | ❌ | `common.ts:82-97` ; le modèle ne traite plus que `reseau froid` (`common.yaml:60-69`) |
| 7 | 🔴 | production | Surface PV non proratisée en appartement | ❌ | `production.panneau-photovoltaique.ts:30-32`, `production.ts:72-80` |
| 8 | 🔴 | infra | Manifeste périmé | ➖ | Manifeste supprimé : imports statiques (`src/tables/loader.ts`) |
| 9 | 🟠 | infra | Loaders non branchés, `data` non publié | ✅ | JSON dans `src/tables/data`, inclus par le tsconfig et publiés via `src`/`dist`. L'entrée `"data"` de `files` (package.json) désigne un `data/` racine obsolète |
| 10 | 🟠 | infra | Critère inconnu = joker | ✅ | Voir T3 |
| 11 | 🟠 | infra | Types devinés à la génération | ✅ | `generate.mjs` normalise selon le `.schema.yaml`, rejette les colonnes non documentées |
| 12 | 🟠 | climat | 400 m classé « < 400 » (sollicitations) | ❌ | `altitude/lte 400` inchangé ; `climat.tbase.csv` utilise `lt 400` : incohérence entre tables |
| 13 | 🟠 | climat | Tefs = 0 au lieu de « - » (≥ 800 m) | ❌ | 72 lignes inchangées, non documenté dans `climat.sollicitations.schema.yaml` |
| 14 | 🟠 | production | Celec_ch ignore `cch 2` | ❌ | `production.ts:84-90` |
| 15 | 🟠 | batiment | Surface moyenne appartement fausse | ❌ | `batiment.ts:19-23`, `batiment.yaml:26` |
| 16 | 🟠 | common | `annee` = date système | ❌ | `src/core/context.ts:36` |
| 17 | 🟠 | production | kpv = 0 nord hors corpus, non documenté | ❌ | `production.kpv.csv:2` ; seul un lien d'issue (#42) dans le modèle |
| 18 | 🟠 | common | `celec ac` renvoie vers `production . celec` | ❌ | `common.yaml:302-320` |
| 19 | 🟠 | climat | c1 : vocabulaire hors README, critère zone absent | ❌ | `climat.yaml:24-42` inchangé |
| 20 | 🟡 | eclairage | Cecl sans ×Sh ; conditions non comparatives | ⚠️ | Code corrigé (`eclairage.ts:21`) ; modèle inchangé (`eclairage.yaml:19,36-50`) |
| 21 | 🟡 | production | Noms divergents modèle/code | ❌ | `ratio celec ac`/`tac`, `surface`/`spv` |
| 22 | 🟡 | diagnostic | `diagnostic . type` commenté, confort été absent | ❌ | `diagnostic.ts:75` |
| 23 | 🟡 | batiment/climat | Nommages divergents ; climat lit `situation` | ❌ | `batiment.yaml:65` vs `batiment.ts:91` ; `climat.ts:13,159,204,214` |
| 24 | 🟡 | infra | `reseau.id`, tables tbase/deltar non typées, tbase codée en dur | ⚠️ | Types corrigés (`schemas.ts`) ; `tbase` toujours codée en dur (`climat.ts:157-182`), bascule de tranche différente du modèle |
| 25 | 🟡 | production | `x-enum` sans `format: enums` | ⚠️ | Reste `production.epv.schema.yaml:3-11` (`mois`, `zone_climatique`) |

## Enveloppe

| # | Gravité | Constat initial | Statut | Preuve / reste à faire |
|---|---|---|---|---|
| 1 | 🔴 | Interpolation sur valeur exacte (Uw = Ug…) | ✅ | Voir T1 |
| 2 | 🔴 | Critère non applicable ignoré (Ug simple vitrage) | ✅ | `query.ts` : `NonApplicable` = cellule vide ; simple vitrage sans survitrage → 5,8 |
| 3 | 🔴 | `??` jamais déclenché : survitrage toujours 6 mm | ❌ | `enveloppe.baie.ts:188-201` ; avec la nouvelle sémantique, simple vitrage + survitrage → ligne joker 5,8, survitrage ignoré |
| 4 | 🔴 | Double fenêtre `+0.7` au lieu de `+0.07` | ❌ | `enveloppe.baie.ts:111`, `baie.yaml:103` ; corpus .md toujours mal retranscrit (l.1088) |
| 5 | 🔴 | Critère double fenêtre `uw2 < uw1` fragile | ❌ | `enveloppe.baie.ts:546-551`, `baie.yaml:581-586` |
| 6 | 🔴 | Défaut argon/krypton ≥ 2006 absent | ❌ | `enveloppe.baie.ts:449-450`, `baie.yaml:491` |
| 7 | 🔴 | Fe1 sans parois latérales | ⚠️ | Modèle et table corrects ; code (`enveloppe.masque.ts:16-35`) ne traite pas `paroi_laterale_*` |
| 8 | 🔴 | Condition `bver` inversée (ETS) | ✅ | `enveloppe.paroi.ts:288`, `enveloppe.baie.ts:37-46` |
| 9 | 🔴 | Critères `aue`/`aiu` au lieu de `aiu_aue` | ✅ | `enveloppe.local-non-chauffe.ts:24` |
| 10 | 🔴 | « Aue = 0 → b = 0 » mal codé | ⚠️ | Code force `aiu_aue = 0` si Aue = 0. Reste : ligne `b.csv` l.2 (Uv,ue = 0) avec b vide alors que b est requis par le schéma |
| 11 | 🔴 | Isolation inconnue ≤ 1974 : 1976 imposé | ❌ | `mur.ts:90-95`, `plancher-bas.ts:107-112`, `plancher-haut.ts:101-105` et modèles |
| 12 | 🔴 | Branche « isolation absente → U0 » absente du modèle | ⚠️ | Code corrigé (`mur.ts:57`, `plancher-bas.ts:74`, `plancher-haut.ts:62`) ; modèles inchangés |
| 13 | 🔴 | U0 composants : R réinjectée comme U ; NaN | ⚠️ | NaN corrigé (`mur.ts:128`) ; ΣR toujours réinjectée comme un U (`mur.ts:117,124-127`, `mur.yaml:95-103`) |
| 14 | 🔴 | Épaisseur mm vs table cm | ❌ | `enveloppe.mur.structure.ts:23` |
| 15 | 🔴 | `isolation aiu` ignore l'isolation saisie | ❌ | `local-non-chauffe.ts:168,175,182` (règle `isolation . defaut`) |
| 16 | 🔴 | `kpt * l + c` au lieu de `kpt * l * c` | ❌ | `enveloppe.pont-thermique.ts:16` (modèle correct) |
| 17 | 🔴 | PB isolation inconnue ≥ 1975 hors TP non isolé (corpus : ITE) | ❌ | `pont-thermique.ts:133-143`, `pont-thermique.yaml:110-112` |
| 18 | 🔴 | Règles PT absentes (parois légères, ossature bois, circulations, fenêtres de toit) | ❌ | `pont-thermique.ts:28-35`, `pont-thermique.yaml:22-30` |
| 19 | 🔴 | Taux de vitrage 0-1 vs table en % | ❌ | `enveloppe.porte.ts:116-120` (voir aussi N4) |
| 20 | 🔴 | Inertie PB par défaut légère | ❌ | `enveloppe.niveau.ts:42-46` (modèle correct) |
| 21 | 🔴 | Majorité d'inertie sans regrouper TL et L | ❌ | `enveloppe.ts:161-182` (modèle correct) |
| 22 | 🔴 | `qvinf` sans `n50` | ⚠️ | `n50` calculé (`enveloppe.ts:215,227-233`) mais absent du numérateur (`enveloppe.ts:222`) |
| 23 | 🔴 | `s + sdep` au lieu de `sdep` | ❌ | `enveloppe.ts:279,283,298,302` |
| 24 | 🔴 | `hperm` = 0,34·Qvarep·Sh dans le modèle | ⚠️ | Code corrigé (`enveloppe.ts:206`) ; modèle inchangé (`enveloppe.yaml:152`) |
| 25 | 🔴 | Q4Paconv sans critères type bâtiment / joints dans le modèle | ⚠️ | Code corrigé (`enveloppe.ts:259,264`) ; modèle sans critères et `valeur: q4pa_conv` (colonne `q4paconv`) |
| 26 | 🟠 | `sdep . baies` somme toutes les parois | ❌ | `enveloppe.yaml:56-75` |
| 27 | 🟠 | Ubat GV/Sdep (modèle) vs (DP+PT)/Sdep (code) | ❌ | `enveloppe.yaml:43` vs `enveloppe.ts:37` |
| 28 | 🟠 | Local au-dessus non chauffé → Uph terrasse absent | ❌ | `plancher-haut.ts:142-145` |
| 29 | 🟠 | Ue avant/après 2001 sur année de rénovation | ❌ | `plancher-bas.ts:141-144,271-277` |
| 30 | 🟠 | Aiu sans portes ; listes inexistantes | ⚠️ | Portes ajoutées et listes définies ; `aiu . isole` (`local-non-chauffe.yaml:75-86`) cite encore des listes inexistantes et omet les portes |
| 31 | 🟠 | Aue : terre-plein exclu, local non accessible inclus, non documenté | ❌ | `local-non-chauffe.paroi.ts:14-20`, `local-non-chauffe.baie.ts:77-83` ; rien dans `docs/extras` |
| 32 | 🟠 | `sst . j` ne filtre pas les baies extérieures | ✅ | `espace-tampon-solarise.baie.ts:35-38` |
| 33 | 🟠 | `omb` si `homogene` ; clé `type_masque` | ❌ | `masque.yaml:18,36` (code correct) |
| 34 | 🟠 | Confort été code ≠ modèle | ❌ | `enveloppe.ts:288-382` vs `enveloppe.yaml:314-384` |
| 35 | 🟠 | Table `enveloppe . inertie . niveau` inexistante | ❌ | `niveau.yaml:21-27` |
| 36 | 🟠 | Uw briques de verre / polycarbonate absents du modèle | ⚠️ | Code corrigé (`enveloppe.baie.ts:121-128`) ; modèle inchangé |
| 37 | 🟠 | Q4Paconv : deux lignes possibles, l'ordre tranche | ❌ | `q4paconv.csv` l.3-4 et 11-12 |
| 38 | 🟠 | `somme()` vide → NaN | ✅ | Voir T4 |
| 39 | 🟠 | Enveloppe absente du registre ; manifeste périmé | ✅ | `src/registry.ts` ; manifeste supprimé |
| 40 | 🟡 | Double extension `.schema.yaml.yaml` | ✅ | Renommé |
| 41 | 🟡 | `profondeur/lte` vs `/lt` | ✅ | Plages normalisées (`profondeur: range`) |
| 42 | 🟡 | Largeur dormant « cm » au lieu de mm | ❌ | `pont-thermique.kpt.schema.yaml:40,44` |
| 43 | 🟡 | Bornes d'arrondi incohérentes (U0) | ❌ | `mur.u0.csv` |
| 44 | 🟡 | Extensions hors corpus non documentées | ❌ | Rien dans `docs/extras` pour ue, kpt, fe2/omb, lnc.t |
| 45 | 🟡 | Tables T et ΔR codées en dur | ❌ | `espace-tampon-solarise.baie.ts:65-140`, `enveloppe.baie.ts:80-105` ; T de l'ETS proratisé |
| 46 | 🟡 | Coquilles et vocabulaire du modèle | ❌ | Ex. `pont-thermique.yaml:29`, `mur.yaml:148,220,229,280` |

## Chauffage

| # | Gravité | Constat initial | Statut | Preuve / reste à faire |
|---|---|---|---|---|
| 1 | 🔴 | `cper` = 5 au lieu de 0,5 | ❌ | `chauffage.generateur.ts:443` (modèle correct) |
| 2 | 🔴 | `type distribution` renvoie la température | ❌ | `chauffage.systeme.ts:388-395` |
| 3 | 🔴 | `reseau?.emetteurs` inexistant | ✅ | `reseau.emissions` dans `schemas` et lu par `chauffage.systeme.ts:461` |
| 4 | 🔴 | `cascade ?` sur `NonApplicable` → Tch_final = 1 | ❌ | `chauffage.systeme.combustion.ts:456` |
| 5 | 🔴 | `null === cascade` jamais vrai → Cdimref jamais appliqué | ❌ | `chauffage.systeme.combustion.ts:465` |
| 6 | 🔴 | Seuils `tch < 30/15/50` sur une fraction | ❌ | `chauffage.systeme.combustion.ts:311,320,322,372` et modèle |
| 7 | 🔴 | Tfonc100 inversé | ❌ | `chauffage.emission.ts:278-289` (modèle correct) |
| 8 | 🔴 | Critère tfonc30 (`type_generateur` vs `mode_combustion`) | ❌ | Code : critère `mode_combustion` désormais absent → 1re ligne « standard ≤ 1990 » ; modèle garde `type_generateur` |
| 9 | 🔴 | Cycle Tfonc émission ↔ générateur | ❌ | `chauffage.emission.ts:221-225,262-266` et modèle |
| 10 | 🔴 | Tfonc non applicable aux PAC hybrides | ❌ | `chauffage.emission.ts:217-220,258-261` ; erreur `chauffage.systeme.combustion.ts:188` |
| 11 | 🔴 | Cch sans fut, sans 1/N, bi-énergie absente | ❌ | `chauffage.systeme.ts:90-116` et modèle |
| 12 | 🔴 | Caux_gen en Wh compté en kWh (×1000) | ❌ | `chauffage.systeme.ts:144` |
| 13 | 🔴 | Facteur 0,5 manquant dans X_j (modèle) | ❌ | `chauffage.systeme.configuration.yaml:143` (code correct) |
| 14 | 🔴 | T mensuel au lieu d'annuel, Pe par système | ❌ | `chauffage.systeme.configuration.ts:201-236` et modèle |
| 15 | 🔴 | `qp0 = pveilleuse * kpcs` (modèle) | ❌ | `chauffage.systeme.combustion.yaml:123` (code correct) |
| 16 | 🔴 | Chaudière charbon sans qp30/qp50 → erreur | ❌ | `chauffage.generateur.ts:524-525` |
| 17 | 🔴 | Bi-jonction collectif : aucune ligne i0 | ❌ | `chauffage.i0.csv` ; `chauffage.emission.ts:63-68` |
| 18 | 🟠 | Pch = GV immeuble pour tout générateur d'appartement | ❌ | `chauffage.ts:77-83`, `chauffage.yaml:73-81` |
| 19 | 🟠 | Pch_k = Pch·Rdim_i·Rdim_k vs Pch/N | ❌ | `chauffage.systeme.ts:147-156` |
| 20 | 🟠 | Rdim_i = Sh_i/ΣSh_i au lieu de Sh_i/Sh | ❌ | `chauffage.installation.ts:35-39` |
| 21 | 🟠 | Pcircem = 0 sans circulateur, même collectif | ❌ | `chauffage.systeme.ts:330-331` |
| 22 | 🟠 | Priorité de cascade `false` par défaut | ❌ | `chauffage.cascade.ts:57` |
| 23 | 🟠 | Filtre `chaudiere combustion` au lieu de `chaudiere bois` (modèle) | ❌ | `chauffage.systeme.configuration.yaml:245` (code correct) |
| 24 | 🟠 | `arrondi` au lieu de partie entière (modèle) | ❌ | `chauffage.generateur.yaml:22` (code correct) |
| 25 | 🟠 | `pn_max` 400 plafonne QP0 | ❌ | `chauffage.combustion.csv` l.16, 28 ; `chauffage.generateur.ts:155` |
| 26 | 🟠 | Pertes récupérées des générateurs mixtes comptées deux fois | ⚠️ | qgen ECS du générateur mixte = 0 (`ecs.generateur.ts:255`) ; reste `qgen_rec_j` sur le `ecs . qgen` global (voir ECS #13) |
| 27 | 🟠 | Répartition équitable au lieu du prorata Pn | ❌ | `chauffage.systeme.configuration.ts:95,118-119,132` |
| 28 | 🟡 | Clés divergentes modèle/code | ❌ | Ex. `bfr . j` (`chauffage.installation.yaml:15`) |
| 29 | 🟡 | Références à des règles inexistantes | ❌ | `chauffage.emission.yaml:124-125`, `chauffage.systeme.yaml:182,192` |
| 30 | 🟡 | Critère absent de i0 ; `type_distribution` absent du type | ⚠️ | Type corrigé (`schemas.ts`) ; `type_generateur` toujours passé à i0 et ignoré à l'exécution |
| 31 | 🟡 | Unités erronées (paux, qp0 saisi, qgen) | ❌ | `chauffage.generateur.yaml:64,215,287` |
| 32 | 🟡 | Coquilles | ❌ | `chauffage.cascade.yaml:21,27`, `chauffage.yaml:108` |
| 33 | 🟡 | 2005 dans « avant 2005 » (pn) | ❌ | `chauffage.pn.csv` l.2-9 |
| 34 | 🟡 | Température « haute » par défaut côté code seulement | ❌ | `chauffage.emetteur.ts:55-58` |

## ECS / ventilation / refroidissement

| # | Gravité | Domaine | Constat initial | Statut | Preuve / reste à faire |
|---|---|---|---|---|---|
| 1 | 🔴 | Ventilation | Hvent sans 0,34 | ❌ | `ventilation.installation.ts:44` (modèle correct) |
| 2 | 🔴 | Ventilation | `rdim` appliqué deux fois | ❌ | `ventilation.installation.ts:33,44` et modèle |
| 3 | 🔴 | ECS | Rd individuel/collectif inversé | ❌ | `ecs.systeme.ts:276-292` et modèle |
| 4 | 🔴 | ECS | `pdim` récursion infinie | ❌ | `ecs.generateur.ts:48` |
| 5 | 🔴 | ECS | `cop` absent pour `cet` | ❌ | `ecs.generateur.ts:101-124` |
| 6 | 🔴 | ECS | `volume_stockage` non passé (combustion) | ❌ | `ecs.generateur.ts:146-163` |
| 7 | 🔴 | ECS | Critère `ancienne_installation` (Fecs) | ✅ | `ecs.installation.ts:56-59` utilise `anciennete_installation` |
| 8 | 🔴 | ECS | `ballon_vertical` null → Cr = 0 | ❌ | `ecs.generateur.ts:289-292` : avec la nouvelle sémantique, seule la ligne `ecs.cr.csv:22` (Cr = 0) correspond |
| 9 | 🔴 | ECS | Lb sans facteur 4 | ❌ | `ecs.systeme.ts:217` (modèle correct) |
| 10 | 🔴 | ECS | Priorité d'opérateurs ; Qd,w non ramené à l'immeuble | ❌ | `ecs.systeme.ts:214,227` et modèle |
| 11 | 🔴 | ECS | Qtrac ×12 | ❌ | `ecs.systeme.ts:248-250` |
| 12 | 🔴 | ECS | Appartement : Nblgt ≠ 1 | ❌ | `batiment.ts:19-23`, `ecs.ts:67-74` |
| 13 | 🔴 | ECS | `qgen rec` sur la somme des générateurs | ❌ | `ecs.generateur.ts:269` |
| 14 | 🟠 | ECS | Qgw rec global, double comptage | ❌ | `ecs.generateur.ts:239`, `ecs.ts:90-121` |
| 15 | 🟠 | Refroid. | Signe (Text − Tint) à arbitrer | ❌ | `refroidissement.ts:64-67` ; pas d'arbitrage dans `docs/extras/refroidissement.md` |
| 16 | 🔴 | Refroid. | SEER saisi sans ×0,95 | ❌ | `refroidissement.generateur.ts:14` (modèle correct) |
| 17 | 🟠 | Refroid. | Ai_fr sur surface refroidie (modèle) | ❌ | `refroidissement.yaml:136` (code correct) |
| 18 | 🟠 | Refroid. | Branche H3 conditionnée `est H1` (modèle) | ❌ | `refroidissement.generateur.yaml:20-29` |
| 19 | 🟠 | Refroid. | Caux_fr = 0 ; `rdim` récursif (modèle) | ❌ | `refroidissement.systeme.ts:135-141`, `refroidissement.systeme.yaml:48` |
| 20 | 🟠 | ECS | Conversion Pdim → Pn absente | ❌ | `ecs.generateur.ts:25-31` et modèle |
| 21 | 🟠 | ECS | Nmax appartement = formule maison (modèle) | ❌ | `ecs.yaml:54-65` |
| 22 | 🟠 | ECS | `rs` sans condition (modèle) | ❌ | `ecs.systeme.yaml:142-155` (code correct) |
| 23 | 🟠 | ECS | `qcirb` : références inexistantes, mauvaise surface | ❌ | `ecs.systeme.yaml:351-352`, `ecs.systeme.ts:213` |
| 24 | 🟠 | ECS | QP0 kW vs saisi W | ❌ | `ecs.generateur.ts:201,258`, `ecs.systeme.ts:319,384,400` |
| 25 | 🟠 | Ventilation | Extraction mécanique par conduit : auxiliaires 0 | ❌ | Doctrine non tranchée |
| 26 | 🟠 | Ventilation | Hybride collectif : Qvarep hybride | ❌ | `ventilation.pvent.csv:7`, `ventilation.installation.ts:69-74` |
| 27 | 🟠 | Ventilation | Critères absents de la table pvent (modèle) | ❌ | `ventilation.installation.yaml:179-186` |
| 28 | 🟠 | Infra | Manifeste périmé | ➖ | Manifeste supprimé |
| 29 | 🟡 | Ventilation | `echangeur_thermique` ; id `pvent moy` | ⚠️ | Table, schéma et code corrigés ; modèle (`ventilation.installation.yaml:102-103`) |
| 30 | 🟡 | ECS | `pn/lt 10` vs « Pn ≤ 10 » | ❌ | `ecs.combustion.csv:75-84` |
| 31 | 🟡 | ECS | Ventouse ≈ ventilateur ; charbon = bois | ❌ | `ecs.paux.csv` |
| 32 | 🟡 | ECS | Lignes Pn > 400 hors corpus | ❌ | `ecs.combustion.csv:16,28` |
| 33 | 🟡 | Tous | Doublons, noms et unités incohérents | ❌ | Ex. `ventilation.installation.ts:191,195`, `ecs.generateur.yaml:59` |
