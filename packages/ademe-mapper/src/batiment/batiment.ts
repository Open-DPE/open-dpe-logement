import type { Context } from "../context.js";
import { mapAppartement } from "./batiment.appartement.js";

import {
	type BatimentSchema,
	type AdresseSchema,
	TypeBatiment,
} from "@open-dpe-logement/schemas/batiment";

export const mapBatiment = (ctx: Context): BatimentSchema => {
	const common = {
		annee_construction: ctx.annee_construction,
		annee_renovation: null,
		niveaux:
			ctx.data.logement.caracteristique_generale.nombre_niveau_immeuble ||
			ctx.data.logement.caracteristique_generale.nombre_niveau_logement ||
			1,
		altitude: mapAltitude(ctx),
		surface_habitable:
			ctx.data.logement.caracteristique_generale.surface_habitable_immeuble ||
			ctx.data.logement.caracteristique_generale.surface_habitable_logement ||
			0,
		hauteur_sous_plafond: ctx.data.logement.caracteristique_generale.hsp,
		materiaux_anciens: ctx.data.logement.meteo.batiment_materiaux_anciens,
		rnb_id:
			"id_batiment_rnb" in ctx.data.administratif.geolocalisation
				? (ctx.data.administratif.geolocalisation.id_batiment_rnb ?? null)
				: null,

		adresse: mapAdresse(ctx),
		logements: mapLogements(ctx),

		appartements_visites: ctx
			.logement_visite_collection()
			.map((value) => mapAppartement({ value, ctx })),
	};

	const type = mapType(ctx);
	switch (type) {
		case TypeBatiment.maison:
			return {
				...common,
				type,
				logements: 1,
				appartements_visites: [],
			};
		case TypeBatiment.immeuble:
			return { ...common, type };
	}
};

const mapType = (ctx: Context): TypeBatiment => {
	const { logement } = ctx.data;
	switch (
		logement.caracteristique_generale.enum_methode_application_dpe_log_id
	) {
		case "1":
		case "14":
		case "18":
			return TypeBatiment.maison;
		default:
			return TypeBatiment.immeuble;
	}
};

const mapAltitude = (ctx: Context): number => {
	const { logement } = ctx.data;

	if ("altitude" in logement.meteo && logement.meteo.altitude != null)
		return logement.meteo.altitude;

	switch (logement.meteo.enum_classe_altitude_id) {
		case "1":
			return 200;
		case "2":
			return 600;
		case "3":
			return 1000;
	}
};

const mapLogements = (ctx: Context): number => {
	const type = mapType(ctx);
	switch (type) {
		case TypeBatiment.maison:
			return 1;
		case TypeBatiment.immeuble: {
			const n = ctx.data.logement.caracteristique_generale.nombre_appartement;
			return n && n >= 3 ? n : 3;
		}
	}
};

const mapAdresse = (ctx: Context): AdresseSchema => {
	const { data } = ctx;
	const adresse_bien = data.administratif.geolocalisation.adresses.adresse_bien;
	const code_postal =
		adresse_bien.ban_postcode ?? adresse_bien.code_postal_brut;
	let code_insee = code_postal;

	if (adresse_bien.ban_citycode) {
		const matches = adresse_bien.ban_citycode.match(/\d[A-Z0-9]\d{3}/);
		code_insee = matches ? matches[0] : code_postal;
	}
	return {
		ban_id: adresse_bien.ban_id ?? null,
		nom: adresse_bien.ban_label ?? adresse_bien.adresse_brut,
		code_postal,
		code_insee,
		commune: adresse_bien.ban_city ?? adresse_bien.nom_commune_brut,
	};
};
