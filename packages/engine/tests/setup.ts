// Aucun chargement global : un import du moteur ici court-circuiterait les
// `vi.mock` des tests (registre simulé). Les tests qui ont besoin des tables
// les chargent eux-mêmes (`loadTables()` ou `engine.init()`).
export {};
