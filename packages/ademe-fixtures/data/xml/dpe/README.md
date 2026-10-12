# Fixtures DPE

XML réels téléchargés depuis `https://observatoire-dpe-audit.ademe.fr/afficher-dpe/{numero_dpe}`, sélectionnés depuis l'open data ADEME (`dpe03existant`).

## Convention

Pool plat : tous les fichiers `<numero_dpe>.xml` sont au même niveau, sans sous-dossier par version XSD. La version de chaque fichier se lit dans son contenu (`<enum_version_id>`).

## Ajouter une fixture

1. Déposer le fichier `<numero_dpe>.xml` dans ce dossier.
2. Relancer le build : `npm run build --workspace=@open-dpe-logement/ademe-fixtures`.
