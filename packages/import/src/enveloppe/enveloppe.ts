import { enveloppe } from "@open-dpe-logement/models";
import type { Input } from "./types.js";
import { mapBaie } from "./baie.js";
import { mapLocalNonChauffe } from "./local-non-chauffe.js";
import { mapEspaceTamponSolarise } from "./local-non-chauffe.ets.js";
import { mapMur } from "./mur.js";
import { mapNiveau } from "./niveau.js";
import { mapPlancherBas } from "./plancher-bas.js";
import { mapPlancherHaut } from "./plancher-haut.js";
import { mapPorte } from "./porte.js";
import { mapPontThermique } from "./pont-thermique.js";

export function mapEnveloppe(input: Input): enveloppe.Enveloppe {
	const espaces_tampons_solarises = mapEspacesTamponsSolarises(input);

	return {
		exposition_multiple: mapExposition(input),
		q4pa_conv: mapQ4paConv(input),
		brasseurs_air: mapBrasseursAir(input),
		niveaux: mapNiveaux(input),
		locaux_non_chauffes: [
			...mapLocauxNonChauffes(input),
			...espaces_tampons_solarises,
		],
		murs: input.logement.enveloppe.mur_collection.map((paroi) =>
			mapMur({ paroi, espaces_tampons_solarises, input }),
		),
		planchers_hauts: input.logement.enveloppe.plancher_haut_collection.map(
			(paroi) =>
				mapPlancherHaut({
					paroi,
					espaces_tampons_solarises,
					input,
				}),
		),
		planchers_bas: input.logement.enveloppe.plancher_bas_collection.map(
			(paroi) =>
				mapPlancherBas({
					paroi,
					espaces_tampons_solarises,
					input,
				}),
		),
		baies: [
			...mapBaies({
				input,
				espaces_tampons_solarises,
			}),
			...mapDoublesFenetres({
				input,
				espaces_tampons_solarises,
			}),
		],
		portes: input.logement.enveloppe.porte_collection.map((paroi) =>
			mapPorte({ paroi, espaces_tampons_solarises, input }),
		),
		ponts_thermiques: input.logement.enveloppe.pont_thermique_collection.map(
			(pontThermique, index) =>
				mapPontThermique({
					pontThermique,
					input,
					path: ["logement", "enveloppe", "pont_thermique_collection", index],
				}),
		),
	};
}

function mapExposition(
	input: Input,
): enveloppe.Enveloppe["exposition_multiple"] {
	for (const ventilation of input.logement.ventilation_collection) {
		if (ventilation.donnee_entree.plusieurs_facade_exposee) return true;
	}
	return false;
}

function mapQ4paConv(input: Input): number | null {
	for (const item of input.logement.ventilation_collection) {
		if (
			item.donnee_entree.q4pa_conv_saisi &&
			item.donnee_entree.q4pa_conv_saisi > 0
		) {
			return item.donnee_entree.q4pa_conv_saisi;
		}
	}
	return null;
}

function mapBrasseursAir(input: Input): boolean {
	return input.logement.sortie.confort_ete?.brasseur_air ?? false;
}

function mapNiveaux(input: Input): enveloppe.Enveloppe["niveaux"] {
	return [mapNiveau(input)];
}

function mapLocauxNonChauffes(
	input: Input,
): Array<enveloppe.localNonChauffe.LocalNonChauffe> {
	return [
		...input.logement.enveloppe.mur_collection,
		...input.logement.enveloppe.plancher_bas_collection,
		...input.logement.enveloppe.plancher_haut_collection,
		...input.logement.enveloppe.baie_vitree_collection,
		...input.logement.enveloppe.porte_collection,
	]
		.map((paroi) => mapLocalNonChauffe({ paroi }))
		.filter((item) => item !== null);
}

function mapEspacesTamponsSolarises(
	input: Input,
): Array<enveloppe.localNonChauffe.EspaceTamponSolarise> {
	return input.logement.enveloppe.ets_collection.map((ets) =>
		mapEspaceTamponSolarise({ input, ets }),
	);
}

function mapBaies(props: {
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.EspaceTamponSolarise>;
}): enveloppe.Enveloppe["baies"] {
	const { input, espaces_tampons_solarises } = props;
	return input.logement.enveloppe.baie_vitree_collection.map((paroi) =>
		mapBaie({
			key: "baie_vitree",
			paroi,
			input,
			espaces_tampons_solarises,
		}),
	);
}

function mapDoublesFenetres(props: {
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.EspaceTamponSolarise>;
}): enveloppe.Enveloppe["baies"] {
	const { input, espaces_tampons_solarises } = props;
	return input.logement.enveloppe.baie_vitree_collection
		.map((paroi) => {
			if (
				"baie_vitree_double_fenetre" in paroi &&
				paroi.baie_vitree_double_fenetre
			) {
				return mapBaie({
					key: "double_fenetre",
					paroi,
					double_fenetre: paroi.baie_vitree_double_fenetre,
					input,
					espaces_tampons_solarises,
				});
			} else {
				return null;
			}
		})
		.filter((item) => item !== null);
}
