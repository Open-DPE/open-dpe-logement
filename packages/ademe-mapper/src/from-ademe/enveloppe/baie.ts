import { common, enveloppe } from "@open-dpe-logement/models";
import { mapPosition as mapParoiPosition } from "./paroi/position.js";
import { mapMasque } from "./masque.js";
import { MappingError } from "../errors.js";
import type { Input, BaieVitree, BaieVitreeDoubleFenetre } from "./types.js";
import { findReference, resolveId } from "../common.js";

type Props = BaieVitreeProps | DoubleFenetreProps;

type BaieVitreeProps = {
	key: "baie_vitree";
	paroi: BaieVitree;
	input: Input;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

type DoubleFenetreProps = {
	key: "double_fenetre";
	input: Input;
	paroi: BaieVitree;
	double_fenetre: BaieVitreeDoubleFenetre;
	espaces_tampons_solarises: Array<enveloppe.localNonChauffe.LocalNonChauffe>;
};

function extract(props: Props): BaieVitree | BaieVitreeDoubleFenetre {
	return props.key === "double_fenetre" ? props.double_fenetre : props.paroi;
}

export function mapBaie(props: Props): enveloppe.baie.Baie {
	const value: enveloppe.baie.BaieBase = {
		id: mapId(props),
		description: mapDescription(props),
		type: mapType(props),
		protection_solaire: mapProtectionSolaire(props),
		type_fermeture: mapTypeFermeture(props),
		annee_installation: null,
		ug: mapUg(props),
		uw: mapUw(props),
		u: mapU(props),
		sw: mapSw(props),
		position: position.mapPosition(props),
		vitrage: vitrage.mapVitrage(props),
		survitrage: survitrage.mapSurvitrage(props),
		menuiserie: null,
	};

	if (enveloppe.baie.isBaieFenetreOuPorteFenetre(value))
		value.menuiserie = menuiserie.mapMenuiserie(props);

	if (!enveloppe.baie.isBaie(value))
		throw new MappingError("baie", props.paroi);

	return value;
}
export function mapId(props: Props): enveloppe.baie.Baie["id"] {
	return props.key === "double_fenetre"
		? resolveId(`double_fenetre:${props.paroi.donnee_entree.reference}`)
		: resolveId(props.paroi.donnee_entree.reference);
}

export function mapDescription(
	props: Props,
): enveloppe.baie.Baie["description"] {
	const scope = extract(props);
	return "description" in scope.donnee_entree && scope.donnee_entree.description
		? scope.donnee_entree.description
		: "Non renseigné";
}

export function mapType(props: Props): enveloppe.baie.Baie["type"] {
	const scope = extract(props);
	const TypeBaie = enveloppe.baie.TypeBaie;
	switch (scope.donnee_entree.enum_type_baie_id) {
		case "1":
			return TypeBaie.enum.brique_verre_pleine;
		case "2":
			return TypeBaie.enum.brique_verre_creuse;
		case "3":
			return TypeBaie.enum.polycarbonate;
		case "4":
			return TypeBaie.enum.fenetre_battante;
		case "5":
			return TypeBaie.enum.fenetre_coulissante;
		case "6":
			return TypeBaie.enum.porte_fenetre_coulissante;
		case "7":
		case "8":
			return TypeBaie.enum.porte_fenetre_battante;
	}
}

export function mapProtectionSolaire(
	props: Props,
): enveloppe.baie.Baie["protection_solaire"] {
	if (
		"presence_protection_solaire_hors_fermeture" in props.paroi.donnee_entree &&
		null != props.paroi.donnee_entree.presence_protection_solaire_hors_fermeture
	) {
		return props.paroi.donnee_entree.presence_protection_solaire_hors_fermeture;
	}
	return (
		props.input.logement.sortie.confort_ete?.protection_solaire_exterieure ??
		false
	);
}

export function mapTypeFermeture(
	props: Props,
): enveloppe.baie.Baie["type_fermeture"] {
	const TypeFermeture = enveloppe.baie.TypeFermeture;
	switch (props.paroi.donnee_entree.enum_type_fermeture_id) {
		case "1":
			return TypeFermeture.enum.sans_fermeture;
		case "2":
			return TypeFermeture.enum.volet_battant_avec_ajours_fixes;
		case "3":
			return TypeFermeture.enum.fermeture_sans_ajours;
		case "4":
			return TypeFermeture.enum.volets_roulants_pvc_bois_epaisseur_lte_12mm;
		case "5":
			return TypeFermeture.enum.volet_battant_pvc_bois_epaisseur_lte_22mm;
		case "6":
			return TypeFermeture.enum.volets_roulants_pvc_bois_epaisseur_gt_12mm;
		case "7":
			return TypeFermeture.enum.volet_battant_pvc_bois_epaisseur_gt_22mm;
		case "8":
			return TypeFermeture.enum.fermeture_isolee_sans_ajours;
	}
}

export function mapUg(props: Props): enveloppe.baie.Baie["ug"] {
	return extract(props).donnee_entree.ug_saisi || null;
}

export function mapUw(props: Props): enveloppe.baie.Baie["uw"] {
	return extract(props).donnee_entree.uw_saisi || null;
}

export function mapU(props: Props): enveloppe.baie.Baie["u"] {
	const scope = extract(props);
	return "ujn_saisi" in scope.donnee_entree
		? scope.donnee_entree.ujn_saisi || null
		: null;
}

export function mapSw(props: Props): enveloppe.baie.Baie["sw"] {
	return extract(props).donnee_entree.sw_saisi || null;
}

export namespace position {
	export function mapPosition(props: Props): enveloppe.baie.Position {
		const value: enveloppe.baie.PositionBase = {
			...mapParoiPosition(props),
			baie_id: mapBaieId(props),
			paroi_id: mapParoiId(props),
			type_pose: mapTypePose(props),
			inclinaison: mapInclinaison(props),
			orientation: mapOrientation(props),
			masques: mapMasques(props),
		};

		if (value.inclinaison === 0)
			value.orientation = enveloppe.common.OrientationHorizontale;

		// `models` n'exporte pas de garde composite pour `Position` (croisement
		// mitoyennete x orientation) — recomposition manuelle des deux axes.
		const mitoyenneteValide =
			enveloppe.baie.isPositionMitoyenneteLocalNonChauffe(value) ||
			enveloppe.baie.isPositionMitoyenneteAutres(value);
		const orientationValide =
			enveloppe.baie.isPositionVerticale(value) ||
			enveloppe.baie.isPositionHorizontale(value);

		if (!mitoyenneteValide || !orientationValide)
			throw new MappingError("position", props.paroi);

		return value as enveloppe.baie.Position;
	}

	export function mapParoiId(
		props: Props,
	): enveloppe.porte.Position["paroi_id"] {
		const { paroi, input } = props;

		if (!paroi.donnee_entree.reference_paroi) return null;

		const collection = [
			...input.logement.enveloppe.mur_collection,
			...input.logement.enveloppe.plancher_bas_collection,
			...input.logement.enveloppe.plancher_haut_collection,
		];

		const references = collection.map((item) => item.donnee_entree.reference);

		const match = findReference(
			paroi.donnee_entree.reference_paroi,
			references,
		);
		return match ? resolveId(match) : null;
	}

	export function mapBaieId(props: Props): enveloppe.baie.Position["baie_id"] {
		if (props.key === "double_fenetre") {
			return resolveId(props.paroi.donnee_entree.reference);
		} else if ("baie_vitree_double_fenetre" in props.paroi.donnee_entree) {
			return props.paroi.donnee_entree.baie_vitree_double_fenetre
				? resolveId(`double_fenetre:${props.paroi.donnee_entree.reference}`)
				: null;
		} else if ("baie_vitree_double_fenetre" in props.paroi) {
			return props.paroi.baie_vitree_double_fenetre
				? resolveId(`double_fenetre:${props.paroi.donnee_entree.reference}`)
				: null;
		} else {
			return null;
		}
	}

	export function mapTypePose(
		props: Props,
	): enveloppe.baie.Position["type_pose"] | null {
		const TypePose = enveloppe.common.TypePose;
		switch (props.paroi.donnee_entree.enum_type_pose_id) {
			case "1":
				return TypePose.enum.nu_exterieur;
			case "2":
				return TypePose.enum.nu_interieur;
			case "3":
				return TypePose.enum.tunnel;
			default:
				return null;
		}
	}

	export function mapInclinaison(
		props: Props,
	): enveloppe.baie.Position["inclinaison"] {
		switch (props.paroi.donnee_entree.enum_inclinaison_vitrage_id) {
			case "1":
				return 15;
			case "2":
				return 50;
			case "3":
				return 90;
			case "4":
				return 0;
		}
	}

	export function mapOrientation(
		props: Props,
	): enveloppe.baie.Position["orientation"] {
		switch (props.paroi.donnee_entree.enum_orientation_id) {
			case "1":
				return common.OrientationCardinale.enum.sud;
			case "2":
				return common.OrientationCardinale.enum.nord;
			case "3":
				return common.OrientationCardinale.enum.est;
			case "4":
				return common.OrientationCardinale.enum.ouest;
			case "5":
				return enveloppe.common.OrientationHorizontale;
		}
	}

	export function mapMasques(props: Props): enveloppe.baie.Position["masques"] {
		const values: enveloppe.masque.Masque[] = [];
		const masqueProche = mapMasque({
			key: "masque_proche",
			baie: props.paroi,
		});
		const masqueLointainHomogene = mapMasque({
			key: "masque_lointain_homogene",
			baie: props.paroi,
		});

		if (masqueProche) values.push(masqueProche);
		if (masqueLointainHomogene) values.push(masqueLointainHomogene);

		for (const masque of props.paroi.donnee_entree
			.masque_lointain_non_homogene_collection ?? []) {
			const masqueLointainNonHomogene = mapMasque({
				key: "masque_lointain_non_homogene",
				masque,
			});
			if (masqueLointainNonHomogene) values.push(masqueLointainNonHomogene);
		}

		return values;
	}
}

export namespace menuiserie {
	export function mapMenuiserie(props: Props): enveloppe.baie.Menuiserie {
		return {
			materiau: mapMateriau(props),
			largeur_dormant: mapLargeurDormant(props),
			soubassement: mapSoubassement(props),
			joint: mapJoint(props),
			retour_isolation: mapRetourIsolation(props),
			rupteur_pont_thermique: mapRupteurPontThermique(props),
		};
	}

	export function mapMateriau(
		props: Props,
	): enveloppe.baie.Menuiserie["materiau"] {
		const scope = extract(props);
		const MateriauBaie = enveloppe.baie.MateriauBaie;
		switch (scope.donnee_entree.enum_type_materiaux_menuiserie_id) {
			case "1":
			case "2":
				return null;
			case "3":
				return MateriauBaie.enum.bois;
			case "4":
				return MateriauBaie.enum.bois_metal;
			case "5":
				return MateriauBaie.enum.pvc;
			case "6":
			case "7":
				return MateriauBaie.enum.metal;
		}
	}

	export function mapLargeurDormant(
		props: Props,
	): enveloppe.baie.Menuiserie["largeur_dormant"] {
		const scope = extract(props);
		return "largeur_dormant" in scope.donnee_entree &&
			scope.donnee_entree.largeur_dormant
			? scope.donnee_entree.largeur_dormant * 10
			: null;
	}

	export function mapSoubassement(
		props: Props,
	): enveloppe.baie.Menuiserie["soubassement"] {
		const scope = extract(props);
		switch (scope.donnee_entree.enum_type_baie_id) {
			case "8":
				return true;
			default:
				return false;
		}
	}

	export function mapJoint(props: Props): enveloppe.baie.Menuiserie["joint"] {
		const scope = extract(props);
		return "presence_joint" in scope.donnee_entree
			? (scope.donnee_entree.presence_joint ?? null)
			: null;
	}

	export function mapRetourIsolation(
		props: Props,
	): enveloppe.baie.Menuiserie["retour_isolation"] {
		const scope = extract(props);
		return "presence_retour_isolation" in scope.donnee_entree
			? (scope.donnee_entree.presence_retour_isolation ?? null)
			: null;
	}

	export function mapRupteurPontThermique(
		props: Props,
	): enveloppe.baie.Menuiserie["rupteur_pont_thermique"] {
		const scope = extract(props);
		switch (scope.donnee_entree.enum_type_materiaux_menuiserie_id) {
			case "6":
				return true;
			case "7":
				return false;
			default:
				return null;
		}
	}
}

export namespace vitrage {
	export function mapVitrage(props: Props): enveloppe.baie.Vitrage {
		const value: enveloppe.baie.VitrageBase = {
			type: mapType(props),
			nature_lame: null,
			epaisseur_lame: null,
		};

		if (enveloppe.baie.isVitrageComplexe(value)) {
			value.nature_lame = mapNatureLame(props);
			value.epaisseur_lame = mapEpaisseurLame(props);
		}

		if (!enveloppe.baie.isVitrage(value))
			throw new MappingError("vitrage", props);

		return value;
	}

	export function mapType(props: Props): enveloppe.baie.Vitrage["type"] {
		const scope = extract(props);
		switch (scope.donnee_entree.enum_type_baie_id) {
			case "1":
			case "2":
				return enveloppe.baie.TypeVitrage.enum.brique_verre;
			case "3":
				return enveloppe.baie.TypeVitrage.enum.polycarbonate;
		}

		switch (scope.donnee_entree.enum_type_vitrage_id) {
			case "1":
			case "4":
				return enveloppe.baie.TypeVitrage.enum.simple_vitrage;
			case "2":
				return scope.donnee_entree.vitrage_vir
					? enveloppe.baie.TypeVitrage.enum.double_vitrage_fe
					: enveloppe.baie.TypeVitrage.enum.double_vitrage;
			case "3":
				return scope.donnee_entree.vitrage_vir
					? enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe
					: enveloppe.baie.TypeVitrage.enum.triple_vitrage;
			case "5":
				return enveloppe.baie.TypeVitrage.enum.brique_verre;
			case "6":
				return enveloppe.baie.TypeVitrage.enum.polycarbonate;
		}
	}

	export function mapNatureLame(
		props: Props,
	): enveloppe.baie.Vitrage["nature_lame"] {
		const scope = extract(props);
		const NatureLameAir = enveloppe.baie.NatureLameAir;
		switch (scope.donnee_entree.enum_type_gaz_lame_id) {
			case "1":
				return NatureLameAir.enum.air;
			case "2":
				return NatureLameAir.enum.argon;
			default:
				return null;
		}
	}

	export function mapEpaisseurLame(
		props: Props,
	): enveloppe.baie.Vitrage["epaisseur_lame"] {
		const scope = extract(props);
		switch (scope.donnee_entree.enum_type_vitrage_id) {
			case "2":
			case "3":
				return scope.donnee_entree.epaisseur_lame || null;
			default:
				return null;
		}
	}
}

export namespace survitrage {
	export function mapSurvitrage(
		props: Props,
	): enveloppe.baie.Survitrage | null {
		return hasSurvitrage(props)
			? {
					type: mapType(props),
					epaisseur_lame: mapEpaisseurSurvitrage(props),
				}
			: null;
	}

	export function hasSurvitrage(props: Props): boolean {
		switch (extract(props).donnee_entree.enum_type_vitrage_id) {
			case "4":
				return true;
			default:
				return false;
		}
	}

	export function mapType(props: Props): enveloppe.baie.Survitrage["type"] {
		if (!hasSurvitrage(props)) return null;
		return extract(props).donnee_entree.vitrage_vir
			? enveloppe.baie.TypeSurvitrage.enum.survitrage_fe
			: enveloppe.baie.TypeSurvitrage.enum.survitrage_simple;
	}

	export function mapEpaisseurSurvitrage(
		props: Props,
	): enveloppe.baie.Survitrage["epaisseur_lame"] {
		if (!hasSurvitrage(props)) return null;
		return extract(props).donnee_entree.epaisseur_lame || null;
	}
}
