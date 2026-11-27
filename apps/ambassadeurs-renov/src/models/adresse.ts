import type { batiment } from "@open-dpe-logement/client";

/**
 * Libellé affichable : `1 rue de l'Exemple, 84000 Avignon`.
 *
 * Le nom d'une adresse issue d'un DPE contient souvent déjà le code postal et
 * la commune (`17 Rue Ambroise Pare 92700 Colombes`) : il est alors repris
 * tel quel.
 */
export const formatAdresse = (adresse: batiment.AdresseDto): string =>
	adresse.nom.includes(adresse.code_postal)
		? adresse.nom
		: `${adresse.nom}, ${adresse.code_postal} ${adresse.commune}`;
