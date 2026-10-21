import { diagnostic } from "@open-dpe-logement/schemas";
import type { Input } from "../types.js";
import { mapBatiment } from "../batiment/batiment.js";
import { mapChauffage } from "../chauffage/chauffage.js";
import { mapEcs } from "../ecs/ecs.js";
import { mapEnveloppe } from "../enveloppe/enveloppe.js";
import { mapProduction } from "../production/production.js";
import { mapRefroidissement } from "../refroidissement/refroidissement.js";
import { mapVentilation } from "../ventilation/ventilation.js";

type Props = Input;

export function mapDiagnostic(props: Props): diagnostic.DiagnosticInput {
	return {
		date_visite: mapDateVisite(props),
		date_etablissement: mapDateEtablissement(props),
		batiment: mapBatiment(props),
		logement: mapLogement(props),
		chauffage: mapChauffage(props),
		ecs: mapEcs(props),
		enveloppe: mapEnveloppe(props),
		production: mapProduction(props),
		refroidissement: mapRefroidissement(props),
		ventilation: mapVentilation(props),
	};
}

export function mapDateVisite(props: Props): string {
	switch (props.type) {
		case "dpe":
			return props.administratif.date_visite_diagnostiqueur;
		case "audit":
			return props.administratif.date_visite_auditeur;
	}
}

export function mapDateEtablissement(props: Props): string {
	switch (props.type) {
		case "dpe":
			return props.administratif.date_etablissement_dpe;
		case "audit":
			return props.administratif.date_etablissement_audit;
	}
}

function mapLogement(props: Input): diagnostic.Logement | null {
	switch (
		props.logement.caracteristique_generale.enum_methode_application_dpe_log_id
	) {
		case "1":
		case "6":
		case "7":
		case "8":
		case "9":
		case "14":
		case "17":
		case "18":
		case "21":
		case "26":
		case "27":
		case "28":
		case "29":
		case "30":
			return null;
		default:
			return {
				description: "Logement principal",
				surface_habitable: mapSurfaceHabitableLogement(props),
				hauteur_sous_plafond: mapHauteurSousPlafondLogement(props),
			};
	}
}

function mapSurfaceHabitableLogement(props: Input): number {
	return (
		props.logement.caracteristique_generale.surface_habitable_logement ||
		props.logement.caracteristique_generale.surface_habitable_immeuble ||
		0
	);
}

function mapHauteurSousPlafondLogement(props: Input): number {
	return props.logement.caracteristique_generale.hsp;
}
