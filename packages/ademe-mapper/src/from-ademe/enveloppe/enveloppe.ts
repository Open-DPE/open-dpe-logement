import { enveloppe } from "@open-dpe-logement/models";
import type { Input } from "./types.js";
import * as baie from "./baie.js";
import * as localNonChauffe from "./local-non-chauffe.js";
import * as mur from "./mur.js";
import * as niveau from "./niveau.js";
import * as plancherBas from "./plancher-bas.js";
import * as plancherHaut from "./plancher-haut.js";
import * as porte from "./porte.js";
import * as pontThermique from "./pont-thermique.js";

export {
	baie,
	localNonChauffe,
	mur,
	niveau,
	plancherBas,
	plancherHaut,
	porte,
	pontThermique,
};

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
			mur.mapMur({ paroi, espaces_tampons_solarises, input }),
		),
		planchers_hauts: input.logement.enveloppe.plancher_haut_collection.map(
			(paroi) =>
				plancherHaut.mapPlancherHaut({
					paroi,
					espaces_tampons_solarises,
					input,
				}),
		),
		planchers_bas: input.logement.enveloppe.plancher_bas_collection.map(
			(paroi) =>
				plancherBas.mapPlancherBas({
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
			porte.mapPorte({ paroi, espaces_tampons_solarises, input }),
		),
		ponts_thermiques: input.logement.enveloppe.pont_thermique_collection.map(
			(pt) => pontThermique.mapPontThermique({ pontThermique: pt, input }),
		),
	};
}

export function mapExposition(
	props: Input,
): enveloppe.Enveloppe["exposition_multiple"] {
	for (const ventilation of props.logement.ventilation_collection) {
		if (ventilation.donnee_entree.plusieurs_facade_exposee) return true;
	}
	return false;
}

export function mapQ4paConv(props: Input): number | null {
	for (const item of props.logement.ventilation_collection) {
		if (
			item.donnee_entree.q4pa_conv_saisi &&
			item.donnee_entree.q4pa_conv_saisi > 0
		) {
			return item.donnee_entree.q4pa_conv_saisi;
		}
	}
	return null;
}

export function mapBrasseursAir(props: Input): boolean {
	return props.logement.sortie.confort_ete?.brasseur_air ?? false;
}

export function mapNiveaux(props: Input): enveloppe.Enveloppe["niveaux"] {
	return [niveau.mapNiveau(props)];
}

export function mapLocauxNonChauffes(
	props: Input,
): Array<enveloppe.localNonChauffe.LocalNonChauffe> {
	return [
		...props.logement.enveloppe.mur_collection,
		...props.logement.enveloppe.plancher_bas_collection,
		...props.logement.enveloppe.plancher_haut_collection,
		...props.logement.enveloppe.baie_vitree_collection,
		...props.logement.enveloppe.porte_collection,
	]
		.map((i) => localNonChauffe.mapLocalNonChauffe({ paroi: i }))
		.filter((item) => item !== null);
}

export function mapEspacesTamponsSolarises(
	props: Input,
): Array<enveloppe.localNonChauffe.EspaceTamponSolarise> {
	return props.logement.enveloppe.ets_collection.map((item) =>
		localNonChauffe.mapEspaceTamponSolarise({
			input: props,
			ets: item,
		}),
	);
}

export function mapBaies(props: {
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.EspaceTamponSolarise>;
}): enveloppe.Enveloppe["baies"] {
	const { input, espaces_tampons_solarises } = props;
	return input.logement.enveloppe.baie_vitree_collection.map((item) =>
		baie.mapBaie({
			key: "baie_vitree",
			paroi: item,
			input,
			espaces_tampons_solarises,
		}),
	);
}

export function mapDoublesFenetres(props: {
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.EspaceTamponSolarise>;
}): enveloppe.Enveloppe["baies"] {
	const { input, espaces_tampons_solarises } = props;
	return input.logement.enveloppe.baie_vitree_collection
		.map((item) => {
			if (
				"baie_vitree_double_fenetre" in item.donnee_entree &&
				item.donnee_entree.baie_vitree_double_fenetre
			) {
				return baie.mapBaie({
					key: "double_fenetre",
					paroi: item,
					double_fenetre: item.donnee_entree.baie_vitree_double_fenetre,
					input,
					espaces_tampons_solarises,
				});
			} else if (
				"baie_vitree_double_fenetre" in item &&
				item.baie_vitree_double_fenetre
			) {
				return baie.mapBaie({
					key: "double_fenetre",
					paroi: item,
					double_fenetre: item.baie_vitree_double_fenetre,
					input,
					espaces_tampons_solarises,
				});
			} else {
				return null;
			}
		})
		.filter((item) => item !== null);
}
