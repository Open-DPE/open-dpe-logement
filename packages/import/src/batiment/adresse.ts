import { batiment } from "@open-dpe-logement/schemas";
import type { Adresse } from "./types.js";

export function mapAdresse(props: Adresse): batiment.Adresse {
	const code_postal = props.ban_postcode ?? props.code_postal_brut;
	return {
		ban_id: props.ban_id ?? null,
		nom: props.ban_label ?? props.adresse_brut,
		code_postal,
		code_insee: mapCodeInsee(props, code_postal),
		commune: props.ban_city ?? props.nom_commune_brut,
	};
}

function mapCodeInsee(
	props: Adresse,
	code_postal: string,
): batiment.Adresse["code_insee"] {
	if (!props.ban_citycode) return code_postal;
	const matches = props.ban_citycode.match(/\d[A-Z0-9]\d{3}/);
	return matches ? matches[0] : code_postal;
}
