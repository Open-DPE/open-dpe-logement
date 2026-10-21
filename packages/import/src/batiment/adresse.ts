import { batiment } from "@open-dpe-logement/models";
import type { Adresse } from "./types.js";

export function mapAdresse(props: Adresse): batiment.Adresse {
	return {
		ban_id: mapBANId(props),
		nom: mapNom(props),
		code_postal: mapCodePostal(props),
		code_insee: mapCodeInsee(props),
		commune: mapCommune(props),
	};
}

function mapBANId(props: Adresse): batiment.Adresse["ban_id"] {
	return props.ban_id ?? null;
}

function mapNom(props: Adresse): batiment.Adresse["nom"] {
	return props.ban_label ?? props.adresse_brut;
}

function mapCodePostal(props: Adresse): batiment.Adresse["code_postal"] {
	return props.ban_postcode ?? props.code_postal_brut;
}

function mapCodeInsee(props: Adresse): batiment.Adresse["code_insee"] {
	if (!props.ban_citycode) return mapCodePostal(props);
	const matches = props.ban_citycode.match(/\d[A-Z0-9]\d{3}/);
	return matches ? matches[0] : mapCodePostal(props);
}

function mapCommune(props: Adresse): batiment.Adresse["commune"] {
	return props.ban_city ?? props.nom_commune_brut;
}
