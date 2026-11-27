import type { Context, LogementVisite } from "../context.js";
import { createReference } from "../utils.js";

import {
	type AppartementDto,
	Position,
	Typologie,
} from "@open-dpe-logement/schemas/batiment/appartement";

type Input = { value: LogementVisite; ctx: Context };

export const mapAppartement = ({ value, ctx }: Input): AppartementDto => ({
	reference: createReference("logement-visite", value.index),
	description: value.description ?? "Non renseigné",
	surface_habitable: mapSurfaceHabitable({ value, ctx }),
	hauteur_sous_plafond: ctx.data.logement.caracteristique_generale.hsp,
	position: mapPosition(value),
	typologie: mapTypologie(value),
});

/**
 * Surface du logement visité, à défaut surface moyenne des logements de
 * l'immeuble (surface absente des versions antérieures à 2.3).
 */
const mapSurfaceHabitable = ({ value, ctx }: Input): number => {
	if ("surface_habitable_logement" in value && value.surface_habitable_logement)
		return value.surface_habitable_logement;

	const {
		nombre_appartement,
		surface_habitable_immeuble,
		surface_habitable_logement,
	} = ctx.data.logement.caracteristique_generale;

	if (surface_habitable_immeuble && nombre_appartement)
		return surface_habitable_immeuble / nombre_appartement;

	return surface_habitable_logement || 0;
};

const mapPosition = (value: LogementVisite): Position => {
	switch (value.enum_position_etage_logement_id) {
		case "1":
			return Position.rdc;
		case "2":
			return Position.etage_intermediaire;
		case "3":
			return Position.dernier_etage;
	}
};

const mapTypologie = (value: LogementVisite): Typologie => {
	switch (value.enum_typologie_logement_id) {
		case "1":
			return Typologie.T1;
		case "2":
			return Typologie.T2;
		case "3":
			return Typologie.T3;
		case "4":
			return Typologie.T4;
		case "5":
			return Typologie.T5;
		case "6":
			return Typologie.T6;
		case "7":
			return Typologie.T7;
	}
};
