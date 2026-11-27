/**
 * Informations de l'éditeur du site, affichées par la page « Mentions
 * légales » (loi pour la confiance dans l'économie numérique, art. 6).
 *
 * Une valeur `null` s'affiche « À compléter » : à renseigner avant la
 * publication.
 */
export type Editeur = {
	/** Nom de la personne ou raison sociale de la structure. */
	nom: string | null;
	/** Adresse postale du siège. */
	adresse: string | null;
	/** Courriel ou formulaire de contact. */
	contact: string | null;
	/** SIRET ou numéro RNA, pour une structure. */
	immatriculation: string | null;
	/** Directeur ou directrice de la publication. */
	directeurPublication: string | null;
};

export const EDITEUR: Editeur = {
	nom: "Action 21, association loi 1901",
	adresse: "Chez Hellodom, 9 rue des Colonnes, 75002 Paris",
	contact: "contact@action21.fr",
	immatriculation: "SIRET 934 804 410 00017",
	directeurPublication: "Adrien Rosi Dit Rozzi",
};

/** Dépôt du code source, publié sous Licence Ouverte 2.0. */
export const CODE_SOURCE: string | null = "https://github.com/Open-DPE/open-dpe-logement";
