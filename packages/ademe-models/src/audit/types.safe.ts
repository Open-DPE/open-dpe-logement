import { AuditLogement, AuditImmeuble } from "./types.js";

export const AuditLogementSafe = AuditLogement.superRefine((value, context) => {
	value.logement_collection.forEach((logement, index) => {
		if (!logement.caracteristique_generale.surface_habitable_logement) {
			context.addIssue({
				code: "custom",
				message: "Surface habitable du logement doit être supérieure à 0",
				path: [
					"logement_collection",
					index,
					"logement",
					"caracteristique_generale",
					"surface_habitable_logement",
				],
			});
		}
		if (!logement.caracteristique_generale.nombre_niveau_logement) {
			context.addIssue({
				code: "custom",
				message: "Nombre de niveau du logement doit être supérieur à 0",
				path: [
					"logement_collection",
					index,
					"logement",
					"caracteristique_generale",
					"nombre_niveau_logement",
				],
			});
		}
	});
});

export const AuditImmeubleSafe = AuditImmeuble.superRefine((value, context) => {
	value.logement_collection.forEach((logement, index) => {
		if (!logement.caracteristique_generale.surface_habitable_immeuble) {
			context.addIssue({
				code: "custom",
				message: "Surface habitable de l'immeuble doit être supérieure à 0",
				path: [
					"logement_collection",
					index,
					"logement",
					"caracteristique_generale",
					"surface_habitable_immeuble",
				],
			});
		}
		if (!logement.caracteristique_generale.nombre_niveau_immeuble) {
			context.addIssue({
				code: "custom",
				message: "Nombre de niveau de l'immeuble doit être supérieur à 0",
				path: [
					"logement_collection",
					index,
					"logement",
					"caracteristique_generale",
					"nombre_niveau_immeuble",
				],
			});
		}
	});
});
