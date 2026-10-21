import { enveloppe } from "@open-dpe-logement/models";
import { mapPosition as mapParoiPosition } from "./paroi/position.js";
import { mapMasques } from "./masque.js";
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
	const type = mapType(props);
	switch (type) {
		case enveloppe.baie.TypeBaie.enum.brique_verre_pleine:
		case enveloppe.baie.TypeBaie.enum.brique_verre_creuse:
			return mapBaieBriqueVerre({ ...props, type });
		case enveloppe.baie.TypeBaie.enum.polycarbonate:
			return mapBaiePolycarbonate({ ...props, type });
		case enveloppe.baie.TypeBaie.enum.fenetre_battante:
		case enveloppe.baie.TypeBaie.enum.fenetre_coulissante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante:
		case enveloppe.baie.TypeBaie.enum.porte_fenetre_battante:
			return mapBaieFenetreOuPorteFenetre({ ...props, type });
	}
}

function mapBaieBriqueVerre(
	props: Props & {
		type:
			| typeof enveloppe.baie.TypeBaie.enum.brique_verre_pleine
			| typeof enveloppe.baie.TypeBaie.enum.brique_verre_creuse;
	},
): enveloppe.baie.BaieBriqueVerre {
	return {
		id: mapId(props),
		description: mapDescription(props),
		type: props.type,
		protection_solaire: mapProtectionSolaire(props),
		type_fermeture: mapTypeFermeture(props),
		annee_installation: null,
		ug: mapUg(props),
		uw: mapUw(props),
		u: mapU(props),
		sw: mapSw(props),
		position: mapPosition(props),
		vitrage: {
			type: enveloppe.baie.TypeVitrage.enum.brique_verre,
			nature_lame: null,
			epaisseur_lame: null,
		},
		survitrage: mapSurvitrage(props),
		menuiserie: null,
	};
}

function mapBaiePolycarbonate(
	props: Props & {
		type: typeof enveloppe.baie.TypeBaie.enum.polycarbonate;
	},
): enveloppe.baie.BaiePolycarbonate {
	return {
		id: mapId(props),
		description: mapDescription(props),
		type: props.type,
		protection_solaire: mapProtectionSolaire(props),
		type_fermeture: mapTypeFermeture(props),
		annee_installation: null,
		ug: mapUg(props),
		uw: mapUw(props),
		u: mapU(props),
		sw: mapSw(props),
		position: mapPosition(props),
		vitrage: {
			type: enveloppe.baie.TypeVitrage.enum.polycarbonate,
			nature_lame: null,
			epaisseur_lame: null,
		},
		survitrage: mapSurvitrage(props),
		menuiserie: null,
	};
}

function mapBaieFenetreOuPorteFenetre(
	props: Props & {
		type:
			| typeof enveloppe.baie.TypeBaie.enum.fenetre_battante
			| typeof enveloppe.baie.TypeBaie.enum.fenetre_coulissante
			| typeof enveloppe.baie.TypeBaie.enum.porte_fenetre_coulissante
			| typeof enveloppe.baie.TypeBaie.enum.porte_fenetre_battante;
	},
): enveloppe.baie.BaieFenetreOuPorteFenetre {
	return {
		id: mapId(props),
		description: mapDescription(props),
		type: props.type,
		protection_solaire: mapProtectionSolaire(props),
		type_fermeture: mapTypeFermeture(props),
		annee_installation: null,
		ug: mapUg(props),
		uw: mapUw(props),
		u: mapU(props),
		sw: mapSw(props),
		position: mapPosition(props),
		vitrage: mapVitrage(props),
		survitrage: mapSurvitrage(props),
		menuiserie: mapMenuiserie(props),
	};
}

function mapId(props: Props): enveloppe.baie.Baie["id"] {
	return props.key === "double_fenetre"
		? resolveId(`double_fenetre:${props.paroi.donnee_entree.reference}`)
		: resolveId(props.paroi.donnee_entree.reference);
}

function mapDescription(props: Props): enveloppe.baie.Baie["description"] {
	const scope = extract(props);
	return "description" in scope.donnee_entree && scope.donnee_entree.description
		? scope.donnee_entree.description
		: "Non renseigné";
}

function mapType(props: Props): enveloppe.baie.Baie["type"] {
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

function mapProtectionSolaire(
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

function mapTypeFermeture(props: Props): enveloppe.baie.Baie["type_fermeture"] {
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

function mapUg(props: Props): enveloppe.baie.Baie["ug"] {
	return extract(props).donnee_entree.ug_saisi || null;
}

function mapUw(props: Props): enveloppe.baie.Baie["uw"] {
	return extract(props).donnee_entree.uw_saisi || null;
}

function mapU(props: Props): enveloppe.baie.Baie["u"] {
	const scope = extract(props);
	return "ujn_saisi" in scope.donnee_entree
		? scope.donnee_entree.ujn_saisi || null
		: null;
}

function mapSw(props: Props): enveloppe.baie.Baie["sw"] {
	return extract(props).donnee_entree.sw_saisi || null;
}

function mapPosition(props: Props): enveloppe.baie.Position {
	const orientation = mapOrientation(props);
	const value = {
		...mapParoiPosition(props),
		inclinaison: mapInclinaison(props),
		baie_id: mapBaieId(props),
		paroi_id: mapParoiId(props),
		type_pose: mapTypePose(props),
		orientation: mapOrientation(props),
		masques: mapMasques(props.paroi),
	};
	return orientation === enveloppe.common.OrientationParoi.enum.horizontale
		? { ...value, orientation, inclinaison: 0 }
		: { ...value, orientation };
}

function mapParoiId(props: Props): enveloppe.baie.Position["paroi_id"] {
	const { paroi, input } = props;

	if (!paroi.donnee_entree.reference_paroi) return null;

	const collection = [
		...input.logement.enveloppe.mur_collection,
		...input.logement.enveloppe.plancher_bas_collection,
		...input.logement.enveloppe.plancher_haut_collection,
	];

	const references = collection.map((item) => item.donnee_entree.reference);

	const match = findReference(paroi.donnee_entree.reference_paroi, references);
	return match ? resolveId(match) : null;
}

function mapBaieId(props: Props): enveloppe.baie.Position["baie_id"] {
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

function mapTypePose(props: Props): enveloppe.baie.Position["type_pose"] {
	const TypePose = enveloppe.common.TypePose;
	switch (props.paroi.donnee_entree.enum_type_pose_id) {
		case "1":
			return TypePose.enum.nu_exterieur;
		case "2":
			return TypePose.enum.nu_interieur;
		case "3":
			return TypePose.enum.tunnel;
		default:
			return TypePose.enum.nu_interieur;
	}
}

/**
 * Baie horizontale si l'inclinaison OU l'orientation source l'indique : le
 * XML ADEME peut associer une inclinaison horizontale à une orientation
 * cardinale (corpus réel), incohérence que le modèle rejette.
 */
function isHorizontale(props: Props): boolean {
	return (
		props.paroi.donnee_entree.enum_inclinaison_vitrage_id === "4" ||
		props.paroi.donnee_entree.enum_orientation_id === "5"
	);
}

function mapInclinaison(props: Props): enveloppe.baie.Position["inclinaison"] {
	if (isHorizontale(props)) return 0;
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

function mapOrientation(props: Props): enveloppe.baie.Position["orientation"] {
	if (isHorizontale(props))
		return enveloppe.common.OrientationParoi.enum.horizontale;
	switch (props.paroi.donnee_entree.enum_orientation_id) {
		case "1":
			return enveloppe.common.OrientationParoi.enum.sud;
		case "2":
			return enveloppe.common.OrientationParoi.enum.nord;
		case "3":
			return enveloppe.common.OrientationParoi.enum.est;
		case "4":
			return enveloppe.common.OrientationParoi.enum.ouest;
		case "5":
			return enveloppe.common.OrientationParoi.enum.horizontale;
	}
}

function mapMenuiserie(props: Props): enveloppe.baie.Menuiserie {
	return {
		materiau: mapMateriau(props),
		largeur_dormant: mapLargeurDormant(props),
		soubassement: mapSoubassement(props),
		joint: mapJoint(props),
		retour_isolation: mapRetourIsolation(props),
		rupteur_pont_thermique: mapRupteurPontThermique(props),
	};
}

function mapMateriau(props: Props): enveloppe.baie.Menuiserie["materiau"] {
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

function mapLargeurDormant(
	props: Props,
): enveloppe.baie.Menuiserie["largeur_dormant"] {
	const scope = extract(props);
	return "largeur_dormant" in scope.donnee_entree &&
		scope.donnee_entree.largeur_dormant
		? scope.donnee_entree.largeur_dormant * 10
		: null;
}

function mapSoubassement(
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

function mapJoint(props: Props): enveloppe.baie.Menuiserie["joint"] {
	const scope = extract(props);
	return "presence_joint" in scope.donnee_entree
		? (scope.donnee_entree.presence_joint ?? null)
		: null;
}

function mapRetourIsolation(
	props: Props,
): enveloppe.baie.Menuiserie["retour_isolation"] {
	const scope = extract(props);
	return "presence_retour_isolation" in scope.donnee_entree
		? (scope.donnee_entree.presence_retour_isolation ?? null)
		: null;
}

function mapRupteurPontThermique(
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

function mapVitrage(props: Props): enveloppe.baie.VitrageFenetre {
	const type = mapTypeVitrage(props);
	switch (type) {
		case enveloppe.baie.TypeVitrage.enum.simple_vitrage:
		case null:
			return { type, nature_lame: null, epaisseur_lame: null };
		default:
			return {
				type,
				nature_lame: mapNatureLameVitrage(props),
				epaisseur_lame: mapEpaisseurLameVitrage(props),
			};
	}
}

function mapTypeVitrage(props: Props): enveloppe.baie.VitrageFenetre["type"] {
	const scope = extract(props);
	switch (scope.donnee_entree.enum_type_vitrage_id) {
		case "2":
			return scope.donnee_entree.vitrage_vir
				? enveloppe.baie.TypeVitrage.enum.double_vitrage_fe
				: enveloppe.baie.TypeVitrage.enum.double_vitrage;
		case "3":
			return scope.donnee_entree.vitrage_vir
				? enveloppe.baie.TypeVitrage.enum.triple_vitrage_fe
				: enveloppe.baie.TypeVitrage.enum.triple_vitrage;
		default:
			return enveloppe.baie.TypeVitrage.enum.simple_vitrage;
	}
}

function mapNatureLameVitrage(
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

function mapEpaisseurLameVitrage(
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

function mapSurvitrage(props: Props): enveloppe.baie.Survitrage | null {
	return hasSurvitrage(props)
		? {
				type: mapTypeSurvitrage(props),
				epaisseur_lame: mapEpaisseurSurvitrage(props),
			}
		: null;
}

function hasSurvitrage(props: Props): boolean {
	switch (extract(props).donnee_entree.enum_type_vitrage_id) {
		case "4":
			return true;
		default:
			return false;
	}
}

function mapTypeSurvitrage(props: Props): enveloppe.baie.Survitrage["type"] {
	if (!hasSurvitrage(props)) return null;
	return extract(props).donnee_entree.vitrage_vir
		? enveloppe.baie.TypeSurvitrage.enum.survitrage_fe
		: enveloppe.baie.TypeSurvitrage.enum.survitrage_simple;
}

function mapEpaisseurSurvitrage(
	props: Props,
): enveloppe.baie.Survitrage["epaisseur_lame"] {
	if (!hasSurvitrage(props)) return null;
	return extract(props).donnee_entree.epaisseur_lame || null;
}
