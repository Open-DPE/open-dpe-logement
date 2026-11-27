import type { Context } from "../context.js";
import { mapAppartement } from "./batiment.appartement.js";

import { Methode } from "@open-dpe-logement/schemas/diagnostic";

import {
	type BatimentDto,
	type AdresseDto,
	TypeBatiment,
} from "@open-dpe-logement/schemas/batiment";

export const mapBatiment = (ctx: Context): BatimentDto => {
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

const mapType = (ctx: Context): TypeBatiment =>
	ctx.methode === Methode.maison ? TypeBatiment.maison : TypeBatiment.immeuble;

const mapAltitude = (ctx: Context): number => {
	const { logement } = ctx.data;

	// Altitude entière : le XML ADEME peut porter des décimales.
	if ("altitude" in logement.meteo && logement.meteo.altitude != null)
		return Math.round(logement.meteo.altitude);

	switch (logement.meteo.enum_classe_altitude_id) {
		case "1":
			return 200;
		case "2":
			return 600;
		case "3":
			return 1000;
	}
};

/**
 * Nombre de logements du bâtiment.
 *
 * - DPE immeuble : nombre d'appartements déclaré, sans correction. Un immeuble
 *   de moins de 3 logements est une donnée source incompatible.
 * - DPE appartement : le nombre de logements de l'immeuble n'intervient pas dans
 *   la méthode (Nblgt = 1) et n'est le plus souvent pas renseigné. Minimum d'un
 *   immeuble (3 logements) à défaut.
 */
const mapLogements = (ctx: Context): number => {
	const { nombre_appartement } = ctx.data.logement.caracteristique_generale;
	switch (ctx.methode) {
		case Methode.maison:
			return 1;
		case Methode.immeuble:
			return nombre_appartement ?? 0;
		case Methode.appartement:
			return Math.max(nombre_appartement ?? 0, 3);
	}
};

const mapAdresse = (ctx: Context): AdresseDto => {
	const { adresse_bien } = ctx.data.administratif.geolocalisation.adresses;
	return {
		ban_id: adresse_bien.ban_id ?? null,
		nom: adresse_bien.ban_label ?? adresse_bien.adresse_brut,
		code_postal: adresse_bien.ban_postcode ?? adresse_bien.code_postal_brut,
		code_insee: mapCodeInsee(ctx),
		commune: adresse_bien.ban_city ?? adresse_bien.nom_commune_brut,
	};
};

const mapCodeInsee = (ctx: Context): string => {
	const { adresse_bien } = ctx.data.administratif.geolocalisation.adresses;
	if (adresse_bien.ban_citycode) return adresse_bien.ban_citycode;
	const code_postal =
		adresse_bien.ban_postcode ?? adresse_bien.code_postal_brut;

	if (code_postal.slice(0, 2) !== "20") return code_postal;
	return ["200", "201"].includes(code_postal.slice(0, 3)) ? "2A000" : "2B000";
};
