import { batiment } from "@open-dpe-logement/models";
import { createId } from "../common.js";
import type { Input, LogementVisite } from "./types.js";

type Props = {
	logement_visite: LogementVisite;
	input: Input;
};

export function mapAppartement(props: Props): batiment.appartement.Appartement {
	return {
		id: createId(),
		description: mapDescription(props),
		surface_habitable: mapSurfaceHabitable(props),
		hauteur_sous_plafond: mapHauteurSousPlafond(props),
		position: mapPosition(props),
		typologie: mapTypologie(props),
	};
}

function mapDescription(props: Props): string {
	return props.logement_visite.description ?? "Non renseigné";
}

function mapSurfaceHabitable(props: Props): number {
	return props.logement_visite.surface_habitable_logement || 0;
}

function mapHauteurSousPlafond(props: Props): number {
	return props.input.logement.caracteristique_generale.hsp;
}

function mapPosition(props: Props): batiment.appartement.PositionAppartement {
	switch (props.logement_visite.enum_position_etage_logement_id) {
		case "1":
			return batiment.appartement.PositionAppartement.enum.rdc;
		case "2":
			return batiment.appartement.PositionAppartement.enum.etage_intermediaire;
		case "3":
			return batiment.appartement.PositionAppartement.enum.dernier_etage;
	}
}

function mapTypologie(props: Props): batiment.appartement.TypologieAppartement {
	switch (props.logement_visite.enum_typologie_logement_id) {
		case "1":
			return batiment.appartement.TypologieAppartement.enum.T1;
		case "2":
			return batiment.appartement.TypologieAppartement.enum.T2;
		case "3":
			return batiment.appartement.TypologieAppartement.enum.T3;
		case "4":
			return batiment.appartement.TypologieAppartement.enum.T4;
		case "5":
			return batiment.appartement.TypologieAppartement.enum.T5;
		case "6":
			return batiment.appartement.TypologieAppartement.enum.T6;
		case "7":
			return batiment.appartement.TypologieAppartement.enum.T7;
	}
}
