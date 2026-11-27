# Ambassadeur Rénov'

Application web (PWA) pour simuler l'effet de travaux de rénovation sur le DPE d'un logement, à destination des apprentis du bâtiment et des étudiants.

## Fonctionnement

| Étape | Détail |
| --- | --- |
| Simulation | Import d'un DPE existant depuis l'observatoire DPE-Audit (ADEME), par son adresse |
| Scénarios | Gestes de travaux (`data/gestes.yaml`) appliqués au diagnostic, puis recalculés par le moteur 3CL-DPE |
| Partage | Lien `/simulations/import#<code>` : la simulation encodée dans le fragment, jamais envoyée au serveur |
| Stockage | Simulations seules, dans le navigateur (`localStorage`). Le DPE est récupéré à chaque ouverture |
| Pédagogie | Fiches mémo par carte et par geste (`src/content`), rédigées d'après les fiches FEEBAT |

## Commandes

```sh
npm run dev        # Serveur de développement, avec /api/dpe
npm run build      # Build de production (régénère data/*.json)
npm run test       # Tests (fixtures ADEME requises : npm run load dans packages/ademe-fixtures)
npm run lint
```

## Déploiement (Vercel)

| Élément | Configuration |
| --- | --- |
| Projet | Répertoire racine : `apps/ambassadeurs-renov`. Build et réécritures dans `vercel.json` |
| Node.js | 22.x (`engines`) |
| Variables d'environnement | `ADEME_API_CLIENT_ID`, `ADEME_API_CLIENT_SECRET` (serveur uniquement, jamais préfixées `VITE_`) |
| Cache | `/api/dpe` : 1 jour sur le CDN pour un succès, 1 h pour un DPE introuvable ou incompatible |

### Limite de débit de `/api/dpe`

Le quota de l'API ADEME (10 000 requêtes par jour) est partagé par tous les utilisateurs. Une limite par adresse IP se configure dans le pare-feu Vercel (WAF), sans code ni redéploiement :

1. Projet > **Firewall** > **Configure** > **+ New Rule**, nommée par exemple « Limite /api/dpe ».
2. **If** : **Request Path** **Equals** `/api/dpe`.
3. **Then** : **Rate Limit**, algorithme **Fixed Window**, fenêtre **60 s**, **20** requêtes, clé **IP**, action **Too Many Requests (429)**.
4. **Save Rule**, **Review Changes**, **Publish**.

Conseil : publier d'abord la règle avec l'action **Log** pour observer le trafic réel, puis passer en **429**. Un usage normal ne fait que quelques requêtes par minute ; les réponses servies par le cache CDN sont comptées aussi.

Le plan Hobby autorise une seule règle de limite de débit par projet. L'application affiche un message dédié quand le pare-feu répond 429 (`src/services/fetch-diagnostic.ts`).
