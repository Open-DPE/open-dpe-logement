import { batiment } from "@open-dpe-logement/schemas";
import { mapAnneeConstruction } from "../common.js";
import { type Input } from "./types.js";
import { mapAdresse } from "./adresse.js";
import { mapAppartement } from "./appartement.js";

export function mapBatiment(props: Input): batiment.Batiment {
	const type = mapType(props);
	switch (type) {
		case batiment.TypeBatiment.enum.maison:
			return mapMaison(props, type);
		case batiment.TypeBatiment.enum.immeuble:
			return mapImmeuble(props, type);
	}
}

function mapBatimentBase(props: Input): Omit<batiment.Batiment, "type"> {
	return {
		annee_construction: mapAnneeConstruction(props),
		annee_renovation: null,
		altitude: mapAltitude(props),
		surface_habitable:
			props.logement.caracteristique_generale.surface_habitable_immeuble ||
			props.logement.caracteristique_generale.surface_habitable_logement ||
			0,
		hauteur_sous_plafond: props.logement.caracteristique_generale.hsp,
		materiaux_anciens: props.logement.meteo.batiment_materiaux_anciens,
		rnb_id:
			"id_batiment_rnb" in props.administratif.geolocalisation
				? (props.administratif.geolocalisation.id_batiment_rnb ?? null)
				: null,

		adresse: mapAdresse(
			props.administratif.geolocalisation.adresses.adresse_bien,
		),

		logements: mapLogements(props),

		appartements_visites:
			"dpe_immeuble" in props && props.dpe_immeuble
				? props.dpe_immeuble.logement_visite_collection.map((logementVisite) =>
						mapAppartement({
							input: props,
							logement_visite: logementVisite,
						}),
					)
				: [],
	};
}

function mapMaison(
	props: Input,
	type: typeof batiment.TypeBatiment.enum.maison,
): batiment.Maison {
	return {
		...mapBatimentBase(props),
		type,
		logements: 1,
		appartements_visites: [],
	};
}

function mapImmeuble(
	props: Input,
	type: typeof batiment.TypeBatiment.enum.immeuble,
): batiment.Immeuble {
	return { ...mapBatimentBase(props), type };
}

function mapType(props: Input): batiment.TypeBatiment {
	switch (
		props.logement.caracteristique_generale.enum_methode_application_dpe_log_id
	) {
		case "1":
		case "14":
		case "18":
			return batiment.TypeBatiment.enum.maison;
		default:
			return batiment.TypeBatiment.enum.immeuble;
	}
}

function mapAltitude(props: Input): number {
	if (
		"altitude" in props.logement.meteo &&
		props.logement.meteo.altitude != null
	) {
		return props.logement.meteo.altitude;
	}
	switch (props.logement.meteo.enum_classe_altitude_id) {
		case "1":
			return 0;
		case "2":
			return 200;
		case "3":
			return 400;
	}
}

function mapLogements(props: Input): number {
	const type = mapType(props);
	switch (type) {
		case batiment.TypeBatiment.enum.maison:
			return 1;
		case batiment.TypeBatiment.enum.immeuble: {
			const nombre_appartement =
				props.logement.caracteristique_generale.nombre_appartement;
			if (nombre_appartement && nombre_appartement >= 3)
				return nombre_appartement;
			return 3;
		}
	}
}
