import * as models from "@open-dpe-logement/schemas";
import type * as climat from "../../../climat/formulas.js";
export { calcule_c1 } from "../../../climat/formulas.js";

/**
 * @formule enveloppe.local_non_chauffe.baie.aue
 * @see https://github.com/dpe-audit/dpe-logement/issues/40
 * @param props.mitoyennete : Mitoyenneté de la paroi du local non chauffé
 * @param props.surface : Surface de la paroi du local non chauffé en m²
 * @returns Surface de la paroi du local non chauffé donnant sur l'extérieur ou en contact avec le sol en m²
 */
export function calcule_aue(props: {
	mitoyennete: models.enveloppe.common.Mitoyennete;
	surface: number;
}): number {
	switch (props.mitoyennete) {
		case models.enveloppe.common.Mitoyennete.enum.exterieur:
		case models.enveloppe.common.Mitoyennete.enum.enterre:
		case models.enveloppe.common.Mitoyennete.enum.local_non_accessible:
			return props.surface;
		default:
			return 0;
	}
}

/**
 * @formule enveloppe.local_non_chauffe.baie.aiu
 * @param props.mitoyennete : Mitoyenneté de la paroi du local non chauffé
 * @param props.surface : Surface de la paroi du local non chauffé en m²
 * @returns Surface de la paroi du local non chauffé donnant sur un espace chauffé en m²
 */
export function calcule_aiu(props: {
	mitoyennete: models.enveloppe.common.Mitoyennete;
	surface: number;
}): number {
	switch (props.mitoyennete) {
		case models.enveloppe.common.Mitoyennete.enum.local_residentiel:
		case models.enveloppe.common.Mitoyennete.enum.local_non_residentiel:
			return props.surface;
		default:
			return 0;
	}
}

/**
 * @formule enveloppe.local_non_chauffe.baie.sst
 * @param props.surface : Surface de la baie de l'espace tampon solarisé donnant sur l'extérieur en m²
 * @returns Surface sud équivalente de la baie de l'espace tampon solarisé donnant sur l'extérieur en m²/mois
 */
export function calcule_sst(props: {
	surface: number;
	t: ReturnType<typeof calcule_t>;
	c1: ReturnType<typeof climat.calcule_c1>;
}): models.ParMois<number> {
	const { surface, t, c1 } = props;
	return models.common.createParMois(
		(mois) => surface * (0.8 * t + 0.024) * c1[mois],
	);
}

/**
 * @formule enveloppe.local_non_chauffe.baie.t
 * @see https://github.com/dpe-audit/dpe-logement/issues/44
 * @returns Coefficient de transparence de la baie séparant l'espace tampon solarisé de l'extérieur
 */
export function calcule_t(props: {
	type_vitrage: ReturnType<typeof set_type_vitrage>;
	materiau: ReturnType<typeof set_materiau>;
	presence_rupteur_pont_thermique: ReturnType<
		typeof set_presence_rupteur_pont_thermique
	>;
}): number {
	const { type_vitrage, materiau, presence_rupteur_pont_thermique } = props;
	const TypeVitrage = models.enveloppe.baie.TypeVitrage;
	const Materiau = models.enveloppe.baie.MateriauBaie;

	switch (type_vitrage) {
		case TypeVitrage.enum.polycarbonate:
		case TypeVitrage.enum.brique_verre:
			return 0.4;
		case TypeVitrage.enum.simple_vitrage: {
			switch (materiau) {
				case Materiau.enum.bois:
				case Materiau.enum.bois_metal:
					return 0.62;
				case Materiau.enum.pvc:
					return 0.5;
				case Materiau.enum.metal:
					return presence_rupteur_pont_thermique ? 0.63 : 0.64;
			}
		}
		case TypeVitrage.enum.double_vitrage: {
			switch (materiau) {
				case Materiau.enum.bois:
				case Materiau.enum.bois_metal:
					return 0.55;
				case Materiau.enum.pvc:
					return 0.45;
				case Materiau.enum.metal:
					return presence_rupteur_pont_thermique ? 0.56 : 0.58;
			}
		}
		case TypeVitrage.enum.double_vitrage_fe: {
			switch (materiau) {
				case Materiau.enum.bois:
				case Materiau.enum.bois_metal:
					return 0.48;
				case Materiau.enum.pvc:
					return 0.39;
				case Materiau.enum.metal:
					return presence_rupteur_pont_thermique ? 0.48 : 0.5;
			}
		}
		case TypeVitrage.enum.triple_vitrage: {
			switch (materiau) {
				case Materiau.enum.bois:
				case Materiau.enum.bois_metal:
					return 0.49;
				case Materiau.enum.pvc:
					return 0.4;
				case Materiau.enum.metal:
					return presence_rupteur_pont_thermique ? 0.5 : 0.52;
			}
		}
		case TypeVitrage.enum.triple_vitrage_fe: {
			switch (materiau) {
				case Materiau.enum.bois:
				case Materiau.enum.bois_metal:
					return 0.44;
				case Materiau.enum.pvc:
					return 0.36;
				case Materiau.enum.metal:
					return presence_rupteur_pont_thermique ? 0.45 : 0.47;
			}
		}
	}
}

/**
 * @see https://github.com/dpe-audit/dpe-logement/issues/39
 * @returns État d'isolation de la baie séparant le local non chauffé de l'extérieur
 */
export function set_isolation(props: {
	type_vitrage: ReturnType<typeof set_type_vitrage>;
}): boolean {
	switch (props.type_vitrage) {
		case models.enveloppe.baie.TypeVitrage.enum.triple_vitrage:
		case models.enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe:
			return true;
		default:
			return false;
	}
}

/**
 * @param props.type_vitrage : Type de vitrage de la baie séparant le local non chauffé de l'extérieur saisi
 * @returns Type de vitrage de la baie séparant le local non chauffé de l'extérieur retenu
 */
export function set_type_vitrage(props: {
	type_vitrage: models.enveloppe.baie.TypeVitrage | null;
}): models.enveloppe.baie.TypeVitrage {
	return (
		props.type_vitrage ?? models.enveloppe.baie.TypeVitrage.enum.simple_vitrage
	);
}

/**
 * @param props.materiau : Matériau de la baie séparant le local non chauffé de l'extérieur saisi
 * @returns Matériau de la baie séparant le local non chauffé de l'extérieur retenu
 */
export function set_materiau(props: {
	materiau: models.enveloppe.baie.MateriauBaie | null;
}): models.enveloppe.baie.MateriauBaie {
	return props.materiau ?? models.enveloppe.baie.MateriauBaie.enum.pvc;
}

/**
 * @param props.presence_rupteur_pont_thermique : Présence d'un rupteur de pont thermique sur la baie séparant le local non chauffé de l'extérieur saisie
 * @returns Présence d'un rupteur de pont thermique sur la baie séparant le local non chauffé de l'extérieur retenue
 */
export function set_presence_rupteur_pont_thermique(props: {
	presence_rupteur_pont_thermique: boolean | null;
}): boolean {
	return props.presence_rupteur_pont_thermique ?? false;
}
